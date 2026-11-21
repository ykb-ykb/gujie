import { NextResponse } from "next/server";
import { duHuiHua } from "@/lib/huiHua";
import { quPrisma, shuJuKuJiuXu, ShuJuKuWeiPeiZhiError } from "@/lib/db";
import {
  chaXianGuChiYou,
  quWeiYiXianGu,
  renLingXianGu,
  shiFangXianGu,
  XianGuYiBeiChiYouError,
  XianGuZhuanShuBuZuError,
} from "@/lib/xianGuWeiYi";

/**
 * 仙蛊全服唯一登记
 * GET    /api/xian-gu/chi-you?guChongId=xxx  查询持有者
 * POST   /api/xian-gu/chi-you { guChongId }  认领
 * DELETE /api/xian-gu/chi-you?guChongId=xxx  释放
 *
 * 未配置数据库时返回 503 + code=NO_DB，前端回落到本地模式。
 */

function quGuId(request: Request): string | null {
  const id = new URL(request.url).searchParams.get("guChongId");
  return id && id.trim() ? id.trim() : null;
}

export async function GET(request: Request) {
  const guChongId = quGuId(request);
  if (!guChongId) {
    return NextResponse.json({ error: "缺少 guChongId。" }, { status: 400 });
  }
  if (!quWeiYiXianGu(guChongId)) {
    return NextResponse.json({ error: "并非唯一仙蛊。" }, { status: 400 });
  }
  if (!shuJuKuJiuXu()) {
    return NextResponse.json(
      { code: "NO_DB", chiYouZhe: null, shiBenRen: false },
      { status: 503 }
    );
  }

  try {
    const huiHua = await duHuiHua();
    const hang = await chaXianGuChiYou(quPrisma(), guChongId);
    return NextResponse.json({
      guChongId,
      chiYouZhe: hang?.daoHao ?? null,
      huoDeShiJian: hang?.huoDeShiJian ?? null,
      shiBenRen: Boolean(huiHua && hang && huiHua.daoHao === hang.daoHao),
    });
  } catch (e) {
    if (e instanceof ShuJuKuWeiPeiZhiError) {
      return NextResponse.json({ code: "NO_DB", chiYouZhe: null, shiBenRen: false }, { status: 503 });
    }
    console.error("[xian-gu/chi-you GET]", e);
    return NextResponse.json({ error: "仙网紊乱，天机难查。" }, { status: 500 });
  }
}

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
  const guChongId = (tiWen as { guChongId?: unknown } | null)?.guChongId;
  if (typeof guChongId !== "string" || !guChongId.trim()) {
    return NextResponse.json({ error: "缺少 guChongId。" }, { status: 400 });
  }

  const huiHua = await duHuiHua();
  if (!huiHua) {
    return NextResponse.json({ error: "尚未接入仙网，无法认领仙蛊。" }, { status: 401 });
  }

  try {
    const hang = await renLingXianGu(quPrisma(), huiHua.daoHao, guChongId.trim());
    return NextResponse.json({ ok: true, ...hang });
  } catch (e) {
    if (e instanceof XianGuYiBeiChiYouError) {
      return NextResponse.json(
        { error: e.message, chiYouZhe: e.chiYouZhe },
        { status: 409 }
      );
    }
    if (e instanceof XianGuZhuanShuBuZuError) {
      return NextResponse.json({ error: e.message, yaoQiu: e.yaoQiu }, { status: 403 });
    }
    if (e instanceof ShuJuKuWeiPeiZhiError) {
      return NextResponse.json({ code: "NO_DB", error: e.message }, { status: 503 });
    }
    console.error("[xian-gu/chi-you POST]", e);
    return NextResponse.json({ error: "仙网紊乱，认领失败。" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  if (!shuJuKuJiuXu()) {
    return NextResponse.json({ code: "NO_DB" }, { status: 503 });
  }
  const guChongId = quGuId(request);
  if (!guChongId) {
    return NextResponse.json({ error: "缺少 guChongId。" }, { status: 400 });
  }

  const huiHua = await duHuiHua();
  if (!huiHua) {
    return NextResponse.json({ error: "尚未接入仙网。" }, { status: 401 });
  }

  try {
    const ok = await shiFangXianGu(quPrisma(), huiHua.daoHao, guChongId);
    if (!ok) {
      return NextResponse.json({ error: "此仙蛊本无登记。" }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (e) {
    if (e instanceof XianGuYiBeiChiYouError) {
      return NextResponse.json({ error: e.message }, { status: 409 });
    }
    if (e instanceof ShuJuKuWeiPeiZhiError) {
      return NextResponse.json({ code: "NO_DB" }, { status: 503 });
    }
    console.error("[xian-gu/chi-you DELETE]", e);
    return NextResponse.json({ error: "仙网紊乱，释放失败。" }, { status: 500 });
  }
}
