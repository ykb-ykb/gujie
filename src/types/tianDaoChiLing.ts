/**
 * 天道敕令系统类型定义
 * 严格遵循《蛊真人》原著设定
 */

/** 敕令等级枚举 */
export enum ChiLingDengJi {
  FAN_DAO = "凡道杂役",       // 一转至三转
  XIAN_DAO = "仙道悬赏",       // 四转至五转
  SHENG_SI_JU = "生死杀局",   // 六转至九转
}

/** 敕令状态枚举 */
export enum ChiLingZhuangTai {
  DAI_LING_QU = "待领取",
  JIN_XING_ZHONG = "进行中",
  DAI_SHEN_HE = "待审核",
  YI_WAN_CHENG = "已完成",
  YI_SHI_BAI = "已失败",
}

/** 敕令等级对应颜色 */
export const CHI_LING_DENG_JI_YAN_SE = {
  [ChiLingDengJi.FAN_DAO]: "#6B7B75",   // 青灰
  [ChiLingDengJi.XIAN_DAO]: "#C5A059",  // 暗金
  [ChiLingDengJi.SHENG_SI_JU]: "#FF3333", // 血色
} as const;

/** 天道敕令接口 */
export interface TianDaoChiLing {
  id: string;
  /** 敕令代号，格式：凡道-C-103 或 仙道-E-117 或 生死局-S-001 */
  daiHao: string;
  /** 风险等级 */
  fengXianDengJi: ChiLingDengJi;
  /** 敕令标题 */
  biaoTi: string;
  /** 委托人 */
  weiTuoRen: string;
  /** 委托人所属势力 */
  weiTuoShiLi: string;
  /** 限定接取势力 ID；缺省为公开敕令（游戏化补全） */
  xianDingShiLi?: string;
  /** 目标区域（五域） */
  muBiaoQuYu: string;
  /** 报酬（仙元石数量或蛊虫/情报） */
  baoChou: string;
  /** 完成专属敕令增加的本势力声望（游戏化补全） */
  shengWangJiangLi?: number;
  /** 情报提示（必须生成，内容格式为风险评估） */
  qingBaoTiShi: string;
  /** 任务目标（游戏化补全） */
  wanChengMuBiao?: string;
  /** 提交条件（游戏化补全） */
  tiJiaoTiaoJian?: string;
  /** 推荐境界 */
  tuiJianJingJie: string;
  /** 状态：待领取/进行中/待审核/已完成/已失败 */
  zhuangTai: ChiLingZhuangTai;
  /** 截止时间（可为"无截止"） */
  jieZhiShiJian: string;
  /** 发布者仙籍编号 */
  faBuRen: string;
  /** 发布者仙网道号（服务端任务才有，用于颁布者确认） */
  faBuZheDaoHao?: string;
  /** 历史接取者道号列表（服务端任务才有） */
  jieQuZhe?: string[];
  /** 当前接令人道号（服务端任务才有） */
  dangQianJieQuZhe?: string;
  /** 发布时间 */
  faBuShiJian: string;
  /** 托管押金金额 */
  tuoGuanYaJin: number;
}

/** 凡道杂役示例标题池 */
export const FAN_DAO_ZA_YI_BIAO_TI = [
  "镇压夜间倒流的太阴河",
  "清除南疆边陲入梦的魂道异蛊",
  "种植元石草",
  "喂养月光蛊",
  "修补山村防护阵纹",
  "采集草药",
  "护送商旅过险山",
  "清剿山匪",
] as const;

/** 仙道悬赏示例标题池 */
export const XIAN_DAO_XUAN_SHANG_BIAO_TI = [
  "处理泄露的云霞毒雾福地",
  "护送商队穿越黄昏平原",
  "潜入福地探索上古传承",
  "剿灭邪道蛊师据点",
  "寻找失落的仙材矿脉",
  "镇守福地抵御兽潮",
] as const;

/** 生死杀局示例标题池 */
export const SHENG_SI_SHA_JU_BIAO_TI = [
  "抢夺定仙游",
  "参与王庭之争",
  "攻防仙蛊屋赤河车",
  "争夺上古战阵传承",
  "刺杀八转蛊仙",
  "探索绝地秘境",
] as const;

/** 情报提示示例池 */
export const QING_BAO_TI_SHI_SHI_LI = [
  "雇主为影宗外围成员，任务完成后有70%概率被灭口。",
  "目标拥有血道杀招，建议携带克制蛊虫。",
  "此区域近期有太古荒兽出没记录。",
  "界壁压制：六转以上蛊仙跨域时仙元消耗增加三倍。",
  "目标持有七转仙蛊，实力评估为高危。",
  "任务地点位于福地深处，存在未知禁制。",
  "传闻目标与魔道势力有所勾结。",
  "近期灾劫频发，执行任务时请注意躲避。",
] as const;
