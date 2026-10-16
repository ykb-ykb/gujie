/**
 * 天意香火供奉系统类型定义
 * 严格遵循《仙网中枢》扩展包四·第三十七章
 *
 * 核心约束：
 * - 供奉金额为 1-200 的整数人民币元，无小数
 * - 香火愿力 = 供奉金额 × 3（硬编码）
 * - 称号按金额区间自动匹配
 * - 香火愿力与现实货币、仙元石/元石完全隔离
 */

// ========== 常量 ==========

/** 最低供奉金额（元） */
export const XIANG_HUO_JIN_E_MIN = 1;

/** 最高供奉金额（元） */
export const XIANG_HUO_JIN_E_MAX = 200;

/** 愿力换算系数：香火愿力 = 供奉金额 × 3 */
export const XIANG_HUO_YUAN_LI_XI_SHU = 3;

/** 支付网关手续费率（0.6%） */
export const XIANG_HUO_SHOU_XU_FEI_LV = 0.006;

/** 附言最大字数 */
export const XIANG_HUO_FU_YAN_MAX_LEN = 30;

/** 超出上限提示文案 */
export const XIANG_HUO_CHAO_XIAN_TI_SHI = "天意不受贪供，上限二百。";

// ========== 供奉档位 ==========

/** 香火供奉档位（预设快捷档位） */
export interface XiangHuoDangWei {
  /** 档位标识 */
  key: string;
  /** 档位名称 */
  mingCheng: string;
  /** 预设金额（元） */
  jinE: number;
  /** 对应香火愿力 */
  yuanLi: number;
  /** 对应供奉称号 */
  chengHao: string;
}

// ========== 供奉称号 ==========

/** 香火供奉称号 */
export interface XiangHuoChengHao {
  /** 称号标识 */
  key: string;
  /** 称号名称 */
  mingCheng: string;
  /** 金额区间下限（含） */
  minJinE: number;
  /** 金额区间上限（含） */
  maxJinE: number;
}

/** 供奉称号区间表（硬编码，按金额自动匹配） */
export const XIANG_HUO_CHENG_HAO_BIAO: readonly XiangHuoChengHao[] = [
  { key: "yiLvXinXiang", mingCheng: "一缕心香", minJinE: 1, maxJinE: 5 },
  { key: "qingXiangJuShi", mingCheng: "清香居士", minJinE: 6, maxJinE: 17 },
  { key: "changMingHuFa", mingCheng: "长明护法", minJinE: 18, maxJinE: 65 },
  { key: "jinShenGongFeng", mingCheng: "金身供奉", minJinE: 66, maxJinE: 199 },
  { key: "dianTangHuFa", mingCheng: "殿堂护法", minJinE: 200, maxJinE: 200 },
];

// ========== 供奉记录 ==========

/** 香火供奉记录 */
export interface XiangHuoGongFeng {
  /** 记录ID */
  id: string;
  /** 供奉者仙籍编号 */
  xianJiBianHao: string;
  /** 供奉金额（1-200 整数，人民币元） */
  jinE: number;
  /** 获得香火愿力（= 金额 × 3） */
  yuanLi: number;
  /** 供奉称号 */
  chengHao: string;
  /** 附言（≤30字，可选） */
  fuYan?: string;
  /** 是否匿名供奉 */
  niMing: boolean;
  /** 供奉时间（ISO 字符串） */
  shiJian: string;
  /** 关联的现实货币订单号 */
  dingDanHao?: string;
}

// ========== 现实货币订单 ==========

/** 现实货币支付订单状态 */
export type ZhiFuZhuangTai = "待支付" | "已支付" | "已取消" | "已退款";

/** 现实货币支付订单 */
export interface RealWorldPayment {
  /** 订单号 */
  dingDanHao: string;
  /** 供奉者仙籍编号 */
  xianJiBianHao: string;
  /** 供奉金额（人民币元） */
  jinE: number;
  /** 支付网关手续费（保留两位小数） */
  shouXuFei: number;
  /** 天意实际到账（保留两位小数） */
  shiJiDaoZhang: number;
  /** 订单状态 */
  zhuangTai: ZhiFuZhuangTai;
  /** 创建时间 */
  chuangJianShiJian: string;
  /** 支付完成时间 */
  zhiFuShiJian?: string;
}

