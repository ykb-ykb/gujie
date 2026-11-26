/**
 * 动态成功率统一公式（单一算法源）
 *
 * 用户要求：概率不写死，随玩家实力提升而提升，含指数函数，
 * 参数覆盖流派境界、道痕、蛊虫、空窍成数、资质。
 *
 * 核心：道痕加成采用指数收敛项 A_max·(1 − exp(−K·log10(1+D)))，
 * 单调上升、收敛不膨胀；所有行为 clamp 到合理区间，杜绝 0% 与 100%。
 *
 * 凡蛊师/蛊仙共用。凡境道痕通常极少，提升主要靠蛊虫与空窍成数；
 * 仙境道痕量级可达数十万，指数项主导并收敛。
 *
 * 数值无原著明确出处者均为「游戏化补全」；基础率取现有写死值，
 * 保证零实力时手感与旧版一致，实力提升在其上叠加。
 */

import type { XiuShi } from "@/types/xiuShi";
import { ZiZhiDengJi } from "@/types/guXiu";
import type { LiuPaiJingJie } from "@/types/liuPai";
import {
  LIU_PAI_JING_JIE_JIE_TI,
  getLiuPaiJingJieByDaoHen,
  jiSuanDaoHenChongTuJianYi,
} from "@/types/liuPai";
import { guChongList } from "@/data/mock";
import { getKongQiaoChengShu } from "@/lib/kongQiaoRongLiang";

/** 行为类型 */
export type ChengGongXingWei =
  | "fanJingTuPo" // 凡境突破（1→2 … 4→5）
  | "shengXian" // 升仙（5→6）
  | "xianJingTuPo" // 仙境突破（6→7 … 8→9、9→尊者）
  | "heLian" // 合炼
  | "shengLian" // 升炼
  | "duJie" // 渡劫
  | "guDouShaZhao" // 蛊斗杀招
  | "guDouDunZou" // 蛊斗遁走
  | "yeWaiYingZhan" // 野外迎战
  | "yeWaiTaoPao"; // 野外逃跑

/** 各因子明细（供前端展示） */
export interface ChengGongLvMingXi {
  xingWei: ChengGongXingWei;
  xingWeiMing: string;
  /** 基础成功率（资质+目标难度，零实力时） */
  base: number;
  /** 主修流派道痕数 */
  zhuXiuDaoHen: number;
  /** 道痕指数加成 */
  daoHenBonus: number;
  /** 当前流派境界（由道痕推导） */
  liuPaiJingJie: LiuPaiJingJie;
  /** 流派境界阶梯加成 */
  jingJieBonus: number;
  /** 蛊虫加成 */
  guChongBonus: number;
  /** 空窍成数加成 */
  kongQiaoBonus: number;
  /** 道痕冲突减益系数（0~0.8，已乘入 lv） */
  chongTuJianYi: number;
  /** 最终成功率（%） */
  lv: number;
  /** 下限 */
  min: number;
  /** 上限 */
  max: number;
}

/** 行为配置 */
interface ChengGongPeiZhi {
  xingWei: ChengGongXingWei;
  xingWeiMing: string;
  /** 基础成功率（零实力时） */
  base: number;
  /** 道痕指数加成上限 */
  aMax: number;
  /** 蛊虫加成上限（0 表示该行为不吃蛊虫因子，如渡劫） */
  gCap: number;
  /** 成功率下限（%） */
  min: number;
  /** 成功率上限（%） */
  max: number;
}

/** 指数收敛系数：D=10000 时约达 80%·A_max，D=300000 时约 89%·A_max */
const K = 0.4;

/** 流派境界阶梯加成（下标对应 LIU_PAI_JING_JIE_JIE_TI） */
const JING_JIE_BONUS = [0, 1, 3, 6, 10, 15];

