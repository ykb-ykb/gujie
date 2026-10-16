/**
 * 天地秘境类型定义
 * 严格遵循《蛊真人》原著设定
 * 扩展包八·第六十四章：共 19 个（含人造秘境）
 */

/** 秘境功能类型 */
export type MiJingGongNeng = "资源产出型" | "实力增幅型" | "世界运转型" | "未知";

/** 天地秘境接口 */
export interface TianDiMiJing {
  /** 唯一标识 */
  id: string;
  /** 名称 */
  mingCheng: string;
  /** 所属道途 */
  daoTu: string;
  /** 功能类型 */
  gongNengLeiXing: MiJingGongNeng;
  /** 描述 */
  miaoShu: string;
  /** 是否被占据 */
  yiBeiZhanJu: boolean;
  /** 占据者（未被占据则为空字符串） */
  zhanJuZhe: string;
  /** 是否为人造秘境（扩展包八） */
  renZao: boolean;
  /** 人造秘境阶段（如「半成品」「接近成功」），天然秘境为空字符串 */
  renZaoJieDuan: string;
  /** 进入警告（第六十四章约束：半只九转仙蛊级别的终极资源点） */
  jingGao: string;
}

/** 天地秘境统一警告文案 */
export const TIAN_DI_MI_JING_JING_GAO =
  "此秘境为半只九转仙蛊级别的终极资源点。建议境界：七转以上。";
