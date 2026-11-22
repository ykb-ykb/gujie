/**
 * 蛊界时间流速
 *
 * 设定：现实 1 天 = 蛊界 1 年（1:365）。
 * 现实过了 2 小时，蛊界就过了 1 个月；现实 1 天，蛊界一年。
 *
 * 时间只「向前结账」：每次结算把已经掠过的整年从寿元里扣掉，
 * 不足一年的零头留到下次，避免每次刷新都抖动。
 */

import type { XiuShi } from "@/types";

/** 蛊界年 / 现实毫秒（1 年 : 1 天） */
export const HAO_MIAO_PER_NIAN = 24 * 60 * 60 * 1000;

/** 现实毫秒 → 蛊界年（可为小数） */
export function haoMiaoZhuanNian(haoMiao: number): number {
  if (!Number.isFinite(haoMiao) || haoMiao <= 0) return 0;
  return haoMiao / HAO_MIAO_PER_NIAN;
}

/** 蛊界年 → 现实毫秒 */
export function nianZhuanHaoMiao(nian: number): number {
  if (!Number.isFinite(nian) || nian <= 0) return 0;
  return nian * HAO_MIAO_PER_NIAN;
}

/** 安全解析 ISO 时间，失败返回 null */
export function jieXiShiJian(iso: string | undefined | null): number | null {
  if (!iso) return null;
  const t = Date.parse(iso);
  return Number.isFinite(t) ? t : null;
}

export interface ShiJieJieSuanJieGuo {
  /** 本次应扣的整年数 */
  nian: number;
  /** 结算后新的「上次结算时间」ISO */
  xinShangCiJieSuan: string;
}

/**
 * 计算从「上次结算」到现在掠过了几个整年。
 * @param shangCiJieSuan 上次结算时间（ISO）；为空时用 chuangJianShiJian 兜底
 * @param chuangJianShiJian 建号时间（ISO）
 * @param now 当前时间戳（毫秒）
 */
export function jiSuanShiJieJieSuan(
  shangCiJieSuan: string | undefined | null,
  chuangJianShiJian: string | undefined | null,
  now: number = Date.now()
): ShiJieJieSuanJieGuo {
  const qiDian =
    jieXiShiJian(shangCiJieSuan) ??
    jieXiShiJian(chuangJianShiJian) ??
    now;
  const jingGuo = now - qiDian;
  const nian = Math.floor(haoMiaoZhuanNian(jingGuo));
  // 只推进整年，余下的零头留到下次
  const xinShangCiJieSuan = new Date(qiDian + nianZhuanHaoMiao(nian)).toISOString();
  return { nian, xinShangCiJieSuan };
}

/** 蛊界历：现实流转年数加玩家主动快进年数 */
export function getGuJieLiNian(
  chuangJianShiJian: string | undefined | null,
  now: number = Date.now(),
  kuaiJinNian: number = 0
): number {
  const qiDian = jieXiShiJian(chuangJianShiJian);
  const anQuanKuaiJin = Number.isFinite(kuaiJinNian)
    ? Math.max(0, Math.trunc(kuaiJinNian))
    : 0;
  if (qiDian === null) return anQuanKuaiJin;
  return Math.floor(haoMiaoZhuanNian(now - qiDian)) + anQuanKuaiJin;
}

/** 蛊界历文案：蛊界历 X 年（可带月数零头） */
export function formatGuJieLi(
  chuangJianShiJian: string | undefined | null,
  now: number = Date.now(),
  kuaiJinNian: number = 0,
  kuaiJinYue: number = 0
): string {
  const yue = Number.isFinite(kuaiJinYue)
    ? Math.max(0, Math.trunc(kuaiJinYue)) % 12
    : 0;
  const nian = getGuJieLiNian(chuangJianShiJian, now, kuaiJinNian);
  return yue > 0 ? `蛊界历 ${nian} 年 ${yue} 个月` : `蛊界历 ${nian} 年`;
}

/** 把「年」格式化成「X 年 Y 个月」，用于灾劫倒计时与快进提示 */
export function formatNianYue(nian: number): string {
  if (!Number.isFinite(nian) || nian <= 0) return "0 年";
  const zongYue = Math.round(nian * 12);
  const nianShu = Math.floor(zongYue / 12);
  const yueShu = zongYue % 12;
  if (nianShu <= 0) return `${yueShu} 个月`;
  if (yueShu <= 0) return `${nianShu} 年`;
  return `${nianShu} 年 ${yueShu} 个月`;
}

/** 流速说明（展示用） */
export const SHI_JIE_SU_LV_SHUO_MING = "现实一日，蛊界一年";

export interface TuiJinFanJingShiJianJieGuo {
  ok: boolean;
  xiuShi: XiuShi;
  /** 本次扣掉的整年数（累计满十二个月才扣一年） */
  kouNian: number;
  /** 实际推进的月数 */
  shiJiYue: number;
  msg: string;
}

/**
 * 凡境蛊界时间纯内核：推进指定月数，累计满十二个月扣一年寿元，至少保留一年。
 *
 * 复刻 `useXiuShiStore.kuaiJinShiJieYue` 的凡境累加部分（:799-824），
 * 但不含灾劫倒计时、不结算现实掠过时间、不触碰空窍压力——供「打坐修行」
 * 等纯动作复用，避免与 store action 重复结算。
 *
 * 旧档缺 `shiJieKuaiJinNian` / `shiJieKuaiJinYue` 时按 0 读，不回填、不 materialize。
 * 所有数值均为游戏化补全。
 */
export function tuiJinFanJingShiJian(
  xiuShi: XiuShi,
  yueShu: number
): TuiJinFanJingShiJianJieGuo {
  const shiJiYue = Number.isFinite(yueShu) ? Math.max(0, Math.trunc(yueShu)) : 0;
  if (shiJiYue <= 0) {
    return { ok: false, xiuShi, kouNian: 0, shiJiYue: 0, msg: "推进月数必须大于零。" };
  }

  // 寿元以整年计：累计满十二个月才扣一年，且至少保留一年。
  const jiLeiYue = (xiuShi.shiJieKuaiJinYue ?? 0) + shiJiYue;
  const kouNian = Math.floor(jiLeiYue / 12);
  if (xiuShi.shouYuanShengYu - kouNian < 1) {
    return {
      ok: false,
      xiuShi,
      kouNian: 0,
      shiJiYue,
      msg: `剩余寿元 ${xiuShi.shouYuanShengYu} 年，打坐 ${shiJiYue} 个月需扣 ${kouNian} 年，须至少保留一年。`,
    };
  }

  return {
    ok: true,
    xiuShi: {
      ...xiuShi,
      shouYuanShengYu: xiuShi.shouYuanShengYu - kouNian,
      shiJieKuaiJinNian: (xiuShi.shiJieKuaiJinNian ?? 0) + kouNian,
      shiJieKuaiJinYue: jiLeiYue % 12,
    },
    kouNian,
    shiJiYue,
    msg: `已推进蛊界 ${shiJiYue} 个月，寿元 -${kouNian} 年。`,
  };
}
