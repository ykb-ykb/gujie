import type { GuChongLeiXing } from "./guChong";

/**
 * 蛊斗（回合制对战）
 *
 * 这是「好玩」的地基：把图鉴里的蛊、存着的真元、拼出来的杀招，
 * 变成一场每回合都要做取舍的架。
 *
 * 取舍点：
 *   - 催蛊吃真元，转数越高打得越狠，但真元是命根子
 *   - 结杀招伤害爆炸，可一旦失败反噬自身
 *   - 调息回气但白挨一下，遁走成功与否看资质
 */

/** 一场战斗的玩家动作 */
export type GuDouDongZuo = "cuiGu" | "shaZhao" | "tiaoXi" | "dunZou";

/** 战斗阶段 */
export type GuDouJieDuan = "zhunBei" | "jiaoZhan" | "shengLi" | "shiBai" | "taoZou";

/** 掉落物 */
export interface GuDouJiangLi {
  /** 元石 */
  yuanShi: number;
  /** 声望 */
  shengWang: number;
  /** 蛊材（对应 materials 的 id） */
  caiLiao?: { id: string; shuLiang: number };
  /** 本规则首通必得蛊（可重复 ID 表示数量；游戏化补全） */
  shouTongGuChongIds?: string[];
  /** 有机会得到的蛊虫 id（按概率） */
  guChongId?: string;
  /** 该蛊的掉落概率 0-1 */
  guChongGaiLv?: number;
}

/** 对手 */
export interface GuDouDiShou {
  id: string;
  mingCheng: string;
  /** 推荐转数（用于排序与难度提示） */
  zhuanShu: number;
  liuPai: string;
  xueLiang: number;
  gongJi: number;
  fangYu: number;
  /** 战前情报 */
  qingBao: string;
  /** 特殊机制说明 */
  teShu?: string;
  jiangLi: GuDouJiangLi;
}

/** 战斗中的敌我状态 */
export interface GuDouZhuangTai {
  duiShou: GuDouDiShou;
  duiShouXueLiang: number;
  wanJiaXueLiang: number;
  wanJiaXueLiangShangXian: number;
  zhenYuan: number;
  zhenYuanShangXian: number;
  huiHe: number;
  jieDuan: GuDouJieDuan;
  /** 战斗日志（最近在前） */
  zhanBao: GuDouZhanBao[];
}

/** 一条战报 */
export interface GuDouZhanBao {
  huiHe: number;
  shiShui: "我" | "敌" | "天";
  neiRong: string;
  shangHai?: number;
  leiXing?: "puTong" | "zhongJi" | "huiFu" | "fanShi";
}

/** 催蛊结算结果 */
export interface CuiGuJieGuo {
  shangHai: number;
  haoFei: number;
  wenAn: string;
  keYong: boolean;
  yuanYin?: string;
}

/** 杀招结算结果 */
export interface ShaZhaoJieGuo {
  chengGong: boolean;
  shangHai: number;
  haoFei: number;
  fanShi: number;
  wenAn: string;
  /** 本次实际判定用的成功率（0~1），前置条件不足时缺省 */
  chengGongLv?: number;
}

/** 类型系数：攻击最狠，辅助最虚 */
export const GU_DOU_LEI_XING_XI_SHU: Record<string, number> = {
  攻击: 1.3,
  防御: 0.85,
  移动: 0.9,
  辅助: 0.65,
  消耗: 1.0,
  侦查: 0.6,
  治疗: 0.5,
};

/** 流派压制表：前压后，伤害 ×1.25 */
export const LIU_PAI_YA_ZHI: Record<string, string[]> = {
  月道: ["暗道", "魂道"],
  光道: ["暗道", "魂道"],
  炎道: ["冰雪道", "木道"],
  冰雪道: ["水道", "炎道"],
  金道: ["木道", "骨道"],
  血道: ["人道", "力道"],
  魂道: ["智道", "人道"],
  力道: ["变化道", "防御"],
  毒道: ["木道", "治疗"],
  雷道: ["金道", "水道"],
  木道: ["土道", "水道"],
};

export type { GuChongLeiXing };
