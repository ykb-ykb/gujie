import type { XiuShi } from "@/types/xiuShi";

/**
 * 把服务端 / 本地读出的未知存档对象规范化成可用的 XiuShi。
 * 缺关键字段或脏数据返回 null，让调用方回落到本地或默认存档，
 * 避免 NaN / undefined 字段把整页渲染打崩。
 *
 * 策略：保留原始对象的所有字段，只对关键数值字段与数组字段做兜底，
 * 不重建完整默认存档，从而避免与 store 的初始状态产生两份真值。
 */
export function guiFanHuaCunDang(raw: unknown): XiuShi | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  if (typeof r.zhuanShu !== "number" || !Number.isFinite(r.zhuanShu)) return null;

  const num = (v: unknown, fb: number): number => {
    const n = Number(v);
    return Number.isFinite(n) ? n : fb;
  };
  const arr = <T>(v: unknown): T[] =>
    Array.isArray(v) ? (v as T[]) : [];

  const zhuanShu = Math.max(1, Math.floor(num(r.zhuanShu, 1)));
  // 兼容旧档与后台直改的存档：六转以上必已升仙，若缺仙窍字段，
  // 按原著补足默认仙窍（六至七转福地、八转以上洞天），
  // 否则「六转却无仙窍」会掐断应劫、豢养仙蛊、仙窍吐纳整条链。
  const xianQiaoLeiXing =
    r.xianQiaoLeiXing === "福地" || r.xianQiaoLeiXing === "洞天"
      ? r.xianQiaoLeiXing
      : zhuanShu >= 8
        ? "洞天"
        : zhuanShu >= 6
          ? "福地"
          : undefined;
  const fuDiDengJi =
    typeof r.fuDiDengJi === "string" && r.fuDiDengJi
      ? r.fuDiDengJi
      : xianQiaoLeiXing === "洞天"
        ? "下等洞天"
        : xianQiaoLeiXing === "福地"
          ? "下等福地"
          : undefined;

  return {
    ...(r as unknown as XiuShi),
    zhuanShu,
    xianQiaoLeiXing,
    fuDiDengJi,
    yuanShi: Math.max(0, Math.floor(num(r.yuanShi, 0))),
    xianYuanShi: Math.max(0, Math.floor(num(r.xianYuanShi, 0))),
    // 声望允许负值（魔道出身初始 -20），只取整、不钳制
    shengWangZhi: Math.trunc(num(r.shengWangZhi, 0)),
    shouYuanShengYu: Math.max(0, Math.floor(num(r.shouYuanShengYu, 0))),
    xiangHuoYuanLi: Math.max(0, Math.floor(num(r.xiangHuoYuanLi, 0))),
    qiYun: Math.max(0, Math.floor(num(r.qiYun, 0))),
    qiYunShangXian: Math.max(1, Math.floor(num(r.qiYunShangXian, 1))),
    leiJiGongFengJinE: Math.max(0, num(r.leiJiGongFengJinE, 0)),
    fuXiuLiuPai: arr<string>(r.fuXiuLiuPai),
    kongQiaoFanGu: arr(r.kongQiaoFanGu),
    xianQiaoXianGu: arr(r.xianQiaoXianGu),
    daoHenLieBiao: arr(r.daoHenLieBiao),
    chouHenLieBiao: arr(r.chouHenLieBiao),
    zaiBanChiLing: arr<string>(r.zaiBanChiLing),
    yiWanChengChiLing: arr<string>(r.yiWanChengChiLing),
    xiangHuoJiNian: arr<string>(r.xiangHuoJiNian),
  };
}

/** 从返回体里安全提取功勋数值 */
export function tiQuGongXunZhi(gongXun: unknown): number {
  if (!gongXun || typeof gongXun !== "object") return 0;
  const n = Number((gongXun as { zhi?: unknown }).zhi);
  return Number.isFinite(n) && n >= 0 ? Math.floor(n) : 0;
}
