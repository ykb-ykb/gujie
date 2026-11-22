import { NextResponse } from "next/server";
import { duHuiHua } from "@/lib/huiHua";
import { quPrisma, shuJuKuJiuXu, ShuJuKuWeiPeiZhiError } from "@/lib/db";
import { guoLvMinGanCi } from "@/lib/minGanCiGuoLv";

/**
 * 仙网论道 · 帖子回复
 * GET  /api/lun-dao/[id]/hui-fu  回复列表（时间正序）
 * POST /api/lun-dao/[id]/hui-fu  回复（须登录，同时自增回复数）
 */

/** 单帖楼层上限 */
const ZUI_DUO_HUI_FU = 500;
/** 同一道号回复冷却（毫秒） */
const HUI_FU_LENG_QUE_MIAO = 10_000;
const zuiJinHuiFuShiJian = new Map<string, number>();

function weiPeiZhi() {
  return NextResponse.json(
    { code: "NO_DB", error: "天机未通：数据库尚未配置。" },
    { status: 503 }
  );
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!shuJuKuJiuXu()) return weiPeiZhi();

  const { id } = await params;
  if (!id) {
    return NextResponse.json({ error: "缺少帖子标识。" }, { status: 400 });
  }

  try {
    const lieBiao = await quPrisma().lunDaoHuiFu.findMany({
      where: { tieId: id },
      orderBy: { chuangJianShiJian: "asc" },
      take: 200,
    });
    return NextResponse.json(
      lieBiao.map((huiFu) => ({
        id: huiFu.id,
        tieId: huiFu.tieId,
        daoHao: huiFu.daoHao,
        neiRong: huiFu.neiRong,
        chuangJianShiJian: huiFu.chuangJianShiJian,
      }))
    );
  } catch (e) {
    if (e instanceof ShuJuKuWeiPeiZhiError) {
      return NextResponse.json({ code: "NO_DB", error: e.message }, { status: 503 });
    }
    console.error("[lun-dao/hui-fu GET]", e);
    return NextResponse.json({ error: "仙网紊乱，回复拉取失败。" }, { status: 500 });
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!shuJuKuJiuXu()) return weiPeiZhi();

  const huiHua = await duHuiHua();
  if (!huiHua) {
    return NextResponse.json({ error: "尚未接入仙网，无法回复。" }, { status: 401 });
  }

  const { id } = await params;
  if (!id) {
    return NextResponse.json({ error: "缺少帖子标识。" }, { status: 400 });
  }

  let tiWen: unknown;
  try {
    tiWen = await request.json();
  } catch {
    return NextResponse.json({ error: "请求体非合法 JSON。" }, { status: 400 });
  }
  const neiRong = (tiWen as { neiRong?: unknown } | null)?.neiRong;
  if (typeof neiRong !== "string" || !neiRong.trim()) {
    return NextResponse.json({ error: "回复内容不得为空。" }, { status: 400 });
  }
  if (neiRong.trim().length > 2000) {
    return NextResponse.json({ error: "回复不得逾 2000 字。" }, { status: 400 });
  }

  const minGan = guoLvMinGanCi(neiRong);
  if (!minGan.tongGuo) {
    return NextResponse.json({ error: minGan.tiShi }, { status: 400 });
  }

  try {
    const prisma = quPrisma();
    const tie = await prisma.lunDaoTie.findUnique({ where: { id } });
    if (!tie) {
      return NextResponse.json({ error: "此帖已不存于仙网。" }, { status: 404 });
    }

    // 单帖楼层上限，避免单帖无限膨胀
    if (tie.huiFuShu >= ZUI_DUO_HUI_FU) {
      return NextResponse.json(
        { error: "此楼已满，另开新帖再论。" },
        { status: 409 }
      );
    }

    // 同一道号 10 秒内只能落笔一次（单实例内存冷却，重启即清）
    const shangCi = zuiJinHuiFuShiJian.get(huiHua.daoHao);
    const xianZai = Date.now();
    if (shangCi && xianZai - shangCi < HUI_FU_LENG_QUE_MIAO) {
      return NextResponse.json(
        { error: "落笔太急，稍候再回复。" },
        { status: 429 }
      );
    }

    const huiFu = await prisma.$transaction(async (tx) => {
      const xinHuiFu = await tx.lunDaoHuiFu.create({
        data: {
          tieId: id,
          daoHao: huiHua.daoHao,
          neiRong: neiRong.trim(),
        },
      });
      const gengXin = await tx.lunDaoTie.update({
        where: { id },
        data: {
          huiFuShu: { increment: 1 },
          zuiHouHuiFuShiJian: xinHuiFu.chuangJianShiJian,
        },
      });
      return { xinHuiFu, huiFuShu: gengXin.huiFuShu };
    });

    zuiJinHuiFuShiJian.set(huiHua.daoHao, xianZai);

    return NextResponse.json({
      ok: true,
      huiFu: {
        id: huiFu.xinHuiFu.id,
        tieId: huiFu.xinHuiFu.tieId,
        daoHao: huiFu.xinHuiFu.daoHao,
        neiRong: huiFu.xinHuiFu.neiRong,
        chuangJianShiJian: huiFu.xinHuiFu.chuangJianShiJian,
      },
      huiFuShu: huiFu.huiFuShu,
    });
  } catch (e) {
    if (e instanceof ShuJuKuWeiPeiZhiError) {
      return NextResponse.json({ code: "NO_DB", error: e.message }, { status: 503 });
    }
    console.error("[lun-dao/hui-fu POST]", e);
    return NextResponse.json({ error: "仙网紊乱，回复失败。" }, { status: 500 });
  }
}
