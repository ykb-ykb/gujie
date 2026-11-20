import { NextResponse } from "next/server";
import { quPrisma, shuJuKuJiuXu } from "@/lib/db";
import { duHuiHua } from "@/lib/huiHua";

/**
 * 修士存档上云
 * GET  /api/cun-dang  → 取当前存档
 * PUT  /api/cun-dang  → 覆盖存档（body: { cunDang, gongXun? }）
 */

function weiPeiZhi() {
  return NextResponse.json(
    { code: "NO_DB", error: "天机未通：数据库尚未配置。" },
    { status: 503 }
  );
}

export async function GET() {
  if (!shuJuKuJiuXu()) return weiPeiZhi();
  const huiHua = await duHuiHua();
  if (!huiHua) {
    return NextResponse.json({ error: "未接入仙网。" }, { status: 401 });
  }
  try {
    const prisma = quPrisma();
    const yongHu = await prisma.yongHu.findUnique({
      where: { daoHao: huiHua.daoHao },
      select: { cunDang: true, gongXun: true, updatedAt: true },
    });
    if (!yongHu) {
      return NextResponse.json({ error: "仙籍已注销。" }, { status: 401 });
    }
    return NextResponse.json({
      ok: true,
      cunDang: yongHu.cunDang,
      gongXun: yongHu.gongXun,
      updatedAt: yongHu.updatedAt,
    });
  } catch (e) {
    console.error("[cun-dang GET]", e);
    return NextResponse.json({ error: "存档读取失败。" }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  if (!shuJuKuJiuXu()) return weiPeiZhi();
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

  const { cunDang, gongXun } = (tiWen ?? {}) as {
    cunDang?: unknown;
    gongXun?: unknown;
  };

  if (!cunDang || typeof cunDang !== "object") {
    return NextResponse.json({ error: "存档内容缺失。" }, { status: 400 });
  }

  try {
    const prisma = quPrisma();
    await prisma.yongHu.update({
      where: { daoHao: huiHua.daoHao },
      data: {
        cunDang: cunDang as object,
        ...(gongXun && typeof gongXun === "object"
          ? { gongXun: gongXun as object }
          : {}),
      },
    });
    return NextResponse.json({ ok: true, msg: "存档已封存" });
  } catch (e) {
    console.error("[cun-dang PUT]", e);
    return NextResponse.json({ error: "存档写入失败。" }, { status: 500 });
  }
}
