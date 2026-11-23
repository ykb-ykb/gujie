/**
 * 隐藏身份
 *
 * 天外之魔：原著中来自蛊界之外的来客，极罕见。
 * 该身份不列入注册选项，仅在开窍时以极低概率觉醒；
 * 只有天外之魔可入盗天真传。
 */

/** 开窍时觉醒天外之魔的概率（游戏化补全） */
export const TIAN_WAI_ZHI_MO_GAI_LV = 0.01;

/** 隐藏身份名称 */
export const TIAN_WAI_ZHI_MO = "天外之魔" as const;

/** 以随机数判定是否觉醒；传入随机数便于测试 */
export function shiFouTianWaiZhiMo(suiJi: number = Math.random()): boolean {
  return suiJi < TIAN_WAI_ZHI_MO_GAI_LV;
}
