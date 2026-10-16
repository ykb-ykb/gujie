/**
 * 地灵/天灵类型定义
 * 严格遵循《蛊真人》原著设定（第五十章 50.2）
 */

/** 灵体类型：地灵/天灵 */
export type LingLeiXing = "地灵" | "天灵";

/** 灵体神智等级（天灵融合太古九天碎片后可能痴傻） */
export type LingShenZhi = "高" | "中" | "低" | "痴傻";

/** 地灵/天灵实体接口 */
export interface DiLingTianLing {
  id: string;
  /** 灵体名号 */
  mingCheng: string;
  /** 类型：地灵/天灵 */
  leiXing: LingLeiXing;
  /** 所在福地/洞天 */
  suoZaiFuDi: string;
  /** 原主人 */
  yuanZhuRen: string;
  /** 原主人主修流派 */
  yuanZhuLiuPai: string;
  /** 执念主题（固定，对话中不得偏离） */
  zhiNianZhuTi: string;
  /** 执念描述 */
  zhiNianMiaoShu: string;
  /** 认知范围内的流派（知识边界，仅可回答这些流派的问题） */
  keZhiLiuPai: string[];
  /** 认知范围内可提及的地域（禁止跨域知识） */
  keZhiQuYu: string[];
  /** 神智等级 */
  shenZhi: LingShenZhi;
  /** 保底战力（地灵在其福地中保底六转战力） */
  baoDiZhanLi: string;
  /** 是否与太古九天碎片融合 */
  shiFouRongHeJiuTianSuiPian: boolean;
  /** 关联的传承ID（该地灵/天灵守卫的传承） */
  guanLianChuanChengId?: string;
}

/** 地灵/天灵受限AI的五条强制约束（第五十章 50.2） */
export const DI_LING_AI_YUE_SHU = [
  "知识边界：只能回答其原主人生前认知范围内的问题。",
  "禁止跨域知识：不得知晓其所在福地之外的其他区域之事。",
  "禁止编造：不得编造原著中不存在的信息。",
  "策略建议边界：仅可提供原主人流派范围内的策略建议。",
  "执念机制：对话须持续体现固定执念主题，不得偏离。",
] as const;

/** 受限AI拒绝文案（超出认知） */
export const DI_LING_JU_JUE_BU_ZHI = "此事吾不知。天地之大，岂能尽知？";

/** 受限AI拒绝文案（非本流派，硬编码炼道——向后兼容，不推荐使用） */
export const DI_LING_JU_JUE_FEI_BEN_PAI = "此非吾所知。吾只记得炼蛊之事。";

/** 受限AI拒绝文案（非本流派通用模板，{liuPai} 为地灵认知的主流派） */
export const DI_LING_JU_JUE_FEI_BEN_PAI_TEMPLATE =
  "此非吾所知。吾只记得{liuPai}之事。";

/** 生成非本流派拒绝文案（根据地灵主修流派动态生成） */
export function getFeiBenPaiJuJueWenAn(zhuLiuPai: string): string {
  return DI_LING_JU_JUE_FEI_BEN_PAI_TEMPLATE.replace("{liuPai}", zhuLiuPai);
}

/** 受限AI拒绝文案（跨域，{quYu} 为提及的地域） */
export const DI_LING_JU_JUE_KUA_YU_TEMPLATE =
  "{quYu}？吾不知。吾在此福地中，已不知外界岁月。";

/** 生成跨域拒绝文案 */
export function getKuaYuJuJueWenAn(quYu: string): string {
  return DI_LING_JU_JUE_KUA_YU_TEMPLATE.replace("{quYu}", quYu);
}

/** 受限AI拒绝文案（敏感词/凡俗信息） */
export const DI_LING_JU_JUE_MIN_GAN_CI = "此等凡俗之语，吾不屑言之。";

/** 受限AI拒绝文案（占位符/未配置的地灵） */
export const DI_LING_JU_JUE_ZAN_WEI = "……（灵智未开，无法作答）";
