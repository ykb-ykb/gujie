import { NextResponse } from "next/server";
import { duHuiHua } from "@/lib/huiHua";
import { quPrisma, shuJuKuJiuXu, ShuJuKuWeiPeiZhiError } from "@/lib/db";

/**
 * 仙网论道 · 打赏
 * POST /api/lun-dao/[id]/da-shang  打赏元石（须登录，记录流水并累计赏额）
 * 元石扣减在客户端存档完成，此接口只负责记账。
 */

const KE_SHANG_E = [10, 50, 100, 500];

function weiPeiZhi() {
  return NextResponse.json(
    { code: "NO_DB", error: "天机未通：数据库尚未配置。" },
    { status: 503 }
  );
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!shuJuKuJiuXu()) return weiPeiZhi();

  const huiHua = await duHuiHua();
  if (!huiHua) {
    return NextResponse.json({ error: "尚未接入仙网，无法打赏。" }, { status: 401 });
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
  const jinE = (tiWen as { jinE?: unknown } | null)?.jinE;
  if (typeof jinE !== "number" || !KE_SHANG_E.includes(jinE)) {
    return NextResponse.json({ error: "赏额不合仙网规矩。" }, { status: 400 });
  }

  try {
    const prisma = quPrisma();
    const tie = await prisma.lunDaoTie.findUnique({ where: { id } });
    if (!tie) {
      return NextResponse.json({ error: "此帖已不存于仙网。" }, { status: 404 });
    }

    const jieGuo = await prisma.$transaction(async (tx) => {
      await tx.lunDaoDaShang.create({
        data: { tieId: id, daoHao: huiHua.daoHao, jinE },
      });
      return tx.lunDaoTie.update({
        where: { id },
        data: { daShangZongE: { increment: jinE } },
      });
    });

    return NextResponse.json({
      ok: true,
      msg: `已赏 ${jinE} 元石。`,
      daShangZongE: jieGuo.daShangZongE,
    });
  } catch (e) {
    if (e instanceof ShuJuKuWeiPeiZhiError) {
      return NextResponse.json({ code: "NO_DB", error: e.message }, { status: 503 });
    }
    console.error("[lun-dao/da-shang POST]", e);
    return NextResponse.json({ error: "仙网紊乱，打赏未成。" }, { status: 500 });
  }
}
