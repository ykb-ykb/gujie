/**
 * 原著章节志类型
 *
 * 以《蛊真人》原著章节为骨架，逐章整理「梗概 / 地点 / 人物 / 蛊虫 / 出处」。
 * 梗概均为本站据原著转述，不收录原文；原著未明细之处另标「游戏化补全」。
 */

/** 章节配图 */
export interface ZhangJieChaTu {
  /** public 下的图片路径 */
  src: string;
  /** 无障碍描述 */
  alt: string;
  /** 图注：说明画面取自原著哪一处意象 */
  caption: string;
}

/** 本章登场的蛊虫（引用万蛊图录） */
export interface ZhangJieGuYin {
  /** 对应万蛊图录中的蛊虫 id */
  id: string;
  /** 蛊虫名 */
  mingCheng: string;
  /** 此蛊在本章的戏份 */
  zaiCiZhang: string;
}

/** 原著章节 */
export interface YuanZhuZhangJie {
  /** 路由标识，如 zhang-001 */
  id: string;
  /** 原著章节序号 */
  zhangHao: number;
  /** 所属卷 */
  juan: string;
  /** 本章提要（本站概括，非原回目） */
  tiYao: string;
  /** 原著回目；仅收录已核对的章节 */
  yuanZhuHuiMu?: string;
  /** 章节梗概，逐段转述 */
  gaiYao: string[];
  /** 章节配图 */
  chaTu: ZhangJieChaTu;
  /** 登场地点 */
  diDian: string[];
  /** 登场人物 */
  renWu: string[];
  /** 登场蛊虫 */
  guChong: ZhangJieGuYin[];
  /** 关键词 */
  guanJianCi: string[];
  /** 原著出处 */
  yuanZhuChuChu: string;
  /** 考据说明：哪些是原著明载，哪些是画面推断 */
  kaoJu?: string;
}

/** 青茅山篇卷名 */
export const YUAN_ZHU_JUAN_QING_MAO_SHAN = "第一卷 魔性不改 · 青茅山篇";

/** 章节志阅读提示 */
export const ZHANG_JIE_YUE_DU_TI_SHI =
  "以原著章节为骨，逐章收录梗概、人物、地点与蛊虫。梗概为本站据原著转述，不转载原文；原著未明载的画面细节均在图注中标明为推断。";
