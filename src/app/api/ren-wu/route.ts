import { NextResponse } from "next/server";
import { quPrisma, shuJuKuJiuXu, ShuJuKuWeiPeiZhiError, cunDangShuRu } from "@/lib/db";
import { duHuiHua } from "@/lib/huiHua";
import { jiaoYanFaBuDengJi, jiSuanFaBuFeiYong } from "@/lib/renWuGuiZe";
import { ziDongJieSuanGuoQi } from "@/lib/renWuJieSuan";
import type { ChiLingDengJi, FaBuRenWu } from "@/types";

/**
 * 天道敕令台 · 颁布任务（扩展包六·第五十一章）
 *
 * GET  /api/ren-wu  → 全服任务大厅（按颁布时间倒序）
 * POST /api/ren-wu  → 颁布任务：服务端校验 + 报酬托管扣费 + 入库
 *
 * 服务端是结算唯一真源：境界约束、报酬正整数、手续费、货币余额
 * 全部在事务内以 FOR UPDATE 行锁复验，不信任客户端传参。
 */

/** 风险等级合法值（与 ChiLingDengJi 对齐） */
const HE_FA_DENG_JI = ["凡道杂役", "仙道悬赏", "生死杀局"] as const;
const HE_FA_HUO_BI = ["元石", "仙元石"] as const;

function weiPeiZhi() {
  return NextResponse.json(
    { code: "NO_DB", error: "天机未通：数据库尚未配置。" },
    { status: 503 }
  );
}

/** Prisma 行 → 客户端 FaBuRenWu 形态 */
function yingSheRenWu(hang: {
  id: string;
  faBuZheId: string;
  faBuZheDaoHao: string | null;
  dangQianJieQuZhe: string | null;
  biaoTi: string;
  miaoShu: string;
  muBiaoQuYu: string;
  fengXianDengJi: string;
  baoChou: string;
  baoChouTuoGuan: boolean;
  youXiaoQi: string;
  xianDingShiLi: string | null;
  xianDingJingJie: string | null;
  zhuangTai: string;
  jieQuZhe: string[];
  niMing: boolean;
  fuYan: string | null;
  createdAt: Date;
}): FaBuRenWu {
  return {
    id: hang.id,
    faBuZheId: hang.faBuZheId,
    faBuZheDaoHao: hang.faBuZheDaoHao ?? undefined,
    dangQianJieQuZhe: hang.dangQianJieQuZhe ?? undefined,
    biaoTi: hang.biaoTi,
    miaoShu: hang.miaoShu,
    muBiaoQuYu: hang.muBiaoQuYu,
    fengXianDengJi: hang.fengXianDengJi as ChiLingDengJi,
    baoChou: hang.baoChou,
    baoChouTuoGuan: hang.baoChouTuoGuan,
    youXiaoQi: hang.youXiaoQi,
    xianDingShiLi: hang.xianDingShiLi ?? undefined,
    xianDingJingJie: hang.xianDingJingJie ?? undefined,
    zhuangTai: hang.zhuangTai as FaBuRenWu["zhuangTai"],
    jieQuZhe: hang.jieQuZhe,
    niMing: hang.niMing,
    fuYan: hang.fuYan ?? undefined,
    createdAt: hang.createdAt.toISOString(),
  };
}

export async function GET(request: Request) {
  if (!shuJuKuJiuXu()) return weiPeiZhi();
  const huiHua = await duHuiHua();
  if (!huiHua) {
    return NextResponse.json({ error: "未接入仙网。" }, { status: 401 });
  }
  const id = new URL(request.url).searchParams.get("id");
  try {
    const prisma = quPrisma();
    // 读取前先结算逾期未确认的敕令（唯一允许的 GET 写入）
    await ziDongJieSuanGuoQi();
    if (id) {
      const hang = await prisma.faBuRenWu.findUnique({ where: { id } });
      if (!hang) {
        return NextResponse.json(
          { error: "敕令不存在或已被撤销。" },
          { status: 404 }
        );
      }
      return NextResponse.json({ ok: true, renWu: yingSheRenWu(hang) });
    }
    const lieBiao = await prisma.faBuRenWu.findMany({
      orderBy: { createdAt: "desc" },
      take: 200,
    });
    return NextResponse.json({
      ok: true,
      renWuList: lieBiao.map(yingSheRenWu),
    });
  } catch (e) {
    console.error("[ren-wu GET]", e);
    return NextResponse.json({ error: "敕令台神识紊乱。" }, { status: 500 });
  }
}

