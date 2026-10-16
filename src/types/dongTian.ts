/**
 * 洞天类型定义
 * 八转、九转仙窍所化，高于福地
 * 扩展包八·第六十五章
 */

/** 洞天等级 */
export type DongTianDengJi = "八转洞天" | "九转洞天" | "合并洞天";

/** 洞天接口 */
export interface DongTian {
  id: string;
  /** 洞天名称 */
  mingCheng: string;
  /** 等级 */
  dengJi: DongTianDengJi;
  /** 所属蛊仙/创建者 */
  suoShuGuXian: string;
  /** 所在区域 */
  suoZaiQuYu: string;
  /** 内部格局描述 */
  neiBuGeJu: string;
  /** 特产资源 */
  teChanZiYuan: string[];
  /** 拥有的仙蛊屋 */
  xianGuWu: string[];
  /** 地灵/天灵名称（空字符串表示无） */
  diLingTianLing: string;
  /** 描述 */
  miaoShu: string;
  /** 是否开放探索 */
  shiFouKaiFang: boolean;
}

/** 天庭洞天核心数据（扩展包八·65.3） */
export const TIAN_TING_DONG_TIAN = {
  mingCheng: "天庭洞天",
  dengJi: "合并洞天" as const,
  suoShuGuXian: "元始仙尊+星宿仙尊+元莲仙尊及无数八转蛊仙",
  suoZaiQuYu: "中洲",
  neiBuGeJu:
    "元始、星宿、元莲三代仙尊以及无数八转蛊仙的仙窍洞天归并而成。天庭成员加入时需将自身仙窍洞天奉献，彻底归并到天庭洞天中。",
  xianGuWu: [
    "监天塔",
    "绣楼",
    "星宿棋盘",
    "今古亭",
    "恒舟",
    "三秋黄鹤台",
    "鲨流撬",
    "中天门",
    "名牌宫",
    "太阳宫",
  ],
  heXinGu: "宿命蛊（九转）",
} as const;