/** 资质→凡境突破基础率（与旧版写死值一致，零道痕手感不变） */
const FAN_JING_BASE: Record<string, number> = {
  [ZiZhiDengJi.JIA_DENG]: 90,
  [ZiZhiDengJi.YI_DENG]: 70,
  [ZiZhiDengJi.BING_DENG]: 50,
  [ZiZhiDengJi.DING_DENG]: 30,
};

/** 资质→升仙基础率（与旧版写死值一致） */
const SHENG_XIAN_BASE: Record<string, number> = {
  [ZiZhiDengJi.JIA_DENG]: 5,
  [ZiZhiDengJi.YI_DENG]: 2,
  [ZiZhiDengJi.BING_DENG]: 0.5,
  [ZiZhiDengJi.DING_DENG]: 0.1,
};

/** 渡劫基础率兜底（与 DU_JIE_PEI_ZHI.jiChuChengGongLv 保持一致；主路径由 duJieGuiZe 传入） */
const DU_JIE_BASE_BY_ZHUAN: Record<number, number> = {
  6: 70,
  7: 55,
  8: 40,
  9: 25,
};

const clamp = (v: number, min: number, max: number) =>
  Math.min(max, Math.max(min, v));

/**
 * 道痕指数收敛加成（共享纯函数，单一公式源）。
 * A_max·(1 − exp(−K·log10(1+D)))：随主修道痕 D 单调上升、收敛至 A_max。
 * 供突破/合炼/渡劫等所有行为复用，确保各处曲线一致。
 */
export function jiSuanDaoHenZhiShuJiaCheng(
  zhuXiuDaoHen: number,
  aMax: number,
): number {
  const d = Number.isFinite(zhuXiuDaoHen) ? Math.max(0, zhuXiuDaoHen) : 0;
  const x = Math.log10(1 + d);
  return aMax * (1 - Math.exp(-K * x));
}

/** 主修流派道痕数 */
function getZhuXiuDaoHen(xiuShi: XiuShi): number {
  return (
    xiuShi.daoHenLieBiao.find((d) => d.leiXing === xiuShi.zhuXiuLiuPai)
      ?.shuLiang ?? 0
  );
}

/** 蛊虫因子：主修流派同源蛊、转数达标、本命蛊加权；封顶 gCap */
function jiSuanGuChongBonus(
  xiuShi: XiuShi,
  muBiaoZhuan: number,
  gCap: number,
): number {
  if (gCap <= 0) return 0;
  const chiYou = [
    ...(xiuShi.kongQiaoFanGu ?? []),
    ...(xiuShi.xianQiaoXianGu ?? []),
  ];
  let he = 0;
  for (const gu of chiYou) {
    if (!gu || gu.zhuangTai === "陨落") continue;
    const def = guChongList.find((c) => c.id === gu.guChongId);
    if (!def) continue;
    if (def.liuPai === xiuShi.zhuXiuLiuPai) he += 1.5;
    if (def.zhuanShu >= muBiaoZhuan) he += 2;
    if (gu.shiBenMingGu) he += 4;
  }
  return Math.min(gCap, he);
}

