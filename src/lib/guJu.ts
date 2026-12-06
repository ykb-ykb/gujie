/**
 * 蛊局 —— 「养蛊·饥饿」Roguelite 内核（纯规则，可单测）
 *
 * 设计来源：协同区两份方案（WorkBuddy 卡牌 Roguelite v1 + DSH 立项书）合并取舍：
 *   - 一局 = 一个区域 = 12 旬（网页版压到 10~15 分钟，Steam 版再扩三区域）
 *   - 每旬：选行动 → 结算 → 分配食料（批量一次，不做重复点击）
 *   - 蛊有食性与饱食度，饿到 0 会陨落；变强（多养蛊/升转）＝更缺粮
 *   - 战斗内结杀招是赌博，失败反噬饱食；春秋蝉回溯回本旬起点，代价落在蛊身上
 *
 * 原著依据：蛊各有食性、会反噬、杀招为多蛊配合、春秋蝉可回溯且代价巨大。
 * 所有量化数值（饱食度、真元、伤害）均为【游戏化补全】，不编造章节。
 *
 * 纯函数：不读 localStorage、不碰 store，页面只负责持久化与渲染。
 */

import { guChongList } from "@/data/mock";
import type { GuChong } from "@/types/guChong";
import type { XiuShi } from "@/types/xiuShi";

/** 食性五类：同流派食性相近（原著蛊食聚合抽象，游戏化补全） */
export type GuJuShiXing = "血食" | "月华" | "草木" | "石食" | "灵气";

export const GU_JU_SHI_XING: GuJuShiXing[] = [
  "血食",
  "月华",
  "草木",
  "石食",
  "灵气",
];

export const GU_JU_PEI_ZHI = {
  /** 一局总旬数 */
  ZONG_XUN: 12,
  /** 每旬每只凡蛊消耗饱食 */
  MEI_XUN_XIAO_HAO: 20,
  /** 一份食料恢复饱食 */
  MEI_FEN_HUI_FU: 40,
  /** 春秋蝉初始充能 */
  CHUN_QIU_CHAN_CHONG_NENG: 3,
  /** 回溯时每只蛊额外掉饱食 */
  HUI_SU_DIAO_BAO_SHI: 20,
  /** 回溯道伤概率 */
  DAO_SHANG_GAI_LV: 0.3,
  /** 道伤伤害折损 */
  DAO_SHANG_ZHE_SUN: 0.1,
  /** 灾劫旬：固定强敌 */
  ZAI_JIE_XUN: [4, 8, 12],
  /** 转数上限（网页版只做凡境） */
  ZUI_GAO_ZHUAN: 5,
  /** 空窍基础蛊位：一转即容得下开局的 3 只（游戏化补全） */
  KONG_QIAO_JI_CHU_RONG_LIANG: 2,
  /** 每提升一转增加的空窍蛊位（游戏化补全） */
  MEI_ZHUAN_RONG_LIANG: 1,
  /** 濒饿线：饱食低于此值即濒饿，加伤封顶且杀招反噬陡增（P0-d，游戏化补全） */
  BIN_E_BAO_SHI_MEN: 15,
  /** 濒饿加伤倍率上限（P0-d，游戏化补全；DECISIONS P2=C「收益上限受控」） */
  BIN_E_JIA_SHANG_SHANG_XIAN: 1.3,
  /** 杀招成功率既有压饿门槛：饱食低于此值每只折减固定概率（既有口径） */
  SHA_ZHAO_YA_E_BAO_SHI_MEN: 30,
  /** 每只压饿参与蛊压低的杀招成功率（既有口径，收敛到常量） */
  SHA_ZHAO_YA_E_CHENG_GONG_LV_CHENG_FA: 0.1,
  /** 每只濒饿参与蛊额外压低的杀招成功率（P0-d，游戏化补全：陡增的第二段） */
  BIN_E_CHENG_GONG_LV_CHENG_FA: 0.2,
  /** 杀招失败基础反噬伤害（既有口径，P0-d 统一收敛到常量） */
  SHA_ZHAO_FAN_SHI_JI_CHU: 10,
  /** 每只濒饿参与蛊额外增加的反噬伤害（P0-d，游戏化补全） */
  BIN_E_FAN_SHI_JIA_SHANG: 10,
  /** 饥饿失控阈值（P4，DSH 口径）：饱食低于此值的活蛊每旬有概率失控；数值属【游戏化补全】 */
  JI_E_SHI_KONG_BAO_SHI_MEN: 30,
  /** 饥饿蛊每旬失控概率（P4，DSH 口径 15%）：不做隐形判定，触发必有战报与 UI 提示 */
  JI_E_SHI_KONG_GAI_LV: 0.15,
  /** 失控·噬主时蛊主损失的气血（P4，游戏化补全） */
  SHI_KONG_SHI_ZHU_SHANG_HAI: 10,
  /** 失控·自伤时失控蛊额外损失的饱食（P4，游戏化补全，可能直接饿入濒死） */
  SHI_KONG_ZI_SHANG_BAO_SHI: 10,
  /** 杀招成功率下限：P0-d 从 0.2 下调，让濒饿「陡增」可观测（游戏化补全） */
  SHA_ZHAO_CHENG_GONG_LV_XIA_XIAN: 0.05,
  /**
   * 杀招伤害的转数系数（P2，游戏化补全）：
   * 伤害 = 基础伤害 + 转数 × 12；基础伤害已同步抬高，使 1~5 转都维持在单蛊催蛊的 3~5 倍。
   * 原 ×8 时 5 转只剩约 2.3~2.8 倍，越强越不需要杀招，违背「杀招为多蛊配合的大招」。
   */
  SHA_ZHAO_ZHUAN_SHU_XI_SHU: 12,
  /**
   * 敌人意图克制系数（P7，游戏化补全）：
   * 用对动作反制 → 0.85；动作不相关 → 1.0；撞在意图上 → 1.15。
   */
  YI_TU_KE_ZHI_DI: 0.85,
  YI_TU_KE_ZHI_GAO: 1.15,
  /** 缠斗意图每回合扰你真元（P7，游戏化补全） */
  YI_TU_CHAN_DOU_ZHEN_YUAN: 2,
  /** 噬血意图每回合回复气血（P7，游戏化补全；5000 局校准取 2，避免拖长战斗压垮通关率） */
  YI_TU_SHI_XUE_HUI_XUE: 2,
  /** 意图切换阈值（气血比例）：≥60% 猛攻、≥30% 缠斗、其余噬血（P7，游戏化补全） */
  YI_TU_MENG_GONG_BI: 0.6,
  YI_TU_CHAN_DOU_BI: 0.3,
} as const;

/** 局内一只蛊 */
export interface GuJuGu {
  guChongId: string;
  mingCheng: string;
  zhuanShu: number;
  liuPai: string;
  leiXing: string;
  shiXing: GuJuShiXing;
  /** 0-100 */
  baoShiDu: number;
  /** 春秋蝉回溯留下的道伤（伤害 -10%） */
  daoShang: boolean;
  /**
   * 断粮濒死计数（P0-c，可选字段，旧档缺省按 0）：
   * 0 = 正常；1 = 本旬刚断粮，濒死（不可出战、喂回可恢复）；2 = 连续两旬断粮，已死。
   */
  binSi?: 0 | 1 | 2;
}

/** 局内敌人 */
export interface GuJuDiRen {
  id: string;
  mingCheng: string;
  xueLiang: number;
  gongJi: number;
  fangYu: number;
  liuPai: string;
  /** 本回合意图文案（战斗前可知） */
  yiTu: string;
  /**
   * 是否灾劫强敌（P3，可选字段）：灾劫不可遁走，死在本旬灾劫手里要重打（既有口径）。
   * 旧档灾劫敌人可能缺此字段，shiFouZaiJieDiRen 会再按固定灾劫表 id 兜底识别。
   */
  zaiJie?: boolean;
}

export type GuJuJieDuan = "xuanZe" | "weiShi" | "zhanDou" | "siWang" | "zhongJu";

/** 一局完整状态（可 JSON 序列化，存 localStorage 独立键） */
export interface GuJuYunZhuan {
  /** 存档版本号：当前线上为 1，迁移后可为 2（类型放宽以兼容版本链） */
  banBen: number;
  /** 当前旬：1..12 */
  xun: number;
  jieDuan: GuJuJieDuan;
  guList: GuJuGu[];
  shiLiao: Record<GuJuShiXing, number>;
  zhuanShu: number;
  xueLiang: number;
  xueLiangShangXian: number;
  zhenYuan: number;
  zhenYuanShangXian: number;
  chunQiuChan: number;
  diRen: GuJuDiRen | null;
  diRenXueLiang: number;
  /** 本场战斗日志（最近在前） */
  zhanBao: string[];
  /** 本旬开始时的快照（春秋蝉回溯用） */
  benXunKuaiZhao: GuJuKuaiZhao | null;
  /** 局终文案 */
  jieJu: string;
  /** 局终类型：通关 / 失败（缺省视为失败，兼容旧本地存档） */
  jieJuLeiXing?: "tongGuan" | "shiBai";
  /**
   * 上次突破所在旬（P3，可选字段，旧档缺省按 0）：
   * 页面文案为「每 4 旬可选一次」，此字段防同旬连按把转数一次拉满，
   * 否则灾劫校准形同虚设（5000 局校准把灾劫档定在 42.4%）。
   */
  yiTuPoXun?: number;
}

interface GuJuKuaiZhao {
  xun: number;
  guList: GuJuGu[];
  shiLiao: Record<GuJuShiXing, number>;
  xueLiang: number;
  zhenYuan: number;
  chunQiuChan: number;
}

/** 杀招配方（游戏化补全：原著杀招为多蛊配合，具体数值无据） */
export interface GuJuShaZhao {
  id: string;
  mingCheng: string;
  suoXuGuChongIds: string[];
  zhenYuanHaoFei: number;
  /** 每只参与蛊消耗饱食（总成本见 jiSuanShaZhaoBaoShiZongHaoFei） */
  baoShiHaoFei: number;
  /** 基础伤害：实际伤害 = 基础伤害 + 转数 × SHA_ZHAO_ZHUAN_SHU_XI_SHU（见 jiSuanShaZhaoShangHai） */
  jiChuShangHai: number;
  jiChuChengGongLv: number;
  wenAn: string;
}