// ========== 愿力消耗场景 ==========

/** 香火愿力消耗场景 */
export interface XiangHuoXiaoHaoChangJing {
  /** 场景标识 */
  key: string;
  /** 场景名称 */
  mingCheng: string;
  /** 消耗愿力 */
  haoFei: number;
  /** 场景说明 */
  shuoMing: string;
  /** 图标字符 */
  tuBiao: string;
}

// ========== 纯函数 ==========

/**
 * 截断供奉金额至合法区间
 * 输入超过上限时截断为 200，低于下限时截断为 1，非整数取整
 */
export function jieDuanJinE(jinE: number): number {
  if (!Number.isFinite(jinE)) return XIANG_HUO_JIN_E_MIN;
  const zhengShu = Math.floor(jinE);
  if (zhengShu > XIANG_HUO_JIN_E_MAX) return XIANG_HUO_JIN_E_MAX;
  if (zhengShu < XIANG_HUO_JIN_E_MIN) return XIANG_HUO_JIN_E_MIN;
  return zhengShu;
}

/**
 * 计算香火愿力：愿力 = 供奉金额 × 3
 * 入参自动截断至合法区间
 */
export function jiSuanYuanLi(jinE: number): number {
  return jieDuanJinE(jinE) * XIANG_HUO_YUAN_LI_XI_SHU;
}

/**
 * 按金额区间匹配供奉称号
 */
export function piPeiChengHao(jinE: number): string {
  const heFaJinE = jieDuanJinE(jinE);
  const chengHao = XIANG_HUO_CHENG_HAO_BIAO.find(
    (item) => heFaJinE >= item.minJinE && heFaJinE <= item.maxJinE
  );
  return chengHao?.mingCheng ?? "一缕心香";
}

/**
 * 计算支付网关手续费（0.6%，保留两位小数）
 */
export function jiSuanShouXuFei(jinE: number): number {
  return Number((jieDuanJinE(jinE) * XIANG_HUO_SHOU_XU_FEI_LV).toFixed(2));
}

/**
 * 计算天意实际到账金额（保留两位小数）
 */
export function jiSuanShiJiDaoZhang(jinE: number): number {
  const heFaJinE = jieDuanJinE(jinE);
  return Number((heFaJinE - jiSuanShouXuFei(heFaJinE)).toFixed(2));
}

/**
 * 生成供奉全服广播文案（按金额区间分五级）
 * 匿名供奉者统一以「神秘修士」代称
 */
export function shengChengGongFengBoBao(
  jinE: number,
  xianJiBianHao: string,
  niMing: boolean
): string {
  const heFaJinE = jieDuanJinE(jinE);
  const zhe = niMing ? "神秘修士" : xianJiBianHao;

  if (heFaJinE >= 200) {
    return `仙网震荡，${zhe}重塑殿堂，天道法则为其让路，天意亲降法旨，赐号「殿堂护法」。`;
  }
  if (heFaJinE >= 66) {
    return `仙网轰鸣，一座金身自${zhe}处凝聚，天道法则为之侧目，天意为之颔首。`;
  }
  if (heFaJinE >= 18) {
    return `仙网剧震，一盏长明灯自${zhe}处亮起，照亮一域，天意为之动容。`;
  }
  if (heFaJinE >= 6) {
    return `仙网震动，一柱清香自${zhe}处升腾，天意为之侧目。`;
  }
  return `仙网微微震动，一缕香火自${zhe}处燃起。`;
}

/**
 * 生成供奉成功提示文案
 */
export function shengChengGongFengChengGongTiShi(jinE: number): string {
  return `一缕香火自汝处升起，天意已收到汝的供奉。愿力+${jiSuanYuanLi(jinE)}。`;
}
