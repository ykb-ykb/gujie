/**
 * 凡境「打坐修行」推进小境界 —— 纯规则内核
 *
 * 严格遵循《蛊真人》原著世界观：打坐/修炼累积真元淬炼空窍是共识，
 * 但原著无量化数值，故本模块全部数值均为【游戏化补全】，UI 与注释显式标注，
 * 不编造原著章节引用。
 *
 * 纯函数：无浏览器 / 存储 / API / DB 依赖，可完整单测；store 只做单次 set。
 */

import {
  getNengLiangShangXian,
  getNengLiangYuLiang,
} from "@/constants/zhenYuan";
import { GuShiXiaoJingJie, ZiZhiDengJi } from "@/types/guXiu";
import type { XiuShi } from "@/types/xiuShi";
import {
  shiFouShiJueTiFanJing,
  tuiJinKongQiaoYaLi,
  type KongQiaoFengXianShiJian,
} from "@/lib/kongQiaoYaLi";
import { tuiJinFanJingShiJian } from "@/lib/shiJieShiJian";

/** 打坐配置（全部游戏化补全） */
export const DA_ZUO_PEI_ZHI = {
  /** 每轮消耗蛊界月数 */
  MEI_LUN_GU_JIE_YUE: 3,
  /** 十绝体每打坐一个月增长的空窍压力 */
  SHI_JUE_TI_YA_LI_MEI_YUE: 1,
  /** 真元辅助每轮消耗真元 */
  ZHEN_YUAN_FU_ZHU_XIAO_HAO: 5,
  /** 真元辅助每轮额外进度 */
  ZHEN_YUAN_FU_ZHU_JIN_DU: 1,
  /** 每轮打坐回复真元（游戏化补全：打坐本为回气，不应只耗不补） */
  MEI_LUN_HUI_ZHEN_YUAN: 3,
} as const;

/** 每档小境界所需修行轮数（游戏化补全；转数越高所需越多） */
export const MEI_DANG_SUO_XU_LUN: Record<number, number> = {
  1: 3,
  2: 4,
  3: 5,
  4: 6,
  5: 8,
};

/** 小境界升序（初→中→高→巅峰） */
const XIAO_JING_JIE_SHUN_XU = [
  GuShiXiaoJingJie.CHU_JIE,
  GuShiXiaoJingJie.ZHONG_JIE,
  GuShiXiaoJingJie.GAO_JIE,
  GuShiXiaoJingJie.DIAN_FENG,
] as const;

type XiaoJingJie = (typeof XIAO_JING_JIE_SHUN_XU)[number];

/**
 * 基础修行进度（每轮）：甲等资质 +2，乙/丙/丁 +1（游戏化补全）。
 * 原著资质越高修行越快，但无量化数值。
 */
export function jiBenJinDu(ziZhi: XiuShi["ziZhi"]): number {
  return ziZhi === ZiZhiDengJi.JIA_DENG ? 2 : 1;
}

/** 归一化小境界：非法值按初阶读，只读不写回存档。 */
function guiFanHuaXiaoJingJie(zhi: unknown): XiaoJingJie {
  return (XIAO_JING_JIE_SHUN_XU as readonly string[]).includes(zhi as string)
    ? (zhi as XiaoJingJie)
    : GuShiXiaoJingJie.CHU_JIE;
}

/**
 * 归一化修行进度：非有限 / 负数按 0；上界 clamp 到 `[0, 所需)` 仅用于输入归一。
 * 累加后由调用方先判 `>= 所需` 再升档归零，避免溢出被提前截断。
 */
function guiFanHuaJinDu(zhi: unknown, suoXu: number): number {
  if (!Number.isFinite(zhi as number)) return 0;
  const zheng = Math.trunc(zhi as number);
  if (zheng < 0) return 0;
  if (zheng >= suoXu) return Math.max(0, suoXu - 1);
  return zheng;
}

/** 是否为可打坐的凡境转数（整数 1-5 且命中所需轮数表） */
function keDaZuoZhuanShu(zhuanShu: number): boolean {
  return Number.isInteger(zhuanShu) && zhuanShu in MEI_DANG_SUO_XU_LUN;
}

export interface DaZuoYiLunJieGuo {
  xiuShi: XiuShi;
  /** 本轮结算后的修行进度（升档后为归零值） */
  jinDu: number;
  shengDang: boolean;
  daoDaDianFeng: boolean;
  /** 本轮应扣真元（0 或配置值；不足则为 0，不白扣） */
  kouZhenYuan: number;
  bianHua: boolean;
}

/**
 * 单轮打坐的小境界/进度结算（不含时间、压力、真元消耗）。
 * 守卫：凡境整数 1-5 命中表、非巅峰，否则无变化。
 * 单轮最多升一档，溢出归零。
 */
