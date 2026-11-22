/**
 * 杀招推演规则（游戏化补全）
 *
 * 原著中杀招是蛊师自创或师门秘传，并非人人可查。此处以「推演」作为
 * 获取杀招的主要途径：耗费货币换得蛊方，仙道杀招/仙蛊残方耗仙元石。
 * 后续可由传承、秘境、势力秘传另行授予，届时直接写入 yiZhiShaZhao。
 */

import type { ShaZhao } from "@/types";

/** 推演杀招所需的货币与数量 */
export function tuiYanShaZhaoDaiJia(shaZhao: ShaZhao): {
  huoBi: "元石" | "仙元石";
  shuLiang: number;
} {
  const guShu = Math.max(1, shaZhao.suoXuGuChong?.length ?? 1);
  if (shaZhao.shiXianDaoShaZhao || shaZhao.shiXianGuCanFang) {
    return { huoBi: "仙元石", shuLiang: Math.max(3, guShu) };
  }
  return { huoBi: "元石", shuLiang: Math.max(30, guShu * 20) };
}

/** 未得杀招时的统一提示 */
export const WEI_WU_SHA_ZHAO_SHUO_MING =
  "杀招乃蛊师心血所系，未得此招者只见其名，不见蛊方。可耗资推演，或破解相关传承获取。";
