import { NextResponse } from "next/server";
import { quPrisma, shuJuKuJiuXu } from "@/lib/db";
import { duHuiHua } from "@/lib/huiHua";

/**
 * 修士存档上云
 * GET  /api/cun-dang  → 取当前存档（含版本号 banBen）
 * PUT  /api/cun-dang  → 条件覆盖存档（body: { cunDang, gongXun?, banBen? }）
 *   版本号匹配才写入并自增；不匹配返回 409 + 最新存档，由玩家抉择，防止多端互盖。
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
    return NextResponse.json({ error: "未接入仙网。" }, { status: 401 });
  }
  try {
    const prisma = quPrisma();
    const yongHu = await prisma.yongHu.findUnique({
      where: { daoHao: huiHua.daoHao },
      select: { cunDang: true, gongXun: true, updatedAt: true, banBen: true, fengJin: true },
    });
    if (!yongHu) {
      return NextResponse.json({ error: "仙籍已注销。" }, { status: 401 });
    }
    if (yongHu.fengJin) {
      return NextResponse.json(
        { code: "FENG_JIN", error: "此仙籍已遭天谴，存档已冻结。" },
        { status: 403 }
      );
    }
    return NextResponse.json({
      ok: true,
      cunDang: yongHu.cunDang,
      gongXun: yongHu.gongXun,
      updatedAt: yongHu.updatedAt,
      banBen: yongHu.banBen,
    });
  } catch (e) {
    console.error("[cun-dang GET]", e);
    return NextResponse.json({ error: "存档读取失败。" }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  if (!shuJuKuJiuXu()) return weiPeiZhi();
  const huiHua = await duHuiHua();
  if (!huiHua) {
    return NextResponse.json({ error: "未接入仙网。" }, { status: 401 });
  }

  let tiWen: unknown;
  try {
    tiWen = await request.json();
  } catch {
    return NextResponse.json({ error: "请求体非合法 JSON。" }, { status: 400 });
  }

  const { cunDang, gongXun, banBen } = (tiWen ?? {}) as {
    cunDang?: unknown;
    gongXun?: unknown;
    banBen?: unknown;
  };
  // 客户端所持存档版本号；缺省按 0 处理（老客户端 / 新注册）
  const qiWangBanBen = Number.isFinite(Number(banBen)) ? Number(banBen) : 0;

  if (!cunDang || typeof cunDang !== "object") {
    return NextResponse.json({ error: "存档内容缺失。" }, { status: 400 });
  }

  try {
    const prisma = quPrisma();

    // 封禁账号禁止写入存档（读仍允许，便于申诉取证）
    const shenFen = await prisma.yongHu.findUnique({
      where: { daoHao: huiHua.daoHao },
      select: { fengJin: true },
    });
    if (!shenFen) {
      return NextResponse.json({ error: "仙籍已注销。" }, { status: 401 });
    }
    if (shenFen.fengJin) {
      return NextResponse.json(
        { code: "FENG_JIN", error: "此仙籍已遭天谴，存档已冻结。" },
        { status: 403 }
      );
    }

    // 乐观并发控制：仅当版本号匹配时才写入并自增；不匹配说明另一台设备已更新
    const jieGuo = await prisma.yongHu.updateMany({
      where: { daoHao: huiHua.daoHao, banBen: qiWangBanBen },
      data: {
        cunDang: cunDang as object,
        ...(gongXun && typeof gongXun === "object"
          ? { gongXun: gongXun as object }
          : {}),
        banBen: { increment: 1 },
      },
    });
    if (jieGuo.count === 0) {
      const zuiXin = await prisma.yongHu.findUnique({
        where: { daoHao: huiHua.daoHao },
        select: { cunDang: true, gongXun: true, banBen: true },
      });
      if (!zuiXin) {
        return NextResponse.json({ error: "仙籍已注销。" }, { status: 401 });
      }
      return NextResponse.json(
        {
          code: "CUN_DANG_CONFLICT",
          error: "云端已有更新的存档，请选择载入云端或以本机覆盖。",
          cunDang: zuiXin.cunDang,
          gongXun: zuiXin.gongXun,
          banBen: zuiXin.banBen,
        },
        { status: 409 }
      );
    }
    return NextResponse.json({ ok: true, msg: "存档已封存", banBen: qiWangBanBen + 1 });
  } catch (e) {
    console.error("[cun-dang PUT]", e);
    return NextResponse.json({ error: "存档写入失败。" }, { status: 500 });
  }
}