export function daZuoYiLun(
  xiuShi: XiuShi,
  yongZhenYuan: boolean
): DaZuoYiLunJieGuo {
  const zuZhenYuan =
    yongZhenYuan &&
    getNengLiangYuLiang(xiuShi) >= DA_ZUO_PEI_ZHI.ZHEN_YUAN_FU_ZHU_XIAO_HAO;
  const zengLiang =
    jiBenJinDu(xiuShi.ziZhi) +
    (zuZhenYuan ? DA_ZUO_PEI_ZHI.ZHEN_YUAN_FU_ZHU_JIN_DU : 0);
  const jieGuo = tuiJinJinDu(xiuShi, zengLiang);
  return jieGuo.bianHua && zuZhenYuan
    ? { ...jieGuo, kouZhenYuan: DA_ZUO_PEI_ZHI.ZHEN_YUAN_FU_ZHU_XIAO_HAO }
    : jieGuo;
}

/**
 * 逐点推进：每次固定 +1 点（游戏化补全）。
 * 供蛊斗首通按点结算使用，避免按轮发时甲等资质每轮 +2、奖励随资质跳变。
 * 语义与打坐单轮一致：凡境 1-5、非巅峰、单点最多升一档、溢出归零、不扣真元。
 */
export function tuiJinYiDian(xiuShi: XiuShi): DaZuoYiLunJieGuo {
  return tuiJinJinDu(xiuShi, 1);
}

/** 按给定增量推进小境界/进度（内部共享内核，不含资质与真元逻辑）。 */
function tuiJinJinDu(xiuShi: XiuShi, zengLiang: number): DaZuoYiLunJieGuo {
  const wuBianHua = (jinDu: number, daoDaDianFeng = false): DaZuoYiLunJieGuo => ({
    xiuShi,
    jinDu,
    shengDang: false,
    daoDaDianFeng,
    kouZhenYuan: 0,
    bianHua: false,
  });

  if (!keDaZuoZhuanShu(xiuShi.zhuanShu)) {
    return wuBianHua(
      guiFanHuaJinDu(
        xiuShi.xiuXingJinDu,
        MEI_DANG_SUO_XU_LUN[xiuShi.zhuanShu] ?? 0
      )
    );
  }

  const suoXu = MEI_DANG_SUO_XU_LUN[xiuShi.zhuanShu];
  const dangXiao = guiFanHuaXiaoJingJie(xiuShi.xiaoJingJie);
  if (dangXiao === GuShiXiaoJingJie.DIAN_FENG) {
    return wuBianHua(guiFanHuaJinDu(xiuShi.xiuXingJinDu, suoXu), true);
  }

  const dangJinDu = guiFanHuaJinDu(xiuShi.xiuXingJinDu, suoXu);
  let xinJinDu = dangJinDu + zengLiang;
  let shengDang = false;
  let xinXiao: XiaoJingJie = dangXiao;
  if (xinJinDu >= suoXu) {
    shengDang = true;
    const idx = XIAO_JING_JIE_SHUN_XU.indexOf(dangXiao);
    xinXiao =
      XIAO_JING_JIE_SHUN_XU[
        Math.min(idx + 1, XIAO_JING_JIE_SHUN_XU.length - 1)
      ];
    xinJinDu = 0; // 单次最多升一档，溢出归零
  }

  return {
    xiuShi: { ...xiuShi, xiaoJingJie: xinXiao, xiuXingJinDu: xinJinDu },
    jinDu: xinJinDu,
    shengDang,
    daoDaDianFeng: xinXiao === GuShiXiaoJingJie.DIAN_FENG,
    kouZhenYuan: 0,
    bianHua: true,
  };
}

/**
 * 突破后清零：返回 partial，展开进 updateData，避免覆盖转数等其它字段。
 */
export function qingLingXiuXingJinDu(): Pick<
  XiuShi,
  "xiaoJingJie" | "xiuXingJinDu"
> {
  return { xiaoJingJie: GuShiXiaoJingJie.CHU_JIE, xiuXingJinDu: 0 };
}

export interface DaZuoXiuXingGuiZeJieGuo {
  ok: boolean;
  xiuShi: XiuShi;
  msg: string;
  yaLiShiJian: KongQiaoFengXianShiJian[];
  baoTi: boolean;
}

/**
 * 纯编排：单次打坐的完整结算（时间 → 压力 → 进度 → 真元），各结算一次。
 * store 仅消费返回值做单次 set，不重复结算。
 */
