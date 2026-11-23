import type { LiLiangChuanCheng } from "@/types/chuanCheng";
import type { XiuShi } from "@/types/xiuShi";

/** 是否满足传承的隐藏身份限制（缺省不限身份） */
export function keJinRuChuanCheng(
  chuanCheng: Pick<LiLiangChuanCheng, "xianZhiShenFen">,
  xiuShi: Pick<XiuShi, "tianWaiZhiMo">,
): boolean {
  if (!chuanCheng.xianZhiShenFen) return true;
  if (chuanCheng.xianZhiShenFen === "天外之魔") {
    return xiuShi.tianWaiZhiMo === true;
  }
  return false;
}

/** 身份不符时的提示 */
export function chuanChengXianZhiTiShi(
  chuanCheng: Pick<LiLiangChuanCheng, "xianZhiShenFen" | "xianZhiTiShi">,
): string {
  return (
    chuanCheng.xianZhiTiShi ??
    `此传承只认${chuanCheng.xianZhiShenFen ?? "特定身份"}，你尚不符。`
  );
}
