/**
 * 地理地点类型定义
 * 多层级结构：主地点 → 子地点 → 小子地点
 * 严格遵循《蛊真人》原著设定
 */

/** 地点类型 */
export type DiDianLeiXing =
  | "山脉"
  | "江河"
  | "山峰"
  | "山寨"
  | "城市"
  | "坊市"
  | "海域"
  | "岛屿群"
  | "遗址"
  | "福地"
  | "秘境";

/** 地理地点接口（支持多层级嵌套） */
export interface DiLiDiDian {
  id: string;
  /** 地点名称 */
  mingCheng: string;
  /** 类型 */
  leiXing: DiDianLeiXing;
  /** 所属区域（五域/两天） */
  suoZaiQuYu: string;
  /** 所属势力（空字符串表示无主） */
  suoShuShiLi: string;
  /** 描述 */
  miaoShu: string;
  /** 特产资源 */
  teChan: string[];
  /** 子地点列表（下一层级，如青茅山下的古月山寨） */
  ziDiDian?: DiLiDiDian[];
  /** 相关秘境 ID 列表 */
  xiangGuanMiJing?: string[];
  /** 危险等级（1-9转，越高越危险） */
  weiXianDengJi?: number;
}
