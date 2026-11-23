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
  /** 通过本关后获得的传承内容 */
  tongGuoJiangLi?: string;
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
  /** 独立背景介绍，缺省时由详情页使用通用描述 */
  jianJie?: string;
  /** 进入传承前需要知晓的线索与准备 */
  jinRuXuZhi?: string;
  /** 最终奖励的逐项说明 */
  jiangLiMingXi?: string[];
  /** 原著依据与游戏化补全范围 */
  kaoJuShuoMing?: string;
  /** 关卡总数 */
  guanKaShu: number;
  /** 关卡详情 */
  guanKaList: ChuanChengGuanKa[];
  /** 最终奖励 */
  zuiZhongJiangLi: string;
  /**
   * 传承中记载的炼蛊方（路线 ID）。
   * 通关后直接记入已得清单，免去推演。
   */
  jiangLiLianGuFang?: string[];
  /** 传承中记载的杀招 ID，通关后直接悟得 */
  jiangLiShaZhao?: string[];
  /** 位置 */
  weiZhi: string;
  /** 来源：主动设立 / 遗留 / 其他 */
  laiYuan: string;
  /**
   * 进入此传承所需的隐藏身份（缺省不限）。
   * 例如盗天真传只认天外之魔。
   */
  xianZhiShenFen?: "天外之魔";
  /** 身份不符时的提示语 */
  xianZhiTiShi?: string;
}

/** 正道传承进入提示语 */
export const ZHENG_DAO_CHUAN_CHENG_TI_SHI = "心怀敬畏，方可前行。";

/** 魔道传承进入提示语 */
export const MO_DAO_CHUAN_CHENG_TI_SHI = "贪心者，死。";
