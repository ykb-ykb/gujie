import {
  getNengLiangShangXian,
  getNengLiangYuLiang,
} from "@/constants/zhenYuan";
import type { XiuShi } from "@/types/xiuShi";
import {
  SHI_JUE_TI_HUAN_JIE_PEI_ZHI,
  SHI_JUE_TI_KONG_QIAO_YA_LI,
  SHI_JUE_TI_ZOU_HUO_RU_MO,
} from "@/types/jingJieTuPo";

export type KongQiaoFengXianZhuangTai = NonNullable<
  XiuShi["kongQiaoFengXianZhuangTai"]
>;
export type KongQiaoFengXianShiJian = Exclude<
  KongQiaoFengXianZhuangTai,
  "无"
>;
export type KongQiaoHuanJieFangShi = keyof typeof SHI_JUE_TI_HUAN_JIE_PEI_ZHI;

export interface KongQiaoYaLiTuiJinJieGuo {
  xiuShi: XiuShi;
  shiJian: KongQiaoFengXianShiJian[];
  bianHua: boolean;
}

export interface KongQiaoHuanJieJieGuo extends KongQiaoYaLiTuiJinJieGuo {
  ok: boolean;
  msg: string;
}

type KongQiaoXiuShi = Pick<
  XiuShi,
  "shiJueTi" | "zhuanShu" | "kongQiaoYaLi" | "kongQiaoFengXianZhuangTai"
>;

export function shiFouShiJueTiFanJing(
  xiuShi: Pick<XiuShi, "shiJueTi" | "zhuanShu">
): boolean {
  return xiuShi.shiJueTi !== "无" && xiuShi.zhuanShu < 6;
}

export function duQuKongQiaoYaLi(xiuShi: KongQiaoXiuShi): number {
  if (!shiFouShiJueTiFanJing(xiuShi)) return 0;
  const yaLi = xiuShi.kongQiaoYaLi ?? 0;
  if (!Number.isFinite(yaLi)) return 0;
  return Math.min(
    SHI_JUE_TI_KONG_QIAO_YA_LI.BAO_TI_YU_ZHI,
    Math.max(0, Math.trunc(yaLi))
  );
}

export function duQuKongQiaoFengXian(
  xiuShi: KongQiaoXiuShi
): KongQiaoFengXianZhuangTai {
  if (
    duQuKongQiaoYaLi(xiuShi) < SHI_JUE_TI_KONG_QIAO_YA_LI.WEI_XIAN_YU_ZHI
  ) {
    return "无";
  }
  const zhuangTai = xiuShi.kongQiaoFengXianZhuangTai;
  return zhuangTai === "走火" || zhuangTai === "爆体" ? zhuangTai : "无";
}

export function getKongQiaoFengXianWenAn(
  shiJian: KongQiaoFengXianShiJian[]
): string {
  return shiJian
    .map((item) => {
      const mingCheng = item === "爆体" ? "空窍爆体" : "走火入魔";
      return `${mingCheng}！寿元 -${SHI_JUE_TI_ZOU_HUO_RU_MO.SHOU_YUAN_KOU_CHU} 年，道痕损耗 ${SHI_JUE_TI_ZOU_HUO_RU_MO.DAO_HEN_SUN_HAI * 100}%。`;
    })
    .join(" ");
}

function zhiXingFengXian(
  xiuShi: XiuShi,
  yaLi: number,
  shiJian: KongQiaoFengXianShiJian
): XiuShi {
  return {
    ...xiuShi,
    kongQiaoYaLi: yaLi,
    kongQiaoFengXianZhuangTai: shiJian,
    shouYuanShengYu: Math.max(
      0,
      xiuShi.shouYuanShengYu - SHI_JUE_TI_ZOU_HUO_RU_MO.SHOU_YUAN_KOU_CHU
    ),
    daoHenLieBiao: xiuShi.daoHenLieBiao.map((daoHen) => ({
      ...daoHen,
      shuLiang: Math.max(
        0,
        Math.floor(
          daoHen.shuLiang *
            (1 - SHI_JUE_TI_ZOU_HUO_RU_MO.DAO_HEN_SUN_HAI)
        )
      ),
    })),
  };
}

function tuiJinYiBu(
  xiuShi: XiuShi,
  delta: number
): { xiuShi: XiuShi; shiJian: KongQiaoFengXianShiJian | null } {
  if (!shiFouShiJueTiFanJing(xiuShi) || !Number.isFinite(delta)) {
    return { xiuShi, shiJian: null };
  }
  const zhengShuDelta = Math.trunc(delta);
  if (zhengShuDelta === 0) return { xiuShi, shiJian: null };

  const dangQianYaLi = duQuKongQiaoYaLi(xiuShi);
  const dangQianZhuangTai = duQuKongQiaoFengXian(xiuShi);
  const xinYaLi = Math.min(
    SHI_JUE_TI_KONG_QIAO_YA_LI.BAO_TI_YU_ZHI,
    Math.max(0, dangQianYaLi + zhengShuDelta)
  );
  let xinZhuangTai = dangQianZhuangTai;
  let shiJian: KongQiaoFengXianShiJian | null = null;

  if (xinYaLi < SHI_JUE_TI_KONG_QIAO_YA_LI.WEI_XIAN_YU_ZHI) {
    xinZhuangTai = "无";
  } else if (zhengShuDelta > 0) {
    if (
      xinYaLi >= SHI_JUE_TI_KONG_QIAO_YA_LI.BAO_TI_YU_ZHI &&
      dangQianZhuangTai !== "爆体"
    ) {
      shiJian = "爆体";
    } else if (dangQianZhuangTai === "无") {
      shiJian = "走火";
    }
    if (shiJian) xinZhuangTai = shiJian;
  }

  if (shiJian) {
    return {
      xiuShi: zhiXingFengXian(xiuShi, xinYaLi, shiJian),
      shiJian,
    };
  }
  if (
    xinYaLi === dangQianYaLi &&
    xinZhuangTai === dangQianZhuangTai
  ) {
    return { xiuShi, shiJian: null };
  }
  return {
    xiuShi: {
      ...xiuShi,
      kongQiaoYaLi: xinYaLi,
      kongQiaoFengXianZhuangTai: xinZhuangTai,
    },
    shiJian: null,
  };
}

