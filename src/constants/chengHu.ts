/**
 * 用户称呼规则
 * 一到五转（凡蛊师）称「道友」，六到九转（蛊仙）称「仙友」
 *
 * 纯函数，无副作用，可供全局调用
 */

/** 凡境称呼（1-5 转） */
export const CHENG_HU_DAO_YOU = "道友";

/** 仙境称呼（6-9 转） */
export const CHENG_HU_XIAN_YOU = "仙友";

/** 凡境最高转数：五转及以下为凡蛊师 */
export const FAN_JING_ZUI_GAO_ZHUAN_SHU = 5;

/**
 * 按转数获取用户称呼
 * 1-5 转 → 道友；6 转及以上 → 仙友
 */
export function getChengHu(zhuanShu: number): string {
  return zhuanShu <= FAN_JING_ZUI_GAO_ZHUAN_SHU
    ? CHENG_HU_DAO_YOU
    : CHENG_HU_XIAN_YOU;
}
