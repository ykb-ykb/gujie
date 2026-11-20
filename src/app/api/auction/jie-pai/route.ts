import { NextResponse } from "next/server";
import { quPrisma, shuJuKuJiuXu, ShuJuKuWeiPeiZhiError } from "@/lib/db";
import { duHuiHua } from "@/lib/huiHua";
import { jieSuanDanGePaiPin } from "@/lib/paiMaiFuWu";

/**
 * 宝黄天结拍（幂等）
 * POST /api/auction/jie-pai
 * body: { shangPinId }
 *
 * 谁触发都一样：事务内条件更新抢占 OPEN → SOLD 闸门，
 * 只有第一个事务真正结算，其余直接返回已结拍。
 */
export async function POST(request: Request) {
  if (!shuJuKuJiuXu()) {
    return NextResponse.json(
      { code: "NO_DB", error: "天机未通：数据库尚未配置。" },
      { status: 503 }
    );
  }
  const huiHua = await duHuiHua();
  if (!huiHua) {
    return NextResponse.json({ error: "未接入仙网。" }, { status: 401 });
  }

  let tiWen: unknown;
  try {
    tiWen = await request.json();
  } catch {
    return NextResponse.json({ error: "请求体非合法 JSON。" }, { status: 400 });
  }
  const { shangPinId } = (tiWen ?? {}) as { shangPinId?: unknown };
  if (typeof shangPinId !== "string" || !shangPinId) {
    return NextResponse.json({ error: "拍品缺失。" }, { status: 400 });
  }

  try {
    const prisma = quPrisma();

    const xianXing = await prisma.baoHuangTianShangPin.findUnique({
      where: { id: shangPinId },
      select: { jieShuShiJian: true, zhuangTai: true, mingCheng: true, huoBiLeiXing: true },
    });
    if (!xianXing) {
      return NextResponse.json({ error: "宝黄天无此拍品。" }, { status: 404 });
    }
    if (xianXing.zhuangTai !== "OPEN") {
      return NextResponse.json({ ok: true, msg: `「${xianXing.mingCheng}」已结拍。` });
    }
    if (xianXing.jieShuShiJian.getTime() > Date.now()) {
      return NextResponse.json(
        { error: `拍卖时限未到，尚余 ${Math.ceil((xianXing.jieShuShiJian.getTime() - Date.now()) / 1000)} 秒。` },
        { status: 400 }
      );
    }

    const jieGuo = await prisma.$transaction((tx) => jieSuanDanGePaiPin(tx, shangPinId));
    if (!jieGuo) {
      return NextResponse.json({ ok: true, msg: `「${xianXing.mingCheng}」已结拍。` });
    }
    if (jieGuo.zhuangTai === "LIU_PAI") {
      return NextResponse.json({ ok: true, msg: "拍卖时限已过且无人出价，流拍。" });
    }
    const woYing = jieGuo.maiJiaBianHao === huiHua.daoHao;
    // 结算后读取调用者最新余额（买家已扣款 / 其他人冻结已退还）
    const zhi = xianXing.huoBiLeiXing === "仙元石" ? "xianYuanShi" : "yuanShi";
    const yongHu = await prisma.yongHu.findUnique({
      where: { daoHao: huiHua.daoHao },
      select: { cunDang: true },
    });
    const xinYuE = yongHu
      ? Number((yongHu.cunDang as Record<string, unknown>)?.[zhi]) || 0
      : undefined;
    return NextResponse.json({
      ok: true,
      woYing,
      xinYuE,
      msg: woYing
        ? "结拍：你是最高出价者，物品已入背包。"
        : "结拍完成：最高出价者已得此物，你的冻结出价已退还。",
    });
  } catch (e) {
    if (e instanceof ShuJuKuWeiPeiZhiError) {
      return NextResponse.json({ code: "NO_DB", error: e.message }, { status: 503 });
    }
    console.error("[auction/jie-pai]", e);
    return NextResponse.json({ error: "宝黄天神识紊乱，结拍失败。" }, { status: 500 });
  }
}
