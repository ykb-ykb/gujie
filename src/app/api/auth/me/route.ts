import { NextResponse } from "next/server";
import { quPrisma, shuJuKuJiuXu } from "@/lib/db";
import { duHuiHua } from "@/lib/huiHua";

/**
 * 当前登录者
 * GET /api/auth/me
 * 返回 { ok, daoHao, cunDang, gongXun }；未登录 401，未配库 503。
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
    const yongHu = await prisma.yongHu.findUnique({
      where: { daoHao: huiHua.daoHao },
    });
    if (!yongHu) {
      return NextResponse.json({ error: "仙籍已注销。" }, { status: 401 });
    }
    return NextResponse.json({
      ok: true,
      daoHao: yongHu.daoHao,
      cunDang: yongHu.cunDang,
      gongXun: yongHu.gongXun,
    });
  } catch (e) {
    console.error("[auth/me]", e);
    return NextResponse.json({ error: "仙网紊乱。" }, { status: 500 });
  }
}
