/**
 * 五域地理与界壁类型定义
 * 严格遵循《蛊真人》原著设定
 */

/** 五域两天名称 */
export type WuYuMingCheng =
  | "东海"
  | "西漠"
  | "北原"
  | "南疆"
  | "中洲"
  | "白天"
  | "黑天";

/** 区域大类：五域 / 两天 */
export type QuYuDaLei = "五域" | "两天";

/** 五域接口 */
export interface WuYu {
  mingCheng: WuYuMingCheng;
  /** 大类：五域 / 两天 */
  daLei: QuYuDaLei;
  /** 界壁名称 */
  jieBiMingCheng: string;
  /** 界壁特性 */
  jieBiTeXing: string;
  /** 主要势力 */
  zhuYaoShiLi: string[];
  /** 区域描述 */
  miaoShu: string;
  /** 主题色（CSS 变量或颜色值） */
  zhuTiSe: string;
  /** 卡片 variant */
  cardVariant: "default" | "gold" | "blood" | "green";
  /** 横幅颜色 */
  bannerColor: "blood" | "gold" | "green";
  /** 主要流行流派（原著设定：各域流派分布不均） */
  zhuLiuLiuPai: string[];
  /** 特色资源产出 */
  teSeZiYuan: string[];
  /** 蛊虫掉落倾向（该域更容易获得的蛊虫流派） */
  guChongDiaoLuQingXiang: string[];
}

/** 界壁压制系数
 *  界壁对修为层次越高的生命，阻碍越强
 *  六转以上蛊仙跨域时仙元消耗增加
 */
export const JIE_BI_YA_ZHI_XI_SHU: Record<number, number> = {
  1: 1.0,   // 一转：无明显压制
  2: 1.0,   // 二转：无明显压制
  3: 1.1,   // 三转：轻微压制
  4: 1.2,   // 四转：轻度压制
  5: 1.5,   // 五转：中度压制
  6: 2.0,   // 六转：显著压制
  7: 2.5,   // 七转：强力压制
  8: 3.0,   // 八转：极度压制
  9: 4.0,   // 九转：恐怖压制
};

/** 界壁硬约束数据 */
export const WU_YU_JIE_BI = {
  中洲: "中洲圣贤界壁",
  南疆: "南疆瘴气界壁",
  北原: "北原甘草界壁",
  西漠: "西漠狂炎界壁",
  东海: "东海苍水界壁",
} as const;