/** 按实际经过的年/月逐项结算；所有数值均为游戏化补全。 */
export function tuiJinKongQiaoYaLi(
  xiuShi: XiuShi,
  deltas: number[]
): KongQiaoYaLiTuiJinJieGuo {
  let dangQian = xiuShi;
  const shiJian: KongQiaoFengXianShiJian[] = [];

  for (const delta of deltas) {
    if (
      delta > 0 &&
      duQuKongQiaoYaLi(dangQian) >=
        SHI_JUE_TI_KONG_QIAO_YA_LI.BAO_TI_YU_ZHI &&
      duQuKongQiaoFengXian(dangQian) === "爆体"
    ) {
      break;
    }
    const jieGuo = tuiJinYiBu(dangQian, delta);
    dangQian = jieGuo.xiuShi;
    if (jieGuo.shiJian) shiJian.push(jieGuo.shiJian);
  }

  return {
    xiuShi: dangQian,
    shiJian,
    bianHua: dangQian !== xiuShi,
  };
}

/** 手动兼容入口：只结算当前尚未结算的最高风险，不推动压力。 */
export function jieSuanDangQianKongQiaoFengXian(
  xiuShi: XiuShi
): KongQiaoYaLiTuiJinJieGuo {
  const yaLi = duQuKongQiaoYaLi(xiuShi);
  if (
    !shiFouShiJueTiFanJing(xiuShi) ||
    yaLi < SHI_JUE_TI_KONG_QIAO_YA_LI.WEI_XIAN_YU_ZHI ||
    duQuKongQiaoFengXian(xiuShi) !== "无"
  ) {
    return { xiuShi, shiJian: [], bianHua: false };
  }
  const shiJian: KongQiaoFengXianShiJian =
    yaLi >= SHI_JUE_TI_KONG_QIAO_YA_LI.BAO_TI_YU_ZHI ? "爆体" : "走火";
  return {
    xiuShi: zhiXingFengXian(xiuShi, yaLi, shiJian),
    shiJian: [shiJian],
    bianHua: true,
  };
}

/** 真实资源缓解：复核、扣费与减压基于同一份输入原子计算。 */
export function jiSuanKongQiaoHuanJie(
  xiuShi: XiuShi,
  fangShi: KongQiaoHuanJieFangShi
): KongQiaoHuanJieJieGuo {
  const wuXiao = (msg: string): KongQiaoHuanJieJieGuo => ({
    xiuShi,
    shiJian: [],
    bianHua: false,
    ok: false,
    msg,
  });
  if (!shiFouShiJueTiFanJing(xiuShi)) {
    return wuXiao("仅十绝体凡境需要缓解空窍压力。");
  }
  if (duQuKongQiaoYaLi(xiuShi) <= 0) {
    return wuXiao("当前空窍压力为零，无需缓解。");
  }

  const peiZhi = SHI_JUE_TI_HUAN_JIE_PEI_ZHI[fangShi];
  let xiuShiKouFei = xiuShi;
  if (fangShi === "元石") {
    if (xiuShi.yuanShi < peiZhi.XIAO_HAO) {
      return wuXiao(`元石不足，温养空窍需要 ${peiZhi.XIAO_HAO} 块元石。`);
    }
    xiuShiKouFei = {
      ...xiuShi,
      yuanShi: xiuShi.yuanShi - peiZhi.XIAO_HAO,
    };
  } else {
    const zhenYuan = getNengLiangYuLiang(xiuShi);
    if (zhenYuan < peiZhi.XIAO_HAO) {
      return wuXiao(`真元不足，稳固空窍需要 ${peiZhi.XIAO_HAO} 点真元。`);
    }
    xiuShiKouFei = {
      ...xiuShi,
      zhenYuanYuLiang: Math.min(
        getNengLiangShangXian(xiuShi.zhuanShu, xiuShi.ziZhi, xiuShi.kongQiaoChengShu),
        zhenYuan - peiZhi.XIAO_HAO
      ),
    };
  }

  const jieGuo = tuiJinKongQiaoYaLi(xiuShiKouFei, [-peiZhi.YA_LI]);
  const fengXian = duQuKongQiaoFengXian(jieGuo.xiuShi);
  const fengXianTiShi =
    fengXian === "无"
      ? "空窍风险已解除。"
      : `${fengXian}状态仍未解除，须将压力降至 60 以下。`;
  return {
    ...jieGuo,
    ok: true,
    msg: `${fangShi} -${peiZhi.XIAO_HAO}${fangShi === "元石" ? " 块" : " 点"}，压力 -${peiZhi.YA_LI}，当前 ${duQuKongQiaoYaLi(jieGuo.xiuShi)}。${fengXianTiShi}`,
  };
}
