/**
 * 传承类型定义
 * 严格遵循《蛊真人》原著设定
 */

/** 传承阵营 */
export type ChuanChengZhenYing = "正道" | "魔道";

/** 传承关卡（考验关卡） */
export interface ChuanChengGuanKa {
  /** 关卡序号 */
  xuHao: number;
  /** 关卡名称 */
  mingCheng: string;
  /** 关卡内容 */
  neiRong: string;
  /** 失败后果 */
  shiBaiHouGuo: string;
}

/** 考验关卡 —— 传承关卡的别名，用于探索流程 */
export type KaoYanGuanQia = ChuanChengGuanKa;

/** 历练传承接口 */
export interface LiLiangChuanCheng {
  /** 唯一标识 */
  id: string;
  /** 传承名称 */
  mingCheng: string;
  /** 设立者 */
  sheLiZhe: string;
  /** 设立者修为 */
  xiuWei: string;
  /** 阵营：正道 / 魔道 */
  zhenYing: ChuanChengZhenYing;
  /** 所属道途 */
  daoTu: string;
  /** 关卡总数 */
  guanKaShu: number;
  /** 关卡详情 */
  guanKaList: ChuanChengGuanKa[];
  /** 最终奖励 */
  zuiZhongJiangLi: string;
  /** 位置 */
  weiZhi: string;
  /** 来源：主动设立 / 遗留 / 其他 */
  laiYuan: string;
}

/** 正道传承进入提示语 */
export const ZHENG_DAO_CHUAN_CHENG_TI_SHI = "心怀敬畏，方可前行。";

/** 魔道传承进入提示语 */
export const MO_DAO_CHUAN_CHENG_TI_SHI = "贪心者，死。";
