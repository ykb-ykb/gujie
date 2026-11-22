import { NextResponse } from "next/server";
import { quPrisma, shuJuKuJiuXu, ShuJuKuWeiPeiZhiError } from "@/lib/db";
import { haXiMiYao } from "@/lib/miMa";
import { sheZhiHuiHua } from "@/lib/huiHua";
import { jieXiGuanLiYuan } from "@/lib/guanLiYuan";

/**
 * 注册：录入仙籍
 * POST /api/auth/register
 * body: { daoHao, miYao, cunDang }
 *
 * 未配置数据库时返回 503 + code=NO_DB，前端据此回落到本地存档模式。
 */

export async function POST(request: Request) {
  if (!shuJuKuJiuXu()) {
    return NextResponse.json(
      { code: "NO_DB", error: "天机未通：数据库尚未配置。" },
      { status: 503 }
    );
  }

  let tiWen: unknown;
  try {
    tiWen = await request.json();
  } catch {
    return NextResponse.json({ error: "请求体非合法 JSON。" }, { status: 400 });
  }

  const { daoHao, miYao, cunDang } = (tiWen ?? {}) as {
    daoHao?: unknown;
    miYao?: unknown;
    cunDang?: unknown;
  };

  if (typeof daoHao !== "string" || !daoHao.trim()) {
    return NextResponse.json({ error: "仙网道号不能为空。" }, { status: 400 });
  }
  if (typeof miYao !== "string" || miYao.length < 8) {
    return NextResponse.json({ error: "仙元密钥至少 8 位。" }, { status: 400 });
  }
  if (!cunDang || typeof cunDang !== "object") {
    return NextResponse.json({ error: "仙籍存档缺失。" }, { status: 400 });
  }

  const ming = daoHao.trim();

  try {
    const prisma = quPrisma();
    const yiYou = await prisma.yongHu.findUnique({ where: { daoHao: ming } });
    if (yiYou) {
      return NextResponse.json({ error: "此仙网道号已被占用。" }, { status: 409 });
    }

    const yongHu = await prisma.yongHu.create({
      data: {
        daoHao: ming,
        miYaoHash: haXiMiYao(miYao),
        cunDang: cunDang as object,
        gongXun: { zhi: 0, dengJi: "新晋" },
        laiYuan: "ZI_ZHU_ZHU_CE",
      },
    });

    await sheZhiHuiHua(yongHu.daoHao);

    const shenFen = await jieXiGuanLiYuan(yongHu.daoHao);

    return NextResponse.json({
      ok: true,
      daoHao: yongHu.daoHao,
      banBen: yongHu.banBen,
      shiGuanLiYuan: shenFen.shiGuanLiYuan,
      quanXian: shenFen.quanXian,
      msg: "仙籍录入成功，已接入仙网",
    });
  } catch (e) {
    if (e instanceof ShuJuKuWeiPeiZhiError) {
      return NextResponse.json({ code: "NO_DB", error: e.message }, { status: 503 });
    }
    console.error("[auth/register]", e);
    return NextResponse.json({ error: "仙网紊乱，录入失败。" }, { status: 500 });
  }
}