export const GU_JU_SHA_ZHAO: GuJuShaZhao[] = [
  {
    id: "sj-yue-shi",
    mingCheng: "月噬",
    suoXuGuChongIds: ["yue-guang-gu", "jiu-chong"],
    zhenYuanHaoFei: 5,
    baoShiHaoFei: 25,
    jiChuShangHai: 56,
    jiChuChengGongLv: 0.62,
    wenAn: "月光锁影，九虫噬骨，两蛊同鸣。",
  },
  {
    id: "sj-tong-ya",
    mingCheng: "铜牙裂",
    suoXuGuChongIds: ["tong-pi-gu", "jiu-chong"],
    zhenYuanHaoFei: 4,
    baoShiHaoFei: 22,
    jiChuShangHai: 54,
    jiChuChengGongLv: 0.68,
    wenAn: "铜皮为骨，九虫为齿，硬碰硬地撕开一道口子。",
  },
];

/**
 * 杀招饱食总成本（P1）：每只参与蛊各扣 `baoShiHaoFei`，总成本 = 单只 × 参与蛊数。
 * 月噬 25×2=50、铜牙裂 22×2=44。UI 与结算同源，杜绝「每只 / 总计」口径混淆。
 * 原著杀招为多蛊配合，具体饱食数值无据，属【游戏化补全】。
 */
export function jiSuanShaZhaoBaoShiZongHaoFei(
  shaZhao: GuJuShaZhao,
): number {
  return shaZhao.baoShiHaoFei * shaZhao.suoXuGuChongIds.length;
}

/**
 * 杀招伤害（P2，游戏化补全）：基础伤害 + 转数 × 12，再乘濒饿加伤。
 * 单蛊催蛊伤害为 `转数 × 6 + 8`；此公式保证 1~5 转都维持在其 3~5 倍，
 * 不会出现「转数越高杀招越不值」的倒挂。UI 与结算同源。
 */
export function jiSuanShaZhaoShangHai(
  shaZhao: GuJuShaZhao,
  zhuanShu: number,
  jiaShang = 1,
): number {
  const jiChu =
    shaZhao.jiChuShangHai +
    Math.max(1, zhuanShu) * GU_JU_PEI_ZHI.SHA_ZHAO_ZHUAN_SHU_XI_SHU;
  return Math.max(1, Math.round(jiChu * jiaShang));
}

/** 开局三蛊（与蛊斗开局一致，不读取或改动玩家真实空窍） */
const KAI_JU_GU_IDS = ["jiu-chong", "tong-pi-gu", "yue-guang-gu"];

/** 把图鉴数据聚合为五种食性（先看 shiWu 关键词，再按流派兜底） */
export function jiSuanShiXing(gu: Pick<GuChong, "shiWu" | "liuPai">): GuJuShiXing {
  const shiWu = gu.shiWu ?? "";
  const guanJian: Array<[RegExp, GuJuShiXing]> = [
    [/血|肉|兽|人/, "血食"],
    [/月|光/, "月华"],
    [/草|木|叶|花|树/, "草木"],
    [/石|金|矿|铁|沙|土/, "石食"],
    [/魂|灵|气|寿元|气运|真元|光阴|念/, "灵气"],
  ];
  for (const [re, xing] of guanJian) {
    if (re.test(shiWu)) return xing;
  }

  const liuPai = gu.liuPai ?? "";
  if (/血道|人道|力道|兽道/.test(liuPai)) return "血食";
  if (/月道|光道/.test(liuPai)) return "月华";
  if (/木道|土道/.test(liuPai)) return "草木";
  if (/金道|雷道|水道|冰雪道|炎道|骨道/.test(liuPai)) return "石食";
  return "灵气";
}

function zhaoGu(guChongId: string): GuChong | undefined {
  return guChongList.find((item) => item.id === guChongId);
}

function gouZaoGu(guChongId: string): GuJuGu | null {
  const gu = zhaoGu(guChongId);
  if (!gu) return null;
  return {
    guChongId,
    mingCheng: gu.mingCheng,
    zhuanShu: gu.zhuanShu,
    liuPai: gu.liuPai,
    leiXing: gu.leiXing,
    shiXing: jiSuanShiXing(gu),
    baoShiDu: 70,
    daoShang: false,
    binSi: 0,
  };
}

function kongShiLiao(): Record<GuJuShiXing, number> {
  return { 血食: 0, 月华: 0, 草木: 0, 石食: 0, 灵气: 0 };
}

/** 开局：三蛊、各两份对应食料、满血满真元、春秋蝉三次 */
export function chuShiYunZhuan(): GuJuYunZhuan {
  const guList = KAI_JU_GU_IDS.map(gouZaoGu).filter(
    (gu): gu is GuJuGu => Boolean(gu),
  );
  const shiLiao = kongShiLiao();
  for (const gu of guList) shiLiao[gu.shiXing] += 2;
  const zhuanShu = 1;
  return {
    banBen: 1,
    xun: 1,
    jieDuan: "xuanZe",
    guList,
    shiLiao,
    zhuanShu,
    xueLiang: jiSuanXueLiangShangXian(zhuanShu),
    xueLiangShangXian: jiSuanXueLiangShangXian(zhuanShu),
    zhenYuan: jiSuanZhenYuanShangXian(zhuanShu),
    zhenYuanShangXian: jiSuanZhenYuanShangXian(zhuanShu),
    chunQiuChan: GU_JU_PEI_ZHI.CHUN_QIU_CHAN_CHONG_NENG,
    diRen: null,
    diRenXueLiang: 0,
    zhanBao: ["蛊局初开：你带着三只蛊走进青茅山，往后十二旬，喂不饱就得拿命填。"],
    benXunKuaiZhao: null,
    jieJu: "",
    jieJuLeiXing: undefined,
  };
}

export function jiSuanXueLiangShangXian(zhuanShu: number): number {
  return 60 + Math.max(1, zhuanShu) * 40;
}

export function jiSuanZhenYuanShangXian(zhuanShu: number): number {
  return 6 + Math.max(1, zhuanShu) * 2;
}

/**
 * 空窍容量（P0-b 重调，游戏化补全）：基础 2 + 转数，即 1 转 3 只、5 转 7 只。
 * 开局 3 只蛊正好占满 1 转空窍；7 只（5 转满）恰是「觅食养不起、必须劫掠」的门槛。
 */
export function jiSuanRongLiang(zhuanShu: number): number {
  return (
    GU_JU_PEI_ZHI.KONG_QIAO_JI_CHU_RONG_LIANG +
    Math.max(1, zhuanShu) * GU_JU_PEI_ZHI.MEI_ZHUAN_RONG_LIANG
  );
}

/**
 * 食物账（P0-b，游戏化补全）：
 * 每份食料 40 饱食、每只蛊每旬 20 饱食 ⇒ 每只每旬 0.5 份。
 * 故 N 只蛊一旬需要 N/2 份：2 只=1 份、5 只=2.5 份、8 只=4 份、10 只=5 份。
 * 觅食一次 2~3 份只够 4~6 只；养到 7 只以上（一旬 3.5 份）必须靠劫掠的 5~8 份。
 */
export function jiSuanMeiXunXuYaoFen(guShu: number): number {
  if (!Number.isFinite(guShu) || guShu <= 0) return 0;
  return (
    guShu *
    (GU_JU_PEI_ZHI.MEI_XUN_XIAO_HAO / GU_JU_PEI_ZHI.MEI_FEN_HUI_FU)
  );
}

/** 现有食料份数一旬最多能养活几只蛊（与 N/2 份口径互为逆运算，向下取整） */
export function jiSuanKeYangGuShu(fenShu: number): number {
  if (!Number.isFinite(fenShu) || fenShu <= 0) return 0;
  return Math.floor(
    fenShu *
      (GU_JU_PEI_ZHI.MEI_FEN_HUI_FU / GU_JU_PEI_ZHI.MEI_XUN_XIAO_HAO),
  );
}

/** 未死的蛊（含断粮濒死）：濒死仍算活蛊，其食性仍算「有蛊要吃」（P0-c） */
function shenGu(state: GuJuYunZhuan): GuJuGu[] {
  return state.guList.filter((gu) => (gu.binSi ?? 0) < 2);
}

/**
 * 预计本旬末扣完一旬消耗后的饱食（P4 派生，只减 20，不含失控自伤）。
 * 已陨落/已濒死/已归零的蛊按 0 处理——它们走濒死或墓碑，不参与失控判定。
 */
function yuJiXunMoBaoShi(gu: GuJuGu): number {
  if ((gu.binSi ?? 0) !== 0 || gu.baoShiDu <= 0) return 0;
  return Math.max(0, gu.baoShiDu - GU_JU_PEI_ZHI.MEI_XUN_XIAO_HAO);
}

/**
 * 有饥饿失控风险的蛊（P4，DSH 口径）：若不喂，本旬末扣完 20 后落在 1~29 的活蛊。
 * 与 xunMoXiaoHao 的失控判定同源（同一扣减口径、同一阈值），
 * 杜绝「按钮说没风险、结算却失控」的隐形判定。
 * 已濒死（binSi=1）/已陨落（binSi=2）不叠加失控；预计归零的走濒死而非失控。
 */
export function lieChuShiKongFengXian(state: GuJuYunZhuan): GuJuGu[] {
  return state.guList.filter((gu) => {
    if ((gu.binSi ?? 0) !== 0) return false;
    const yuJi = yuJiXunMoBaoShi(gu);
    return yuJi > 0 && yuJi < GU_JU_PEI_ZHI.JI_E_SHI_KONG_BAO_SHI_MEN;
  });
}

/** 一份食料只能喂对应食性的蛊；返回新状态与文案 */
export function fenPeiWeiShi(
  state: GuJuYunZhuan,
  fenPei: Array<{ guChongId: string; fenShu: number }>,
): { state: GuJuYunZhuan; msg: string } {
  const shiLiao = { ...state.shiLiao };
  let guList = state.guList.map((gu) => ({ ...gu }));
  const wenAn: string[] = [];

  for (const item of fenPei) {
    const fenShu = Math.max(0, Math.floor(item.fenShu) || 0);
    if (fenShu === 0) continue;
    // 濒死（binSi=1）仍可喂回；已死（binSi=2）不可再喂（P0-c）
    const gu = guList.find((g) => g.guChongId === item.guChongId && (g.binSi ?? 0) < 2);
    if (!gu) continue;
    const keYong = shiLiao[gu.shiXing] ?? 0;
    const shiJi = Math.min(fenShu, keYong, Math.max(0, Math.ceil((100 - gu.baoShiDu) / GU_JU_PEI_ZHI.MEI_FEN_HUI_FU)));
    if (shiJi <= 0) continue;
    const yuanBinSi = (gu.binSi ?? 0) === 1;
    shiLiao[gu.shiXing] = keYong - shiJi;
    gu.baoShiDu = Math.min(
      100,
      gu.baoShiDu + shiJi * GU_JU_PEI_ZHI.MEI_FEN_HUI_FU,
    );
    gu.binSi = 0; // 喂回即脱离濒死（P0-c）
    wenAn.push(
      `${gu.mingCheng}食${shiJi}份${gu.shiXing}，饱食至 ${gu.baoShiDu}${
        yuanBinSi ? "，脱离濒死" : ""
      }`,
    );
  }

  return {
    state: { ...state, guList, shiLiao },
    msg: wenAn.length > 0 ? `喂食：${wenAn.join("；")}。` : "未分配食料。",
  };
}

