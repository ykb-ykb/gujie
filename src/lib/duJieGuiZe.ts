/**
 * 主动应劫规则
 *
 * 道痕奖励沿用仙籍页既有数值；首劫即刻、仙元消耗、成败概率、
 * 道痕加成与应劫间隔均为游戏化规则，并非原著明确数值。
 *
 * 成功率随主修道痕提升而提升：道痕加成采用指数收敛项（上限 30），
 * 取代旧版线性 +20 上限，统一走 @/lib/chengGongLv 的共享公式核。
 */

import { jiSuanDaoHenZhiShuJiaCheng } from "@/lib/chengGongLv";

/** 渡劫道痕指数加成上限（取代旧版线性 +20） */
const DU_JIE_DAO_HEN_A_MAX = 30;

export const DU_JIE_SHUN_XU = ["地灾", "天劫", "浩劫", "万劫"] as const;

export type DuJieLeiXing = (typeof DU_JIE_SHUN_XU)[number];

export interface DuJiePeiZhi {
  leiXing: DuJieLeiXing;
  /** 每次应劫消耗的仙元余量 */
  xianYuanXiaoHao: number;
  /** 不计主修道痕加成时的成功率（百分比） */
  jiChuChengGongLv: number;
  /** 成功后增加的主修道痕 */
  daoHenJiangLi: number;
  /** 本次结算后到下次应劫的蛊界年数 */
  zhouQiNian: number;
  /** 失败时主修道痕的损毁比例 */
  shiBaiDaoHenSunShiBiLi: number;
}

export const DU_JIE_PEI_ZHI: Record<DuJieLeiXing, DuJiePeiZhi> = {
  地灾: {
    leiXing: "地灾",
    xianYuanXiaoHao: 40,
    jiChuChengGongLv: 70,
    daoHenJiangLi: 250,
    zhouQiNian: 1,
    shiBaiDaoHenSunShiBiLi: 0.1,
  },
  天劫: {
    leiXing: "天劫",
    xianYuanXiaoHao: 80,
    jiChuChengGongLv: 55,
    daoHenJiangLi: 750,
    zhouQiNian: 2,
    shiBaiDaoHenSunShiBiLi: 0.1,
  },
  浩劫: {
    leiXing: "浩劫",
    xianYuanXiaoHao: 160,
    jiChuChengGongLv: 40,
    daoHenJiangLi: 7250,
    zhouQiNian: 3,
    shiBaiDaoHenSunShiBiLi: 0.1,
  },
  万劫: {
    leiXing: "万劫",
    xianYuanXiaoHao: 320,
    jiChuChengGongLv: 25,
    daoHenJiangLi: 86750,
    zhouQiNian: 5,
    shiBaiDaoHenSunShiBiLi: 0.1,
  },
};

/** 六至九转依次面对地灾、天劫、浩劫、万劫。 */
export function getDuJiePeiZhi(zhuanShu: number): DuJiePeiZhi {
  const zhuan = Number.isFinite(zhuanShu) ? Math.trunc(zhuanShu) : 6;
  const index = Math.min(3, Math.max(0, zhuan - 6));
  return DU_JIE_PEI_ZHI[DU_JIE_SHUN_XU[index]];
}

/** 主修道痕加成：指数收敛、上限 30（取代旧版线性 +20），随实力提升而提升。 */
export function getDuJieDaoHenJiaCheng(
  zhuanShu: number,
  zhuXiuDaoHen: number
): number {
  return jiSuanDaoHenZhiShuJiaCheng(zhuXiuDaoHen, DU_JIE_DAO_HEN_A_MAX);
}

export function jiSuanYingJieChengGongLv(
  zhuanShu: number,
  zhuXiuDaoHen: number
): number {
  const base = getDuJiePeiZhi(zhuanShu).jiChuChengGongLv;
  return Math.min(
    95,
    Math.max(5, base + getDuJieDaoHenJiaCheng(zhuanShu, zhuXiuDaoHen))
  );
}

export interface YingJieJieGuo {
  /** 是否已完成一次应劫结算；校验未通过时为 false */
  ok: boolean;
  /** 已结算时，是否成功渡过 */
  chengGong?: boolean;
  msg: string;
  zaiJieLeiXing?: DuJieLeiXing;
  xianYuanXiaoHao?: number;
  chengGongLv?: number;
  /** 正数为新增，负数为主修道痕损毁 */
  daoHenBianHua?: number;
  baoTi?: boolean;
}