/** 统一核心：给定行为配置，计算含各因子明细的最终成功率 */
function jiSuanChengGongLvCore(
  xiuShi: XiuShi,
  peiZhi: ChengGongPeiZhi,
  muBiaoZhuan: number,
): ChengGongLvMingXi {
  const zhuXiuDaoHen = getZhuXiuDaoHen(xiuShi);
  const liuPaiJingJie = getLiuPaiJingJieByDaoHen(zhuXiuDaoHen);
  const jingJieIndex = Math.max(
    0,
    LIU_PAI_JING_JIE_JIE_TI.indexOf(liuPaiJingJie),
  );
  const jingJieBonus = JING_JIE_BONUS[jingJieIndex] ?? 0;

  // 指数收敛项（共享纯函数）
  const daoHenBonus = jiSuanDaoHenZhiShuJiaCheng(zhuXiuDaoHen, peiZhi.aMax);

  const guChongBonus = jiSuanGuChongBonus(xiuShi, muBiaoZhuan, peiZhi.gCap);

  // 空窍成数：5 成为基准，±温和加权
  const chengShu = getKongQiaoChengShu(xiuShi);
  const kongQiaoBonus = (chengShu - 5) * 0.8;

  // 道痕冲突减益（乘算，最后一步）
  const chongTuJianYi = Math.min(
    0.8,
    Math.max(0, jiSuanDaoHenChongTuJianYi(xiuShi.daoHenLieBiao) || 0),
  );

  const raw =
    peiZhi.base + daoHenBonus + jingJieBonus + guChongBonus + kongQiaoBonus;
  const lv = clamp(raw * (1 - chongTuJianYi), peiZhi.min, peiZhi.max);

  return {
    xingWei: peiZhi.xingWei,
    xingWeiMing: peiZhi.xingWeiMing,
    base: peiZhi.base,
    zhuXiuDaoHen,
    daoHenBonus,
    liuPaiJingJie,
    jingJieBonus,
    guChongBonus,
    kongQiaoBonus,
    chongTuJianYi,
    lv,
    min: peiZhi.min,
    max: peiZhi.max,
  };
}

/** 突破：自动取 current → current+1（含凡境/升仙/仙境/尊者分支） */
export function jiSuanTuPoChengGongLv(xiuShi: XiuShi): ChengGongLvMingXi {
  const cur = Math.trunc(xiuShi.zhuanShu) || 1;
  const muBiaoZhuan = cur + 1;

  // 凡境 1→2 … 4→5
  if (cur >= 1 && cur <= 4) {
    const base = (FAN_JING_BASE[xiuShi.ziZhi] ?? 30) - (cur - 1) * 10;
    const aMax = cur <= 2 ? 14 : cur === 3 ? 16 : 18;
    const gCap = cur <= 2 ? 16 : cur === 3 ? 18 : 20;
    return jiSuanChengGongLvCore(
      xiuShi,
      {
        xingWei: "fanJingTuPo",
        xingWeiMing: `凡境突破（${cur}转→${muBiaoZhuan}转）`,
        base,
        aMax,
        gCap,
        min: 5,
        max: 95,
      },
      muBiaoZhuan,
    );
  }

  // 升仙 5→6
  if (cur === 5) {
    return jiSuanChengGongLvCore(
      xiuShi,
      {
        xingWei: "shengXian",
        xingWeiMing: "升仙（五转→六转）",
        base: SHENG_XIAN_BASE[xiuShi.ziZhi] ?? 0.1,
        aMax: 8,
        gCap: 10,
        min: 0.5,
        max: 60,
      },
      muBiaoZhuan,
    );
  }

  // 仙境 6→7 / 7→8 / 8→9
  const xianPeiZhi: Record<number, ChengGongPeiZhi> = {
    6: {
      xingWei: "xianJingTuPo",
      xingWeiMing: "仙境突破（六转→七转）",
      base: 40,
      aMax: 35,
      gCap: 20,
      min: 5,
      max: 95,
    },
    7: {
      xingWei: "xianJingTuPo",
      xingWeiMing: "仙境突破（七转→八转）",
      base: 25,
      aMax: 40,
      gCap: 22,
      min: 3,
      max: 95,
    },
    8: {
      xingWei: "xianJingTuPo",
      xingWeiMing: "仙境突破（八转→九转尊者）",
      base: 8,
      aMax: 45,
      gCap: 24,
      min: 1,
      max: 80,
    },
    9: {
      xingWei: "xianJingTuPo",
      xingWeiMing: "突破天道封锁（九转→尊者）",
      base: 1,
      aMax: 20,
      gCap: 12,
      min: 1,
      max: 50,
    },
  };
  const pz =
    xianPeiZhi[cur] ??
    xianPeiZhi[9];
  return jiSuanChengGongLvCore(xiuShi, pz, muBiaoZhuan);
}

