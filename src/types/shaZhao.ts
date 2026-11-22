/**
 * 杀招与仙蛊屋类型定义
 * 严格遵循《蛊真人》原著设定
 */

/** 杀招类型枚举 */
export enum ShaZhaoLeiXing {
  CHANG_GUI = "常规杀招",
  ZHAN_CHANG = "战场杀招",
  XIAN_GU_WU = "仙蛊屋",
  DANG_DAI_GU_ZHEN = "当代蛊阵",
  SHANG_GU_ZHAN_ZHEN = "上古战阵",
  TU_TENG = "图腾杀招",
  HUN_XIU_FU_NENG = "魂修赋能",
}

/** 杀招效果分类 */
export type ShaZhaoXiaoGuoFenLei = "攻伐" | "防御" | "挪移" | "治疗" | "侦查" | "辅助";

/** 杀招接口 */
export interface ShaZhao {
  id: string;
  mingCheng: string;
  /** 效果分类：攻伐/防御/挪移/治疗/侦查 */
  xiaoGuoFenLei: ShaZhaoXiaoGuoFenLei;
  /** 类型分类 */
  leiXingFenLei: ShaZhaoLeiXing;
  /** 核心蛊虫列表（必须全部拥有且状态正常，缺一不可释放） */
  heXinGuChong: string[];
  /** 辅助蛊虫列表（锦上添花，缺之则威力下降但仍可释放） */
  fuZhuGuChong: string[];
  /** 所需蛊虫列表（完整清单，含核心+辅助，用于展示和搜索） */
  suoXuGuChong: string[];
  /** 所属流派 */
  liuPai: string;
  /** 是否为仙蛊残方 */
  shiXianGuCanFang: boolean;
  /** 是否为仙道杀招 */
  shiXianDaoShaZhao: boolean;
  /** 描述 */
  miaoShu?: string;
}

/** 杀招释放校验结果 */
export interface ShaZhaoJiaoYanJieGuo {
  /** 是否可释放 */
  keShiFang: boolean;
  /** 缺失的核心蛊虫列表 */
  queShiHeXinGu: string[];
  /** 缺失的辅助蛊虫列表（仅提示，不阻止释放） */
  queShiFuZhuGu: string[];
  /** 状态异常的蛊虫列表（饥饿/反噬/陨落） */
  yiChangGuChong: { guChongId: string; yiChang: string }[];
  /** 预估威力倍率（缺辅助蛊则下降） */
  weiLiBeiLv: number;
  /** 说明信息 */
  shuoMing?: string;
}

/** 杀招本质定义（必须在杀招详情页中标注） */
export const SHA_ZHAO_BEN_ZHI =
  "杀招的本质是一道仙蛊残方。仙蛊是固化下来的杀招，杀招是尚未固化为仙蛊的组合方案。" +
  "杀招非凭空而发，必须以蛊虫为基——核心蛊缺一不可，辅助蛊多多益善。" +
  "催动杀招非消耗真元放技能，而是多蛊齐鸣、道痕共鸣的结果。";

/** 仙蛊屋接口 */
export interface XianGuWu {
  id: string;
  mingCheng: string;
  /** 转数 */
  zhuanShu: 6 | 7 | 8 | 9;
  /** 核心仙蛊 */
  heXinXianGu: string;
  /** 所属流派 */
  liuPai: string;
  /** 附带杀招列表 */
  fuDaiShaZhao: string[];
  /** 所有者 */
  suoYouZhe: string;
  /** 位置（五域） */
  weiZhi: string;
  /** 描述 */
  miaoShu?: string;
}

/** 仙蛊屋战力约束文本（必须在详情页渲染） */
export const XIAN_GU_WU_ZHAN_LI_YUE_SHU =
  "七转仙蛊屋可抗衡八转蛊仙，八转仙蛊屋可在一定时间内对抗亚仙尊。仙蛊屋是阵道巅峰产物，主要战斗方式是撞击和附带的杀招。";