/**
 * 旬末结算（P0-c 断粮濒死 + P4 饥饿失控）：每只活蛊掉饱食。
 * 归零不立即死：第 1 旬归零只进濒死（binSi=1，不可出战、可喂回），
 * 第 2 旬仍为 0 才陨落（binSi=2）。旧档缺 binSi 按 0 兼容。
 *
 * P4 饥饿失控（DSH 口径 <30 有 15% 失控）：扣完饱食后，饱食 1~29 的活蛊
 * 各独立掷 15%；触发后二选一——
 *   · 噬主（<0.5）：蛊主气血 −10；
 *   · 自伤（≥0.5）：该蛊饱食再 −10，可能直接饿入濒死。
 * 不做隐形判定：失控逐条写入战报并计入旬提示，UI 另有风险数提示。
 * 纯游戏化补全数值，无新存档字段、旧档零迁移。
 */
function xunMoXiaoHao(
  state: GuJuYunZhuan,
  suiJiZhi: () => number = Math.random,
): {
  state: GuJuYunZhuan;
  siWang: string[];
  binSi: string[];
  shiKong: string[];
} {
  const siWang: string[] = [];
  const binSi: string[] = [];
  const shiKong: string[] = [];
  let guList = state.guList.map((gu) => {
    const yuanBinSi = gu.binSi ?? 0;
    // 已死：保持墓碑，不重复记死
    if (yuanBinSi >= 2) return gu;
    if (gu.baoShiDu <= 0) {
      // 上旬已归零：第二旬仍为 0 → 死；否则记濒死（旧档 binSi=0 + 饱食 0 也走这里）
      if (yuanBinSi >= 1) {
        siWang.push(gu.mingCheng);
        return { ...gu, binSi: 2 as const };
      }
      binSi.push(gu.mingCheng);
      return { ...gu, binSi: 1 as const };
    }
    const xin = Math.max(0, gu.baoShiDu - GU_JU_PEI_ZHI.MEI_XUN_XIAO_HAO);
    if (xin === 0) {
      // 本旬扣到 0：只进濒死，不记死
      binSi.push(gu.mingCheng);
      return { ...gu, baoShiDu: 0, binSi: 1 as const };
    }
    return { ...gu, baoShiDu: xin, binSi: 0 as const };
  });

  // P4：扣完饱食后仍活着且 1~29 的蛊，各掷一次 15%
  let xueLiang = state.xueLiang;
  guList = guList.map((gu) => {
    if ((gu.binSi ?? 0) !== 0) return gu;
    if (gu.baoShiDu <= 0 || gu.baoShiDu >= GU_JU_PEI_ZHI.JI_E_SHI_KONG_BAO_SHI_MEN) {
      return gu;
    }
    if (suiJiZhi() >= GU_JU_PEI_ZHI.JI_E_SHI_KONG_GAI_LV) return gu;
    if (suiJiZhi() < 0.5) {
      xueLiang = Math.max(0, xueLiang - GU_JU_PEI_ZHI.SHI_KONG_SHI_ZHU_SHANG_HAI);
      shiKong.push(
        `${gu.mingCheng}噬主，气血 −${GU_JU_PEI_ZHI.SHI_KONG_SHI_ZHU_SHANG_HAI}`,
      );
      return gu;
    }
    const xin = Math.max(
      0,
      gu.baoShiDu - GU_JU_PEI_ZHI.SHI_KONG_ZI_SHANG_BAO_SHI,
    );
    shiKong.push(
      `${gu.mingCheng}自伤，饱食 −${GU_JU_PEI_ZHI.SHI_KONG_ZI_SHANG_BAO_SHI}${
        xin === 0 ? "，陷入濒死" : ""
      }`,
    );
    if (xin === 0 && !binSi.includes(gu.mingCheng)) binSi.push(gu.mingCheng);
    return { ...gu, baoShiDu: xin, binSi: (xin === 0 ? 1 : 0) as 0 | 1 };
  });

  return { state: { ...state, guList, xueLiang }, siWang, binSi, shiKong };
}

/** 可执行行动 */
export type GuJuDongZuo = "miShi" | "jieLue" | "jingXiu";

/** 战斗内玩家动作（P7：用于判定对敌人意图的克制关系） */
export type GuJuZhanDouDongZuo = "cuiGu" | "shaZhao" | "tiaoXi" | "taoPao";

const XIAO_DI_LIST: GuJuDiRen[] = [
  {
    id: "dd-lang",
    mingCheng: "独眼野狼",
    xueLiang: 55,
    gongJi: 7,
    fangYu: 1,
    liuPai: "兽",
    yiTu: "低伏身子，绕着你的空窍寻找下口的机会。",
  },
  {
    id: "dd-zei",
    mingCheng: "偷蛊贼",
    xueLiang: 75,
    gongJi: 9,
    fangYu: 2,
    liuPai: "暗道",
    yiTu: "手指扣着蛊袋，想先缠住你的手再摸走一只。",
  },
];

/**
 * 灾劫强敌（P3 校准）：数值未手调——5000 局固定策略（含 4/8 旬突破）在
 * 「封灾劫遁走 + 现行数值」下总通关 42.4%，落在 30%~50% 目标带内。
 */
const ZAI_JIE_DI_REN: Record<number, GuJuDiRen> = {
  4: {
    id: "zj-lang",
    mingCheng: "饿狼王",
    xueLiang: 120,
    gongJi: 12,
    fangYu: 3,
    liuPai: "兽",
    yiTu: "嗅着血气，扑上来就要咬实。",
    zaiJie: true,
  },
  8: {
    id: "zj-bai",
    mingCheng: "白家巡山蛊师",
    xueLiang: 190,
    gongJi: 16,
    fangYu: 5,
    liuPai: "水道",
    yiTu: "溪流蛊绕身游走，想先缠住你的手再下重手。",
    zaiJie: true,
  },
  12: {
    id: "zj-xue",
    mingCheng: "魔道蛊师·血手",
    xueLiang: 280,
    gongJi: 22,
    fangYu: 8,
    liuPai: "血道",
    yiTu: "血颅蛊张口，越打越要吸你的血。",
    zaiJie: true,
  },
};

/**
 * 稀缺食性：空窍里没有活蛊吃这一口。
 * 原著只写「蛊各有食性」，无产量数值；「无蛊所需的食性更难凑齐、产量更低」为【游戏化补全】。
 */
export function shiFouXiQueShiXing(
  state: GuJuYunZhuan,
  shiXing: GuJuShiXing,
): boolean {
  // 濒死蛊仍要吃这一口，不能因为饱食归零就判成「无人需要」（P0-c）
  return !state.guList.some((gu) => (gu.binSi ?? 0) < 2 && gu.shiXing === shiXing);
}

/** 稀缺食性产量折损系数（游戏化补全） */
const XI_QUE_CHAN_LIANG_XI_SHU = 0.6;

/** 按所选食性折算可得份数：有人吃的食性足量，无人吃的稀缺食性打折。
 * 导出给 UI 标注预计产量用，保证按钮文案与实际结算同源（P0-b）。 */
export function jiSuanCaiShiFenShu(
  state: GuJuYunZhuan,
  jiChu: number,
  caiShiXing: GuJuShiXing,
): number {
  if (jiChu <= 0) return 0;
  return shiFouXiQueShiXing(state, caiShiXing)
    ? Math.max(1, Math.floor(jiChu * XI_QUE_CHAN_LIANG_XI_SHU))
    : jiChu;
}

/**
 * 行动结算：觅食稳、劫掠险、静修回气但少食。
 * 觅食/劫掠可由玩家指定食性（caiShiXing）；未指定时从活蛊食性随机兜底，
 * 旧的两参调用照常可用（P0-a）。静修固定给主蛊食性 1 份。
 */
export function zhiXingDong(
  state: GuJuYunZhuan,
  dongZuo: GuJuDongZuo,
  caiShiXing?: GuJuShiXing,
  suiJiZhi = Math.random(),
): { state: GuJuYunZhuan; msg: string } {
  const shiLiao = { ...state.shiLiao };
  const huGu = shenGu(state);
  const zhuYao = huGu[0]?.shiXing ?? "灵气";
  // 玩家指定的食性；未指定时从活蛊食性中随机取一个兜底
  const xuanDing: GuJuShiXing =
    caiShiXing ??
    (huGu.length > 0
      ? huGu[Math.min(huGu.length - 1, Math.floor(suiJiZhi * huGu.length))].shiXing
      : "灵气");

  if (dongZuo === "miShi") {
    const fen = jiSuanCaiShiFenShu(state, suiJiZhi < 0.5 ? 2 : 3, xuanDing);
    shiLiao[xuanDing] += fen;
    const xiQue = shiFouXiQueShiXing(state, xuanDing) ? "（稀缺，产量偏低）" : "";
    return {
      state: {
        ...state,
        shiLiao,
        zhanBao: [`觅食：在山水间寻得 ${fen} 份${xuanDing}${xiQue}。`, ...state.zhanBao].slice(0, 40),
      },
      msg: `觅食得 ${fen} 份${xuanDing}。`,
    };
  }

  if (dongZuo === "jingXiu") {
    const huiXue = Math.min(state.xueLiangShangXian, state.xueLiang + 20);
    shiLiao[zhuYao] += 1;
    return {
      state: {
        ...state,
        shiLiao,
        xueLiang: huiXue,
        zhanBao: [`静修：气血回至 ${huiXue}，只顺手寻得 1 份${zhuYao}。`, ...state.zhanBao].slice(0, 40),
      },
      msg: "静修回气。",
    };
  }

  // 劫掠：5~8 份，但必遇一战
  const fen = jiSuanCaiShiFenShu(state, 5 + Math.floor(suiJiZhi * 4), xuanDing);
  shiLiao[xuanDing] += fen;
  const diRen = XIAO_DI_LIST[suiJiZhi < 0.5 ? 0 : 1];
  return {
    state: kaiZhan(
      {
        ...state,
        shiLiao,
        zhanBao: [`劫掠：夺来 ${fen} 份${xuanDing}，也结了仇。`, ...state.zhanBao].slice(0, 40),
      },
      diRen,
    ),
    msg: `劫掠得 ${fen} 份${xuanDing}，被${diRen.mingCheng}截住！`,
  };
}

