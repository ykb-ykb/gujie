/**
 * 九转尊者类型定义
 * 严格遵循《蛊真人》原著设定
 * 十大尊者：元始/星宿/无极/狂蛮/红莲/元莲/盗天/巨阳/幽魂/乐土
 */

/** 尊者类型：仙尊/魔尊 */
export type ZunZheLeiXing = "仙尊" | "魔尊";

/** 尊者接口 */
export interface ZunZhe {
  id: string;
  /** 尊者名号 */
  mingHao: string;
  /** 类型：仙尊/魔尊 */
  leiXing: ZunZheLeiXing;
  /** 主修流派 */
  zhuXiuLiuPai: string;
  /** 九转仙蛊 */
  jiuZhuanXianGu: string[];
  /** 开创流派 */
  kaiChuangLiuPai: string[];
  /** 寿命（年） */
  shouMing: number;
  /** 所属时代 */
  shiDai: string;
  /** 主要事迹 */
  zhuYaoShiJi: string[];
  /** 遗留/传承 */
  yiLiu: string[];
  /** 描述 */
  miaoShu: string;
}

/** 成尊四条件（必须完整展示，缺一不可） */
export const CHENG_ZUN_SI_TIAO_JIAN = [
  {
    tiMu: "仙窍本源质变",
    neiRong: "仙窍本源产出白荔仙元（即八转蛊仙境界）。",
  },
  {
    tiMu: "道痕数量",
    neiRong: "主修流派道痕至少三十万数。",
  },
  {
    tiMu: "境界造诣",
    neiRong: "主修流派境界达到无上大宗师。",
  },
  {
    tiMu: "突破封锁",
    neiRong: "突破天道封锁（灾劫、寿命、宿命三重封锁），令仙窍本源质变，产出九转黄杏仙元。",
  },
] as const;

/** 无上大宗师定义 */
export const WU_SHANG_DA_ZONG_SHI_DING_YI =
  "无上大宗师：对道理法则的理解超出天地，不仅完全洞悉流派的全部奥妙，还能推陈出新，并且能够创造出无需仙元的杀招。";
