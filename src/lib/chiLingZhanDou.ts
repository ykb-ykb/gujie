import type { XiuShi } from "@/types/xiuShi";

/**
 * 敕令提交所需的「接取后蛊斗胜场」门槛（游戏化补全）。
 * 仅作用于天庭常驻（官方 mock）敕令；玩家在服务端颁布的敕令走服务端事务，不受此限。
 * 原著中蛊师以战养道、斗法历练是成长常态，但「提交敕令必须先胜几场」无明确原著数值，
 * 故标注为游戏化补全；门槛集中在此常量，便于后续按风险等级差异化调整。
 */
export const CHI_LING_TI_JIAO_ZHAN_DOU_MEN_JIAN = 1;

/**
 * 读取某敕令「接取后累计蛊斗胜场」（只读，不改存档）。
 * 旧档缺字段、根值非法或该敕令无记录，均按 0 兼容；负数/非有限值归一为 0，小数向下取整。
 */
export function duQuChiLingZhanDouJiLu(xiuShi: XiuShi, chiLingId: string): number {
  const jiLu = xiuShi.chiLingZhanDouJiLu;
  if (!jiLu || typeof jiLu !== "object") return 0;
  const zhi = (jiLu as Record<string, unknown>)[chiLingId];
  return typeof zhi === "number" && Number.isFinite(zhi) && zhi >= 0
    ? Math.floor(zhi)
    : 0;
}

/**
 * 判定某官方敕令是否可提交：接取后累计蛊斗胜场 ≥ 门槛。
 * 纯只读，返回是否可提交及当前进度，供 store 闸门与页面提示共用。
 */
export function panDuanChiLingKeTiJiao(
  xiuShi: XiuShi,
  chiLingId: string,
  menJian: number = CHI_LING_TI_JIAO_ZHAN_DOU_MEN_JIAN,
): { keTiJiao: boolean; yiDa: number; menJian: number } {
  const yiDa = duQuChiLingZhanDouJiLu(xiuShi, chiLingId);
  return { keTiJiao: yiDa >= menJian, yiDa, menJian };
}

/**
 * 计算「接取敕令」后的存档 patch：将该敕令胜场计数重置为 0。
 * 纯函数，返回 Partial<XiuShi> 由 store 合并 set；保留已有其它条目。
 */
export function jiSuanJieQuChiLingPatch(
  xiuShi: XiuShi,
  chiLingId: string,
): Partial<XiuShi> {
  const yuan = xiuShi.chiLingZhanDouJiLu ?? {};
  return { chiLingZhanDouJiLu: { ...yuan, [chiLingId]: 0 } };
}

/**
 * 计算「蛊斗胜利」后的存档 patch：当前在办官方敕令每条胜场 +1。
 * 纯函数、不可变；保留已有条目与无关字段，缺省/坏值按 0 起步。
 * 入参 zaiBanChiLingIds 应为本地在办的官方敕令 id（store 的 zaiBanChiLing 仅含官方）。
 */
export function jiSuanGuDouShengLiChiLingPatch(
  xiuShi: XiuShi,
  zaiBanChiLingIds: string[],
): Partial<XiuShi> {
  if (!zaiBanChiLingIds || zaiBanChiLingIds.length === 0) return {};
  const yuan = xiuShi.chiLingZhanDouJiLu ?? {};
  const xiaYi: Record<string, number> = { ...yuan };
  for (const id of zaiBanChiLingIds) {
    xiaYi[id] = duQuChiLingZhanDouJiLu(xiuShi, id) + 1;
  }
  return { chiLingZhanDouJiLu: xiaYi };
}
