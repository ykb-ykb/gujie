import { NextResponse } from "next/server";
import { quPrisma, shuJuKuJiuXu, ShuJuKuWeiPeiZhiError } from "@/lib/db";
import { duHuiHua } from "@/lib/huiHua";
import { jieSuanDanGeRenWu } from "@/lib/renWuJieSuan";

/**
 * 天道敕令 · 接令状态机动作（方案一）
 * POST /api/ren-wu/dong-zuo
 * body: { id, dongZuo }
 * dongZuo: jie-qu（接取）/ fang-qi（放弃）/ ti-jiao（提交完成）/ que-ren（颁布者确认）
 *
 * 身份与金额全部以服务端会话与任务行为准：
 * - 接取者道号写入 jieQuZhe；颁布者鉴权用 faBuZheDaoHao
 * - 确认完成时按 baoChou 解析报酬并计入接取者存档，不信任客户端传参
 */

const HE_FA_DONG_ZUO = ["jie-qu", "fang-qi", "ti-jiao", "que-ren"] as const;
type DongZuo = (typeof HE_FA_DONG_ZUO)[number];

const QUE_REN_QI_XIAN_MIAO = 7 * 24 * 60 * 60 * 1000; // 提交后 7 天自动结算

function weiPeiZhi() {
  return NextResponse.json(
    { code: "NO_DB", error: "天机未通：数据库尚未配置。" },
    { status: 503 }
  );
}

