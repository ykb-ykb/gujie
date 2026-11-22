/**
 * 蛊界时间流速
 *
 * 设定：现实 1 天 = 蛊界 1 年（1:365）。
 * 现实过了 2 小时，蛊界就过了 1 个月；现实 1 天，蛊界一年。
 *
 * 时间只「向前结账」：每次结算把已经掠过的整年从寿元里扣掉，
 * 不足一年的零头留到下次，避免每次刷新都抖动。
 */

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
