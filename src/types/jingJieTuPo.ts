export interface JingJieTuPo {
  dangQianZhuanShu: number;
  muBiaoZhuanShu: number;
  qianZhiTiaoJian: QianZhiTiaoJian[];
  tuPoFangShi: string;
  chengGongLv: number;
  shiBaiHouGuo: string;
  shiFouKeNi: boolean;
}

export interface QianZhiTiaoJian {
  leiXing: "修为" | "资源" | "蛊虫" | "道痕" | "流派境界" | "特殊";
  miaoShu: string;
  shiFouManZu: boolean;
  jinDu?: string;
}

// 升仙四阶段
export enum ShengXianJieDuan {
  SUI_QIAO = "碎窍",
  NA_QI = "纳气",
  SHI_FA_ZI_RAN = "师法自然",
  ZHA_QIAO = "炸窍",
}

// 十绝体空窍压力相关（以下刻度与阈值均为游戏化补全，并非原著明确数值）
export const SHI_JUE_TI_KONG_QIAO_YA_LI = {
  JING_BAO_YU_ZHI: 40,   // 警告阈值
  WEI_XIAN_YU_ZHI: 60,   // 危险阈值（走火入魔风险）
  BAO_TI_YU_ZHI: 100,   // 爆体阈值
} as const;

/**
 * 十绝体各境界基础压力（游戏化补全）
 * 依据修为越高、空窍负担越重的设定方向作数值换算，并非原著明确数值。
 */
export const SHI_JUE_TI_JI_CHU_YA_LI: Record<number, number> = {
  1: 5,    // 一转：初觉端倪，压力微弱
  2: 10,   // 二转：压力渐显，尚可承受
  3: 18,   // 三转：压力明显，需时常压制
  4: 28,   // 四转：压力沉重，偶有走火之险
  5: 40,   // 五转：压力巨大，濒临警告线
  6: 55,   // 六转：升仙质变，压力逼近危险线
  7: 70,   // 七转：压力深入险境，走火入魔如影随形
  8: 85,   // 八转：压力濒于爆体，每一步皆如履薄冰
  9: 95,   // 九转：尊者之境，压力距爆体一线之隔
} as const;

/** 十绝体走火入魔后果（游戏化补全，并非原著明确数值） */
export const SHI_JUE_TI_ZOU_HUO_RU_MO = {
  DAO_HEN_SUN_HAI: 0.1,      // 道痕损耗比例10%
  SHOU_YUAN_KOU_CHU: 50,     // 寿元扣除50年
  XIAN_QIAO_SUO_SHUI: 0.2,   // 仙窍缩水比例20%
} as const;

/** 十绝体凡境压力缓解成本（游戏化补全） */
export const SHI_JUE_TI_HUAN_JIE_PEI_ZHI = {
  元石: { XIAO_HAO: 5, YA_LI: 10 },
  真元: { XIAO_HAO: 5, YA_LI: 3 },
} as const;
