import { NextResponse } from "next/server";
import { quPrisma, shuJuKuJiuXu, ShuJuKuWeiPeiZhiError } from "@/lib/db";

/**
 * 道号占用查询（只读）
 * GET /api/auth/check-dao-hao?daoHao=繁空
 *
 * 注册页的实时重名校验必须问服务端：本机 localStorage 里可能留着一个
 * 早年建成的离线账号，只查本地会把云端明明可用的道号误判为「已被占用」。
 * 不配置数据库时返回 503，前端自行回落到本地校验。
 */

export async function GET(request: Request) {
  if (!shuJuKuJiuXu()) {
    return NextResponse.json(
      { code: "NO_DB", error: "天机未通：数据库尚未配置。" },
      { status: 503 }
    );
  }

  const daoHao = new URL(request.url).searchParams.get("daoHao")?.trim() ?? "";
  if (!daoHao) {
    return NextResponse.json({ error: "缺少仙网道号。" }, { status: 400 });
  }

  try {
    const prisma = quPrisma();
    const yiYou = await prisma.yongHu.findUnique({
      where: { daoHao },
      select: { daoHao: true },
    });
    return NextResponse.json(
      { keYong: !yiYou },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (e) {
    if (e instanceof ShuJuKuWeiPeiZhiError) {
      return NextResponse.json({ code: "NO_DB", error: e.message }, { status: 503 });
    }
    console.error("[auth/check-dao-hao]", e);
    return NextResponse.json({ error: "仙网紊乱，查询失败。" }, { status: 500 });
  }
}