/** 当前旬是否灾劫旬 */
export function shiFouZaiJieXun(xun: number): boolean {
  return (GU_JU_PEI_ZHI.ZAI_JIE_XUN as readonly number[]).includes(xun);
}

export function quZaiJieDiRen(xun: number): GuJuDiRen | null {
  return ZAI_JIE_DI_REN[xun] ?? null;
}

/**
 * 是否灾劫强敌（P3）：优先看可选字段 zaiJie；旧档灾劫敌人缺字段时
 * 按固定灾劫表 id 兜底，保证读到旧存档也能封住遁走。
 */
export function shiFouZaiJieDiRen(diRen: GuJuDiRen | null): boolean {
  if (!diRen) return false;
  if (diRen.zaiJie === true) return true;
  return Object.values(ZAI_JIE_DI_REN).some((item) => item.id === diRen.id);
}

/**
 * 敌人意图（P7，游戏化补全）：按气血比例切换，战斗前即可见。
 * 意图改变的是「敌人实际动作」与「玩家用哪种动作反制」：
 *   · 猛攻：正面打你；调息卸力可反制，催蛊硬拼会被打实。
 *   · 缠斗：打你并扰你真元；催蛊抢攻可反制，调息会被缠住。
 *   · 噬血：打你并回复气血；杀招压血可反制，调息会给它吸血时间。
 * 系数 0.85 / 1.0 / 1.15 只作用在敌人本回合造成的伤害上，纯派生、不新增存档字段。
 */
export type GuJuYiTuLeiXing = "mengGong" | "chanDou" | "shiXue";

export interface GuJuDiRenYiTu {
  leiXing: GuJuYiTuLeiXing;
  biaoTi: string;
  /** 敌人本回合实际动作的中性描述 */
  zhengWen: string;
  /** 能反制该意图的玩家动作（受伤 ×0.85） */
  keZhiDongZuo: GuJuZhanDouDongZuo;
  keZhiTiShi: string;
  /** 撞在意图上的玩家动作（受伤 ×1.15） */
  beiKeDongZuo: GuJuZhanDouDongZuo;
  beiKeTiShi: string;
}

const YI_TU_DING_YI: Record<
  GuJuYiTuLeiXing,
  Omit<GuJuDiRenYiTu, "leiXing">
> = {
  mengGong: {
    biaoTi: "猛攻",
    zhengWen: "正面强攻，逼你硬接这一手。",
    keZhiDongZuo: "cuiGu",
    keZhiTiShi: "催蛊抢攻，本回合受伤 ×0.85",
    beiKeDongZuo: "tiaoXi",
    beiKeTiShi: "调息会被压着打，受伤 ×1.15",
  },
  chanDou: {
    biaoTi: "缠斗",
    zhengWen: "缠住你的手，顺带扰你真元。",
    keZhiDongZuo: "tiaoXi",
    keZhiTiShi: "调息卸力，本回合受伤 ×0.85",
    beiKeDongZuo: "shaZhao",
    beiKeTiShi: "杀招大开大合会被缠住，受伤 ×1.15",
  },
  shiXue: {
    biaoTi: "噬血",
    zhengWen: "张口吸血，借你的血气回身。",
    keZhiDongZuo: "shaZhao",
    keZhiTiShi: "杀招压血，本回合受伤 ×0.85",
    beiKeDongZuo: "cuiGu",
    beiKeTiShi: "催蛊小打小闹只会喂它，受伤 ×1.15",
  },
};

/** 按敌人当前气血比例给出本回合意图；旧档无需新字段，纯派生。 */
export function jiSuanDiRenYiTu(
  diRen: GuJuDiRen,
  diRenXueLiang: number,
): GuJuDiRenYiTu {
  const shangXian = diRen.xueLiang > 0 ? diRen.xueLiang : 1;
  const bi = diRenXueLiang / shangXian;
  const leiXing: GuJuYiTuLeiXing =
    bi >= GU_JU_PEI_ZHI.YI_TU_MENG_GONG_BI
      ? "mengGong"
      : bi >= GU_JU_PEI_ZHI.YI_TU_CHAN_DOU_BI
        ? "chanDou"
        : "shiXue";
  return { leiXing, ...YI_TU_DING_YI[leiXing] };
}

/** 玩家本回合动作对敌人意图的克制系数：反制 0.85 / 不相关 1.0 / 被克 1.15。 */
export function jiSuanKeZhiXiShu(
  yiTu: GuJuDiRenYiTu,
  dongZuo: GuJuZhanDouDongZuo,
): number {
  if (dongZuo === yiTu.keZhiDongZuo) return GU_JU_PEI_ZHI.YI_TU_KE_ZHI_DI;
  if (dongZuo === yiTu.beiKeDongZuo) return GU_JU_PEI_ZHI.YI_TU_KE_ZHI_GAO;
  return 1;
}

/** 进入战斗（重置战斗内资源） */
export function kaiZhan(state: GuJuYunZhuan, diRen: GuJuDiRen): GuJuYunZhuan {
  return {
    ...state,
    jieDuan: "zhanDou",
    diRen,
    diRenXueLiang: diRen.xueLiang,
    zhenYuan: Math.max(state.zhenYuan, state.zhenYuanShangXian),
    zhanBao: [
      `${diRen.mingCheng}挡在路前。${jiSuanDiRenYiTu(diRen, diRen.xueLiang).zhengWen}`,
      ...state.zhanBao,
    ].slice(0, 40),
    benXunKuaiZhao: state.benXunKuaiZhao ?? {
      xun: state.xun,
      guList: state.guList.map((gu) => ({ ...gu })),
      shiLiao: { ...state.shiLiao },
      xueLiang: state.xueLiang,
      zhenYuan: state.zhenYuan,
      chunQiuChan: state.chunQiuChan,
    },
  };
}

function guShangHai(gu: GuJuGu): number {
  const jiChu = gu.zhuanShu * 6 + 8;
  return Math.max(1, Math.round(jiChu * (gu.daoShang ? 1 - GU_JU_PEI_ZHI.DAO_SHANG_ZHE_SUN : 1)));
}

/**
 * 濒饿加伤系数（P0-d，游戏化补全；DECISIONS P2=C「收益上限受控」）。
 * 杀招/催蛊取参与蛊中「最饿的一只」：饱食 < 15（濒饿）→ ×1.3 封顶，否则 ×1.0。
 * 加伤与「反噬概率陡增」绑同一阈值，饿到极限才吃得到收益，且收益上限受控。
 * 纯派生计算，不新增存档字段、不写回状态，旧档天然兼容。
 */
export function jiSuanYaEJiaShang(canYuBaoShiDu: number[]): number {
  if (canYuBaoShiDu.length === 0) return 1;
  const zuiE = Math.min(...canYuBaoShiDu);
  return zuiE < GU_JU_PEI_ZHI.BIN_E_BAO_SHI_MEN
    ? GU_JU_PEI_ZHI.BIN_E_JIA_SHANG_SHANG_XIAN
    : 1;
}

/**
 * 濒饿蛊数量（P0-d，游戏化补全）：饱食 < BIN_E_BAO_SHI_MEN(15) 的参与蛊。
 * 这是「反噬概率陡增 / 反噬加伤」的唯一触发源，与 <30 的既有成功率折减分开计。
 */
export function jiSuanBinEGuShu(canYuBaoShiDu: number[]): number {
  return canYuBaoShiDu.filter(
    (bs) => bs < GU_JU_PEI_ZHI.BIN_E_BAO_SHI_MEN,
  ).length;
}

/** 催蛊：伤害与真元、该蛊饱食同时结算 */
export function cuiGu(
  state: GuJuYunZhuan,
  guChongId: string,
): { state: GuJuYunZhuan; msg: string } {
  const diRen = state.diRen;
  if (!diRen) return { state, msg: "无战可打。" };
  const idx = state.guList.findIndex((gu) => gu.guChongId === guChongId);
  if (idx < 0) return { state, msg: "空窍无此蛊。" };
  const gu = state.guList[idx];
  if (gu.baoShiDu <= 0) return { state, msg: `${gu.mingCheng}已陨落。` };
  const haoFei = gu.zhuanShu * 2;
  if (state.zhenYuan < haoFei) {
    return { state, msg: `真元不足，催不动${gu.mingCheng}。` };
  }

  // P7：敌人回合沿用玩家出手前看到的意图，避免「打完后血量跨阈值换意图」造成判定错位
  const yiTu = jiSuanDiRenYiTu(diRen, state.diRenXueLiang);
  // P0-d（游戏化补全）：压饿催蛊换爆发，战报即时说明收益与代价
  const jiaShang = jiSuanYaEJiaShang([gu.baoShiDu]);
  const shangHai = Math.max(
    1,
    Math.round(guShangHai(gu) * jiaShang) - diRen.fangYu,
  );
  const yaEWenAn =
    jiaShang > 1
      ? `（压饿换爆发 ×${jiaShang.toFixed(2)}；饱食越低越猛，也越易反噬）`
      : "";
  const guList = state.guList.map((item, i) =>
    i === idx ? { ...item, baoShiDu: Math.max(0, item.baoShiDu - 5) } : item,
  );
  const next: GuJuYunZhuan = {
    ...state,
    zhenYuan: state.zhenYuan - haoFei,
    guList,
    diRenXueLiang: Math.max(0, state.diRenXueLiang - shangHai),
    zhanBao: [
      `你催动${gu.mingCheng}，伤敌 ${shangHai}${yaEWenAn}。`,
      ...state.zhanBao,
    ].slice(0, 40),
  };
  return wanJiaDongZuoHou(
    next,
    `${gu.mingCheng}伤敌 ${shangHai}`,
    "cuiGu",
    yiTu,
  );
}

/** 杀招预测（P0-d）：UI 与结算同源，避免按钮标注与实际概率/反噬不一致 */
export interface GuJuShaZhaoYuCe {
  /** 实际成功率（压饿/濒饿已折减，含下限） */
  chengGongLv: number;
  /** 失败时反噬玩家的伤害（濒饿蛊越多越重） */
  fanShiShangHai: number;
  /** 成功伤害倍率（仅濒饿时 ×1.3，否则 ×1.0） */
  jiaShang: number;
  /** 参与蛊中饱食 <15 的只数 */
  binEGuShu: number;
}

