/**
 * 六转以上十绝体的仙窍压力 / 仙窍缩水（游戏化补全）
 *
 * 凡境空窍压力见 `@/lib/kongQiaoYaLi`；升仙后十绝体的压力转入仙窍，
 * 应劫成败会推动压力，压力登顶时仙窍缩水、福地（洞天）降一档。
 * 以下数值均为游戏化补全，并非原著明确数值。
 */

import type { XiuShi } from "@/types/xiuShi";

/** 应劫失败：仙窍受创，压力上升 20 */
export const YING_JIE_SHI_BAI_ZENG_YA = 20;
/** 应劫成功：劫雷洗炼仙窍，压力回落 25 */
export const YING_JIE_CHENG_GONG_JIAN_YA = 25;
/** 静心压制一次消耗的仙元 */
export const HUAN_JIE_XIAO_HAO_XIAN_YUAN = 5;
/** 静心压制一次降低的压力 */
export const HUAN_JIE_JIAN_YA = 10;

/** 仙窍压力上限，登顶即触发仙窍缩水 */
export const XIAN_QIAO_YA_LI_SHANG_XIAN = 100;
/** 仙窍缩水后压力回落到的数值 */
export const XIAN_QIAO_SUO_SHUI_HOU_YA_LI = 50;

/** 仙窍品级降一档映射；空缺表示已是下等或无法识别 */
const FU_DI_JIANG_DI: Record<string, string> = {
  上等福地: "中等福地",
  中等福地: "下等福地",
  上等洞天: "中等洞天",
  中等洞天: "下等洞天",
};

/** 是否六转以上十绝体（只有这类修士存在仙窍压力） */
export function shiFouShiJueTiXianJing(
  x: Pick<XiuShi, "shiJueTi" | "zhuanShu">
): boolean {
  return x.shiJueTi !== "无" && x.zhuanShu >= 6;
}

/** 读取仙窍压力：非十绝体仙境恒为 0，数值夹取 0..100 整数 */
export function duQuXianQiaoYaLi(
  x: Pick<XiuShi, "shiJueTi" | "zhuanShu" | "xianQiaoYaLi">
): number {
  if (!shiFouShiJueTiXianJing(x)) return 0;
  const yaLi = x.xianQiaoYaLi ?? 0;
  if (!Number.isFinite(yaLi)) return 0;
  return Math.min(
    XIAN_QIAO_YA_LI_SHANG_XIAN,
    Math.max(0, Math.trunc(yaLi))
  );
}

/**
 * 福地 / 洞天品级降一档：上等 → 中等 → 下等。
 * 已是下等、特等或无法识别时原样返回；缺省按「下等福地」。
 */
export function jiangDiFuDiDengJi(dengJi?: string): string {
  const dangQian = dengJi || "下等福地";
  return FU_DI_JIANG_DI[dangQian] ?? dangQian;
}

export interface XianQiaoYaLiTuiJinJieGuo {
  xiuShi: XiuShi;
  /** 本次是否触发仙窍缩水 */
  suoShui: boolean;
  /** 缩水提示；未触发时为空串 */
  msg: string;
}

/**
 * 推进仙窍压力：累加后夹取 0..100。
 * 压力达到 100 时触发「仙窍缩水」：福地（洞天）降一档，压力回落至 50。
 */
export function tuiJinXianQiaoYaLi(
  xiuShi: XiuShi,
  zengLiang: number
): XianQiaoYaLiTuiJinJieGuo {
  if (!shiFouShiJueTiXianJing(xiuShi)) {
    return { xiuShi, suoShui: false, msg: "" };
  }
  const delta = Number.isFinite(zengLiang) ? Math.trunc(zengLiang) : 0;
  if (delta === 0) {
    return { xiuShi, suoShui: false, msg: "" };
  }

  const dangQianYaLi = duQuXianQiaoYaLi(xiuShi);
  const xinYaLi = Math.min(
    XIAN_QIAO_YA_LI_SHANG_XIAN,
    Math.max(0, dangQianYaLi + delta)
  );

  if (delta > 0 && xinYaLi >= XIAN_QIAO_YA_LI_SHANG_XIAN) {
    const xinDengJi = jiangDiFuDiDengJi(xiuShi.fuDiDengJi);
    return {
      xiuShi: {
        ...xiuShi,
        xianQiaoYaLi: XIAN_QIAO_SUO_SHUI_HOU_YA_LI,
        fuDiDengJi: xinDengJi,
      },
      suoShui: true,
      msg: `仙窍缩水，福地降为 ${xinDengJi}`,
    };
  }

  if (xinYaLi === dangQianYaLi) {
    return { xiuShi, suoShui: false, msg: "" };
  }

  return {
    xiuShi: { ...xiuShi, xianQiaoYaLi: xinYaLi },
    suoShui: false,
    msg: "",
  };
}
