/**
 * 蛊虫体系类型定义
 * 九转体系，仙蛊唯一
 * 严格遵循《蛊真人》原著设定
 *
 * 本源哲学：蛊是天地真精，采天地之灵气，集日月之精华，
 * 于冥冥中自然孕育而生。蛊非宠物、非道具、非装备，
 * 而是有生命、有意志、需喂养的天地灵物。
 * 人与蛊是共生关系——人以真元温养，蛊以异能相报。
 */

/** 蛊之本源定义（必须在蛊虫图鉴首屏渲染） */
export const GU_ZHI_BEN_YUAN =
  "蛊者，天地真精也。采灵气而生，食异物而活，非金非石非草木，有灵有性有寿元。人与蛊共生，人养蛊以真元，蛊助人以异能。";

/** 蛊虫状态：存活 / 沉眠 / 饥饿 / 反噬 / 陨落 */
export type GuChongZhuangTai = "存活" | "沉眠" | "饥饿" | "反噬" | "陨落";

/** 蛊虫类型枚举 */
export enum GuChongLeiXing {
  GONG_JI = "攻击",
  FANG_YU = "防御",
  YI_DONG = "移动",
  FU_ZHU = "辅助",
  XIAO_HAO = "消耗",
  ZHEN_CHA = "侦查",
  ZHI_LIAO = "治疗",
  /** 原著未明示类型，待考 */
  WEI_ZHI = "未考",
}

/** 合炼类型枚举 */
export enum HeLianLeiXing {
  HE_LIAN = "合炼",
  SHENG_LIAN = "升炼",
  NI_LIAN = "逆炼",
  PING_LIAN = "平炼",
  YANG_LIAN = "养炼",
  XUE_LIAN = "血炼",
}

/** 合炼路线接口 */
export interface HeLianLuXian {
  /** 源蛊虫列表（ID或名称） */
  yuanGuChong: string[];
  /** 目标蛊虫（ID或名称） */
  muBiaoGuChong: string;
  /** 合炼类型：合炼/升炼/逆炼/平炼/养炼/血炼 */
  heLianLeiXing: HeLianLeiXing;
  /** 风险等级：低/中/高 */
  fengXianDengJi: "低" | "中" | "高";
  /** 原著出处（配方考据到的章节证据；缺省表示尚未考据，展示层标「出处待考」，不伪装原著设定） */
  chuChu?: string;
}

/**
 * 消耗蛊使用效果（游戏化补全）
 * 原著有催动效果描述，但无量化数值；数值化效果一律标「游戏化补全」，
 * 仅在 GuChong.shiYongXiaoGuo 显式给出时才允许玩家一次性催动该蛊。
 */
export interface ShiYongXiaoGuo {
  /** 效果类型：回真元/仙元、延寿元、加修行进度、推进一个小境界、治疗、加道痕、仅文案 */
  leiXing:
    | "jiaZhenYuan"
    | "jiaShouYuan"
    | "jiaXiuXingJinDu"
    | "shengXiaoJingJie"
    | "zhiLiao"
    | "jiaDaoHen"
    | "wenAn";
  /** 效果数值（wenAn 类型忽略） */
  zhi: number;
  /** 原著效果描述（展示给玩家） */
  miaoShu: string;
}

/** 炼蛊方法接口 */
export interface LianGuFangFa {
  /** 炼蛊步骤描述 */
  buZhou: string[];
  /** 所需材料 */
  suoXuCaiLiao: string[];
  /** 成功率（百分比） */
  chengGongLv: number;
}

/** 持有历史接口（仅仙蛊）
 *  仙蛊唯一性约束：绑定持有关系表 + 时间锚点模型
 *  不得在蛊虫表设置全局UNIQUE约束
 */
export interface ChiYouLiShi {
  /** 持有者ID */
  chiYouZheId: string;
  /** 持有者名称 */
  chiYouZheMingCheng: string;
  /** 持有开始时间锚点（章节号） */
  kaiShiZhangJie: string;
  /** 持有结束时间锚点（章节号），null表示当前持有 */
  jieShuZhangJie: string | null;
  /** 持有类型：直接持有/间接控制 */
  chiYouLeiXing: "直接持有" | "间接控制";
}

/** 蛊虫实体接口 */
export interface GuChong {
  id: string;
  /** 蛊虫名称，必须使用原著术语 */
  mingCheng: string;
  /** 转数：1-5凡蛊，6-10仙蛊；0 表示原著未明示、待考 */
  zhuanShu: 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;
  /** 流派归属 */
  liuPai: string;
  /** 类型：攻击/防御/移动/辅助/消耗/侦查/治疗 */
  leiXing: GuChongLeiXing;
  /** 食物 */
  shiWu: string;
  /** 描述 */
  miaoShu: string;
  /** 是否仙蛊 */
  shiXianGu: boolean;
  /** 仙蛊唯一性：同一时间不可存二 */
  weiYiXing: boolean;
  /** 仙蛊是否已达升炼上限 */
  yiDaShangXian: boolean;
  /** 合炼路线（作为源蛊虫时） */
  heLianLuXian: HeLianLuXian[];
  /** 炼蛊方法 */
  lianGuFangFa?: LianGuFangFa;
  /** 获取途径（原著向；缺省时由生境与修行体系推演） */
  huoQuTuJing?: string[];
  /** 原著出处（首次出现或主要情节，缺省表示尚未考据） */
  yuanZhuChuChu?: string;
  /** 原著详细设定（形貌、食性、能力、持有者、弱点等） */
  xiangXiSheDing?: string[];
  /** 消耗蛊一次性催动效果（仅消耗类有效；缺省表示不可催动/待考据补全） */
  shiYongXiaoGuo?: ShiYongXiaoGuo;
  /** 持有历史（仅仙蛊） */
  chiYouLiShi?: ChiYouLiShi[];
}

/**
 * 持有中的蛊虫实体（存活于空窍/仙窍中，有生命状态）
 * 区别于静态图鉴数据 GuChong，此为动态持有的活体蛊虫
 */
export interface ChiYouGuChong {
  /** 蛊虫ID，关联 GuChong.id */
  guChongId: string;
  /** 当前状态：存活/沉眠/饥饿/反噬/陨落 */
  zhuangTai: GuChongZhuangTai;
  /** 饱食度：0-100，低于30进入饥饿，低于10开始反噬，归零时陨落 */
  baoShiDu: number;
  /** 是否为 本命蛊（唯一一只，与宿主性命相连） */
  shiBenMingGu: boolean;
  /** 寄托位置：空窍/仙窍/身体特定部位（如舌底、左眼、咽喉等） */
  jiTuoWeiZhi: string;
  /** 获得时间 */
  huoDeShiJian: string;
  /** 上次喂养时间 */
  shangCiWeiYangShiJian: string;
}

/** 喂养警告文案（必须显示） */
export const WEI_YANG_JING_GAO =
  "若停止喂养，蛊虫饱食度渐降。低于三成则入饥饿，催动不稳；低于一成则反噬宿主，伤及真元；饱食度尽则蛊虫陨落，不可复生。";

/** 饥饿状态说明 */
export const JI_E_SHUO_MING = {
  BAO_MAN: "饱食充盈，状态全盛，催动无碍。",
  ZHENG_CHANG: "饱食充足，状态稳定。",
  JI_E: "饥饿！蛊虫躁动不安，催动时有失控之险。",
  FAN_SHI: "反噬！蛊虫反噬宿主真元，日久必伤根本。",
  YUN_LUO: "陨落！蛊虫已死，不可复生。",
};
