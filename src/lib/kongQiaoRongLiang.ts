import { guChongList } from "@/data/mock";
import { ZiZhiDengJi } from "@/types";
import type { ChiYouGuChong } from "@/types/guChong";
import type { XiuShi } from "@/types/xiuShi";

/**
 * 空窍容量（原著向 + 游戏化补全）
 *
 * 原著第七节：开窍时元海占据空窍的成数决定资质——
 *   丁等：两三成
 *   丙等：四五成
 *   乙等：六七成
 *   甲等：八九成
 *   十绝体：十成（元海填满空窍，盖世天资）
 *
 * 原著未给出「空窍能容几只蛊」的具体数值。本作采用游戏化补全：
 * 每成空窍可容两只蛊，即容量（蛊位）＝成数 × 2；
 * 每只存活蛊占一个蛊位。丁等最低四蛊位，保证基础四蛊组合可用。
 */

/** 四等资质的空窍成数区间（含上下限），出自原著第七节 */
export const ZI_ZHI_KONG_QIAO_CHENG_SHU: Record<
  ZiZhiDengJi,
  readonly [number, number]
> = {
  [ZiZhiDengJi.JIA_DENG]: [8, 9],
  [ZiZhiDengJi.YI_DENG]: [6, 7],
  [ZiZhiDengJi.BING_DENG]: [4, 5],
  [ZiZhiDengJi.DING_DENG]: [2, 3],
};

/** 十绝体：元海填满空窍，计十成 */
export const SHI_JUE_TI_KONG_QIAO_CHENG_SHU = 10;

/**
 * 豢养仙窍门槛校验（原著铁律：仙蛊须栖于仙窍，唯六转蛊仙可辟仙窍）。
 * 仅阻断「新获取」，既存旧档中的仙蛊一律保留不删（用户数据红线）。
 */
export function jianChaKeHuoDeXianGu(
  xiuShi: Pick<XiuShi, "zhuanShu" | "xianQiaoLeiXing">,
): { ok: boolean; msg: string } {
  if (xiuShi.zhuanShu < 6) {
    return {
      ok: false,
      msg: `修为不足：豢养仙蛊需六转蛊仙并开辟仙窍（当前 ${xiuShi.zhuanShu} 转）。`,
    };
  }
  if (!xiuShi.xianQiaoLeiXing) {
    return { ok: false, msg: "尚未开辟仙窍，无法豢养仙蛊。需先升仙。" };
  }
  return { ok: true, msg: "" };
}

/** 游戏化补全：每成空窍可容两只蛊 */
const MEI_CHENG_GU_WEI = 2;

type RongLiangXiuShi = Pick<
  XiuShi,
  "ziZhi" | "shiJueTi" | "kongQiaoChengShu"
> & { kongQiaoFanGu?: readonly ChiYouGuChong[] };

/** 开窍时按资质区间随机取成数；十绝体固定十成 */
export function suiJiKongQiaoChengShu(
  ziZhi: ZiZhiDengJi,
  shiJueTi: string = "无",
): number {
  if (shiJueTi !== "无") return SHI_JUE_TI_KONG_QIAO_CHENG_SHU;
  const [zuiDi, zuiGao] = ZI_ZHI_KONG_QIAO_CHENG_SHU[ziZhi] ?? [4, 5];
  return zuiDi + Math.floor(Math.random() * (zuiGao - zuiDi + 1));
}

/** 空窍成数：十绝体十成；有存档值用存档值；旧档按资质区间下限推导 */
export function getKongQiaoChengShu(xiuShi: RongLiangXiuShi): number {
  if (xiuShi.shiJueTi && xiuShi.shiJueTi !== "无") {
    return SHI_JUE_TI_KONG_QIAO_CHENG_SHU;
  }
  const cun = xiuShi.kongQiaoChengShu;
  if (typeof cun === "number" && Number.isFinite(cun)) {
    return Math.min(10, Math.max(1, Math.floor(cun)));
  }
  const [zuiDi] = ZI_ZHI_KONG_QIAO_CHENG_SHU[xiuShi.ziZhi] ?? [4, 5];
  return zuiDi;
}

/** 空窍容量（蛊位）＝成数 × 2 */
export function getKongQiaoRongLiang(xiuShi: RongLiangXiuShi): number {
  return getKongQiaoChengShu(xiuShi) * MEI_CHENG_GU_WEI;
}

/** 空窍已占用蛊位（陨落蛊不占位） */
export function getKongQiaoZhanYong(
  guLie: readonly ChiYouGuChong[],
): number {
  return guLie.reduce((heJi, gu) => {
    if (!gu || gu.zhuangTai === "陨落") return heJi;
    return heJi + 1;
  }, 0);
}

/** 校验能否再容纳一只蛊；guLie 可传入「已扣除蛊材后」的空窍列表 */
export function jianChaKongQiaoRongNa(
  xiuShi: RongLiangXiuShi,
  guChongId: string,
  guLie: readonly ChiYouGuChong[] = xiuShi.kongQiaoFanGu ?? [],
): { ok: boolean; msg: string } {
  const rongLiang = getKongQiaoRongLiang(xiuShi);
  const zhanYong = getKongQiaoZhanYong(guLie);
  if (zhanYong + 1 <= rongLiang) return { ok: true, msg: "" };

  const mingCheng =
    guChongList.find((item) => item.id === guChongId)?.mingCheng ?? guChongId;
  return {
    ok: false,
    msg: `空窍蛊位已满（${zhanYong}/${rongLiang}），容不下「${mingCheng}」，需先腾出蛊位。`,
  };
}