export function daZuoXiuXingGuiZe(
  xiuShi: XiuShi,
  yongZhenYuan: boolean
): DaZuoXiuXingGuiZeJieGuo {
  const wuXiao = (msg: string): DaZuoXiuXingGuiZeJieGuo => ({
    ok: false,
    xiuShi,
    msg,
    yaLiShiJian: [],
    baoTi: false,
  });

  // 1. 守卫
  if (!keDaZuoZhuanShu(xiuShi.zhuanShu)) {
    return wuXiao("仅凡境一至五转可打坐修行。");
  }
  // 巅峰不等于不能动：允许「静修回元」（只推进时间/压力/回气，不涨进度），
  // 否则升仙失败清零真元后，五转巅峰将无任何回元途径而永久卡死。
  const yiDianFeng =
    guiFanHuaXiaoJingJie(xiuShi.xiaoJingJie) === GuShiXiaoJingJie.DIAN_FENG;
  if (yiDianFeng) {
    const yiMan =
      getNengLiangYuLiang(xiuShi) >=
      getNengLiangShangXian(
        xiuShi.zhuanShu,
        xiuShi.ziZhi,
        xiuShi.kongQiaoChengShu
      );
    if (yiMan) {
      return wuXiao("真元已满，已达本转巅峰，请前往突破。");
    }
  }

  // 2. 时间（蛊界月数 → 寿元）
  const timeR = tuiJinFanJingShiJian(
    xiuShi,
    DA_ZUO_PEI_ZHI.MEI_LUN_GU_JIE_YUE
  );
  if (!timeR.ok) {
    return wuXiao(timeR.msg);
  }

  // 3. 空窍压力（仅十绝体凡境，逐月结算）
  let yaLiShiJian: KongQiaoFengXianShiJian[] = [];
  let xiuShi2 = timeR.xiuShi;
  if (shiFouShiJueTiFanJing(timeR.xiuShi)) {
    const yaLiR = tuiJinKongQiaoYaLi(
      timeR.xiuShi,
      Array(DA_ZUO_PEI_ZHI.MEI_LUN_GU_JIE_YUE).fill(
        DA_ZUO_PEI_ZHI.SHI_JUE_TI_YA_LI_MEI_YUE
      )
    );
    xiuShi2 = yaLiR.xiuShi;
    yaLiShiJian = yaLiR.shiJian;
  }

  // 4. 小境界/进度（巅峰只静修回元，不再推进进度）
  const xxR = yiDianFeng
    ? {
        xiuShi: xiuShi2,
        jinDu: 0,
        shengDang: false,
        daoDaDianFeng: true,
        kouZhenYuan: 0,
        bianHua: false,
      }
    : daZuoYiLun(xiuShi2, yongZhenYuan);
  let xiuShi3 = xxR.xiuShi;

  // 5. 真元收支：先消耗辅助所需真元，再回气，最后夹到上限之内
  //    （旧档缺 zhenYuanYuLiang 时 getNengLiangYuLiang 读满值，不会 NaN）
  const yuLiangZhiQian = getNengLiangYuLiang(xiuShi3);
  const shangXian = getNengLiangShangXian(xiuShi3.zhuanShu, xiuShi3.ziZhi, xiuShi3.kongQiaoChengShu);
  const kouHou = Math.max(0, yuLiangZhiQian - xxR.kouZhenYuan);
  const xinZhenYuan = Math.min(
    shangXian,
    kouHou + DA_ZUO_PEI_ZHI.MEI_LUN_HUI_ZHEN_YUAN
  );
  const shiJiHui = Math.max(0, xinZhenYuan - kouHou);
  if (xinZhenYuan !== yuLiangZhiQian) {
    xiuShi3 = { ...xiuShi3, zhenYuanYuLiang: xinZhenYuan };
  }

  // 6. 组装反馈
  const baoTi = yaLiShiJian.includes("爆体");
  const jinDuJiaCheng =
    jiBenJinDu(xiuShi.ziZhi) +
    (xxR.kouZhenYuan > 0 ? DA_ZUO_PEI_ZHI.ZHEN_YUAN_FU_ZHU_JIN_DU : 0);
  let msg = yiDianFeng
    ? `巅峰静修一轮，消耗蛊界 ${DA_ZUO_PEI_ZHI.MEI_LUN_GU_JIE_YUE} 个月，寿元 -${timeR.kouNian} 年。`
    : `打坐一轮，消耗蛊界 ${DA_ZUO_PEI_ZHI.MEI_LUN_GU_JIE_YUE} 个月，寿元 -${timeR.kouNian} 年，修行进度 +${jinDuJiaCheng}。`;
  msg += ` 真元 ${yuLiangZhiQian} → ${xinZhenYuan}/${shangXian}${
    shiJiHui > 0 ? `（回气 +${shiJiHui}）` : ""
  }。`;
  if (xxR.shengDang) {
    msg += ` 小境界提升至「${xxR.xiuShi.xiaoJingJie}」。`;
  }
  if (!yiDianFeng && xxR.daoDaDianFeng) {
    msg += " 已达本转巅峰，可前往突破。";
  }
  if (yaLiShiJian.length > 0) {
    const mingCheng = yaLiShiJian
      .map((s) => (s === "爆体" ? "空窍爆体" : "走火入魔"))
      .join("、");
    msg += ` ${mingCheng}！`;
  }

  return { ok: true, xiuShi: xiuShi3, msg, yaLiShiJian, baoTi };
}