export async function POST(request: Request) {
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
  const { biaoTi, miaoShu, muBiaoQuYu, fengXianDengJi, baoChouShuLiang, huoBiLeiXing, niMing, youXiaoQi, xianDingJingJie, fuYan } = (tiWen ?? {}) as {
    biaoTi?: unknown;
    miaoShu?: unknown;
    muBiaoQuYu?: unknown;
    fengXianDengJi?: unknown;
    baoChouShuLiang?: unknown;
    huoBiLeiXing?: unknown;
    niMing?: unknown;
    youXiaoQi?: unknown;
    xianDingJingJie?: unknown;
    fuYan?: unknown;
  };

  // ---- 入参校验 ----
  if (typeof biaoTi !== "string" || !biaoTi.trim()) {
    return NextResponse.json({ error: "任务标题不得为空。" }, { status: 400 });
  }
  if (biaoTi.trim().length > 40) {
    return NextResponse.json({ error: "任务标题不得逾 40 字。" }, { status: 400 });
  }
  if (typeof miaoShu !== "string" || !miaoShu.trim()) {
    return NextResponse.json({ error: "任务描述不得为空。" }, { status: 400 });
  }
  if (miaoShu.trim().length > 500) {
    return NextResponse.json({ error: "任务描述不得逾 500 字。" }, { status: 400 });
  }
  if (typeof muBiaoQuYu !== "string" || !muBiaoQuYu.trim()) {
    return NextResponse.json({ error: "目标区域不得为空。" }, { status: 400 });
  }
  if (typeof fengXianDengJi !== "string" || !(HE_FA_DENG_JI as readonly string[]).includes(fengXianDengJi)) {
    return NextResponse.json({ error: "风险等级非法。" }, { status: 400 });
  }
  if (
    typeof baoChouShuLiang !== "number" ||
    !Number.isFinite(baoChouShuLiang) ||
    !Number.isInteger(baoChouShuLiang) ||
    baoChouShuLiang <= 0
  ) {
    return NextResponse.json({ error: "报酬须为正整数。" }, { status: 400 });
  }
  if (typeof huoBiLeiXing !== "string" || !(HE_FA_HUO_BI as readonly string[]).includes(huoBiLeiXing)) {
    return NextResponse.json({ error: "货币类型非法。" }, { status: 400 });
  }
  if (typeof youXiaoQi !== "string" || !youXiaoQi.trim()) {
    return NextResponse.json({ error: "有效期不得为空。" }, { status: 400 });
  }
  const fuYanWen = typeof fuYan === "string" ? fuYan.trim() : "";
  if (fuYanWen.length > 30) {
    return NextResponse.json({ error: "附言不得逾 30 字。" }, { status: 400 });
  }
  const shiFouNiMing = niMing === true;

  try {
    const prisma = quPrisma();
    const jieGuo = await prisma.$transaction(async (tx) => {
      // 1. 锁颁布者存档行：境界与货币都在行锁下复验
      const hang = await tx.$queryRaw<{ cunDang: unknown }[]>`
        SELECT "cunDang" FROM "yong_hu" WHERE "daoHao" = ${huiHua.daoHao} FOR UPDATE`;
      const cunDang = hang[0]?.cunDang as Record<string, unknown> | undefined;
      if (!cunDang) {
        return { ok: false as const, msg: "仙籍已注销。" };
      }

      // 2. 风险等级约束（第五十一章 51.1）——境界以存档真源为准
      const zhuanShu = Number(cunDang.zhuanShu) || 1;
      const dengJiJieGuo = jiaoYanFaBuDengJi(
        fengXianDengJi as ChiLingDengJi,
        zhuanShu
      );
      if (!dengJiJieGuo.tongGuo) {
        return { ok: false as const, msg: dengJiJieGuo.cuoWu ?? "境界不足。" };
      }

      // 3. 报酬托管 + 手续费（正常 10%，匿名 20%）
      const { shouXuFei, zongJiKouChu } = jiSuanFaBuFeiYong(
        baoChouShuLiang,
        shiFouNiMing
      );
      const zhi = huoBiLeiXing === "仙元石" ? "xianYuanShi" : "yuanShi";
      const chiYou = Number(cunDang[zhi]) || 0;
      if (chiYou < zongJiKouChu) {
        return {
          ok: false as const,
          msg: `${huoBiLeiXing}不足，无法托管报酬（须 ${zongJiKouChu}，持有 ${chiYou}）。`,
        };
      }

      // 4. 扣托管款 + 建任务行；同时推进存档版本号，避免另一端的旧存档把扣款覆盖回来
      cunDang[zhi] = chiYou - zongJiKouChu;
      const gengXinHou = await tx.yongHu.update({
        where: { daoHao: huiHua.daoHao },
        data: { cunDang: cunDangShuRu(cunDang), banBen: { increment: 1 } },
        select: { banBen: true },
      });

      const renWuId = `fb-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
      const xinRenWu = await tx.faBuRenWu.create({
        data: {
          id: renWuId,
          // 匿名颁布：不暴露发布者仙籍编号
          faBuZheId: shiFouNiMing ? "" : String(cunDang.xianJiBianHao ?? ""),
          // 道号始终记录：确认与自动结算需要鉴权，不参与列表展示
          faBuZheDaoHao: huiHua.daoHao,
          biaoTi: biaoTi.trim(),
          miaoShu: miaoShu.trim(),
          muBiaoQuYu: muBiaoQuYu.trim(),
          fengXianDengJi,
          baoChou: `${baoChouShuLiang}块${huoBiLeiXing}`,
          baoChouShuLiang,
          huoBiLeiXing,
          baoChouTuoGuan: true,
          youXiaoQi: youXiaoQi.trim(),
          xianDingJingJie:
            typeof xianDingJingJie === "string" && xianDingJingJie.trim()
              ? xianDingJingJie.trim()
              : null,
          zhuangTai: "招募中",
          jieQuZhe: [],
          niMing: shiFouNiMing,
          fuYan: fuYanWen || null,
        },
      });

      return {
        ok: true as const,
        msg: `敕令已颁布，托管 ${baoChouShuLiang} 块${huoBiLeiXing}，手续费 ${shouXuFei} 块${huoBiLeiXing}。`,
        xinYuE: Number(cunDang[zhi]),
        banBen: gengXinHou.banBen,
        renWu: yingSheRenWu(xinRenWu),
      };
    });

    if (!jieGuo.ok) {
      return NextResponse.json({ error: jieGuo.msg }, { status: 400 });
    }
    return NextResponse.json(jieGuo);
  } catch (e) {
    if (e instanceof ShuJuKuWeiPeiZhiError) {
      return NextResponse.json({ code: "NO_DB", error: e.message }, { status: 503 });
    }
    console.error("[ren-wu POST]", e);
    return NextResponse.json({ error: "敕令台神识紊乱，颁布失败。" }, { status: 500 });
  }
}
