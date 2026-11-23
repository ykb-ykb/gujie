/**
 * 青茅山自由行进度（独立于玩家仙籍存档）
 *
 * 只做新增式记录，绝不触碰 `xian-wang-yong-hu` 主存档；
 * 读取失败或字段缺失时一律按空进度处理，不删除任何已有键。
 */

const CUN_CHU_JIAN = "yuan-zhu-tan-suo-jin-du";

export interface TanSuoJinDu {
  /** 已录入的见闻 id */
  jianWen: string[];
  /** 累计行动次数 */
  xingDongCiShu: number;
}

export const KONG_JIN_DU: TanSuoJinDu = { jianWen: [], xingDongCiShu: 0 };

/** 读取进度；任何异常都按空进度处理 */
export function duQuTanSuoJinDu(): TanSuoJinDu {
  if (typeof window === "undefined") return KONG_JIN_DU;
  try {
    const raw = window.localStorage.getItem(CUN_CHU_JIAN);
    if (!raw) return KONG_JIN_DU;
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return KONG_JIN_DU;
    const obj = parsed as Partial<TanSuoJinDu>;
    const jianWen = Array.isArray(obj.jianWen)
      ? obj.jianWen.filter((x): x is string => typeof x === "string")
      : [];
    const xingDongCiShu =
      typeof obj.xingDongCiShu === "number" && obj.xingDongCiShu >= 0
        ? obj.xingDongCiShu
        : 0;
    return { jianWen, xingDongCiShu };
  } catch {
    return KONG_JIN_DU;
  }
}

/** 写入进度；写入失败时静默，不影响浏览 */
export function xieRuTanSuoJinDu(jinDu: TanSuoJinDu): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(CUN_CHU_JIAN, JSON.stringify(jinDu));
  } catch {
    /* 隐私模式或配额不足时忽略 */
  }
}
