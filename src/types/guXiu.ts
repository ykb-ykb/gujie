/**
 * 蛊修境界体系类型定义
 * 严格遵循《蛊真人》原著设定
 */

import type { FuDiDengJi } from "./fuDi";

/** 蛊师小境界枚举 */
export enum GuShiXiaoJingJie {
  CHU_JIE = "初阶",
  ZHONG_JIE = "中阶",
  GAO_JIE = "高阶",
  DIAN_FENG = "巅峰",
}

/** 蛊师真元等级（凡境） */
export enum ZhenYuanDengJi {
  QING_TONG = "青铜真元",     // 一转
  CHI_TIE = "赤铁真元",       // 二转
  BAI_YIN = "白银真元",       // 三转
  HUANG_JIN = "黄金真元",     // 四转
  ZI_JING = "紫晶真元",       // 五转
}

/** 蛊师资质等级 */
export enum ZiZhiDengJi {
  JIA_DENG = "甲等",
  YI_DENG = "乙等",
  BING_DENG = "丙等",
  DING_DENG = "丁等",
}

/** 凡蛊师实体接口 */
export interface FanGuShi {
  /** 当前转数，1-5 */
  zhuanShu: 1 | 2 | 3 | 4 | 5;
  /** 小境界 */
  xiaoJingJie: GuShiXiaoJingJie;
  /** 真元等级，由转数决定 */
  zhenYuanDengJi: ZhenYuanDengJi;
  /** 资质等级 */
  ziZhi: ZiZhiDengJi;
  /** 空窍内蛊虫列表 */
  kongQiaoGuChong: string[];
  /** 当前真元余量，0-100百分比 */
  zhenYuanYuLiang: number;
  /** 寿元剩余（年） */
  shouYuanShengYu: number;
}

/** 蛊仙仙元等级 */
export enum XianYuanDengJi {
  QING_TI = "青提仙元",       // 六转
  HONG_ZAO = "红枣仙元",       // 七转
  BAI_LI = "白荔仙元",         // 八转
  HUANG_XING = "黄杏仙元",     // 九转
}

/** 仙窍类型 */
export enum XianQiaoLeiXing {
  FU_DI = "福地",             // 六转至七转
  DONG_TIAN = "洞天",         // 八转至九转
}

/** 蛊仙实体接口 */
export interface GuXian {
  zhuanShu: 6 | 7 | 8 | 9;
  xianYuanDengJi: XianYuanDengJi;
  xianQiaoLeiXing: XianQiaoLeiXing;
  fuDiDengJi?: FuDiDengJi;
  /** 主修流派 */
  zhuXiuLiuPai: string;
  /** 辅修流派列表 */
  fuXiuLiuPai: string[];
  /** 仙元石数量（硬通货） */
  xianYuanShi: number;
  /** 仙窍内蛊虫 */
  xianQiaoGuChong: string[];
  /** 灾劫倒计时（年） */
  zaiJieDaoJiShi: number;
  /** 寿元剩余（年） */
  shouYuanShengYu: number;
  /** 当前所在位置 */
  dangQianWeiZhi: string;
  /** 状态：待命 / 执行中 / 被追杀 / 渡劫中 */
  zhuangTai: "待命" | "执行中" | "被追杀" | "渡劫中";
}

/**
 * 仙元兑换比例（硬编码，实际比例约120:1至130:1）
 * 低转仙元催动高转蛊虫有损耗
 */
export const XIAN_YUAN_DUI_HUAN_BI_LI = {
  /** 青提仙元兑换红枣仙元比例 */
  QING_TI_TO_HONG_ZAO: 125,
  /** 红枣仙元兑换白荔仙元比例 */
  HONG_ZAO_TO_BAI_LI: 125,
  /** 白荔仙元兑换黄杏仙元比例 */
  BAI_LI_TO_HUANG_XING: 125,
} as const;
