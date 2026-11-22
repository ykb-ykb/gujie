import { NextResponse } from "next/server";
import { quPrisma, shuJuKuJiuXu } from "@/lib/db";
import { duHuiHua } from "@/lib/huiHua";
import { jieXiGuanLiYuan } from "@/lib/guanLiYuan";
import { jiLuHuoYue } from "@/lib/huoYue";

/**
 * 当前登录者
 * GET /api/auth/me
 * 返回 { ok, daoHao, cunDang, gongXun, banBen }；未登录 401，未配库 503。
 * 客户端水合后据此恢复会话与云端存档，是修复「刷新即掉线」的核心接口。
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
    if (yongHu.fengJin) {
      const yuanYin = yongHu.fengJinYuanYin ? `：${yongHu.fengJinYuanYin}` : "";
      return NextResponse.json(
        { code: "FENG_JIN", error: `此仙籍已遭天谴，暂不可接入${yuanYin}` },
        { status: 403 }
      );
    }
    await jiLuHuoYue(prisma, yongHu);

    const shenFen = await jieXiGuanLiYuan(yongHu.daoHao);

    return NextResponse.json({
      ok: true,
      daoHao: yongHu.daoHao,
      cunDang: yongHu.cunDang,
      gongXun: yongHu.gongXun,
      banBen: yongHu.banBen,
      shiGuanLiYuan: shenFen.shiGuanLiYuan,
      quanXian: shenFen.quanXian,
    });
  } catch (e) {
    console.error("[auth/me]", e);
    return NextResponse.json({ error: "仙网紊乱。" }, { status: 500 });
  }
}
