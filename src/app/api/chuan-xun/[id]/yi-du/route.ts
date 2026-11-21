import { NextResponse } from "next/server";
import { duHuiHua } from "@/lib/huiHua";
import { quPrisma, shuJuKuJiuXu, ShuJuKuWeiPeiZhiError } from "@/lib/db";

/**
 * 传讯蛊 · 标记已读
 * PATCH /api/chuan-xun/[id]/yi-du
 * 仅收件人本人可把自己的私信置为已读。
 */

export async function PATCH(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!shuJuKuJiuXu()) {
    return NextResponse.json(
      { code: "NO_DB", error: "天机未通：数据库尚未配置。" },
      { status: 503 }
    );
  }

  const huiHua = await duHuiHua();
  if (!huiHua) {
    return NextResponse.json({ error: "尚未接入仙网。" }, { status: 401 });
  }

  const { id } = await params;
  if (!id) {
    return NextResponse.json({ error: "缺少传讯标识。" }, { status: 400 });
  }

  try {
    const prisma = quPrisma();
    const xiaoXi = await prisma.chuanXunXiaoXi.findUnique({ where: { id } });
    if (!xiaoXi) {
      return NextResponse.json({ error: "此讯已不存于仙网。" }, { status: 404 });
    }
    if (xiaoXi.jieShouZhe !== huiHua.daoHao) {
      return NextResponse.json({ error: "此讯非你收件。" }, { status: 403 });
    }

    const gengXin = await prisma.chuanXunXiaoXi.update({
      where: { id },
      data: { yiDu: true },
    });
    return NextResponse.json({ ok: true, id: gengXin.id, yiDu: gengXin.yiDu });
  } catch (e) {
    if (e instanceof ShuJuKuWeiPeiZhiError) {
      return NextResponse.json({ code: "NO_DB", error: e.message }, { status: 503 });
    }
    console.error("[chuan-xun/yi-du PATCH]", e);
    return NextResponse.json({ error: "仙网紊乱，标记失败。" }, { status: 500 });
  }
}
