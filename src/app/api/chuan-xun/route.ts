import { NextResponse } from "next/server";
import { duHuiHua } from "@/lib/huiHua";
import { quPrisma, shuJuKuJiuXu, ShuJuKuWeiPeiZhiError } from "@/lib/db";

/**
 * 传讯蛊 · 私信
 * GET  /api/chuan-xun       当前道号收件箱（时间倒序，最多 50 条）
 * POST /api/chuan-xun       发送私信（须登录，收件人须为已存在修士）
 *
 * 未配置数据库时返回 503 + code=NO_DB，前端回落到本地列表。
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
    return NextResponse.json({ error: "尚未接入仙网。" }, { status: 401 });
  }

  try {
    const lieBiao = await quPrisma().chuanXunXiaoXi.findMany({
      where: { jieShouZhe: huiHua.daoHao },
      orderBy: { chuangJianShiJian: "desc" },
      take: 50,
    });
    return NextResponse.json(
      lieBiao.map((xiaoXi) => ({
        id: xiaoXi.id,
        faSongZhe: xiaoXi.faSongZhe,
        jieShouZhe: xiaoXi.jieShouZhe,
        neiRong: xiaoXi.neiRong,
        yiDu: xiaoXi.yiDu,
        chuangJianShiJian: xiaoXi.chuangJianShiJian,
      }))
    );
  } catch (e) {
    if (e instanceof ShuJuKuWeiPeiZhiError) {
      return NextResponse.json({ code: "NO_DB", error: e.message }, { status: 503 });
    }
    console.error("[chuan-xun GET]", e);
    return NextResponse.json({ error: "仙网紊乱，传讯拉取失败。" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  if (!shuJuKuJiuXu()) return weiPeiZhi();

  const huiHua = await duHuiHua();
  if (!huiHua) {
    return NextResponse.json({ error: "尚未接入仙网，无法传讯。" }, { status: 401 });
  }

  let tiWen: unknown;
  try {
    tiWen = await request.json();
  } catch {
    return NextResponse.json({ error: "请求体非合法 JSON。" }, { status: 400 });
  }
  const { jieShouZhe, neiRong } = (tiWen ?? {}) as {
    jieShouZhe?: unknown;
    neiRong?: unknown;
  };

  if (typeof jieShouZhe !== "string" || !jieShouZhe.trim()) {
    return NextResponse.json({ error: "收讯人不得为空。" }, { status: 400 });
  }
  if (typeof neiRong !== "string" || !neiRong.trim()) {
    return NextResponse.json({ error: "传讯内容不得为空。" }, { status: 400 });
  }
  if (neiRong.trim().length > 2000) {
    return NextResponse.json({ error: "传讯不得逾 2000 字。" }, { status: 400 });
  }
  const shouJianShuRu = jieShouZhe.trim();

  try {
    const prisma = quPrisma();

    // 收件人须为已存在修士：先查仙网账号（道号/存档内名称/仙籍编号），再查设定表
    const yongHu = await prisma.yongHu.findFirst({
      where: {
        OR: [
          { daoHao: shouJianShuRu },
          { cunDang: { path: ["mingCheng"], equals: shouJianShuRu } },
          { cunDang: { path: ["xianJiBianHao"], equals: shouJianShuRu } },
        ],
      },
      select: { daoHao: true },
    });

    let shouJianRen = yongHu?.daoHao ?? null;
    if (!shouJianRen) {
      const xiuShi = await prisma.xiuShi.findFirst({
        where: {
          OR: [
            { mingCheng: shouJianShuRu },
            { xianJiBianHao: shouJianShuRu },
          ],
        },
        select: { mingCheng: true },
      });
      if (xiuShi) shouJianRen = xiuShi.mingCheng;
    }

    if (!shouJianRen) {
      return NextResponse.json({ error: "查无此人。" }, { status: 404 });
    }

    const xiaoXi = await prisma.chuanXunXiaoXi.create({
      data: {
        faSongZhe: huiHua.daoHao,
        jieShouZhe: shouJianRen,
        neiRong: neiRong.trim(),
      },
    });

    return NextResponse.json({
      ok: true,
      xiaoXi: {
        id: xiaoXi.id,
        faSongZhe: xiaoXi.faSongZhe,
        jieShouZhe: xiaoXi.jieShouZhe,
        neiRong: xiaoXi.neiRong,
        yiDu: xiaoXi.yiDu,
        chuangJianShiJian: xiaoXi.chuangJianShiJian,
      },
    });
  } catch (e) {
    if (e instanceof ShuJuKuWeiPeiZhiError) {
      return NextResponse.json({ code: "NO_DB", error: e.message }, { status: 503 });
    }
    console.error("[chuan-xun POST]", e);
    return NextResponse.json({ error: "仙网紊乱，传讯失败。" }, { status: 500 });
  }
}
