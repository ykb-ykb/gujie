/**
 * 野外遇袭结算逻辑（纯函数）
 * 严格遵循《仙网中枢》扩展包六·第五十四章 54.4
 *
 * 基础概率仍由境界差/区域危险等级决定；传入 xiuShi 后，
 * 再按统一指数公式叠加道痕、流派境界、蛊虫、空窍成数加成。
 * 无外部副作用。支持六种遭遇类型：太古荒兽 / 上古荒兽 / 魔道蛊师 / 正道修士 / 散修 / 秘境守卫
 */

import type {
  XiuShi,
  YeWaiYuXiShiJian,
  YuXiXuanZe,
  YuXiJieGuo,
  YuXiLeiXing,
} from "@/types";
import { jiSuanZhanDouChengGongLv } from "@/lib/chengGongLv";
import {
  YU_XI_SHI_JIAN_CHI,
  YU_XI_LEI_XING_QUAN_ZHONG,
} from "@/types/yeWaiYuXi";

/** 数值钳制 */
function xianZhi(zhi: number, zuiXiao: number, zuiDa: number): number {
  return Math.min(zuiDa, Math.max(zuiXiao, zhi));
}

/**
 * 迎战成功率：以境界差为主，实力加成走统一指数公式
 * 基础胜率 50%，每差一转增减 15%
 * 最低 5%，最高 95%
 */
export function jiSuanYingZhanShengLv(
  dangQianZhuanShu: number,
  weiXieZhuanShu: number,
  xiuShi?: XiuShi
): number {
  const jiChu =
    xianZhi(0.5 + (dangQianZhuanShu - weiXieZhuanShu) * 0.15, 0.05, 0.95) * 100;
  if (!xiuShi) return jiChu / 100;
  return (
    jiSuanZhanDouChengGongLv(xiuShi, "yeWaiYingZhan", jiChu, weiXieZhuanShu).lv /
    100
  );
}

/**
 * 逃跑成功率：以境界差为主，实力加成走统一指数公式
 * 基础脱逃率 55%，每差一转增减 10%
 * 最低 10%，最高 90%
 * 逃跑比迎战更容易脱身，但失败损失更重
 */
export function jiSuanTaoPaoShengLv(
  dangQianZhuanShu: number,
  weiXieZhuanShu: number,
  xiuShi?: XiuShi
): number {
  const jiChu =
    xianZhi(0.55 + (dangQianZhuanShu - weiXieZhuanShu) * 0.1, 0.1, 0.9) * 100;
  if (!xiuShi) return jiChu / 100;
  return (
    jiSuanZhanDouChengGongLv(xiuShi, "yeWaiTaoPao", jiChu, weiXieZhuanShu).lv /
    100
  );
}

/**
 * 按权重随机选择一种遇袭类型
 */
function randomYuXiLeiXing(): YuXiLeiXing {
  const entries = Object.entries(YU_XI_LEI_XING_QUAN_ZHONG) as [
    YuXiLeiXing,
    number
  ][];
  const totalWeight = entries.reduce((sum, [, w]) => sum + w, 0);
  let random = Math.random() * totalWeight;
  for (const [leiXing, weight] of entries) {
    random -= weight;
    if (random <= 0) return leiXing;
  }
  return entries[0][0];
}

/**
 * 随机生成一次遇袭事件
 * 可指定区域偏好（不同区域遇袭类型分布不同）
 */
export function shengChengYuXi(quYu?: string): YeWaiYuXiShiJian {
  // 先按权重选类型
  const leiXing = randomYuXiLeiXing();
  // 再从该类型的事件池中随机选一个
  const leiXingEvents = YU_XI_SHI_JIAN_CHI.filter((e) => e.leiXing === leiXing);
  if (leiXingEvents.length === 0) {
    const index = Math.floor(Math.random() * YU_XI_SHI_JIAN_CHI.length);
    return YU_XI_SHI_JIAN_CHI[index];
  }
  const index = Math.floor(Math.random() * leiXingEvents.length);
  return leiXingEvents[index];
}

/**
 * 根据区域危险等级调整遇袭概率
 * 危险等级越高，遇袭概率越大
 */
export function jiSuanYuXiGaiLv(
  baseGaiLv: number,
  weiXianDengJi?: number
): number {
  if (!weiXianDengJi) return baseGaiLv;
  // 危险等级每提升1转，概率增加 5%
  const bonus = (weiXianDengJi - 3) * 0.05;
  return xianZhi(baseGaiLv + bonus, 0.1, 0.9);
}

/**
 * 生成战利品文案
 * 根据事件的 zhanLiPin 随机选择 1-2 个
 */
