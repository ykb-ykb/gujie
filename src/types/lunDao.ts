/**
 * 仙网论道论坛类型定义
 * 严格遵循《仙网中枢》扩展包六·第五十二章
 *
 * 五板块、帖子约束、情报标记、论坛搜索
 */

import type { QingBaoKeXinDu } from "./baoHuangTian";

/** 论坛板块（五板块） */
export enum LunDaoBanKuai {
  LUN_DAO = "论道台",
  XUAN_SHANG = "悬赏榜",
  QING_BAO = "情报阁",
  WAN_BAO = "万宝楼",
  ZA_TAN = "杂谈茶馆",
}

/** 论坛帖子 */
export interface LunDaoTieZi {
  id: string;
  /** 所属板块 */
  banKuai: LunDaoBanKuai;
  /** 帖子标题 */
  biaoTi: string;
  /** 帖子正文 */
  neiRong: string;
  /** 发帖者匿名代号 */
  zuoZheDaiHao: string;
  /** 发帖者境界（如「六转蛊仙」） */
  zuoZheJingJie: string;
  /** 发帖时间 */
  faTieShiJian: string;
  /** 点赞数 */
  dianZanShu: number;
  /** 评论数 */
  pingLunShu: number;
  /** 是否标记为情报帖 */
  shiFouQingBao: boolean;
  /** 情报可信度（仅情报帖有值） */
  qingBaoKeXinDu?: QingBaoKeXinDu;
  /** 关联区域（可选） */
  guanLianQuYu?: string;
  /** 是否置顶 */
  zhiDing?: boolean;
}

/** 论坛帖子约束（第五十二章 52.2） */
export const LUN_DAO_TIE_ZI_YUE_SHU = {
  /** 标题最大字数 */
  biaoTiMaxLen: 30,
  /** 正文最大字数 */
  neiRongMaxLen: 500,
  /** 每帖最多评论数（防刷屏） */
  pingLunMaxLen: 100,
} as const;

/** 情报标记徽章颜色 */
export const QING_BAO_KE_XIN_DU_YAN_SE: Record<QingBaoKeXinDu, string> = {
  已证实: "#C5A059",
  待考证: "#6B7B75",
  不可信: "#FF3333",
};

/** 论坛无结果文案 */
export const LUN_DAO_WU_JIE_GUO = "仙网之上，未见此帖。";

/** 帖子内容被拦截提示 */
export const LUN_DAO_TIE_ZI_FAN_SU_TI_SHI = "仙网无法传达此等凡俗信息。";

/** 五板块说明 */
export const LUN_DAO_BAN_KUAI_SHUO_MING: Record<LunDaoBanKuai, string> = {
  [LunDaoBanKuai.LUN_DAO]: "修行论道，道法交流",
  [LunDaoBanKuai.XUAN_SHANG]: "悬赏招募，代价而沽",
  [LunDaoBanKuai.QING_BAO]: "情报买卖，真假自辨",
  [LunDaoBanKuai.WAN_BAO]: "行情求购，万宝流通",
  [LunDaoBanKuai.ZA_TAN]: "五域风闻，闲谈茶馆",
};
