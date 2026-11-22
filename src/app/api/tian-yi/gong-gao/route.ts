import { NextResponse } from "next/server";
import { quPrisma, shuJuKuJiuXu } from "@/lib/db";
import { jiaoYanGuanLiYuan } from "@/lib/guanLiYuan";

/**
 * 天意公告
 * GET  /api/tian-yi/gong-gao  已发布公告（最新 20 条，全服可读）
 * POST /api/tian-yi/gong-gao  发布公告，须天意身份且 erCiQueRen=true
 *
 * 原著设定：天意公告一经发布不可撤回，故不提供修改与删除接口。
 */

export async function GET() {
  if (!shuJuKuJiuXu()) {
    return NextResponse.json(
      { code: "NO_DB", error: "天机未通：数据库尚未配置。" },
      { status: 503 }
    );
  }

  try {
    const prisma = quPrisma();
    const lieBiao = await prisma.tianYiGongGao.findMany({
      where: { yiFaBu: true },
      orderBy: { createdAt: "desc" },
      take: 20,
      select: {
        id: true,
        tianYiId: true,
        tianYiGongGao: true,
        faBuShiJian: true,
      },
    });
    return NextResponse.json({ ok: true, gongGao: lieBiao });
  } catch (e) {
    console.error("[tian-yi/gong-gao GET]", e);
    return NextResponse.json({ error: "天机紊乱，公告读取失败。" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const shouWei = await jiaoYanGuanLiYuan();
  if (!shouWei.ok) return shouWei.xiangYing;

  let tiWen: unknown;
  try {
    tiWen = await request.json();
  } catch {
    return NextResponse.json({ error: "请求体非合法 JSON。" }, { status: 400 });
  }

  const { neiRong, erCiQueRen } = (tiWen ?? {}) as {
    neiRong?: unknown;
    erCiQueRen?: unknown;
  };

  if (typeof neiRong !== "string" || !neiRong.trim()) {
    return NextResponse.json({ error: "公告内容不能为空。" }, { status: 400 });
  }
  const zhengWen = neiRong.trim();
  if (zhengWen.length > 500) {
    return NextResponse.json({ error: "公告内容不得超过 500 字。" }, { status: 400 });
  }
  if (erCiQueRen !== true) {
    return NextResponse.json(
      { error: "天意公告一经发布不可撤回，请二次确认。" },
      { status: 400 }
    );
  }

  try {
    const prisma = quPrisma();
    const xin = await prisma.tianYiGongGao.create({
      data: {
        id: `gg-${Date.now()}`,
        tianYiId: shouWei.daoHao,
        tianYiGongGao: zhengWen,
        faBuShiJian: new Date().toISOString(),
        yiFaBu: true,
        yiErCiQueRen: true,
      },
      select: {
        id: true,
        tianYiId: true,
        tianYiGongGao: true,
        faBuShiJian: true,
      },
    });
    return NextResponse.json({ ok: true, gongGao: xin });
  } catch (e) {
    console.error("[tian-yi/gong-gao POST]", e);
    return NextResponse.json({ error: "天机紊乱，公告发布失败。" }, { status: 500 });
  }
}