/** 杀招预测：蛊方不齐返回 null（UI 据此标「蛊方不齐」） */
export function yuCeShaZhao(
  state: GuJuYunZhuan,
  shaZhaoId: string,
): GuJuShaZhaoYuCe | null {
  const shaZhao = GU_JU_SHA_ZHAO.find((item) => item.id === shaZhaoId);
  if (!shaZhao) return null;
  const huGu = state.guList.filter((gu) => gu.baoShiDu > 0);
  const jiEGu = shaZhao.suoXuGuChongIds
    .map((id) => huGu.find((gu) => gu.guChongId === id))
    .filter((gu): gu is GuJuGu => Boolean(gu));
  if (jiEGu.length !== shaZhao.suoXuGuChongIds.length) return null;

  const canYuBaoShi = jiEGu.map((gu) => gu.baoShiDu);
  // 既有口径：<30 每只 −0.1 成功率；P0-d 追加：濒饿（<15）每只再 −0.2（陡增）
  const yaEGuShu = canYuBaoShi.filter(
    (bs) => bs < GU_JU_PEI_ZHI.SHA_ZHAO_YA_E_BAO_SHI_MEN,
  ).length;
  const binEGuShu = jiSuanBinEGuShu(canYuBaoShi);
  const chengGongLv = Math.max(
    GU_JU_PEI_ZHI.SHA_ZHAO_CHENG_GONG_LV_XIA_XIAN,
    shaZhao.jiChuChengGongLv -
      yaEGuShu * GU_JU_PEI_ZHI.SHA_ZHAO_YA_E_CHENG_GONG_LV_CHENG_FA -
      binEGuShu * GU_JU_PEI_ZHI.BIN_E_CHENG_GONG_LV_CHENG_FA,
  );
  return {
    chengGongLv,
    fanShiShangHai:
      GU_JU_PEI_ZHI.SHA_ZHAO_FAN_SHI_JI_CHU +
      binEGuShu * GU_JU_PEI_ZHI.BIN_E_FAN_SHI_JIA_SHANG,
    jiaShang: jiSuanYaEJiaShang(canYuBaoShi),
    binEGuShu,
  };
}

/** 杀招：配方齐、真元够才可发；失败反噬参与蛊 */
export function jieShaZhao(
  state: GuJuYunZhuan,
  shaZhaoId: string,
  suiJiZhi = Math.random(),
): { state: GuJuYunZhuan; msg: string } {
  const diRen = state.diRen;
  if (!diRen) return { state, msg: "无战可打。" };
  const shaZhao = GU_JU_SHA_ZHAO.find((item) => item.id === shaZhaoId);
  if (!shaZhao) return { state, msg: "无此杀招。" };
  const yuCe = yuCeShaZhao(state, shaZhaoId);
  if (!yuCe) return { state, msg: "蛊方不齐，结不成杀招。" };
  if (state.zhenYuan < shaZhao.zhenYuanHaoFei) {
    return { state, msg: "真元不足，杀招起不了势。" };
  }

  // P7：与催蛊同源，敌人回合用玩家出手前的意图结算克制
  const yiTu = jiSuanDiRenYiTu(diRen, state.diRenXueLiang);
  if (suiJiZhi < yuCe.chengGongLv) {
    const shangHai = Math.max(
      1,
      jiSuanShaZhaoShangHai(shaZhao, state.zhuanShu, yuCe.jiaShang) -
        diRen.fangYu,
    );
    const guList = state.guList.map((gu) =>
      shaZhao.suoXuGuChongIds.includes(gu.guChongId)
        ? { ...gu, baoShiDu: Math.max(0, gu.baoShiDu - shaZhao.baoShiHaoFei) }
        : gu,
    );
    const next: GuJuYunZhuan = {
      ...state,
      zhenYuan: state.zhenYuan - shaZhao.zhenYuanHaoFei,
      guList,
      diRenXueLiang: Math.max(0, state.diRenXueLiang - shangHai),
      zhanBao: [
        `杀招「${shaZhao.mingCheng}」结成了！${shaZhao.wenAn}伤敌 ${shangHai}。${
          yuCe.jiaShang > 1 ? "（濒饿爆发 ×1.30）" : ""
        }`,
        ...state.zhanBao,
      ].slice(0, 40),
    };
    return wanJiaDongZuoHou(
      next,
      `杀招命中，伤敌 ${shangHai}`,
      "shaZhao",
      yiTu,
    );
  }

  const guList = state.guList.map((gu) =>
    shaZhao.suoXuGuChongIds.includes(gu.guChongId)
      ? { ...gu, baoShiDu: Math.max(0, gu.baoShiDu - shaZhao.baoShiHaoFei) }
      : gu,
  );
  const fanShi = yuCe.fanShiShangHai;
  const next: GuJuYunZhuan = {
    ...state,
    zhenYuan: state.zhenYuan - shaZhao.zhenYuanHaoFei,
    xueLiang: Math.max(0, state.xueLiang - fanShi),
    guList,
    zhanBao: [
      `杀招未成，蛊力反噬，你受了 ${fanShi} 点伤。${
        yuCe.binEGuShu > 0 ? `（${yuCe.binEGuShu} 只濒饿蛊反噬更重）` : ""
      }`,
      ...state.zhanBao,
    ].slice(0, 40),
  };
  const jieGuo = wanJiaDongZuoHou(
    next,
    "杀招失败，反噬自身",
    "shaZhao",
    yiTu,
  );
  return jieGuo;
}

/** 调息：回真元，但白挨一下；对「猛攻」是反制动作（P7） */
export function tiaoXi(state: GuJuYunZhuan): { state: GuJuYunZhuan; msg: string } {
  const diRen = state.diRen;
  if (!diRen) return { state, msg: "无战可打。" };
  const yiTu = jiSuanDiRenYiTu(diRen, state.diRenXueLiang);
  const zhenYuan = Math.min(state.zhenYuanShangXian, state.zhenYuan + 3);
  const next: GuJuYunZhuan = {
    ...state,
    zhenYuan,
    zhanBao: [`你调息回气，真元至 ${zhenYuan}。`, ...state.zhanBao].slice(0, 40),
  };
  return wanJiaDongZuoHou(next, "调息", "tiaoXi", yiTu);
}

/** 逃：六成脱身（游戏化补全），失败挨打；灾劫不可遁走（P3，既有口径「死在本旬灾劫手里要重打」） */
export function taoPao(
  state: GuJuYunZhuan,
  suiJiZhi = Math.random(),
): { state: GuJuYunZhuan; msg: string } {
  if (!state.diRen) return { state, msg: "无战可打。" };
  if (shiFouZaiJieDiRen(state.diRen)) {
    return {
      state: {
        ...state,
        zhanBao: ["灾劫临身，退无可退。", ...state.zhanBao].slice(0, 40),
      },
      msg: "灾劫临身，退无可退",
    };
  }
  if (suiJiZhi < 0.6) {
    return {
      state: {
        ...state,
        jieDuan: "weiShi",
        diRen: null,
        diRenXueLiang: 0,
        zhanBao: ["你弃了这一口食，抽身退走。", ...state.zhanBao].slice(0, 40),
      },
      msg: "脱身成功。",
    };
  }
  const next: GuJuYunZhuan = {
    ...state,
    zhanBao: ["遁走未成，被对方咬住。", ...state.zhanBao].slice(0, 40),
  };
  return wanJiaDongZuoHou(next, "遁走失败", "taoPao");
}

/** 玩家动作后：判胜负，否则敌人回合 */
function wanJiaDongZuoHou(
  state: GuJuYunZhuan,
  wenAn: string,
  dongZuo?: GuJuZhanDouDongZuo,
  yiTu?: GuJuDiRenYiTu,
): { state: GuJuYunZhuan; msg: string } {
  if (state.diRenXueLiang <= 0) {
    const shaDi = state.diRen?.mingCheng ?? "对手";
    const next: GuJuYunZhuan = {
      ...state,
      jieDuan: "weiShi",
      diRen: null,
      diRenXueLiang: 0,
      zhenYuan: state.zhenYuanShangXian,
      zhanBao: [`${shaDi}倒下了。${wenAn}。`, ...state.zhanBao].slice(0, 40),
    };
    return { state: next, msg: `${shaDi}倒下` };
  }
  return diRenHuiHe(state, wenAn, dongZuo, yiTu);
}

/**
 * 敌人回合（P7 意图落地）：伤害按玩家动作对当前意图的克制系数结算，
 * 并执行意图对应的实际动作——缠斗扰真元、噬血回复气血。
 * 意图由调用方在玩家出手前算好传入，保证「看到的意图」就是「打你的动作」。
 */
function diRenHuiHe(
  state: GuJuYunZhuan,
  wenAn: string,
  dongZuo?: GuJuZhanDouDongZuo,
  yiTu?: GuJuDiRenYiTu,
): { state: GuJuYunZhuan; msg: string } {
  const diRen = state.diRen;
  if (!diRen) return { state, msg: wenAn };
  const yt = yiTu ?? jiSuanDiRenYiTu(diRen, state.diRenXueLiang);
  const keZhi = dongZuo ? jiSuanKeZhiXiShu(yt, dongZuo) : 1;
  const jiChu = Math.max(1, diRen.gongJi - Math.floor(state.zhuanShu * 1.5));
  const shangHai = Math.max(1, Math.round(jiChu * keZhi));
  const xueLiang = Math.max(0, state.xueLiang - shangHai);
  let zhenYuan = Math.min(state.zhenYuanShangXian, state.zhenYuan + 3);
  let diRenXueLiang = state.diRenXueLiang;
  const yiTuWen: string[] = [];

  if (yt.leiXing === "chanDou") {
    const chou = Math.min(zhenYuan, GU_JU_PEI_ZHI.YI_TU_CHAN_DOU_ZHEN_YUAN);
    zhenYuan -= chou;
    if (chou > 0) yiTuWen.push(`缠手扰元，你真元 −${chou}`);
  } else if (yt.leiXing === "shiXue") {
    const hui = Math.min(
      Math.max(0, diRen.xueLiang - diRenXueLiang),
      GU_JU_PEI_ZHI.YI_TU_SHI_XUE_HUI_XUE,
    );
    diRenXueLiang += hui;
    if (hui > 0) yiTuWen.push(`噬血回气，它回复 ${hui} 气血`);
  }

  const keZhiWen =
    keZhi < 1
      ? `（反制 ×${keZhi.toFixed(2)}）`
      : keZhi > 1
        ? `（被克 ×${keZhi.toFixed(2)}）`
        : "";
  let next: GuJuYunZhuan = {
    ...state,
    xueLiang,
    zhenYuan,
    diRenXueLiang,
    zhanBao: [
      `${diRen.mingCheng}${yt.biaoTi}，你受 ${shangHai} 点伤${keZhiWen}。`,
      ...(yiTuWen.length > 0 ? [yiTuWen.join("；")] : []),
      `${wenAn}。`,
      ...state.zhanBao,
    ].slice(0, 40),
  };
  if (xueLiang <= 0) {
    next = siWangHuiSu(next);
  }
  return {
    state: next,
    msg: `${wenAn}；${yt.biaoTi}伤你 ${shangHai}${keZhiWen}${
      yiTuWen.length > 0 ? `；${yiTuWen.join("；")}` : ""
    }`,
  };
}

