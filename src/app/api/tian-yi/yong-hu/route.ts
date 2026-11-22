import { NextResponse } from "next/server";
import { quPrisma } from "@/lib/db";
import { jiaoYanGuanLiYuan } from "@/lib/guanLiYuan";

/**
 * 仙籍管理（管理员）
 * GET   /api/tian-yi/yong-hu?keyword=&page=  分页检索仙籍
 * PATCH /api/tian-yi/yong-hu                 封禁 / 解封
 *
 * 约束：不能处置自己，也不能处置任何天意账号。
 */

const MEI_YE = 20;

export async function GET(request: Request) {
  const shouWei = await jiaoYanGuanLiYuan();
  if (!shouWei.ok) return shouWei.xiangYing;

  const url = new URL(request.url);
  const guanJianCi = (url.searchParams.get("keyword") ?? "").trim();
  const yeMa = Math.max(1, Number(url.searchParams.get("page")) || 1);

  try {
    const prisma = quPrisma();
    const where = guanJianCi ? { daoHao: { contains: guanJianCi } } : {};

    const [zongShu, lieBiao, tianYiLieBiao] = await Promise.all([
      prisma.yongHu.count({ where }),
      prisma.yongHu.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (yeMa - 1) * MEI_YE,
        take: MEI_YE,
        select: {
          daoHao: true,
          createdAt: true,
          zuiHouHuoYue: true,
          laiYuan: true,
          qianYiShiJian: true,
          fengJin: true,
          fengJinYuanYin: true,
          fengJinShiJian: true,
        },
      }),
      prisma.tianYi.findMany({ select: { tianYiId: true } }),
    ]);

    const tianYiJi = new Set(tianYiLieBiao.map((t) => t.tianYiId));

    return NextResponse.json({
      ok: true,
      zongShu,
      yeMa,
      yeShu: Math.max(1, Math.ceil(zongShu / MEI_YE)),
      lieBiao: lieBiao.map((y) => ({
        daoHao: y.daoHao,
        createdAt: y.createdAt.toISOString(),
        zuiHouHuoYue: y.zuiHouHuoYue ? y.zuiHouHuoYue.toISOString() : null,
        laiYuan: y.laiYuan,
        qianYiShiJian: y.qianYiShiJian ? y.qianYiShiJian.toISOString() : null,
        fengJin: y.fengJin,
        fengJinYuanYin: y.fengJinYuanYin,
        fengJinShiJian: y.fengJinShiJian ? y.fengJinShiJian.toISOString() : null,
        shiTianYi: tianYiJi.has(y.daoHao),
      })),
    });
  } catch (e) {
    console.error("[tian-yi/yong-hu GET]", e);
    return NextResponse.json({ error: "天机紊乱，仙籍读取失败。" }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const shouWei = await jiaoYanGuanLiYuan();
  if (!shouWei.ok) return shouWei.xiangYing;

  let tiWen: unknown;
  try {
    tiWen = await request.json();
  } catch {
    return NextResponse.json({ error: "请求体非合法 JSON。" }, { status: 400 });
  }

  const { daoHao, fengJin, yuanYin } = (tiWen ?? {}) as {
    daoHao?: unknown;
    fengJin?: unknown;
    yuanYin?: unknown;
  };

  if (typeof daoHao !== "string" || !daoHao.trim()) {
    return NextResponse.json({ error: "缺少仙籍道号。" }, { status: 400 });
  }
  if (typeof fengJin !== "boolean") {
    return NextResponse.json({ error: "封禁状态不合法。" }, { status: 400 });
  }

  const ming = daoHao.trim();
  if (ming === shouWei.daoHao) {
    return NextResponse.json({ error: "天意不可自罚。" }, { status: 400 });
  }

  let yuanYinWen: string | null = null;
  if (fengJin) {
    if (typeof yuanYin !== "string" || yuanYin.trim().length < 2) {
      return NextResponse.json({ error: "封禁须注明原因（至少 2 字）。" }, { status: 400 });
    }
    yuanYinWen = yuanYin.trim().slice(0, 100);
  }

  try {
    const prisma = quPrisma();
    const [yongHu, tianYi] = await Promise.all([
      prisma.yongHu.findUnique({ where: { daoHao: ming }, select: { daoHao: true } }),
      prisma.tianYi.findUnique({ where: { tianYiId: ming }, select: { tianYiId: true } }),
    ]);

    if (!yongHu) {
      return NextResponse.json({ error: "仙网无此道号。" }, { status: 404 });
    }
    if (tianYi) {
      return NextResponse.json({ error: "天意之身不可处置。" }, { status: 400 });
    }

    const gengXin = await prisma.yongHu.update({
      where: { daoHao: ming },
      data: {
        fengJin,
        fengJinYuanYin: fengJin ? yuanYinWen : null,
        fengJinShiJian: fengJin ? new Date() : null,
      },
      select: {
        daoHao: true,
        fengJin: true,
        fengJinYuanYin: true,
        fengJinShiJian: true,
      },
    });

    return NextResponse.json({
      ok: true,
      xianJi: {
        ...gengXin,
        fengJinShiJian: gengXin.fengJinShiJian
          ? gengXin.fengJinShiJian.toISOString()
          : null,
      },
    });
  } catch (e) {
    console.error("[tian-yi/yong-hu PATCH]", e);
    return NextResponse.json({ error: "天机紊乱，封禁失败。" }, { status: 500 });
  }
}