export async function POST(request: Request) {
  if (!shuJuKuJiuXu()) return weiPeiZhi();
  const huiHua = await duHuiHua();
  if (!huiHua) {
    return NextResponse.json({ error: "未接入仙网。" }, { status: 401 });
  }
  const daoHao = huiHua.daoHao;

  let tiWen: unknown;
  try {
    tiWen = await request.json();
  } catch {
    return NextResponse.json({ error: "请求体非合法 JSON。" }, { status: 400 });
  }
  const { id, dongZuo } = (tiWen ?? {}) as { id?: unknown; dongZuo?: unknown };
  if (typeof id !== "string" || !id.trim()) {
    return NextResponse.json({ error: "敕令编号缺失。" }, { status: 400 });
  }
  if (
    typeof dongZuo !== "string" ||
    !(HE_FA_DONG_ZUO as readonly string[]).includes(dongZuo)
  ) {
    return NextResponse.json({ error: "未知的敕令操作。" }, { status: 400 });
  }
  const dongZuoHeFa = dongZuo as DongZuo;

  try {
    const prisma = quPrisma();

    // ---- 接取：条件更新原子抢占，只有一个事务能把「招募中」改成「进行中」 ----
    if (dongZuoHeFa === "jie-qu") {
      const renWu = await prisma.faBuRenWu.findUnique({
        where: { id },
        select: { faBuZheDaoHao: true, zhuangTai: true, jieQuZhe: true },
      });
      if (!renWu) {
        return NextResponse.json(
          { error: "敕令不存在或已被撤销。" },
          { status: 404 }
        );
      }
      if (renWu.faBuZheDaoHao && renWu.faBuZheDaoHao === daoHao) {
        return NextResponse.json(
          { error: "不能接取自己颁布的敕令。" },
          { status: 403 }
        );
      }
      if (renWu.jieQuZhe.includes(daoHao)) {
        return NextResponse.json(
          { error: "你已是该敕令的接取者。" },
          { status: 409 }
        );
      }
      const qiangZhan = await prisma.faBuRenWu.updateMany({
        where: { id, zhuangTai: "招募中" },
        data: { zhuangTai: "进行中", jieQuZhe: { push: daoHao } },
      });
      if (qiangZhan.count === 0) {
        return NextResponse.json(
          { error: "敕令已被他人接取或状态已变。" },
          { status: 409 }
        );
      }
      return NextResponse.json({ ok: true, msg: "敕令已接取，开始办理。" });
    }

    // ---- 放弃：事务内锁行复验后，把本人移出接取者并回到招募中 ----
    if (dongZuoHeFa === "fang-qi") {
      const jieGuo = await prisma.$transaction(async (tx) => {
        const hang = await tx.$queryRaw<
          { zhuangTai: string; jieQuZhe: string[] | null }[]
        >`
          SELECT "zhuangTai", "jieQuZhe" FROM "fa_bu_ren_wu" WHERE "id" = ${id} FOR UPDATE`;
        const renWu = hang[0];
        if (!renWu) {
          return { ok: false as const, daiMa: 404, msg: "敕令不存在或已被撤销。" };
        }
        if (renWu.zhuangTai !== "进行中") {
          return { ok: false as const, daiMa: 409, msg: "敕令不在进行中，无法放弃。" };
        }
        const jieQuZhe = Array.isArray(renWu.jieQuZhe) ? renWu.jieQuZhe : [];
        if (!jieQuZhe.includes(daoHao)) {
          return { ok: false as const, daiMa: 403, msg: "你不是该敕令的接取者。" };
        }
        const shengYu = jieQuZhe.filter((d) => d !== daoHao);
        await tx.faBuRenWu.update({
          where: { id },
          data: {
            jieQuZhe: { set: shengYu },
            tiJiaoShiJian: null,
            shenHeJieZhi: null,
            zhuangTai: "招募中",
          },
        });
        return { ok: true as const, msg: "已放弃敕令。" };
      });
      if (!jieGuo.ok) {
        return NextResponse.json({ error: jieGuo.msg }, { status: jieGuo.daiMa });
      }
      return NextResponse.json({ ok: true, msg: jieGuo.msg });
    }

    // ---- 提交完成：仅接取者本人、进行中，置待确认并记录 7 天确认截止 ----
    if (dongZuoHeFa === "ti-jiao") {
      const xianZai = new Date();
      const shenHeJieZhi = new Date(xianZai.getTime() + QUE_REN_QI_XIAN_MIAO);
      const gengXin = await prisma.faBuRenWu.updateMany({
        where: { id, zhuangTai: "进行中", jieQuZhe: { has: daoHao } },
        data: {
          zhuangTai: "待确认",
          tiJiaoShiJian: xianZai,
          shenHeJieZhi,
        },
      });
      if (gengXin.count === 0) {
        return NextResponse.json(
          { error: "敕令不在进行中，或你不是该敕令的接取者。" },
          { status: 409 }
        );
      }
      return NextResponse.json({
        ok: true,
        msg: "已提交完成，待颁布者确认（7 日内未确认将自动结算）。",
      });
    }

    // ---- 确认完成：仅颁布者本人、待确认；事务内付款并标记完成 ----
    const renWu = await prisma.faBuRenWu.findUnique({
      where: { id },
      select: { faBuZheDaoHao: true, zhuangTai: true },
    });
    if (!renWu) {
      return NextResponse.json(
        { error: "敕令不存在或已被撤销。" },
        { status: 404 }
      );
    }
    if (!renWu.faBuZheDaoHao) {
      return NextResponse.json(
        { error: "该敕令未记录颁布者，无法确认。" },
        { status: 403 }
      );
    }
    if (renWu.faBuZheDaoHao !== daoHao) {
      return NextResponse.json(
        { error: "只有颁布者本人可以确认完成。" },
        { status: 403 }
      );
    }
    if (renWu.zhuangTai !== "待确认") {
      return NextResponse.json(
        { error: "敕令不在待确认状态，无法确认。" },
        { status: 409 }
      );
    }

    const jieGuo = await prisma.$transaction((tx) =>
      jieSuanDanGeRenWu(tx, id, false)
    );
    if (jieGuo.zhuangTai === "cuo-wu") {
      return NextResponse.json({ error: jieGuo.msg }, { status: 409 });
    }
    if (jieGuo.zhuangTai !== "yi-jie-suan") {
      return NextResponse.json(
        { error: "敕令状态已变，无法确认。" },
        { status: 409 }
      );
    }
    return NextResponse.json({
      ok: true,
      msg: `已确认完成，${jieGuo.jinE} 块${jieGuo.huoBi}已发放给接取者。`,
    });
  } catch (e) {
    if (e instanceof ShuJuKuWeiPeiZhiError) {
      return NextResponse.json({ code: "NO_DB", error: e.message }, { status: 503 });
    }
    console.error("[ren-wu/dong-zuo]", e);
    return NextResponse.json({ error: "敕令台神识紊乱，操作失败。" }, { status: 500 });
  }
}