/** 合炼/升炼：传目标蛊转数与类型 */
export function jiSuanHeLianChengGongLv(
  xiuShi: XiuShi,
  muBiaoZhuan: number,
  leiXing: "heLian" | "shengLian",
): ChengGongLvMingXi {
  const zhuan = Number.isFinite(muBiaoZhuan) ? Math.max(1, Math.trunc(muBiaoZhuan)) : 1;
  const base = Math.max(5, 95 - 10 * zhuan);
  const isShengLian = leiXing === "shengLian";
  return jiSuanChengGongLvCore(
    xiuShi,
    {
      xingWei: isShengLian ? "shengLian" : "heLian",
      xingWeiMing: isShengLian ? `升炼（目标${zhuan}转）` : `合炼（目标${zhuan}转）`,
      base,
      aMax: isShengLian ? 42 : 32,
      gCap: isShengLian ? 20 : 16,
      min: isShengLian ? 8 : 10,
      max: 95,
    },
    zhuan,
  );
}

/** 渡劫：基础率由 duJieGuiZe 传入（保持单一来源），缺省按转数兜底 */
export function jiSuanDuJieChengGongLv(
  xiuShi: XiuShi,
  jiChuLv?: number,
): ChengGongLvMingXi {
  const cur = Math.trunc(xiuShi.zhuanShu) || 6;
  const base =
    typeof jiChuLv === "number" && Number.isFinite(jiChuLv)
      ? jiChuLv
      : DU_JIE_BASE_BY_ZHUAN[cur] ?? 25;
  return jiSuanChengGongLvCore(
    xiuShi,
    {
      xingWei: "duJie",
      xingWeiMing: `渡劫（${cur}转）`,
      base,
      aMax: 30,
      gCap: 0, // 渡劫靠道痕底蕴，不吃蛊虫因子
      min: 5,
      max: 95,
    },
    cur,
  );
}

/** 战斗类行为：基础率由调用方给出（已含对手强度/资质/境界差等对局因素） */
export type ZhanDouXingWei =
  | "guDouShaZhao"
  | "guDouDunZou"
  | "yeWaiYingZhan"
  | "yeWaiTaoPao";

const ZHAN_DOU_PEI_ZHI: Record<
  ZhanDouXingWei,
  { xingWeiMing: string; aMax: number; gCap: number; min: number; max: number }
> = {
  // 杀招本身已有六成底子，实力加成只做小幅抬升；下限 25 让道痕互斥能真正咬掉收益
  guDouShaZhao: { xingWeiMing: "蛊斗杀招", aMax: 10, gCap: 12, min: 25, max: 95 },
  guDouDunZou: { xingWeiMing: "蛊斗遁走", aMax: 8, gCap: 10, min: 15, max: 80 },
  yeWaiYingZhan: { xingWeiMing: "野外迎战", aMax: 15, gCap: 14, min: 5, max: 95 },
  yeWaiTaoPao: { xingWeiMing: "野外脱身", aMax: 10, gCap: 10, min: 10, max: 90 },
};

/**
 * 战斗类成功率：与突破共用同一套指数公式，仅基础率由调用方传入。
 * 返回 0~100 的百分比（调用方按需 /100）。
 */
export function jiSuanZhanDouChengGongLv(
  xiuShi: XiuShi,
  xingWei: ZhanDouXingWei,
  jiChuBaiFen: number,
  muBiaoZhuan: number,
): ChengGongLvMingXi {
  const cfg = ZHAN_DOU_PEI_ZHI[xingWei];
  const base = Number.isFinite(jiChuBaiFen) ? jiChuBaiFen : cfg.min;
  return jiSuanChengGongLvCore(
    xiuShi,
    {
      xingWei,
      xingWeiMing: cfg.xingWeiMing,
      base,
      aMax: cfg.aMax,
      gCap: cfg.gCap,
      min: cfg.min,
      max: cfg.max,
    },
    Math.max(1, Math.trunc(muBiaoZhuan) || 1),
  );
}
