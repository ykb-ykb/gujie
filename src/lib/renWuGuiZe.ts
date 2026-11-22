/**
 * 任务系统规则校验（纯函数）
 * 严格遵循《仙网中枢》扩展包六·第五十一章 51.1 / 51.2
 *
 * 覆盖：报酬托管、风险等级约束、接取境界差距、同时持有上限
 * 不产生任何外部副作用
 */

import { FA_BU_GUI_ZE } from "@/types";
import type { ChiLingDengJi, HuoBiLeiXing } from "@/types";

/** 中文数字 → 转数 */
const ZHUAN_SHU_YING_SHE: Record<string, number> = {
  一: 1, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9,
};

/** 风险等级对应的最低颁布境界（转） */
export const FENG_XIAN_MIN_ZHUAN: Record<ChiLingDengJi, number> = {
  凡道杂役: 3,
  仙道悬赏: 5,
  生死杀局: 6,
} as Record<ChiLingDengJi, number>;

/**
 * 从推荐境界文本解析转数
 * 如「六转」「四转至五转」「五转巅峰」均取其中最高转数
 * 无法解析时返回 null
 */
export function jieXiJingJieZhuanShu(jingJie: string): number | null {
  const piPei = jingJie.match(/[一二三四五六七八九]/g);
  if (!piPei || piPei.length === 0) return null;
  const shuLie = piPei
    .map((zi) => ZHUAN_SHU_YING_SHE[zi])
    .filter((n): n is number => typeof n === "number");
  if (shuLie.length === 0) return null;
  return Math.max(...shuLie);
}

/** 校验结果 */
export interface RenWuJiaoYanJieGuo {
  tongGuo: boolean;
  cuoWu?: string;
}

/**
 * 校验是否可颁布指定风险等级的任务
 * 凡道杂役 ≥3转、仙道悬赏 ≥5转、生死杀局 ≥6转
 */
export function jiaoYanFaBuDengJi(
  dengJi: ChiLingDengJi,
  dangQianZhuanShu: number,
): RenWuJiaoYanJieGuo {
  const minZhuan = FENG_XIAN_MIN_ZHUAN[dengJi];
  if (dangQianZhuanShu < minZhuan) {
    return {
      tongGuo: false,
      cuoWu: `颁布${dengJi}须${minZhuan}转以上，你当前${dangQianZhuanShu}转，境界不足。`,
    };
  }
  return { tongGuo: true };
}

/**
 * 计算颁布任务的手续费与总扣除额（报酬托管）
 * 正常 10%，匿名 20%，向上取整
 */
export function jiSuanFaBuFeiYong(
  baoChouShuLiang: number,
  niMing: boolean,
): { shouXuFei: number; zongJiKouChu: number } {
  const lv = niMing ? FA_BU_GUI_ZE.niMingShouXuFei : FA_BU_GUI_ZE.shouXuFei;
  const shouXuFei = Math.ceil(baoChouShuLiang * lv);
  return { shouXuFei, zongJiKouChu: baoChouShuLiang + shouXuFei };
}

/** 从敕令报酬文本解析可实际发放的货币；非货币报酬返回 null */
export function jieXiHuoBiBaoChou(
  baoChou: string,
): { huoBi: HuoBiLeiXing; shuLiang: number } | null {
  const piPei = baoChou.trim().match(/^([1-9]\d*)块(仙元石|元石)$/);
  if (!piPei) return null;
  const shuLiang = Number(piPei[1]);
  if (
    !Number.isFinite(shuLiang) ||
    !Number.isInteger(shuLiang) ||
    !Number.isSafeInteger(shuLiang) ||
    shuLiang <= 0
  ) {
    return null;
  }
  return { huoBi: piPei[2] as HuoBiLeiXing, shuLiang };
}

/**
 * 校验是否可接取敕令
 * 约束一：专属敕令仅限当前所属势力成员
 * 约束二：同时进行中任务不得超过 3 个
 * 约束三：散修不得接取生死杀局级敕令
 * 约束四：接取者境界不得低于推荐境界超过 2 转（高境界接低役不受限）
 */
export function jiaoYanJieQuChiLing(canShu: {
  tuiJianJingJie: string;
  dangQianZhuanShu: number;
  zaiBanShu: number;
  fengXianDengJi?: string;
  shiFouSanXiu?: boolean;
  xianDingShiLiId?: string;
  dangQianShiLiId?: string;
}): RenWuJiaoYanJieGuo {
  // 约束一：专属势力身份
  if (
    canShu.xianDingShiLiId &&
    canShu.xianDingShiLiId !== canShu.dangQianShiLiId
  ) {
    return {
      tongGuo: false,
      cuoWu: "此为势力专属敕令，仅限该势力当前成员接取。",
    };
  }
  // 约束二：同时持有上限
  if (canShu.zaiBanShu >= FA_BU_GUI_ZE.tongShiZuiDuo) {
    return {
      tongGuo: false,
      cuoWu: `同时至多持有 ${FA_BU_GUI_ZE.tongShiZuiDuo} 个进行中任务，请先完成或放弃其一。`,
    };
  }
  // 约束三：散修不得接取生死杀局（按当前所属势力判断，而非出身）
  if (canShu.shiFouSanXiu && canShu.fengXianDengJi === "生死杀局") {
    return {
      tongGuo: false,
      cuoWu: "散修无宗门庇护，不得接取生死杀局级天道敕令。",
    };
  }
  // 约束四：接取境界差距（仅校验低于推荐境界的情况，高境界接低役不受限）
  const tuiJian = jieXiJingJieZhuanShu(canShu.tuiJianJingJie);
  if (tuiJian !== null) {
    const chaJu = tuiJian - canShu.dangQianZhuanShu;
    if (chaJu > FA_BU_GUI_ZE.jieQuXianZhiChaJu) {
      return {
        tongGuo: false,
        cuoWu: `此敕令推荐${canShu.tuiJianJingJie}，你境界低于推荐逾 ${FA_BU_GUI_ZE.jieQuXianZhiChaJu} 转，接取受限。`,
      };
    }
  }
  return { tongGuo: true };
}
