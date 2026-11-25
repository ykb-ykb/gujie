import { ZiZhiDengJi } from "@/types";

/**
 * 真元 / 仙元 体系
 *
 * 原著设定：蛊师运转的是真元，蛊仙运转的是仙元；
 * 一至五转分称青铜、赤铁、白银、黄金、紫晶真元，
 * 六至九转分称青提、红枣、白荔、黄杏仙元。
 *
 * 以下上限数值属于游戏化换算，并非原著明确数值：
 * 以「一转·乙等（六成）」的 10 点为基准，每升一转翻一倍；
 * 资质按原著第七节的元海成数折算（取下限，六成为基准）：
 *   甲等八成、乙等六成、丙等四成、丁等两成
 */

/** 一转·乙等的真元基准值（规范：初始真元 10/10） */
export const ZHEN_YUAN_JI_ZHUN = 10;

/** 资质对应的元海成数（原著第七节区间取下限） */
export const ZI_ZHI_ZHEN_YUAN_CHENG_SHU: Record<ZiZhiDengJi, number> = {
  [ZiZhiDengJi.JIA_DENG]: 8,
  [ZiZhiDengJi.YI_DENG]: 6,
  [ZiZhiDengJi.BING_DENG]: 4,
  [ZiZhiDengJi.DING_DENG]: 2,
};

/** 真元等级（凡境，一至五转） */
export const ZHEN_YUAN_DENG_JI: Record<number, string> = {
  1: "青铜真元",
  2: "赤铁真元",
  3: "白银真元",
  4: "黄金真元",
  5: "紫晶真元",
};

/** 仙元等级（仙境，六至九转） */
export const XIAN_YUAN_DENG_JI: Record<number, string> = {
  6: "青提仙元",
  7: "红枣仙元",
  8: "白荔仙元",
  9: "黄杏仙元",
};

/** 统一转数取值范围 */
function guiFanZhuanShu(zhuanShu: number): number {
  if (!Number.isFinite(zhuanShu)) return 1;
  return Math.min(Math.max(Math.floor(zhuanShu), 1), 9);
}

/** 六转以下称真元，六转及以上称仙元 */
export function getNengLiangMingCheng(zhuanShu: number): "真元" | "仙元" {
  return guiFanZhuanShu(zhuanShu) >= 6 ? "仙元" : "真元";
}

/**
 * 真元 / 仙元上限（按元海成数折算，六成为基准）
 *
 * kongQiaoChengShu 传入存档中实际掷出的空窍成数；缺省时按资质下限推导。
 * 为兼容旧档，实际成数低于资质下限时仍取资质下限——只会抬升、绝不压低上限。
 */
export function getNengLiangShangXian(
  zhuanShu: number,
  ziZhi: ZiZhiDengJi = ZiZhiDengJi.YI_DENG,
  kongQiaoChengShu?: number
): number {
  const zhuan = guiFanZhuanShu(zhuanShu);
  const ziZhiCheng = ZI_ZHI_ZHEN_YUAN_CHENG_SHU[ziZhi] ?? 6;
  const chengShu =
    typeof kongQiaoChengShu === "number" && Number.isFinite(kongQiaoChengShu)
      ? Math.min(10, Math.max(ziZhiCheng, Math.floor(kongQiaoChengShu)))
      : ziZhiCheng;
  const jiChu = ZHEN_YUAN_JI_ZHUN * Math.pow(2, zhuan - 1);
  return Math.max(1, Math.round(jiChu * (chengShu / 6)));
}

/** 真元 / 仙元当前等级名称（青铜真元 / 青提仙元 …） */
export function getNengLiangDengJiMing(zhuanShu: number): string {
  const zhuan = guiFanZhuanShu(zhuanShu);
  if (zhuan >= 6) return XIAN_YUAN_DENG_JI[zhuan] ?? "黄杏仙元";
  return ZHEN_YUAN_DENG_JI[zhuan] ?? "青铜真元";
}

/**
 * 取当前余量：存档里没有记录时按满值处理（老存档兼容）
 */
export function getNengLiangYuLiang(
  xiuShi: {
    zhuanShu: number;
    ziZhi: ZiZhiDengJi;
    zhenYuanYuLiang?: number;
    kongQiaoChengShu?: number;
  }
): number {
  const shangXian = getNengLiangShangXian(
    xiuShi.zhuanShu,
    xiuShi.ziZhi,
    xiuShi.kongQiaoChengShu
  );
  const yuLiang =
    typeof xiuShi.zhenYuanYuLiang === "number" && Number.isFinite(xiuShi.zhenYuanYuLiang)
      ? xiuShi.zhenYuanYuLiang
      : shangXian;
  return Math.min(Math.max(yuLiang, 0), shangXian);
}
