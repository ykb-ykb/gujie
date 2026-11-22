import { NextResponse } from "next/server";
import {
  cunDangShuRu,
  quPrisma,
  shuJuKuJiuXu,
  ShuJuKuWeiPeiZhiError,
} from "@/lib/db";
import { duHuiHua } from "@/lib/huiHua";
import { jiaoYanJieQuChiLing } from "@/lib/renWuGuiZe";
import { getShiLiByMingCheng } from "@/data/mock";
import {
  jieSuan,
  RenWuJieSuanError,
  ziDongJieSuanGuoQi,
} from "@/lib/renWuJieSuan";

/**
 * 天道敕令操作闭环（游戏化工程补全）。
 * POST /api/ren-wu/cao-zuo
 * body: { action, id, shuoMing? }
 */

const HE_FA_CAO_ZUO = [
  "jie-qu",
  "fang-qi",
  "ti-jiao",
  "que-ren",
  "bo-hui",
  "che-xiao",
] as const;
type CaoZuo = (typeof HE_FA_CAO_ZUO)[number];

const QI_TIAN_HAO_MIAO = 7 * 24 * 60 * 60 * 1000;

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
    return NextResponse.json(
      { error: "请求体非合法 JSON。" },
      { status: 400 }
    );
  }

  const { action, id, shuoMing } = (tiWen ?? {}) as {
    action?: unknown;
    id?: unknown;
    shuoMing?: unknown;
  };
  if (
    typeof action !== "string" ||
    !(HE_FA_CAO_ZUO as readonly string[]).includes(action)
  ) {
    return NextResponse.json({ error: "未知的敕令操作。" }, { status: 400 });
  }
  if (typeof id !== "string" || !id.trim()) {
    return NextResponse.json({ error: "敕令编号缺失。" }, { status: 400 });
  }

  let tiJiaoShuoMing: string | null = null;
  if (action === "ti-jiao" && shuoMing != null) {
    if (typeof shuoMing !== "string") {
      return NextResponse.json(
        { error: "提交说明须为文本。" },
        { status: 400 }
      );
    }
    tiJiaoShuoMing = shuoMing.trim() || null;
    if ((tiJiaoShuoMing?.length ?? 0) > 200) {
      return NextResponse.json(
        { error: "提交说明不得逾 200 字。" },
        { status: 400 }
      );
    }
  }

  const caoZuo = action as CaoZuo;
  const renWuId = id.trim();

  try {
    const prisma = quPrisma();
    // 所有操作前先懒结算逾期任务；单条失败不会阻塞其他任务。
    await ziDongJieSuanGuoQi();

    const renWu = await prisma.faBuRenWu.findUnique({
      where: { id: renWuId },
      select: {
        faBuZheDaoHao: true,
        dangQianJieQuZhe: true,
        zhuangTai: true,
        fengXianDengJi: true,
        xianDingShiLi: true,
        xianDingJingJie: true,
        baoChouShuLiang: true,
        huoBiLeiXing: true,
        baoChouTuoGuan: true,
      },
    });
    if (!renWu) {
      return NextResponse.json(
        { error: "敕令不存在或已被撤销。" },
        { status: 404 }
      );
    }

    // 撤销：仅颁布者本人、且尚无人接取时可撤回，托管报酬原路退回（手续费不退）
    if (caoZuo === "che-xiao") {
      if (renWu.faBuZheDaoHao !== daoHao) {
        return NextResponse.json(
          { error: "只有颁布者本人可撤销此敕令。" },
          { status: 403 }
        );
      }
      if (renWu.zhuangTai !== "招募中" || !renWu.baoChouTuoGuan) {
        return NextResponse.json(
          { error: "此敕令已有人接取或已结算，不能撤销。" },
          { status: 409 }
        );
      }

      const jieGuo = await prisma.$transaction(async (tx) => {
        const gengXin = await tx.faBuRenWu.updateMany({
          where: { id: renWuId, zhuangTai: "招募中" },
          data: { zhuangTai: "已取消", baoChouTuoGuan: false },
        });
        if (gengXin.count === 0) return null;

        const hang = await tx.$queryRaw<{ cun_dang: unknown }[]>`
          SELECT "cunDang" AS cun_dang FROM "yong_hu" WHERE "daoHao" = ${daoHao} FOR UPDATE`;
        const cunDang = (hang[0]?.cun_dang ?? {}) as Record<string, unknown>;
        const zhi = renWu.huoBiLeiXing === "仙元石" ? "xianYuanShi" : "yuanShi";
        cunDang[zhi] = (Number(cunDang[zhi]) || 0) + (renWu.baoChouShuLiang ?? 0);

        const gengXinHou = await tx.yongHu.update({
          where: { daoHao },
          data: { cunDang: cunDangShuRu(cunDang), banBen: { increment: 1 } },
          select: { banBen: true },
        });
        return { xinYuE: Number(cunDang[zhi]), banBen: gengXinHou.banBen };
      });

      if (!jieGuo) {
        return NextResponse.json(
          { error: "手慢了，敕令已被接取。" },
          { status: 409 }
        );
      }
      return NextResponse.json({
        ok: true,
        msg: `敕令已撤销，托管 ${renWu.baoChouShuLiang ?? 0} 块${renWu.huoBiLeiXing} 已退回（手续费不退）。`,
        xinYuE: jieGuo.xinYuE,
        huoBiLeiXing: renWu.huoBiLeiXing,
        banBen: jieGuo.banBen,
      });
    }

    if (caoZuo === "jie-qu") {
      if (renWu.faBuZheDaoHao === daoHao) {
        return NextResponse.json(
          { error: "不能接取自己颁布的敕令。" },
          { status: 403 }
        );
      }
      if (renWu.zhuangTai !== "招募中") {
        return NextResponse.json(
          { error: "手慢了，敕令已被接取或状态已变" },
          { status: 409 }
        );
      }

      // 势力与境界以服务端存档为准；前端校验只是提示，不能作为准入依据。
      const yongHuHang = await prisma.$queryRaw<{ cun_dang: unknown }[]>`
        SELECT "cunDang" AS cun_dang FROM "yong_hu" WHERE "daoHao" = ${daoHao}`;
      const cunDang = yongHuHang[0]?.cun_dang as
        | Record<string, unknown>
        | undefined;
      if (!cunDang) {
        return NextResponse.json({ error: "仙籍已注销。" }, { status: 403 });
      }
      const shiLiMing = String(cunDang.suoShuShiLi ?? "");
      const shiLi = getShiLiByMingCheng(shiLiMing);
      const shiFouSanXiu =
        !shiLi || shiLi.jieYuan?.sanXiuShiLi === true || shiLiMing.includes("散修");
      const jieQuJiaoYan = jiaoYanJieQuChiLing({
        tuiJianJingJie: renWu.xianDingJingJie || "凡境",
        dangQianZhuanShu: Number(cunDang.zhuanShu) || 1,
        // 在办上限仍由前端校验，本接口暂不纳入
        zaiBanShu: 0,
        fengXianDengJi: renWu.fengXianDengJi,
        shiFouSanXiu,
        xianDingShiLiId: renWu.xianDingShiLi ?? undefined,
        dangQianShiLiId: shiLi?.id,
      });
      if (!jieQuJiaoYan.tongGuo) {
        return NextResponse.json(
          { error: jieQuJiaoYan.cuoWu ?? "接取条件不符。" },
          { status: 403 }
        );
      }

      // 状态条件是唯一抢令闸门：并发请求只能有一个影响一行。
      const qiangZhan = await prisma.faBuRenWu.updateMany({
        where: { id: renWuId, zhuangTai: "招募中" },
        data: {
          zhuangTai: "进行中",
          dangQianJieQuZhe: daoHao,
          jieQuShiJian: new Date(),
          jieQuZhe: { push: daoHao },
        },
      });
      if (qiangZhan.count === 0) {
        return NextResponse.json(
          { error: "手慢了，敕令已被接取或状态已变" },
          { status: 409 }
        );
      }
      return NextResponse.json({ ok: true, msg: "敕令已接取，开始办理。" });
    }

    if (caoZuo === "fang-qi" || caoZuo === "ti-jiao") {
      if (renWu.dangQianJieQuZhe !== daoHao) {
        return NextResponse.json(
          { error: "只有当前接令人可以执行此操作。" },
          { status: 403 }
        );
      }
      if (renWu.zhuangTai !== "进行中") {
        return NextResponse.json(
          {
            error:
              caoZuo === "fang-qi"
                ? "敕令不在进行中，无法放弃。"
                : "敕令不在进行中，无法重复提交。",
          },
          { status: 409 }
        );
      }

      if (caoZuo === "fang-qi") {
        const gengXin = await prisma.faBuRenWu.updateMany({
          where: {
            id: renWuId,
            zhuangTai: "进行中",
            dangQianJieQuZhe: daoHao,
          },
          data: {
            zhuangTai: "招募中",
            dangQianJieQuZhe: null,
            jieQuShiJian: null,
          },
        });
        if (gengXin.count === 0) {
          return NextResponse.json(
            { error: "敕令状态已变，请刷新后重试。" },
            { status: 409 }
          );
        }
        return NextResponse.json({ ok: true, msg: "已放弃敕令。" });
      }

      const xianZai = new Date();
      const gengXin = await prisma.faBuRenWu.updateMany({
        where: {
          id: renWuId,
          zhuangTai: "进行中",
          dangQianJieQuZhe: daoHao,
        },
        data: {
          zhuangTai: "待审核",
          tiJiaoShiJian: xianZai,
          shenHeJieZhi: new Date(xianZai.getTime() + QI_TIAN_HAO_MIAO),
          tiJiaoShuoMing,
        },
      });
      if (gengXin.count === 0) {
        return NextResponse.json(
          { error: "敕令状态已变，无法重复提交。" },
          { status: 409 }
        );
      }
      return NextResponse.json({
        ok: true,
        msg: "已提交完成，发布者确认后结算；现实 7 天未确认将自动结算。",
      });
    }

    if (renWu.faBuZheDaoHao !== daoHao) {
      return NextResponse.json(
        { error: "只有发布者本人可以执行此操作。" },
        { status: 403 }
      );
    }
    if (renWu.zhuangTai !== "待审核") {
      return NextResponse.json(
        {
          error:
            caoZuo === "que-ren"
              ? "敕令不在待审核状态，无法重复确认。"
              : "敕令不在待审核状态，无法驳回。",
        },
        { status: 409 }
      );
    }

    if (caoZuo === "bo-hui") {
      const gengXin = await prisma.faBuRenWu.updateMany({
        where: {
          id: renWuId,
          zhuangTai: "待审核",
          faBuZheDaoHao: daoHao,
        },
        data: {
          zhuangTai: "进行中",
          tiJiaoShiJian: null,
          shenHeJieZhi: null,
          tiJiaoShuoMing: null,
        },
      });
      if (gengXin.count === 0) {
        return NextResponse.json(
          { error: "敕令状态已变，无法驳回。" },
          { status: 409 }
        );
      }
      return NextResponse.json({
        ok: true,
        msg: "已驳回提交，敕令回到进行中，未发放报酬。",
      });
    }

    const jieGuo = await prisma.$transaction((tx) =>
      jieSuan(tx, renWuId, "que-ren")
    );
    const baoChouShuoMing = `${jieGuo.baoChou.shuLiang}块${jieGuo.baoChou.huoBiLeiXing}`;
    return NextResponse.json({
      ok: true,
      renWu: jieGuo.renWu,
      baoChou: jieGuo.baoChou,
      msg: `已确认结算，${baoChouShuoMing}已发放给接令人。`,
    });
  } catch (e) {
    if (e instanceof ShuJuKuWeiPeiZhiError) {
      return NextResponse.json(
        { code: "NO_DB", error: e.message },
        { status: 503 }
      );
    }
    if (e instanceof RenWuJieSuanError) {
      return NextResponse.json(
        { error: e.message },
        { status: e.httpStatus }
      );
    }
    console.error("[ren-wu/cao-zuo]", e);
    return NextResponse.json(
      { error: "敕令台神识紊乱，操作失败。" },
      { status: 500 }
    );
  }
}
