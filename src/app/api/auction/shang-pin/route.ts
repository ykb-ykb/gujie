import { NextResponse } from "next/server";
import { quPrisma, shuJuKuJiuXu, ShuJuKuWeiPeiZhiError } from "@/lib/db";
import { duHuiHua } from "@/lib/huiHua";
import { jieSuanGuoQiPaiPin } from "@/lib/paiMaiFuWu";

/**
 * 宝黄天拍品列表（服务端为唯一事实来源）
 * GET /api/auction/shang-pin
 * 每次拉取先结算全部过期拍品，再返回 OPEN 列表与「我的冻结/出价」。
 */
export async function GET() {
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
  try {
    const prisma = quPrisma();
    await jieSuanGuoQiPaiPin(prisma);

    const lieBiao = await prisma.baoHuangTianShangPin.findMany({
      where: { zhuangTai: "OPEN" },
      orderBy: { createdAt: "desc" },
      take: 200,
    });

    const woDe = await prisma.baoHuangTianChuJia.findMany({
      where: { chuJiaZheBianHao: huiHua.daoHao, zhuangTai: { in: ["FROZEN", "SETTLED"] } },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      ok: true,
      shangPinList: lieBiao.map((p) => ({
        id: p.id,
        mingCheng: p.mingCheng,
        leiXing: p.leiXing,
        qiPaiJia: p.qiPaiJia,
        dangQianZuiGaoChuJia: p.dangQianZuiGaoChuJia,
        huoBiLeiXing: p.huoBiLeiXing,
        chuJiaZheDaiHao: p.chuJiaZheDaiHao,
        daoJiShi: Math.max(
          0,
          Math.floor((p.jieShuShiJian.getTime() - Date.now()) / 1000)
        ),
        miaoShu: p.miaoShu ?? "",
        laiYuanQuYu: p.laiYuanQuYu,
        liuPai: p.liuPai ?? undefined,
        shiFouXianGu: p.shiFouXianGu,
        qingBaoKeXinDu: p.qingBaoKeXinDu ?? undefined,
        sheJiGuXianDaiHao: p.sheJiGuXianDaiHao ?? undefined,
        guChongId: p.guChongId ?? undefined,
      })),
      woDeChuJia: woDe.map((c) => ({
        shangPinId: c.shangPinId,
        jinE: c.jinE,
        huoBiLeiXing: c.huoBiLeiXing,
        zhuangTai: c.zhuangTai,
      })),
      fuDongZongE: woDe
        .filter((c) => c.zhuangTai === "FROZEN")
        .reduce((acc, c) => acc + c.jinE, 0),
    });
  } catch (e) {
    if (e instanceof ShuJuKuWeiPeiZhiError) {
      return NextResponse.json({ code: "NO_DB", error: e.message }, { status: 503 });
    }
    console.error("[auction/shang-pin]", e);
    return NextResponse.json({ error: "宝黄天神识波动，列表拉取失败。" }, { status: 500 });
  }
}
