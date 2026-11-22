import { NextResponse } from "next/server";
import { quPrisma } from "@/lib/db";
import { jiaoYanGuanLiYuan } from "@/lib/guanLiYuan";
import { dangRiShangHai, zuiJinRiQi } from "@/lib/huoYue";

/**
 * 天意统计（只读）
 * GET /api/tian-yi/tong-ji
 * 需管理员会话；未配库 503、未登录 401、非管理员 403。
 */
export async function GET() {
  const shouWei = await jiaoYanGuanLiYuan();
  if (!shouWei.ok) return shouWei.xiangYing;

  try {
    const prisma = quPrisma();
    const qiTianQian = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const qiRi = zuiJinRiQi(7);

    const [
      xianJiShu,
      xinJinShu,
      gongGaoShu,
      gongFengBiShu,
      gongFengHeJi,
      fengJinShu,
      huoYueFenZu,
      zuiJinXianJi,
    ] = await Promise.all([
      prisma.yongHu.count(),
      prisma.yongHu.count({ where: { createdAt: { gte: qiTianQian } } }),
      prisma.tianYiGongGao.count({ where: { yiFaBu: true } }),
      prisma.xiangHuoGongFeng.count(),
      prisma.xiangHuoGongFeng.aggregate({
        _sum: { jinE: true, yuanLi: true },
      }),
      prisma.yongHu.count({ where: { fengJin: true } }),
      prisma.huoYueRiZhi.groupBy({
        by: ["riQi"],
        where: { riQi: { in: qiRi } },
        _count: { _all: true },
      }),
      prisma.yongHu.findMany({
        orderBy: { createdAt: "desc" },
        take: 10,
        select: { daoHao: true, createdAt: true },
      }),
    ]);

    const huoYueJi = new Map(huoYueFenZu.map((x) => [x.riQi, x._count._all]));
    const qiRiQuShi = qiRi.map((riQi) => ({ riQi, renShu: huoYueJi.get(riQi) ?? 0 }));
    const jinTian = dangRiShangHai();
    const zuoTian = dangRiShangHai(Date.now() - 24 * 60 * 60 * 1000);

    return NextResponse.json({
      ok: true,
      shenFen: { daoHao: shouWei.daoHao, quanXian: shouWei.quanXian },
      tongJi: {
        xianJiShu,
        xinJinShu,
        gongGaoShu,
        gongFengBiShu,
        gongFengJinE: gongFengHeJi._sum.jinE ?? 0,
        gongFengYuanLi: gongFengHeJi._sum.yuanLi ?? 0,
        fengJinShu,
        jinRiHuoYue: huoYueJi.get(jinTian) ?? 0,
        zuoRiHuoYue: huoYueJi.get(zuoTian) ?? 0,
      },
      qiRiQuShi,
      zuiJinXianJi: zuiJinXianJi.map((y) => ({
        daoHao: y.daoHao,
        createdAt: y.createdAt.toISOString(),
      })),
    });
  } catch (e) {
    console.error("[tian-yi/tong-ji]", e);
    return NextResponse.json({ error: "天机紊乱，统计失败。" }, { status: 500 });
  }
}
