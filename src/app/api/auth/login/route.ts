import { NextResponse } from "next/server";
import { quPrisma, shuJuKuJiuXu, ShuJuKuWeiPeiZhiError } from "@/lib/db";
import { jiaoYanMiYao } from "@/lib/miMa";
import { sheZhiHuiHua } from "@/lib/huiHua";
import { jieXiGuanLiYuan } from "@/lib/guanLiYuan";
import { jiLuHuoYue } from "@/lib/huoYue";

/**
 * 登录：接入仙网
 * POST /api/auth/login
 * body: { daoHao, miYao }
 * 返回：{ ok, daoHao, cunDang, gongXun }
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

  const { daoHao, miYao } = (tiWen ?? {}) as {
    daoHao?: unknown;
    miYao?: unknown;
  };

  if (typeof daoHao !== "string" || !daoHao.trim()) {
    return NextResponse.json({ error: "请输入仙网道号。" }, { status: 400 });
  }
  if (typeof miYao !== "string" || !miYao) {
    return NextResponse.json({ error: "请输入仙元密钥。" }, { status: 400 });
  }

  try {
    const prisma = quPrisma();
    const yongHu = await prisma.yongHu.findUnique({
      where: { daoHao: daoHao.trim() },
    });

    if (!yongHu) {
      return NextResponse.json({ error: "仙网无此道号。" }, { status: 401 });
    }
    if (!jiaoYanMiYao(miYao, yongHu.miYaoHash)) {
      return NextResponse.json({ error: "仙元密钥错误。" }, { status: 401 });
    }

    // 封禁账号不得接入；密码校验后再提示，避免向旁人泄露封禁状态
    if (yongHu.fengJin) {
      const yuanYin = yongHu.fengJinYuanYin ? `：${yongHu.fengJinYuanYin}` : "";
      return NextResponse.json(
        { code: "FENG_JIN", error: `此仙籍已遭天谴，暂不可接入${yuanYin}` },
        { status: 403 }
      );
    }

    await sheZhiHuiHua(yongHu.daoHao);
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
      msg: "接入仙网成功",
    });
  } catch (e) {
    if (e instanceof ShuJuKuWeiPeiZhiError) {
      return NextResponse.json({ code: "NO_DB", error: e.message }, { status: 503 });
    }
    console.error("[auth/login]", e);
    return NextResponse.json({ error: "仙网紊乱，接入失败。" }, { status: 500 });
  }
}
