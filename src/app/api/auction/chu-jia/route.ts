import { NextResponse } from "next/server";
import { quPrisma, shuJuKuJiuXu, ShuJuKuWeiPeiZhiError, cunDangShuRu } from "@/lib/db";
import { duHuiHua } from "@/lib/huiHua";
import { shengChengDaiHao } from "@/lib/paiMaiFuWu";

/**
 * 宝黄天出价（服务端冻结）
 * POST /api/auction/chu-jia
 * body: { shangPinId, chuJia }
 *
 * 事务流程：
 * 1. 锁拍品行：须 OPEN 且未过期
 * 2. 出价须为正整数且高于当前最高价
 * 3. 锁出价者存档行：计算 可用 = 持有 − Σ(本人其它 FROZEN)，出价不得超出
 * 4. 本人旧 FROZEN 出价（同拍品）先退还（REFUNDED + 加回货币）
 * 5. 扣新冻结额，写 FROZEN 出价，更新拍品最高价与代号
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
  const { shangPinId, chuJia } = (tiWen ?? {}) as {
    shangPinId?: unknown;
    chuJia?: unknown;
  };

  if (typeof shangPinId !== "string" || !shangPinId) {
    return NextResponse.json({ error: "拍品缺失。" }, { status: 400 });
  }
  if (
    typeof chuJia !== "number" ||
    !Number.isFinite(chuJia) ||
    !Number.isInteger(chuJia) ||
    chuJia <= 0
  ) {
    return NextResponse.json({ error: "出价须为正整数。" }, { status: 400 });
  }

  try {
    const prisma = quPrisma();
    const jieGuo = await prisma.$transaction(async (tx) => {
      // 1. 锁拍品行
      const paiPinHang = await tx.$queryRaw<
        { zhuang_tai: string; jie_shu_shi_jian: Date; zui_gao: number; huo_bi: string }[]
      >`
        SELECT "zhuangTai" AS zhuang_tai, "jieShuShiJian" AS jie_shu_shi_jian,
               "dangQianZuiGaoChuJia" AS zui_gao, "huoBiLeiXing" AS huo_bi
        FROM "bao_huang_tian_shang_pin" WHERE "id" = ${shangPinId} FOR UPDATE`;
      const pin = paiPinHang[0];
      if (!pin) return { ok: false, msg: "宝黄天无此拍品。", xinYuE: 0 };
      if (pin.zhuang_tai !== "OPEN") return { ok: false, msg: "此拍品已结拍。", xinYuE: 0 };
      if (pin.jie_shu_shi_jian.getTime() <= Date.now()) {
        return { ok: false, msg: "此拍品拍卖时限已过。", xinYuE: 0 };
      }
      if (chuJia <= pin.zui_gao) {
        return {
          ok: false,
          msg: `出价须高于当前最高价 ${pin.zui_gao} ${pin.huo_bi}`,
          xinYuE: 0,
        };
      }

      // 2. 锁出价者存档行
      const zhi = pin.huo_bi === "仙元石" ? "xianYuanShi" : "yuanShi";
      const woHang = await tx.$queryRaw<{ cun_dang: unknown }[]>`
        SELECT "cunDang" AS cun_dang FROM "yong_hu" WHERE "daoHao" = ${huiHua.daoHao} FOR UPDATE`;
      const hang = woHang[0];
      if (!hang) return { ok: false, msg: "仙籍已注销。", xinYuE: 0 };
      const cunDang = hang.cun_dang as Record<string, unknown>;
      const chiYou = Number(cunDang[zhi]) || 0;

      // 3. 退还本人同拍品旧 FROZEN 出价
      const jiuChuJia = await tx.baoHuangTianChuJia.findMany({
        where: {
          shangPinId,
          chuJiaZheBianHao: huiHua.daoHao,
          zhuangTai: "FROZEN",
        },
      });
      const jiuDongJie = jiuChuJia.reduce((a, c) => a + c.jinE, 0);

      // 4. 其它拍品的冻结总额
      const qiTaDongJieJiLu = await tx.baoHuangTianChuJia.findMany({
        where: {
          chuJiaZheBianHao: huiHua.daoHao,
          zhuangTai: "FROZEN",
          shangPinId: { not: shangPinId },
        },
      });
      const qiTaDongJie = qiTaDongJieJiLu.reduce((a, c) => a + c.jinE, 0);

      const keYong = chiYou - qiTaDongJie;
      if (chuJia > keYong) {
        return {
          ok: false,
          msg: `出价不得超过可用${pin.huo_bi}（可用 ${Math.max(0, keYong)}，其它拍品已冻结 ${qiTaDongJie}）`,
          xinYuE: chiYou,
        };
      }

      // 5. 扣款 + 写账本 + 更新拍品
      cunDang[zhi] = chiYou - jiuDongJie - chuJia + jiuDongJie; // 旧冻结随扣款合并：净扣 chuJia
      cunDang[zhi] = chiYou - chuJia;
      await tx.yongHu.update({
        where: { daoHao: huiHua.daoHao },
        data: { cunDang: cunDangShuRu(cunDang) },
      });

      for (const jiu of jiuChuJia) {
        await tx.baoHuangTianChuJia.update({
          where: { id: jiu.id },
          data: { zhuangTai: "REFUNDED" },
        });
      }

      const xinShen = await tx.baoHuangTianChuJia.create({
        data: {
          shangPinId,
          chuJiaZheBianHao: huiHua.daoHao,
          jinE: chuJia,
          huoBiLeiXing: pin.huo_bi,
          zhuangTai: "FROZEN",
        },
      });

      const xinDaiHao = shengChengDaiHao(Number(cunDang.zhuanShu) || 1);
      await tx.baoHuangTianShangPin.update({
        where: { id: shangPinId },
        data: {
          dangQianZuiGaoChuJia: chuJia,
          chuJiaZheDaiHao: xinDaiHao,
        },
      });

      return {
        ok: true,
        msg: `已匿名出价 ${chuJia} ${pin.huo_bi}（代号：${xinDaiHao}），冻结 ${chuJia}。`,
        xinYuE: Number(cunDang[zhi]),
        chuJiaId: xinShen.id,
      };
    });

    return NextResponse.json(jieGuo, { status: jieGuo.ok ? 200 : 400 });
  } catch (e) {
    if (e instanceof ShuJuKuWeiPeiZhiError) {
      return NextResponse.json({ code: "NO_DB", error: e.message }, { status: 503 });
    }
    console.error("[auction/chu-jia]", e);
    return NextResponse.json({ error: "宝黄天神识紊乱，出价失败。" }, { status: 500 });
  }
}