/** 死亡：春秋蝉回溯本旬起点；充能用尽则局终 */
export function siWangHuiSu(
  state: GuJuYunZhuan,
  suiJiZhi = Math.random(),
): GuJuYunZhuan {
  if (state.chunQiuChan <= 0) {
    return {
      ...state,
      jieDuan: "zhongJu",
      jieJu: "春秋蝉已耗尽，这一世到此为止。",
      jieJuLeiXing: "shiBai",
    };
  }
  const chunQiuChan = state.chunQiuChan - 1;
  const kuaiZhao = state.benXunKuaiZhao;
  const guList = (kuaiZhao?.guList ?? state.guList).map((gu) => {
    if (gu.baoShiDu <= 0) return gu;
    const xinBaoShi = Math.max(
      0,
      gu.baoShiDu - GU_JU_PEI_ZHI.HUI_SU_DIAO_BAO_SHI,
    );
    return {
      ...gu,
      baoShiDu: xinBaoShi,
      // 回溯扣到 0 也只入濒死，不直接致死（P0-c）
      binSi: (xinBaoShi === 0 ? 1 : 0) as 0 | 1,
      daoShang: gu.daoShang || suiJiZhi < GU_JU_PEI_ZHI.DAO_SHANG_GAI_LV,
    };
  });
  const huiSuHou: GuJuYunZhuan = {
    ...state,
    xun: kuaiZhao?.xun ?? state.xun,
    jieDuan: "siWang",
    guList,
    shiLiao: kuaiZhao?.shiLiao ?? state.shiLiao,
    xueLiang: state.xueLiangShangXian,
    zhenYuan: state.zhenYuanShangXian,
    chunQiuChan,
    diRen: null,
    diRenXueLiang: 0,
    zhanBao: [
      `气血耗尽。春秋蝉振翅，你被拽回这一旬的开头——蛊各掉 ${GU_JU_PEI_ZHI.HUI_SU_DIAO_BAO_SHI} 饱食，有的还带了道伤。剩余 ${chunQiuChan} 次。`,
      ...state.zhanBao,
    ].slice(0, 40),
  };

  // 若死在本旬灾劫手中，回溯后仍要面对同一场灾劫，不能靠死跳过
  const zaiJie = quZaiJieDiRen(huiSuHou.xun);
  if (zaiJie) {
    return {
      ...huiSuHou,
      diRen: zaiJie,
      diRenXueLiang: zaiJie.xueLiang,
    };
  }
  return huiSuHou;
}

/** 推进到下一旬：旬末饿掉饱食（含 P4 饥饿失控），然后进入行动选择 */
export function jinRuXiaYiXun(
  state: GuJuYunZhuan,
  suiJiZhi: () => number = Math.random,
): {
  state: GuJuYunZhuan;
  msg: string;
} {
  // 第 12 旬已打完并喂完食：本局通关
  if (state.xun >= GU_JU_PEI_ZHI.ZONG_XUN) {
    const huoZhe = state.guList.filter((gu) => gu.baoShiDu > 0);
    return {
      state: {
        ...state,
        jieDuan: "zhongJu",
        jieJu: `十二旬已过，你带着 ${huoZhe.length} 只蛊走出了青茅山。${
          huoZhe.length > 0 ? "它们还饿着。" : ""
        }`,
        jieJuLeiXing: "tongGuan",
      },
      msg: "十二旬已过",
    };
  }

  const {
    state: xiaoHaoHou,
    siWang,
    binSi,
    shiKong,
  } = xunMoXiaoHao(state, suiJiZhi);

  // P4：饥饿蛊噬主致死 → 与战斗死亡同一套春秋蝉回溯（蛊主气血耗尽即回溯）
  if (xiaoHaoHou.xueLiang <= 0 && shiKong.some((line) => line.includes("噬主"))) {
    const huiSu = siWangHuiSu(
      {
        ...xiaoHaoHou,
        zhanBao: [
          `饥饿失控：${shiKong.join("；")}。气血耗尽。`,
          ...xiaoHaoHou.zhanBao,
        ].slice(0, 40),
      },
      suiJiZhi(),
    );
    return { state: huiSu, msg: "饥饿失控，蛊噬主，气血耗尽" };
  }

  const xun = Math.min(GU_JU_PEI_ZHI.ZONG_XUN, state.xun + 1);
  const zaiJie = quZaiJieDiRen(xun);

  let next: GuJuYunZhuan = {
    ...xiaoHaoHou,
    xun,
    jieDuan: "xuanZe",
    zhanBao:
      shiKong.length > 0
        ? [`饥饿失控：${shiKong.join("；")}。`, ...xiaoHaoHou.zhanBao].slice(0, 40)
        : xiaoHaoHou.zhanBao,
    benXunKuaiZhao: {
      xun,
      guList: xiaoHaoHou.guList.map((gu) => ({ ...gu })),
      shiLiao: { ...xiaoHaoHou.shiLiao },
      xueLiang: xiaoHaoHou.xueLiang,
      zhenYuan: xiaoHaoHou.zhenYuan,
      chunQiuChan: xiaoHaoHou.chunQiuChan,
    },
  };

  const wenAn: string[] = [];
  if (shiKong.length > 0) {
    wenAn.push(`饥饿失控：${shiKong.join("；")}`);
  }
  if (binSi.length > 0) {
    wenAn.push(`濒死：${binSi.join("、")}（不可出战，下旬再断粮即死，喂回可救）`);
  }
  if (siWang.length > 0) wenAn.push(`断粮陨落：${siWang.join("、")}`);
  // 只有连续两旬断粮（binSi=2）才算死透；第 1 旬濒死不终局（P0-c）
  if (xiaoHaoHou.guList.every((gu) => (gu.binSi ?? 0) >= 2)) {
    next = {
      ...next,
      jieDuan: "zhongJu",
      jieJu: "空窍里的蛊已尽数饿死。没有蛊的蛊师，什么都不是。",
      jieJuLeiXing: "shiBai",
    };
    return { state: next, msg: "蛊尽人亡" };
  }

  if (zaiJie) {
    next = kaiZhan(next, zaiJie);
    wenAn.push(`灾劫：${zaiJie.mingCheng}来了`);
  }

  return {
    state: next,
    msg: wenAn.length > 0 ? wenAn.join("；") : `进入第 ${xun} 旬`,
  };
}

/** 局终判定：是否通关（十二旬走完） */
export function jieSuanKeTongGuan(state: GuJuYunZhuan): boolean {
  return state.jieDuan === "zhongJu" && state.jieJuLeiXing === "tongGuan";
}

/** 每日首胜道痕：每日上限 1 次、每次 +1 主修道痕（游戏化补全，供 UI 明示） */
export const GU_JU_MEI_RI_SHOU_SHENG_SHANG_XIAN = 1;
export const GU_JU_MEI_RI_SHOU_SHENG_DAO_HEN = 1;

/**
 * 本地日期 YYYY-MM-DD（日限口径，与蛊斗每日道痕一致）。
 * 传入 Date 按本地时区取年月日；传入字符串先尝试解析，失败再抓首个日期片段，兜底 1970-01-01。
 */