function shengChengZhanLiPin(shiJian: YeWaiYuXiShiJian): string {
  if (shiJian.shouHuoWenAn) return shiJian.shouHuoWenAn;
  if (!shiJian.zhanLiPin || shiJian.zhanLiPin.length === 0) {
    return "略有收获。";
  }
  // 随机取 1-2 个战利品
  const count = Math.min(
    shiJian.zhanLiPin.length,
    Math.floor(Math.random() * 2) + 1
  );
  const shuffled = [...shiJian.zhanLiPin].sort(() => Math.random() - 0.5);
  const selected = shuffled.slice(0, count);
  return `获得：${selected.join("、")}。`;
}

/**
 * 生成损失文案
 */
function shengChengSunShi(
  shiJian: YeWaiYuXiShiJian,
  xuanZe: YuXiXuanZe
): string {
  if (shiJian.sunShiWenAn && xuanZe === "迎战") {
    return shiJian.sunShiWenAn;
  }
  if (xuanZe === "逃跑") {
    return "被追击所伤，损失随身蛊材一份，真元损耗颇巨。";
  }
  if (xuanZe === "投降") {
    return "损失随身蛊材与元石半数，声望微损。";
  }
  return shiJian.sunShiWenAn || "损失惨重。";
}

/**
 * 计算声望变化
 * 迎战魔道/荒兽胜利：声望+
 * 迎战正道失败：声望-（被正道追杀）
 * 投降：声望-
 */
function jiSuanShengWang(
  shiJian: YeWaiYuXiShiJian,
  xuanZe: YuXiXuanZe,
  chengGong: boolean
): number {
  if (xuanZe === "投降") return -5;
  if (xuanZe === "迎战" && chengGong) {
    if (shiJian.leiXing === "魔道蛊师") return 10;
    if (shiJian.leiXing === "太古荒兽" || shiJian.leiXing === "上古荒兽")
      return 8;
    if (shiJian.leiXing === "秘境守卫") return 5;
    if (shiJian.leiXing === "正道修士") return -15; // 击杀正道扣声望
    if (shiJian.leiXing === "散修") return 2;
  }
  if (xuanZe === "迎战" && !chengGong) {
    if (shiJian.leiXing === "魔道蛊师") return -3;
    return -2;
  }
  if (xuanZe === "逃跑" && !chengGong) {
    return -1;
  }
  return 0;
}

/**
 * 结算一次遇袭应对
 */
export function jieSuanYuXi(canShu: {
  shiJian: YeWaiYuXiShiJian;
  dangQianZhuanShu: number;
  xuanZe: YuXiXuanZe;
  xiuShi?: XiuShi;
}): YuXiJieGuo {
  const { shiJian, dangQianZhuanShu, xuanZe, xiuShi } = canShu;

  if (xuanZe === "迎战") {
    const shengLv = jiSuanYingZhanShengLv(
      dangQianZhuanShu,
      shiJian.weiXieZhuanShu,
      xiuShi
    );
    const shengLi = Math.random() < shengLv;
    const shengWang = jiSuanShengWang(shiJian, "迎战", shengLi);

    if (shengLi) {
      return {
        xuanZe,
        chengGong: true,
        wenAn: `你祭出蛊虫迎战，缠斗良久，终将${shiJian.mingCheng}击退。荒野之上，唯余风声。`,
        shouHuo: shengChengZhanLiPin(shiJian),
        shengWangBianHua: shengWang,
      };
    }
    return {
      xuanZe,
      chengGong: false,
      wenAn: `你不敌${shiJian.mingCheng}，真元反噬，仓皇遁走。`,
      sunShi: shengChengSunShi(shiJian, "迎战"),
      shengWangBianHua: shengWang,
    };
  }

  if (xuanZe === "逃跑") {
    const shengLv = jiSuanTaoPaoShengLv(
      dangQianZhuanShu,
      shiJian.weiXieZhuanShu,
      xiuShi
    );
    const tuoShen = Math.random() < shengLv;
    const shengWang = jiSuanShengWang(shiJian, "逃跑", tuoShen);

    if (tuoShen) {
      return {
        xuanZe,
        chengGong: true,
        wenAn: `你施展遁术，借地势之利摆脱了${shiJian.mingCheng}，暂避锋芒。`,
        shengWangBianHua: shengWang,
      };
    }
    return {
      xuanZe,
      chengGong: false,
      wenAn: `你转身欲走，却被${shiJian.mingCheng}衔尾追上，逃脱未果，反而被重创。`,
      sunShi: shengChengSunShi(shiJian, "逃跑"),
      shengWangBianHua: shengWang,
    };
  }

  // 投降：必定保命，损失随身蛊材与元石半数
  const shengWang = jiSuanShengWang(shiJian, "投降", false);
  return {
    xuanZe,
    chengGong: false,
    wenAn: `你俯首献出随身之物，${shiJian.mingCheng}取走蛊材元石后扬长而去，性命无虞。`,
    sunShi: shengChengSunShi(shiJian, "投降"),
    shengWangBianHua: shengWang,
  };
}
