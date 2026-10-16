/**
 * 出生区域类型定义
 * 五域两天出生点数据
 * 严格遵循《蛊真人》原著设定
 */

/** 区域类型 */
export type QuYuLeiXing = "五域" | "两天";

/** 出生区域接口 */
export interface ChuShengQuYu {
  /** 唯一标识 */
  id: string;
  /** 名称 */
  mingCheng: string;
  /** 类型：五域 / 两天 */
  leiXing: QuYuLeiXing;
  /** 界壁名称 */
  jieBiMingCheng: string;
  /** 主色调（CSS颜色值） */
  zhuSeDiao: string;
  /** 辅色（CSS颜色值） */
  fuSe: string;
  /** 地形特征 */
  diXingTeZheng: string;
  /** 道痕倾向 */
  daoHenQingXiang: string;
  /** 势力格局 */
  shiLiGeJu: string;
  /** 初始资源 */
  chuShiZiYuan: string[];
  /** 认知状态 */
  renZhiZhuangTai: string;
  /** 开窍地点 */
  kaiQiaoDiDian: string;
  /** 开窍仪式 */
  kaiQiaoYiShi: string;
  /** 特色危险 */
  teSeWeiXian: string;
  /** 是否可选新手号 */
  keXinHaoXuanZe: boolean;
}

/** 区域主题色数据 */
export interface QuYuZhuTiSe {
  /** 主色调 */
  primaryColor: string;
  /** 辅色 */
  secondaryColor: string;
  /** 是否为两天区域 */
  isTwoDays: boolean;
  /** 认知状态 */
  renZhiZhuangTai: string;
}

/**
 * 出生区域主题色映射表
 * ⚠ 注意：完整的全区域色卡（含秘境、福地）请使用 @/constants/regionTheme
 * 此处仅保留出生区域的精简映射，用于类型定义与兼容。
 * 色值必须与 regionTheme.ts 总表保持一致。
 */
export const CHU_SHENG_ZHU_TI_SE: Record<string, QuYuZhuTiSe> = {
  中洲: {
    primaryColor: "#C5A059",
    secondaryColor: "#2B4A3F",
    isTwoDays: false,
    renZhiZhuangTai: "通晓外界",
  },
  南疆: {
    primaryColor: "#2E7D32",
    secondaryColor: "#00C853",
    isTwoDays: false,
    renZhiZhuangTai: "模糊认知",
  },
  北原: {
    primaryColor: "#8B7355",
    secondaryColor: "#8B0000",
    isTwoDays: false,
    renZhiZhuangTai: "模糊认知",
  },
  西漠: {
    primaryColor: "#D4A017",
    secondaryColor: "#FF8C00",
    isTwoDays: false,
    renZhiZhuangTai: "通晓外界",
  },
  东海: {
    primaryColor: "#1E88E5",
    secondaryColor: "#00CED1",
    isTwoDays: false,
    renZhiZhuangTai: "通晓外界",
  },
  白天: {
    primaryColor: "#B0C4DE",
    secondaryColor: "#F0F8FF",
    isTwoDays: true,
    renZhiZhuangTai: "通晓外界",
  },
  黑天: {
    primaryColor: "#E0E0E0",
    secondaryColor: "#4A148C",
    isTwoDays: true,
    renZhiZhuangTai: "通晓外界",
  },
};
