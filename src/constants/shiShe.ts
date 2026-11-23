/**
 * 香火施舍配置
 *
 * 站内支付暂时关闭（个人开发者暂无合规商户通道），
 * 仅提供站外爱发电主页作为自愿施舍入口。
 * 恢复站内支付时：把 SHI_SHE_ZHI_FU_KAI_QI 改回 true，并配置支付环境变量。
 */

/** 站内支付总开关 */
export const SHI_SHE_ZHI_FU_KAI_QI = false;

/** 爱发电外链入口开关（暂不使用，保持关闭） */
export const AI_FA_DIAN_KAI_QI = false;

/** 香火名录入口与页面开关（暂不使用，保持关闭） */
export const XIANG_HUO_MING_LU_KAI_QI = false;

/** 爱发电施舍主页；仅接受 https 链接，未配置时页面显示暂未开放 */
const yuanShiDiZhi = (process.env.NEXT_PUBLIC_AI_FA_DIAN_URL ?? "").trim();

export const AI_FA_DIAN_URL = yuanShiDiZhi.startsWith("https://")
  ? yuanShiDiZhi
  : "";
