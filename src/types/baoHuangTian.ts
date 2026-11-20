/**
 * 宝黄天交易系统类型定义
 * 严格遵循《蛊真人》原著设定
 * 宝黄天为非实名制交易市场，禁止显示真实姓名或势力名称
 *
 * 第七号强制覆盖包 · 第六十 / 六十一章
 * 扩展包八 · 第六十七章（权限修订 + 用户售卖 + 颁布悬赏）
 */

// ========== 商品类型（六十章 60.4 五大模块） ==========
/** 商品类型：仙材 / 蛊虫 / 情报 / 传承残方 */
export type BaoHuangTianShangPinLeiXing = "仙材" | "蛊虫" | "情报" | "传承残方";

/** 货币类型（六十一章 61 强制定义：元石 / 仙元石） */
export type HuoBiLeiXing = "元石" | "仙元石";

/** 情报可信度（仅情报类商品使用） */
export type QingBaoKeXinDu = "已证实" | "待考证" | "不可信";

/** 宝黄天商品（六十一章 61 强制定义） */
export interface BaoHuangTianItem {
  id: string;
  mingCheng: string;
  leiXing: BaoHuangTianShangPinLeiXing;
  dangQianZuiGaoChuJia: number;
  huoBiLeiXing: HuoBiLeiXing;
  chuJiaZheDaiHao: string;
  daoJiShi: number;
  /** 是否为仙蛊，若是则唯一 */
  shiFouXianGu: boolean;
  /** 情报可信度（仅情报类商品使用） */
  qingBaoKeXinDu?: QingBaoKeXinDu;
  /** 所属流派（仅传承残方使用） */
  liuPai?: string;
  /** 商品来源区域 */
  laiYuanQuYu: string;
  /** 商品描述 */
  miaoShu: string;
  /** 购买该情报后将涉及的蛊仙代号（用于恩怨录·仇杀榜联动） */
  sheJiGuXianDaiHao?: string;
  /**
   * 关联的蛊虫图鉴 ID
   * 蛊虫类商品必须携带，用于与《万蛊图录》互校转数与仙蛊唯一性；
   * 名称只是展示文案，ID 才是唯一事实来源。
   */
  guChongId?: string;
}

/** 宝黄天成交订单（六十一章 61 强制定义） */
export interface BaoHuangTianOrder {
  id: string;
  maiJiaId: string;
  maiJiaDaiHao: string;
  shangPinId: string;
  chengJiaoJia: number;
  chengJiaoShiJian: string;
  /** 5% 抽成税额 */
  shuiShouJinE: number;
  shiFouYiJiaoFu: boolean;
}

/** 求购信息（六十章 60.4 模块五） */
export interface BaoHuangTianQiuGou {
  id: string;
  mingCheng: string;
  leiXing: BaoHuangTianShangPinLeiXing;
  biaoJia: number;
  huoBiLeiXing: HuoBiLeiXing;
  faBuZheDaiHao: string;
  faBuShiJian: string;
  /** 是否已被供货者接单 */
  shiFouYiChengJiao: boolean;
}

// ========== 访问权限（扩展包八·第六十七章 修订版） ==========
/** 交易区：禁止进入 / 核心内市 / 全域 */
export type BaoHuangTianShiChangQu = "禁止进入" | "核心内市" | "全域";

export interface BaoHuangTianQuanXian {
  shiChangQu: BaoHuangTianShiChangQu;
  keYongHuoBi: HuoBiLeiXing;
  /** 可交易区仅展示该货币计价的商品（null 表示不限） */
  xianShiHuoBi: HuoBiLeiXing | null;
  quanXianMiaoShu: string;
}

/**
 * 判定宝黄天访问权限（扩展包八·第六十七章 修订）
 * - 一转至五转（凡境）：禁止进入，入口置灰
 * - 六转及以上（仙境）：核心内市，仙元石交易
 * - 两天生灵（白天/黑天出生）：不受境界限制，可进入全域
 */
export function getBaoHuangTianQuanXian(
  zhuanShu: number,
  shiFouLiangTianShengLing: boolean,
): BaoHuangTianQuanXian {
  if (shiFouLiangTianShengLing) {
    return {
      shiChangQu: "全域",
      keYongHuoBi: "仙元石",
      xianShiHuoBi: null,
      quanXianMiaoShu: "两天生灵，不受境界限制，可通行全域。",
    };
  }
  if (zhuanShu >= 6) {
    return {
      shiChangQu: "核心内市",
      keYongHuoBi: "仙元石",
      xianShiHuoBi: "仙元石",
      quanXianMiaoShu: "仙道境界，可入宝黄天核心内市，以仙元石结算。",
    };
  }
  return {
    shiChangQu: "禁止进入",
    keYongHuoBi: "元石",
    xianShiHuoBi: "元石",
    quanXianMiaoShu: "凡境修为，神识不足以穿透宝黄天壁垒。",
  };
}

