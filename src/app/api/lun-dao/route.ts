import { NextResponse } from "next/server";
import { duHuiHua } from "@/lib/huiHua";
import { quPrisma, shuJuKuJiuXu, ShuJuKuWeiPeiZhiError } from "@/lib/db";
import { guoLvMinGanCi } from "@/lib/minGanCiGuoLv";

/**
 * 仙网论道 · 帖文
 * GET  /api/lun-dao?fenQu=论道台  帖子列表（时间倒序，最多 50 条）
 * POST /api/lun-dao               发帖（须登录）
 *
 * 未配置数据库时返回 503 + code=NO_DB，前端回落到本地列表。
 */

function weiPeiZhi() {
  return NextResponse.json(
    { code: "NO_DB", error: "天机未通：数据库尚未配置。" },
    { status: 503 }
  );
}

export async function GET(request: Request) {
  if (!shuJuKuJiuXu()) return weiPeiZhi();

  const fenQu = new URL(request.url).searchParams.get("fenQu")?.trim() ?? "";

  try {
    const huiHua = await duHuiHua();
    const lieBiao = await quPrisma().lunDaoTie.findMany({
      where: fenQu ? { fenQu } : undefined,
      orderBy: { chuangJianShiJian: "desc" },
      take: 50,
    });
    return NextResponse.json(
      lieBiao.map((tie) => ({
        id: tie.id,
        daoHao: tie.daoHao,
        biaoTi: tie.biaoTi,
        neiRong: tie.neiRong,
        fenQu: tie.fenQu,
        dianZanShu: tie.dianZanShu,
        huiFuShu: tie.huiFuShu,
        chuangJianShiJian: tie.chuangJianShiJian,
        zuiHouHuiFuShiJian: tie.zuiHouHuiFuShiJian,
        shiBenRen: Boolean(huiHua && huiHua.daoHao === tie.daoHao),
      }))
    );
  } catch (e) {
    if (e instanceof ShuJuKuWeiPeiZhiError) {
      return NextResponse.json({ code: "NO_DB", error: e.message }, { status: 503 });
    }
    console.error("[lun-dao GET]", e);
    return NextResponse.json({ error: "仙网紊乱，论道帖拉取失败。" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  if (!shuJuKuJiuXu()) return weiPeiZhi();

  const huiHua = await duHuiHua();
  if (!huiHua) {
    return NextResponse.json({ error: "尚未接入仙网，无法发帖。" }, { status: 401 });
  }

  let tiWen: unknown;
  try {
    tiWen = await request.json();
  } catch {
    return NextResponse.json({ error: "请求体非合法 JSON。" }, { status: 400 });
  }
  const { biaoTi, neiRong, fenQu } = (tiWen ?? {}) as {
    biaoTi?: unknown;
    neiRong?: unknown;
    fenQu?: unknown;
  };

  if (typeof biaoTi !== "string" || !biaoTi.trim()) {
    return NextResponse.json({ error: "标题不得为空。" }, { status: 400 });
  }
  if (biaoTi.trim().length > 60) {
    return NextResponse.json({ error: "标题不得逾 60 字。" }, { status: 400 });
  }
  if (typeof neiRong !== "string" || !neiRong.trim()) {
    return NextResponse.json({ error: "正文不得为空。" }, { status: 400 });
  }
  if (neiRong.trim().length > 2000) {
    return NextResponse.json({ error: "正文不得逾 2000 字。" }, { status: 400 });
  }
  const quYu = typeof fenQu === "string" && fenQu.trim() ? fenQu.trim() : "杂谈";
  if (quYu.length > 20) {
    return NextResponse.json({ error: "板块名非法。" }, { status: 400 });
  }

  const minGan = guoLvMinGanCi(`${biaoTi}${neiRong}`);
  if (!minGan.tongGuo) {
    return NextResponse.json({ error: minGan.tiShi }, { status: 400 });
  }

  try {
    const tie = await quPrisma().lunDaoTie.create({
      data: {
        daoHao: huiHua.daoHao,
        biaoTi: biaoTi.trim(),
        neiRong: neiRong.trim(),
        fenQu: quYu,
      },
    });
    return NextResponse.json({
      ok: true,
      tie: {
        id: tie.id,
        daoHao: tie.daoHao,
        biaoTi: tie.biaoTi,
        neiRong: tie.neiRong,
        fenQu: tie.fenQu,
        dianZanShu: tie.dianZanShu,
        huiFuShu: tie.huiFuShu,
        chuangJianShiJian: tie.chuangJianShiJian,
        zuiHouHuiFuShiJian: tie.zuiHouHuiFuShiJian,
        shiBenRen: true,
      },
    });
  } catch (e) {
    if (e instanceof ShuJuKuWeiPeiZhiError) {
      return NextResponse.json({ code: "NO_DB", error: e.message }, { status: 503 });
    }
    console.error("[lun-dao POST]", e);
    return NextResponse.json({ error: "仙网紊乱，发帖失败。" }, { status: 500 });
  }
}
