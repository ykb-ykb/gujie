/**
 * 势力体系类型定义
 * 严格遵循《蛊真人》原著设定
 */

/** 阵营 */
export type ShiLiZhenYing = "正道" | "魔道" | "中立";

/** 势力类型 */
export type ShiLiLeiXing = "正道" | "魔道" | "散修" | "家族" | "宗门";

/** 势力分级（决定结缘门槛） */
export type ShiLiDengJi =
  | "凡俗" // 一至三转可加入
  | "内门" // 四至五转可加入
  | "顶级"; // 六转及以上可加入

/**
 * 势力结缘配置
 * 势力与修士之间的归属关系，包含结缘条件、初始声望、特色与排他性
 */
export interface ShiLiJieYuan {
  /** 势力等级（决定结缘境界门槛） */
  dengJi: ShiLiDengJi;
  /** 阵营归属 */
  zhenYing: ShiLiZhenYing;
  /** 最低转数要求 */
  zuiDiJingJie: number;
  /** 特定出生区域要求，如"南疆出生" */
  teDingWuYu?: string;
  /** 正道势力要求声望不得为负（true 时校验） */
  xuYaoZhengShengWang?: boolean;
  /** 加入后的初始声望 */
  chuShiShengWang: number;
  /** 专属任务池标识 */
  zhuanShuRenWuBiao: string;
  /** 势力特色说明 */
  shiLiTeSe: string;
  /** 排他性说明（加入后不能同时加入的势力） */
  paiXiXianZhi: string;
  /** 加入后在宝黄天的税率（0~1，正道5%/魔道10%/散修5%） */
  baoHuangTianShuiLv: number;
  /** 是否为散修势力（无门无派，自由度最高） */
  sanXiuShiLi?: boolean;
}

/** 势力接口 */
export interface ShiLi {
  id: string;
  /** 势力名称 */
  mingCheng: string;
  /** 势力类型 */
  leiXing: ShiLiLeiXing;
  /** 创建者 */
  chuangJianZhe?: string;
  /** 创建时间描述 */
  chuangJianShiJian?: string;
  /** 所在区域（五域） */
  suoZaiQuYu: string;
  /** 核心成员/历代领袖 */
  heXinChengYuan: string[];
  /** 核心蛊虫 */
  heXinGuChong?: string[];
  /** 核心仙蛊屋 */
  heXinXianGuWu?: string[];
  /** 加入条件（文字描述） */
  jiaRuTiaoJian?: string;
  /** 加入流程 */
  jiaRuLiuCheng?: string;
  /** 描述 */
  miaoShu: string;
  /** 是否为非正式势力 */
  feiZhengShi?: boolean;
  /** 结缘配置（势力归属系统） */
  jieYuan?: ShiLiJieYuan;
}

/** 天庭核心数据（必须使用） */
export const TIAN_TING_CORE = {
  mingCheng: "天庭",
  leiXing: "正道" as const,
  chuangJianZhe: "元始仙尊",
  chuangJianShiJian: "距今三百八十七万九千六百八十多年",
  liDaiXianWang: ["元始仙尊", "星宿仙尊", "元莲仙尊"],
  heXinGu: "宿命蛊（九转）",
  heXinXianGuWu: "监天塔（九转，以宿命蛊为核心）",
  jiaRuTiaoJian: "八转蛊仙",
  jiaRuLiuCheng:
    "加入时需将自身仙窍洞天奉献，彻底归并到天庭洞天中。外出时获得「虚窍」用于装填仙元和蛊虫。",
  teDian: "天庭成员地位平等，非八转蛊仙一言堂，凡事商量着办。",
} as const;

/** 影宗核心数据（必须使用） */
export const YING_ZONG_CORE = {
  mingCheng: "影宗",
  leiXing: "魔道" as const,
  chuangJianZhe: "幽魂魔尊",
  fenHunDaiHao: ["赤", "橙", "黄", "绿", "青", "蓝", "紫"],
  zhongJiMuBiao: "炼制至尊仙胎蛊",
  teDian: "影宗是「冰山」，分布在五域的僵盟是冰山显露在海面上的部分。",
} as const;

/** 长生天核心数据（必须使用） */
export const CHANG_SHENG_TIAN_CORE = {
  mingCheng: "长生天",
  leiXing: "正道" as const,
  chuangJianZhe: "巨阳仙尊",
  suoZaiQuYu: "北原",
  neiBuGeJu: "四荒八极",
  chengZunLiuPai: "运道",
  shouMing: "寿八千岁余",
  siHouZhuangTai: "死后化为仙僵坐镇镇运天宫",
  fenShen: "血海老祖（开创血道）",
  teDian: "北原最强大的超级势力，巨阳仙尊仙窍所化。",
} as const;

/** 散修联盟核心数据 */
export const SAN_XIU_LIAN_MENG_CORE = {
  mingCheng: "散修联盟",
  leiXing: "散修" as const,
  feiZhengShi: true,
  teDian: "非正式组织，散修之间松散的合作关系。",
} as const;