export function quDeBenDiRiQi(shiJian: Date | string = new Date()): string {
  const d = typeof shiJian === "string" ? new Date(shiJian) : shiJian;
  if (!Number.isNaN(d.getTime())) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
      d.getDate(),
    ).padStart(2, "0")}`;
  }
  const m = /(\d{4})[-/](\d{1,2})[-/](\d{1,2})/.exec(String(shiJian));
  if (m) {
    return `${m[1]}-${m[2].padStart(2, "0")}-${m[3].padStart(2, "0")}`;
  }
  return "1970-01-01";
}

/**
 * 只读：返回今日已领的蛊局首胜道痕次数。
 * 跨天 / 旧档缺字段 / 坏值一律按 0，且不在读取时写回任何字段。
 */
export function duQuGuJuDaoHenMeiRi(xiuShi: XiuShi, now: string): number {
  const jinRi = quDeBenDiRiQi(now);
  const jiLu = xiuShi.guJuDaoHenMeiRi;
  if (!jiLu || typeof jiLu !== "object") return 0;
  if (jiLu.riQi !== jinRi) return 0;
  return Number.isFinite(jiLu.yiLing) && jiLu.yiLing > 0
    ? Math.floor(jiLu.yiLing)
    : 0;
}

/**
 * P8 每日首胜道痕（游戏化补全）：把重复通关接回主成长，又不至于无限刷。
 *
 * 规则：凡境一至五转，每日首次通关（十二旬走完）+1 主修道痕；当日再次通关不再给。
 * 日限记在 XiuShi.guJuDaoHenMeiRi（可选字段，旧档缺省按今日 0，跨天重置，只读兼容、不回填）。
 * 与蛊斗每日道痕同口径：只加主修、跳过爆体互斥校验，保持单变量；不写空窍压力、不判失败。
 * 首通元石仍由页面一次性键控制，不在本函数内发放，避免两条奖励通道互相污染。
 */
export function jiSuanGuJuMeiRiShouShengDaoHen(
  xiuShi: XiuShi,
  now: string,
): { patch: Partial<XiuShi>; wenAn: string | null } {
  const zhuan = Number.isFinite(xiuShi.zhuanShu)
    ? Math.trunc(xiuShi.zhuanShu)
    : 0;
  if (zhuan < 1 || zhuan > 5) {
    return { patch: {}, wenAn: null };
  }

  const yiLing = duQuGuJuDaoHenMeiRi(xiuShi, now);
  if (yiLing >= GU_JU_MEI_RI_SHOU_SHENG_SHANG_XIAN) {
    return { patch: {}, wenAn: null };
  }

  const liuPai = xiuShi.zhuXiuLiuPai;
  const yiYou = xiuShi.daoHenLieBiao.find((d) => d.leiXing === liuPai);
  const daoHenLieBiao = yiYou
    ? xiuShi.daoHenLieBiao.map((d) =>
        d.leiXing === liuPai
          ? { ...d, shuLiang: d.shuLiang + GU_JU_MEI_RI_SHOU_SHENG_DAO_HEN }
          : d,
      )
    : [
        ...xiuShi.daoHenLieBiao,
        {
          liuPaiId: liuPai,
          leiXing: liuPai,
          shuLiang: GU_JU_MEI_RI_SHOU_SHENG_DAO_HEN,
        },
      ];

  return {
    patch: {
      daoHenLieBiao,
      guJuDaoHenMeiRi: {
        riQi: quDeBenDiRiQi(now),
        yiLing: yiLing + 1,
      },
    },
    wenAn: `每日首胜：${liuPai}道痕 +${GU_JU_MEI_RI_SHOU_SHENG_DAO_HEN} 已入账（每日一次，游戏化补全）`,
  };
}

/** 局终蛊识类型：敌情认知 / 蛊方认知（P6） */
export type GuJuZhiShiLeiXing = "guFang" | "diRen";

/**
 * 局终留下的「蛊识」条目（P6，纯数据，可 JSON 序列化）。
 * 存独立 localStorage 键，不进 GuJuYunZhuan 存档，不影响旧档与玩家数据。
 */
export interface GuJuZhiShi {
  /** 稳定去重键：同一敌人/同一蛊方只留一条，避免反复开局把列表刷爆 */
  jian: string;
  leiXing: GuJuZhiShiLeiXing;
  biaoTi: string;
  zhengWen: string;
}

/**
 * 局终（含失败）生成 1 条蛊识（P6）：遇到敌人记敌情，否则记蛊方。
 * 纯派生：只读 state，不改写、不新增存档字段、旧档天然兼容。
 * 文案只引用局内已展示的实体与 GU_JU_PEI_ZHI / 杀招既有数值，数值属【游戏化补全】。
 */
export function shengChengJuZhongZhiShi(
  state: GuJuYunZhuan,
): GuJuZhiShi | null {
  if (state.jieDuan !== "zhongJu") return null;

  // 优先记敌情：死亡定格在战斗中时 diRen 仍在（含灾劫）
  if (state.diRen) {
    const di = state.diRen;
    const zaiJie = shiFouZaiJieDiRen(di);
    return {
      jian: `diRen:${di.id}`,
      leiXing: "diRen",
      biaoTi: `敌情 · ${di.mingCheng}`,
      zhengWen: `${di.mingCheng}（${di.liuPai}）气血 ${di.xueLiang}、攻 ${di.gongJi}、防 ${di.fangYu}；意图「${di.yiTu}」${
        zaiJie
          ? "。灾劫临身不可遁走，下次提前攒粮、留好杀招再硬碰。"
          : "。记住它的意图，下次先手压制。"
      }`,
    };
  }

  // 否则记蛊方：挑第一条「活蛊不齐」的配方，全齐则记第一条的实战口径
  const huoIds = new Set(
    state.guList
      .filter((gu) => (gu.binSi ?? 0) < 2)
      .map((gu) => gu.guChongId),
  );
  const ming = (id: string) => zhaoGu(id)?.mingCheng ?? id;
  const que = GU_JU_SHA_ZHAO.find((shaZhao) =>
    shaZhao.suoXuGuChongIds.some((id) => !huoIds.has(id)),
  );
  const shaZhao = que ?? GU_JU_SHA_ZHAO[0];
  const xuYao = shaZhao.suoXuGuChongIds.map(ming).join(" + ");
  const zongBaoShi = jiSuanShaZhaoBaoShiZongHaoFei(shaZhao);
  const shangHai = jiSuanShaZhaoShangHai(shaZhao, state.zhuanShu);
  const kaiTou = `${shaZhao.mingCheng}需 ${xuYao}`;
  const jieWei = `每只参与蛊各扣 ${shaZhao.baoShiHaoFei} 饱食（共 ${zongBaoShi}）、真元 ${shaZhao.zhenYuanHaoFei}；${state.zhuanShu} 转时约 ${shangHai} 伤。`;

  if (que) {
    const queMing = shaZhao.suoXuGuChongIds
      .filter((id) => !huoIds.has(id))
      .map(ming)
      .join("、");
    return {
      jian: `guFang:${shaZhao.id}`,
      leiXing: "guFang",
      biaoTi: `蛊方 · ${shaZhao.mingCheng}`,
      zhengWen: `${kaiTou}；你缺活的 ${queMing}，先养活再谈合练。${jieWei}`,
    };
  }

  return {
    jian: `guFang:${shaZhao.id}`,
    leiXing: "guFang",
    biaoTi: `蛊方 · ${shaZhao.mingCheng}`,
    zhengWen: `${kaiTou}，你已集齐活的蛊，开打就能结。${jieWei}`,
  };
}

/**
 * 突破：每 4 旬可选一次，转数 +1、气血与真元上限提升；代价是两只蛊各掉 20 饱食。
 * P3：同旬只可突破一次（yiTuPoXun，旧档缺省按 0），否则连按会把转数直接拉满，
 * 5000 局校准出的灾劫档位（42.4%）就失去意义。
 */
export function tuPo(state: GuJuYunZhuan): { state: GuJuYunZhuan; msg: string } {
  if (state.zhuanShu >= GU_JU_PEI_ZHI.ZUI_GAO_ZHUAN) {
    return { state, msg: "凡境五转已至尽头。" };
  }
  if (state.xun % 4 !== 0) {
    return { state, msg: "须在灾劫之旬（第 4/8/12 旬）方得突破之机。" };
  }
  if ((state.yiTuPoXun ?? 0) === state.xun) {
    return { state, msg: "本旬已借势突破，须待下一个灾劫之旬。" };
  }
  const zhuanShu = state.zhuanShu + 1;
  const guList = state.guList.map((gu, i) =>
    i < 2 && gu.baoShiDu > 0
      ? { ...gu, baoShiDu: Math.max(0, gu.baoShiDu - 20) }
      : gu,
  );
  return {
    state: {
      ...state,
      zhuanShu,
      guList,
      xueLiangShangXian: jiSuanXueLiangShangXian(zhuanShu),
      xueLiang: jiSuanXueLiangShangXian(zhuanShu),
      zhenYuanShangXian: jiSuanZhenYuanShangXian(zhuanShu),
      zhenYuan: jiSuanZhenYuanShangXian(zhuanShu),
      yiTuPoXun: state.xun,
      zhanBao: [`突破至 ${zhuanShu} 转。空窍能容 ${jiSuanRongLiang(zhuanShu)} 只蛊，也更能吃。`, ...state.zhanBao].slice(0, 40),
    },
    msg: `突破至 ${zhuanShu} 转`,
  };
}

/**
 * 存档版本与迁移（B4 · 旧档兼容）
 * ------------------------------------------------------------------
 * 当前线上仅 v1。真正把 DANG_QIAN_BAN_BEN 升到 2 之前，必须：
 *   ① 在 QIAN_YI_BIAO 登记 1→2 迁移器（只为新字段补默认值，绝不改写既有字段）；
 *   ② 在 guJu.test.ts 增加「旧 v1 档回放」用例；
 *   ③ 由主控拍板后再改版本号。
 * 本轮落地：缺字段归一化 + 1→2 迁移器登记（未激活）+ 旧档回放单测；
 * 不升版（DANG_QIAN_BAN_BEN 仍为 1）、不改存档格式、不碰玩家数据。
 * 升版到 2 时由主控拍板，届时 qianYiDaoDangQian 自动激活 1→2 迁移器。
 */
export const DANG_QIAN_BAN_BEN = 1 as const;

type QianYiQi = (jiu: Record<string, unknown>) => Record<string, unknown>;
/** 源版本 → 升到下一版本的迁移器。1→2 已登记（当前版本为 1 故未激活）；链上缺迁移器时读档一律拒绝。 */
const QIAN_YI_BIAO: Partial<Record<number, QianYiQi>> = {
  1: qianYiV1ToV2,
};

/** 沿版本链把 raw 迁到当前版本；缺/非法/未来版本返回 null，绝不猜测结构或改写用户存档 */
function qianYiDaoDangQian(raw: Record<string, unknown>): Record<string, unknown> | null {
  const v0 = raw.banBen;
  if (
    typeof v0 !== "number" ||
    !Number.isInteger(v0) ||
    v0 < 1 ||
    v0 > DANG_QIAN_BAN_BEN
  ) {
    return null;
  }
  let cur = raw;
  for (let v = v0; v < DANG_QIAN_BAN_BEN; v += 1) {
    const qi = QIAN_YI_BIAO[v];
    if (!qi) return null;
    cur = qi(cur);
  }
  return cur;
}

function quShu(v: unknown, moRen: number): number {
  return typeof v === "number" && Number.isFinite(v) ? v : moRen;
}
const HE_FA_JIE_DUAN = new Set<GuJuJieDuan>([
  "xuanZe",
  "weiShi",
  "zhanDou",
  "siWang",
  "zhongJu",
]);

/**
 * 缺字段归一化：以开局默认形状打底，用档中类型合法的字段覆盖，返回全新对象。
 * 只读、不写入参、不碰 localStorage；新增字段一律在此补默认值
 * （AGENTS 红线：结构变更只加可选字段，旧档缺字段按空值兼容）。
 */
function guiYiHuaYunZhuan(raw: Record<string, unknown>): GuJuYunZhuan {
  const ji = chuShiYunZhuan();
  // 食料：五食性缺键补 0，杜绝旧档缺键在下游运算里产生 NaN 污染
  const shiLiao = kongShiLiao();
  const src =
    raw.shiLiao && typeof raw.shiLiao === "object"
      ? (raw.shiLiao as Record<string, unknown>)
      : {};
  for (const xing of GU_JU_SHI_XING) {
    shiLiao[xing] = Math.max(0, quShu(src[xing], 0));
  }
  // 蛊：binSi 为 P0-c 新增可选字段，旧档缺省按 0（正常）兼容，不回填真实存档
  const guList = Array.isArray(raw.guList)
    ? (raw.guList as GuJuGu[]).map((g) => ({
        ...g,
        binSi: (g.binSi === 1 || g.binSi === 2 ? g.binSi : 0) as 0 | 1 | 2,
      }))
    : [];
  const jieDuan = HE_FA_JIE_DUAN.has(raw.jieDuan as GuJuJieDuan)
    ? (raw.jieDuan as GuJuJieDuan)
    : "xuanZe";
  const jieJuLeiXing =
    raw.jieJuLeiXing === "tongGuan" || raw.jieJuLeiXing === "shiBai"
      ? raw.jieJuLeiXing
      : undefined;
  return {
    banBen: quShu(raw.banBen, DANG_QIAN_BAN_BEN),
    xun: quShu(raw.xun, ji.xun),
    jieDuan,
    guList,
    shiLiao,
    zhuanShu: quShu(raw.zhuanShu, ji.zhuanShu),
    xueLiang: quShu(raw.xueLiang, ji.xueLiang),
    xueLiangShangXian: quShu(raw.xueLiangShangXian, ji.xueLiangShangXian),
    zhenYuan: quShu(raw.zhenYuan, ji.zhenYuan),
    zhenYuanShangXian: quShu(raw.zhenYuanShangXian, ji.zhenYuanShangXian),
    chunQiuChan: quShu(raw.chunQiuChan, ji.chunQiuChan),
    diRen:
      raw.diRen && typeof raw.diRen === "object"
        ? { ...(raw.diRen as GuJuDiRen) }
        : null,
    diRenXueLiang: Math.max(0, quShu(raw.diRenXueLiang, 0)),
    zhanBao: Array.isArray(raw.zhanBao)
      ? (raw.zhanBao as unknown[]).filter((s): s is string => typeof s === "string")
      : [],
    benXunKuaiZhao:
      raw.benXunKuaiZhao && typeof raw.benXunKuaiZhao === "object"
        ? { ...(raw.benXunKuaiZhao as GuJuKuaiZhao) }
        : null,
    jieJu: typeof raw.jieJu === "string" ? raw.jieJu : "",
    jieJuLeiXing,
    // P3 新增可选字段：旧档缺省按 0（本旬未突破），只读归一化，不回填真实存档
    yiTuPoXun: Math.max(0, quShu(raw.yiTuPoXun, 0)),
  };
}

/**
 * v1 → v2 迁移器（B4）：把 v1 旧档归一化为 v2 完整形状。
 * 当前 v2 与 v1 同形，仅补 banBen=2 与缺字段默认值；后续新字段（如 P0-c 的 binSi）
 * 一律在此补默认值，绝不改写既有字段。DANG_QIAN_BAN_BEN 升到 2 时由 qianYiDaoDangQian 自动激活；
 * 现为 1 故不触发，不读写、不改写任何玩家存档（AGENTS 红线）。
 */
export function qianYiV1ToV2(jiu: Record<string, unknown>): Record<string, unknown> {
  const guiYi = guiYiHuaYunZhuan(jiu);
  return { ...(guiYi as unknown as Record<string, unknown>), banBen: 2 };
}

/** 安全读档：坏档/未知版本返回 null，不抛错、不改写；合法旧档做缺字段归一化 */
export function jieXiYunZhuan(raw: unknown): GuJuYunZhuan | null {
  if (!raw || typeof raw !== "object") return null;
  const yiQian = qianYiDaoDangQian(raw as Record<string, unknown>);
  if (!yiQian) return null; // 缺版本 / 非法 / 未来版本：按坏档拒绝，不猜测结构
  const value = yiQian as Partial<GuJuYunZhuan>;
  if (!Array.isArray(value.guList) || value.guList.length === 0) return null;
  if (
    typeof value.xun !== "number" ||
    value.xun < 1 ||
    value.xun > GU_JU_PEI_ZHI.ZONG_XUN
  ) {
    return null;
  }
  return guiYiHuaYunZhuan(yiQian);
}

/** 每旬可用食物总量（UI 速览） */
export function tongJiShiLiao(state: GuJuYunZhuan): number {
  return GU_JU_SHI_XING.reduce((sum, xing) => sum + (state.shiLiao[xing] ?? 0), 0);
}

/**
 * P5 前 10 分钟教学：按【触发时机】分段，而非固定时间轴。
 *
 * 口径来源：`定时任务-运行规格.md` §4「教学按触发时机分段放蛊局首页……不建独立引导页」，
 * 优先级高于只读进度路线图 P5 的「0-2/2-4/4-7/7-9/9-10 分」时间轴——
 * Roguelite 玩家节奏差异大，固定时间轴会漏触发或反复弹；事件驱动才能「谁先到就讲谁」。
 * 路线图五拍内容映射到下述五个事件，一次只讲一条，避免刷屏。
 *
 * 纯派生：只读 state，不改 state、不写 store、不新增存档字段、旧档天然兼容（B4 / AGENTS 红线）。
 * 「已展示」由调用方用会话态（页面 useState 或独立 localStorage 键）维护并传入，
 * 不进 GuJuYunZhuan——教学进度不得污染蛊局存档，也不得借教学做清库迁移。
 * 新局开始时调用方应重置会话态集合，让教学可重新触发。
 *
 * 合规冻结：本函数只返回【段标识】，不含任何教学文案、不含原著专名/人物/蛊虫/
 * 杀招/势力/章节名/品牌词/引文；文案由 UI 层按段标识在蛊局首页就地渲染（不建独立引导页），
 * 呈现层文案单独审核后再上。全部判定沿用 GU_JU_PEI_ZHI 既有常量与既有阶段语义，
 * 不新增数值、不写死数值，与结算同源（触发条件即判定条件）。
 */
export type GuJuJiaoXueDuan =
  /** 首旬首次决策：粮有限，喂蛊要花稀缺食料——主动取舍的起点 */
  | "kaiJuQuShe"
  /** 首次劫掠遇战（非灾劫）：得粮也结仇 */
  | "jieLueJieChou"
  /** 首次濒饿（饱食低于压饿门槛）：压饿换爆发与反噬 */
  | "yaEHuanBaoFa"
  /** 首次濒死/陨落：弃养止损 */
  | "qiYangZhiSun"
  /** 首次回溯：回溯的代价落在蛊身上 */
  | "huiSuJia";

/** 判定优先级：先基础取舍 → 补给/风险 → 止损 → 回溯；同一刻只返回最前一条。 */
export const GU_JU_JIAO_XUE_SHUN_XU: readonly GuJuJiaoXueDuan[] = [
  "kaiJuQuShe",
  "jieLueJieChou",
  "yaEHuanBaoFa",
  "qiYangZhiSun",
  "huiSuJia",
];

/**
 * 返回当前应展示的教学段标识；无命中或全部已展示则返回 null。
 * @param yiZhanShi 调用方会话态「已展示段」集合（不进存档），展示一条后应立即加入
 */
export function panDuanJiaoXueDuan(
  state: GuJuYunZhuan,
  yiZhanShi: readonly GuJuJiaoXueDuan[] = [],
): GuJuJiaoXueDuan | null {
  const yi = new Set(yiZhanShi);
  const mingZhong: Record<GuJuJiaoXueDuan, boolean> = {
    // 首旬且仍在行动选择：讲「粮有限，喂要花稀缺食料」
    kaiJuQuShe: state.xun === 1 && state.jieDuan === "xuanZe",
    // 劫掠必遇小敌战（非灾劫）：讲「得粮也结仇」
    jieLueJieChou:
      state.jieDuan === "zhanDou" &&
      state.diRen !== null &&
      !shiFouZaiJieDiRen(state.diRen),
    // 任一活蛊饱食低于压饿门槛（与杀招成功率同源常量），且尚未陨落：讲「压饿换爆发与反噬」
    yaEHuanBaoFa: state.guList.some(
      (gu) =>
        (gu.binSi ?? 0) < 2 &&
        gu.baoShiDu > 0 &&
        gu.baoShiDu < GU_JU_PEI_ZHI.SHA_ZHAO_YA_E_BAO_SHI_MEN,
    ),
    // 任一蛊濒死/陨落，或正处于死亡回溯阶段：讲「弃养止损」
    qiYangZhiSun:
      state.jieDuan === "siWang" ||
      state.guList.some((gu) => (gu.binSi ?? 0) >= 1),
    // 回溯充能低于初始：已发生过回溯，讲「回溯的代价」
    huiSuJia: state.chunQiuChan < GU_JU_PEI_ZHI.CHUN_QIU_CHAN_CHONG_NENG,
  };
  for (const duan of GU_JU_JIAO_XUE_SHUN_XU) {
    if (mingZhong[duan] && !yi.has(duan)) return duan;
  }
  return null;
}

/**
 * P5 教学文案表（呈现层数据，纯常量）：
 * 判定内核只给段标识，文案在此按段一一对应，保证 UI 与 kernel 同一来源、可单测覆盖。
 * 合规冻结期文案只用中性机制描述，刻意不含原著人物/蛊虫/杀招/势力/章节名/引文；
 * 单测断言五段齐全且不含专名。数值引用一律取 GU_JU_PEI_ZHI 既有常量。
 */
export const GU_JU_JIAO_XUE_WEN_AN: Record<
  GuJuJiaoXueDuan,
  { biaoTi: string; zhengWen: string }
> = {
  kaiJuQuShe: {
    biaoTi: "开局取舍",
    zhengWen:
      "三只蛊各有食性，一份食料只对得上一种。先看粮够谁吃，再决定这一旬采哪种食性；粮不够就集中喂一只，别把粮摊到全都饿。",
  },
  jieLueJieChou: {
    biaoTi: "劫掠结仇",
    zhengWen:
      "劫掠得粮多，但必遇一战。打赢才有这一口，打输要付代价——这是用风险换粮，不是白拿。",
  },
  yaEHuanBaoFa: {
    biaoTi: "压饿换爆发",
    zhengWen: `蛊饿到 ${GU_JU_PEI_ZHI.SHA_ZHAO_YA_E_BAO_SHI_MEN} 以下，催动与杀招更易反噬；饿到 ${GU_JU_PEI_ZHI.BIN_E_BAO_SHI_MEN} 以下伤害会涨，但成功率骤降、失败反噬更重。饿是筹码，不是免费加成。`,
  },
  qiYangZhiSun: {
    biaoTi: "弃养止损",
    zhengWen:
      "蛊饿到 0 先进入濒死：本旬不可出战，喂回可救；下一旬仍是 0 才陨落。粮不够时，先救还能打的，别把粮摊给救不回的。",
  },
  huiSuJia: {
    biaoTi: "回溯代价",
    zhengWen: `气血耗尽会回到本旬开头，但每只蛊各掉 ${GU_JU_PEI_ZHI.HUI_SU_DIAO_BAO_SHI} 饱食，还可能留下道伤。回溯次数有限，它是换一次重来的机会，不是免死。`,
  },
};