/** 是否可进入宝黄天（凡境禁止） */
export function keRuBaoHuangTian(quanXian: BaoHuangTianQuanXian): boolean {
  return quanXian.shiChangQu !== "禁止进入";
}

/** 是否为两天生灵（白天/黑天出生），不受境界限制 */
export function isLiangTianShengLing(chuShengQuYu: string): boolean {
  return chuShengQuYu === "白天" || chuShengQuYu === "黑天";
}

/** 三档市场区清单（用于权限选择 UI） */
export const BAO_HUANG_TIAN_SHI_CHANG_QU_LIST: BaoHuangTianShiChangQu[] = [
  "核心内市",
  "全域",
];

// ========== 出价者代号生成规则 ==========
/**
 * 出价者代号（六十章 60.5·3）
 * 宝黄天为非实名制交易市场。
 * 优先使用用户在仙籍中设置的全局匿名代号，否则按境界生成。
 * 格式：神秘散修 Lv.X / 匿名蛊仙 Lv.X
 */
export function generateChuJiaZheDaiHao(
  level: number,
  isGuXian: boolean,
  ziDingYiDaiHao?: string,
): string {
  if (ziDingYiDaiHao && ziDingYiDaiHao.trim()) {
    return ziDingYiDaiHao.trim();
  }
  return isGuXian ? `匿名蛊仙 Lv.${level}` : `神秘散修 Lv.${level}`;
}

// ========== 交易规则常量 ==========
/** 成交税：5%（六十章 60.5·6 硬编码） */
export const BAO_HUANG_TIAN_CHENG_JIAO_SHUI_LV = 0.05;

/** 税收去向文案（六十章 60.5·6） */
export const BAO_HUANG_TIAN_SHUI_SHOU_QU_XIANG = "天意收取，用于维持仙网运转";

/** 神识入宝黄过场文案（六十章 60.2） */
export const SHEN_SHI_CHU_QIAO_WEN_AN = "神识出窍，入宝黄天。";

/** 凡境用户内市提示（六十章 60.3） */
export const BAO_HUANG_TIAN_JIN_JIE_TI_SHI = "境界不足，无法进入内市。";

/** 低转用户闯入内市拦截文案（六十章 60.3） */
export const BAO_HUANG_TIAN_NEI_SHI_LAN_JIE = "天道法则压制，神识不足，无法穿透内市壁垒。";

/** 搜索无结果文案（六十章 60.6） */
export const BAO_HUANG_TIAN_WU_JIE_GUO = "宝黄天中无此物，天意亦难寻。";

/** 流拍文案（六十章 60.5·5） */
export const BAO_HUANG_TIAN_LIU_PAI = "天道不佑，流拍。";

/** 虚假情报被举报文案（六十章 60.7） */
export const BAO_HUANG_TIAN_XU_JIA_QING_BAO = "天意不容欺瞒";

// ========== 上架售卖（扩展包八·第六十七章 67.2） ==========
/** 上架费比例：起拍价的 1% */
export const BAO_HUANG_TIAN_SHANG_JIA_FEI_LV = 0.01;

/** 倒计时选项（最短 1 小时，最长 7 天，单位：秒） */
export const DAO_JI_SHI_XUAN_XIANG: { label: string; miao: number }[] = [
  { label: "1 小时", miao: 3600 },
  { label: "6 小时", miao: 21600 },
  { label: "1 天", miao: 86400 },
  { label: "3 天", miao: 259200 },
  { label: "7 天", miao: 604800 },
];

/** 凡境禁入弹窗文案（扩展包八·67.1） */
export const BAO_HUANG_TIAN_FAN_JING_JIN_RU =
  "凡境修为不足，神识无法穿透宝黄天壁垒。晋升六转后可入。";

/** 情报类商品示例文案 */
export const QING_BAO_SHANG_PIN_SHI_LI = [
  "北原某处福地即将开启的坐标",
  "某位五转强者的致命弱点",
  "影宗分魂最近一次出现的位置",
  "东海深处上古战阵遗迹方位",
  "西漠矿脉分布图",
  "南疆十万大山中隐世强者名录",
] as const;

/** 交易规则约束 */
export const BAO_HUANG_TIAN_JIAO_YI_GUI_ZE = {
  /** 六转仙元石是宝黄天最常见的交易货币 */
  changJianHuoBi: "六转仙元石",
  /** 七转以下的交易（仙蛊除外）多使用仙元石结算 */
  qiZhuanYiXiaJieSuan: "仙元石",
  /** 更高层次交易偏向以物易物 */
  gaoCengCiJiaoYi: "以物易物",
  /** 非实名制交易 */
  feiShiMingZhi: true,
} as const;
