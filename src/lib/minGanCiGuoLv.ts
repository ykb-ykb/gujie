/**
 * 传讯蛊敏感词过滤
 * 严格遵循《仙网中枢》扩展包六·第五十三章
 *
 * 职责：检测私信内容中是否包含凡俗敏感词
 * 若命中则拦截发送，返回提示文案
 */

/** 敏感词列表（凡俗信息一律禁止通过仙网传达） */
const MIN_GAN_CI_LIE_BIAO = [
  "微信",
  "QQ",
  "手机号",
  "电话",
  "vx",
  "VX",
  "加个好友",
  "联系方式",
  "加群",
  "代练",
  "刷单",
  "博彩",
] as const;

/** 网址与连续号码：论坛/传讯都不允许借仙网引流 */
const YIN_LIU_GUI_ZE = /(https?:\/\/|www\.|\.com|\.cn|\.net|1[3-9]\d{9}|[Qq]{2}\s*[:：]?\s*\d{5,})/;

/** 拦截提示文案 */
const MIN_GAN_CI_TI_SHI = "仙网无法传达此等凡俗信息";

/**
 * 敏感词过滤函数
 * 检测消息内容中是否包含敏感词
 * @param neiRong 待检测的消息内容
 * @returns 过滤结果：tongGuo 表示是否通过，tiShi 为提示信息
 */
export function guoLvMinGanCi(neiRong: string): { tongGuo: boolean; tiShi: string } {
  if (!neiRong || !neiRong.trim()) {
    return { tongGuo: true, tiShi: "" };
  }

  const mingZhong =
    MIN_GAN_CI_LIE_BIAO.find((ci) => neiRong.includes(ci)) ??
    (YIN_LIU_GUI_ZE.test(neiRong) ? "引流信息" : null);

  if (mingZhong) {
    return { tongGuo: false, tiShi: MIN_GAN_CI_TI_SHI };
  }

  return { tongGuo: true, tiShi: "" };
}
