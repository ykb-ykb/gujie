"use client";

import { create } from "zustand";
import type {
  XiuShi,
  XiangHuoGongFeng,
  BaoHuangTianItem,
  BaoHuangTianOrder,
  BaoHuangTianQiuGou,
  BaoHuangTianShangPinLeiXing,
  ChouHenDuiXiang,
  HuoBiLeiXing,
  FaBuRenWu,
  ChiLingDengJi,
  BeiBaoCaiLiao,
} from "@/types";
import {
  XianYuanDengJi,
  ZiZhiDengJi,
  BAO_HUANG_TIAN_CHENG_JIAO_SHUI_LV,
  BAO_HUANG_TIAN_XU_JIA_QING_BAO,
  BAO_HUANG_TIAN_SHANG_JIA_FEI_LV,
  generateChuJiaZheDaiHao,
} from "@/types";
import { qiuGouList, getShiLiById, getShiLiByMingCheng, guChongList, shangPinList, getCaiLiaoById, chiLingList, shaZhaoList, chuanChengList } from "@/data/mock";
import { getGuDouDuiShou } from "@/data/mock/guDouData";
import { jieSuanGuDouShengLiGuiZe } from "@/lib/guDouJiangLi";
import {
  jiSuanGuDouShengLiChiLingPatch,
  jiSuanJieQuChiLingPatch,
  panDuanChiLingKeTiJiao,
} from "@/lib/chiLingZhanDou";
import { jiSuanHeLianXiaoHao } from "@/lib/heLian";
import { gouMaiFanGuGuiZe } from "@/lib/fanJingFangShi";
import { jianChaKongQiaoRongNa, jianChaKeHuoDeXianGu } from "@/lib/kongQiaoRongLiang";
import {
  chuanChengXianZhiTiShi,
  keJinRuChuanCheng,
} from "@/lib/chuanChengXianZhi";
import {
  JING_JIE_BU_ZU_JIE_YUAN_TI_SHI,
  MO_DAO_JIA_RU_JING_GAO,
  SHENG_WANG_BU_ZU_TI_SHI,
  DI_YU_BU_FU_TI_SHI,
} from "@/data/mock/shiLiData";
import {
  jiaoYanJieQuChiLing,
  jiSuanFaBuFeiYong,
  jiaoYanFaBuDengJi,
  jieXiHuoBiBaoChou,
} from "@/lib/renWuGuiZe";
import { SHI_JUE_TI_KONG_QIAO_YA_LI, SHI_JUE_TI_JI_CHU_YA_LI } from "@/types/jingJieTuPo";
import type { ChiYouGuChong, GuChongZhuangTai } from "@/types/guChong";
import {
  jianCeDaoHenHuChi,
  jianCeLiuPaiZuHuChi,
  jiSuanDaoHenChongTuJianYi,
  jianCeBaoTiFengXian,
  getHuChiLiuPaiList,
} from "@/types/liuPai";
import type { DaoHenHuChiDui } from "@/types/liuPai";
import { readCurrentDaoHao, updateXiuShiData, updateGongXunData } from "@/lib/userStorage";
import { formatNianYue, jiSuanShiJieJieSuan } from "@/lib/shiJieShiJian";
import { getNengLiangShangXian, getNengLiangYuLiang } from "@/constants/zhenYuan";
import {
  getDuJiePeiZhi,
  jiSuanYingJieChengGongLv,
  type YingJieJieGuo,
} from "@/lib/duJieGuiZe";
import { LU_XIAN_BY_ID, tuiYanLianGuFangDaiJia } from "@/lib/lianGuFanCha";
import { tuiYanShaZhaoDaiJia } from "@/lib/shaZhaoTuiYan";
import {
  duQuKongQiaoFengXian,
  duQuKongQiaoYaLi,
  getKongQiaoFengXianWenAn,
  jiSuanKongQiaoHuanJie,
  jieSuanDangQianKongQiaoFengXian,
  shiFouShiJueTiFanJing,
  tuiJinKongQiaoYaLi,
  type KongQiaoHuanJieFangShi,
} from "@/lib/kongQiaoYaLi";
import {
  duQuXianQiaoYaLi,
  HUAN_JIE_JIAN_YA,
  HUAN_JIE_XIAO_HAO_XIAN_YUAN,
  shiFouShiJueTiXianJing,
  tuiJinXianQiaoYaLi,
  YING_JIE_CHENG_GONG_JIAN_YA,
  YING_JIE_SHI_BAI_ZENG_YA,
} from "@/lib/xianQiaoYaLi";
import { daZuoXiuXingGuiZe } from "@/lib/xiuXing";
import { shiYongGuChongGuiZe } from "@/lib/shiYongGuChong";

/** 退还货币（服务端复验未过时归还本地预扣的托管款/费用） */
function tuHuanHuoBi(huoBi: HuoBiLeiXing, shuLiang: number): void {
  if (!Number.isFinite(shuLiang) || shuLiang <= 0) return;
  useXiuShiStore.setState((state) => ({
    xiuShi:
      huoBi === "仙元石"
        ? { ...state.xiuShi, xianYuanShi: state.xiuShi.xianYuanShi + shuLiang }
        : { ...state.xiuShi, yuanShi: state.xiuShi.yuanShi + shuLiang },
  }));
}

/**
 * 云存档同步已统一收敛到 <CunDangTongBu /> 组件（src/components/CunDangTongBu.tsx），
 * 这里仅保留本地 users 表回写，避免 store 与组件两条通道重复 PUT /api/cun-dang。
 */

/** 功勋等级阶梯：新晋 → 正式 → 精英 → 核心 → 高层 → 元老 */
export function jiSuanGongXunDengJi(zhi: number): string {
  if (zhi >= 10000) return "元老";
  if (zhi >= 5000) return "高层";
  if (zhi >= 2000) return "核心";
  if (zhi >= 500) return "精英";
  if (zhi >= 100) return "正式";
  return "新晋";
}

/** 唯一仙蛊是否已被本人持有：仙窍与空窍都查，兼容旧档把仙蛊误存进凡蛊栏 */
function yiChiYouWeiYiXianGu(
  xiuShi: { kongQiaoFanGu: ChiYouGuChong[]; xianQiaoXianGu: ChiYouGuChong[] },
  guChongId: string
): boolean {
  const weiSi = (g: ChiYouGuChong) =>
    g.guChongId === guChongId && g.zhuangTai !== "陨落";
  return xiuShi.xianQiaoXianGu.some(weiSi) || xiuShi.kongQiaoFanGu.some(weiSi);
}

/** 完成天道敕令可获功勋：杂役 10 / 悬赏 50 / 杀局 200 */
const GONG_XUN_JIANG_LI: Record<string, number> = {
  凡道杂役: 10,
  仙道悬赏: 50,
  生死杀局: 200,
};

/** 辅修流派数量上限（正常主修一门、辅修一门） */
export const FU_XIU_SHANG_XIAN = 1;

/**
 * 修士状态 Store
 * 管理当前登录修士的核心数据
 */

interface XiuShiState {
  xiuShi: XiuShi;
  /** 更新修士数据 */
  setXiuShi: (xiuShi: XiuShi) => void;
  /** 更新部分字段 */
  updateXiuShi: (partial: Partial<XiuShi>) => void;
  /** 消耗仙元 */
  consumeXianYuan: (amount: number) => boolean;
  /** 增加仙元石 */
  addXianYuanShi: (amount: number) => void;
  /** 接取敕令（复核专属势力、持有上限、境界差距与散修限制） */
  acceptChiLing: (
    chiLingId: string,
    tuiJianJingJie: string,
    fengXianDengJi: string,
  ) => { ok: boolean; msg: string };
  /** 放弃敕令 */
  fangQiChiLing: (chiLingId: string) => void;
  /** 完成敕令（复核势力并结算货币、势力声望或天庭功勋） */
  wanChengChiLing: (chiLingId: string) => { ok: boolean; msg: string };

  // ===== 出生区域 =====
  /** 出生区域名称（如"南疆"） */
  chuShengQuYu: string;
  /** 是否已确认出生点 */
  chuShengQueRen: boolean;
  /** 设置出生区域 */
  setChuShengQuYu: (quYu: string) => void;
  /** 确认出生点 */
  confirmChuSheng: () => void;

  // ===== 认知状态 =====
  /** 认知状态 */
  renZhiZhuangTai: string;
  /** 设置认知状态 */
  setRenZhiZhuangTai: (zhuangTai: string) => void;

  // ===== 福地遗民 =====
  /** 是否为福地遗民开局 */
  fuDiYiMin: boolean;
  /** 福地名称（福地遗民开局时显示于底部导航首 Tab） */
  fuDiMingCheng: string;
  /** 设置福地遗民状态 */
  setFuDiYiMin: (value: boolean) => void;
  /** 设置福地名称 */
  setFuDiMingCheng: (mingCheng: string) => void;

  // ===== 空窍压力（十绝体凡境，数值均为游戏化补全） =====
  /** 是否显示风险警告弹窗（仅临时 UI 状态） */
  baoTiJingGao: boolean;
  /** 单项更新空窍压力并自动结算最高风险 */
  updateKongQiaoYaLi: (delta: number) => { ok: boolean; msg: string };
  /** 按实际年/月逐项更新压力，保留全部风险事件 */
  tuiJinKongQiaoYaLi: (deltas: number[]) => { ok: boolean; msg: string };
  /** 使用现有资源原子扣费并缓解压力 */
  huanJieKongQiaoYaLi: (
    fangShi: KongQiaoHuanJieFangShi
  ) => { ok: boolean; msg: string };
  /** 触发爆体警告弹窗 */
  chuFaBaoTiJingGao: () => void;
  /** 关闭爆体警告 */
  guanBiBaoTiJingGao: () => void;
  /** 升仙时重置凡境空窍压力 */
  chongZhiKongQiaoYaLi: () => void;
  /** 获取真元恢复倍率（十绝体2倍） */
  getZhenYuanHuiFuBeiLv: () => number;
  /** 获取十绝体当前境界基础压力（游戏化补全） */
  getJiChuYaLi: () => number;
  /** 境界突破时重新计算十绝体基础压力 */
  gengXinJiChuYaLi: () => void;
  /** 手动结算当前风险；同状态重复调用不重复扣减 */
  chuFaZouHuoRuMo: () => { ok: boolean; msg: string };
  /** 打坐修行一轮：凡境 1-5 推进小境界（游戏化补全）；单次结算时间/压力/进度/真元 */
  daZuoXiuXing: (yongZhenYuan?: boolean) => { ok: boolean; msg: string };
  /** 仙窍吐纳：六转以上蛊仙以元石温养仙窍、恢复仙元（游戏化补全） */
  xianQiaoTuNa: () => { ok: boolean; msg: string };
  /** 静心压制：六转以上十绝体消耗仙元降低仙窍压力（游戏化补全） */
  huanJieXianQiaoYaLi: () => { ok: boolean; msg: string };

  // ===== 天庭功勋 =====
  /** 天庭功勋值 */
  gongXunZhi: number;
  /** 功勋等级 */
  gongXunDengJi: string;
  /** 更新功勋值并自动计算等级 */
  updateGongXun: (delta: number) => void;
  /** 从存档恢复功勋（登录 / 初始化时调用） */
  setGongXun: (zhi: number) => void;

  // ===== 蛊界时间 =====
  /**
   * 蛊界时间结算：现实 1 天 = 蛊界 1 年。
   * 把上次结算以来掠过的整年从寿元中扣除，并推进结算时间。
   * @returns 本次扣掉的年数（0 表示未满一年）
   */
  jieSuanShiJieNian: () => number;
  /** 主动快进蛊界时间，扣等量寿元并推进灾劫倒计时 */
  kuaiJinShiJieNian: (
    nian: number
  ) => { ok: boolean; msg: string; shiJiNian?: number };
  /**
   * 以月为单位主动快进蛊界时间。
   * 蛊仙同步推进灾劫倒计时，低境界只推进蛊界历；
   * 寿元累计满十二个月才扣一年，至少保留一年。
   */
  kuaiJinShiJieYue: (
    yue: number
  ) => { ok: boolean; msg: string; shiJiYue?: number };

  // ===== 真元 / 仙元 =====
  /** 消耗真元（蛊斗催蛊等），真元不足返回 false 且不扣 */
  xiaoHaoZhenYuan: (shuLiang: number) => boolean;
  /** 恢复真元（不超过当前境界上限） */
  huiFuZhenYuan: (shuLiang: number) => void;
  /** 主动应劫：倒计时归零后消耗仙元并同步结算成败 */
  yingJie: () => YingJieJieGuo;

  // ===== 道主 =====
  /** 作为道主的流派 */
  daoZhuLiuPai: string | null;
  /** 设置道主流派 */
  setDaoZhuLiuPai: (liuPai: string | null) => void;

  // ===== 已破解传承 =====
  /** 已破解的传承ID列表 */
  yiPoJieChuanCheng: string[];
  /** 添加已破解传承 */
  addPoJieChuanCheng: (chuanChengId: string) => void;
  /**
   * 领取传承真传：标记传承已破解，并把其中记载的炼蛊方、杀招直接授予。
   * 已得者不重复授予。
   */
  lingQuChuanChengJiangLi: (chuanChengId: string) => {
    ok: boolean;
    msg: string;
    jiangLi: string[];
  };

  // ===== 炼蛊方与杀招（未得者不可见） =====
  /** 推演炼蛊方：校验货币后记入已得清单 */
  tuiYanLianGuFang: (luId: string) => { ok: boolean; msg: string };
  /** 推演杀招：校验货币后记入已悟清单 */
  tuiYanShaZhao: (shaZhaoId: string) => { ok: boolean; msg: string };

  // ===== 颁布任务 =====
  /** 我颁布的任务ID列表 */
  faBuRenWuList: string[];
  /** 添加颁布的任务 */
  addFaBuRenWu: (renWuId: string) => void;
  /** 我颁布的任务完整记录（时间倒序） */
  woFaBuRenWuList: FaBuRenWu[];
  /** 颁布任务：校验风险等级，扣除报酬托管与手续费，写入记录（API-first，NO_DB 回落本地） */
  faBuRenWu: (canShu: {
    biaoTi: string;
    miaoShu: string;
    muBiaoQuYu: string;
    fengXianDengJi: ChiLingDengJi;
    youXiaoQi: string;
    xianDingJingJie?: string;
    niMing: boolean;
    fuYan?: string;
    baoChouShuLiang: number;
    huoBiLeiXing: HuoBiLeiXing;
  }) => Promise<{ ok: boolean; msg: string }>;

  // ===== 天意香火 =====
  /** 我的香火供奉记录（时间倒序） */
  xiangHuoGongFengJiLu: XiangHuoGongFeng[];
  /** 添加供奉记录，同时累加愿力、刷新称号与累计供奉金额 */
  addXiangHuoGongFeng: (jiLu: XiangHuoGongFeng) => void;
  /** 消耗香火愿力（愿力不足返回 false） */
  xiaoHaoYuanLi: (haoFei: number, key?: string) => boolean;

  // ===== 宝黄天（第七号强制覆盖包） =====
  /** 宝黄天全局匿名代号（在仙籍中设置一次，全局固定；null 表示按境界自动生成） */
  baoHuangTianNiMingDaiHao: string | null;
  /** 设置/清除宝黄天匿名代号 */
  setBaoHuangTianNiMingDaiHao: (daiHao: string | null) => void;
  /** 我的宝黄天出价记录：商品ID → 我的出价 */
  baoHuangTianChuJiaJiLu: Record<string, number>;
  /** 我的宝黄天冻结资金：商品ID → 已冻结金额（出价即冻结，防止一份钱押全场） */
  baoHuangTianDongJieJiLu: Record<string, number>;
  /** 宝黄天成交订单（时间倒序） */
  baoHuangTianOrders: BaoHuangTianOrder[];
  /** 我已购得的宝黄天商品ID */
  baoHuangTianYiGouMai: string[];
  /** 求购信息列表（含我发布的） */
  baoHuangTianQiuGouList: BaoHuangTianQiuGou[];
  /** 我的宝黄天出价代号（自定义优先，否则按境界生成） */
  getBaoHuangTianDaiHao: () => string;
  /** 消耗指定货币（不足返回 false） */
  consumeHuoBi: (huoBi: HuoBiLeiXing, amount: number) => boolean;
  /** 宝黄天出价：校验货币上限，记录最高出价者代号（API-first，服务端冻结为准） */
  baoHuangTianChuJia: (
    item: BaoHuangTianItem,
    chuJia: number,
  ) => Promise<{ ok: boolean; msg: string }>;
  /** 宝黄天成交结算：扣款、5%抽成、发放商品、恩怨录联动（API-first 幂等结拍） */
  baoHuangTianChengJiao: (
    item: BaoHuangTianItem,
    chengJiaoJia: number,
  ) => Promise<{ ok: boolean; msg: string }>;
  /** 发布求购（托管标价） */
  faBuBaoHuangTianQiuGou: (qiuGou: {
    mingCheng: string;
    leiXing: BaoHuangTianItem["leiXing"];
    biaoJia: number;
    huoBiLeiXing: HuoBiLeiXing;
  }) => { ok: boolean; msg: string };
  /** 撤销求购（退还托管） */
  cheXiaoBaoHuangTianQiuGou: (qiuGouId: string) => { ok: boolean; msg: string };
  /** 我上架的商品列表 */
  woShangJiaList: BaoHuangTianItem[];
  /** 上架物品：收取 1% 上架费，商品进入拍卖列表（API-first，NO_DB 回落本地） */
  baoHuangTianShangJia: (shangPin: {
    mingCheng: string;
    leiXing: BaoHuangTianShangPinLeiXing;
    miaoShu: string;
    qiPaiJia: number;
    huoBiLeiXing: HuoBiLeiXing;
    daoJiShi: number;
  }) => Promise<{ ok: boolean; msg: string }>;
  /** 举报虚假情报（扣除信誉值） */
  juBaoXuJiaQingBao: () => { ok: boolean; msg: string };
  /** 获取当前宝黄天成交税率（势力联动：正道5%/魔道10%/散修5%） */
  getBaoHuangTianShuiLv: () => number;

  // ===== 势力结缘系统 =====
  /** 校验是否可以结缘某势力 */
  jiaoYanJieYuan: (shiLiId: string) => {
    ok: boolean;
    msg: string;
    moDaoJingGao?: boolean;
  };
  /** 正式结缘势力 */
  jieYuanShiLi: (shiLiId: string) => { ok: boolean; msg: string };
  /** 退出势力（叛出师门） */
  tuiChuShiLi: () => { ok: boolean; msg: string };
  /** 增加声望 */
  zengJiaShengWang: (shuLiang: number) => void;
  /** 减少声望 */
  jianShaoShengWang: (shuLiang: number) => void;

  // ===== 蛊虫喂养系统 =====
  /** 喂养单只蛊虫（消耗食物，恢复饱食度） */
  weiYangGuChong: (guChongId: string, shiFouXianGu: boolean) => { ok: boolean; msg: string };
  /** 批量喂养所有凡蛊 */
  piLiangWeiYangFanGu: () => { ok: boolean; msg: string; chengGongShu: number };
  /** 更新所有蛊虫饱食度（随时间流逝自然衰减） */
  shuaiJianBaoShiDu: (diaoJianLiang: number) => { jiEZhi: number; fanShiZhi: number; yunLuoZhi: number };
  /** 设定本命蛊（唯一，与宿主性命相连） */
  sheDingBenMingGu: (guChongId: string, shiFouXianGu: boolean) => { ok: boolean; msg: string };
  /** 检查蛊虫是否可催动（饱食度足够、非陨落状态） */
  jianChaKeCuiDong: (guChongId: string) => { keCuiDong: boolean; yuanYin?: string };

  // ===== 蛊虫系统（仙蛊唯一性约束） =====
  /** 凡境坊市定向购蛊：单次校验、单次写入，失败不写 */
  gouMaiFanGu: (guChongId: string) => { ok: boolean; msg: string };
  /** 蛊斗胜利：完整奖励单次原子写入 */
  jieSuanGuDouShengLi: (duiShouId: string) => {
    ok: boolean;
    msg: string;
    jiangLi: string[];
    shiShouTong: boolean;
  };
  /** 获得蛊虫：仙蛊唯一性校验，若唯一仙蛊已被持有则禁止获取 */
  huoDeGuChong: (guChongId: string) => { ok: boolean; msg: string };
  /** 合炼蛊虫：校验蛊材持有、消耗蛊材、仙蛊唯一性校验；掷骰判定成败，失败亦耗蛊材 */
  heLianGuChong: (
    muBiaoGuChongId: string,
    yuanGuChongIds: string[],
    leiXing?: "heLian" | "shengLian",
  ) => { ok: boolean; msg: string; chengGong?: boolean; chengGongLv?: number };
  /** 催动消耗蛊：一次性消耗并生效，失败不写 */
  shiYongGuChong: (guChongId: string) => { ok: boolean; msg: string };
  /** 每日签到：连签有加成，第七日额外奖励；断签重置为一日 */
  qianDao: () => { ok: boolean; msg: string; lianXuTianShu?: number };

  // ===== 背包材料系统 =====
  /** 添加材料到背包 */
  addCaiLiao: (caiLiaoId: string, shuLiang?: number) => { ok: boolean; msg: string };
  /** 从背包移除材料 */
  removeCaiLiao: (caiLiaoId: string, shuLiang?: number) => { ok: boolean; msg: string };

  // ===== 道痕互斥法则 =====
  /**
   * 道痕互斥校验
   * 检测当前修士的主修+辅修流派中是否存在互斥关系
   * 返回所有冲突对及详情
   */
  daoHenHuChiJianYan: () => {
    youChongTu: boolean;
    chongTuList: DaoHenHuChiDui[];
    zuiGaoDengJi: "qing" | "zhong" | "zhongDu" | null;
    baoTiFengXian: boolean;
    baoTiShuoMing: string;
  };
  /**
   * 设置主修流派（带互斥校验）
   * 若新主修与任一辅修流派存在中/重度冲突，则拒绝并返回原因
   */
  sheZhiZhuXiuLiuPai: (liuPai: string) => { ok: boolean; msg: string };
  /**
   * 添加辅修流派（带互斥校验）
   * 若新辅修与主修或其他辅修存在中/重度冲突，则拒绝并返回原因
   * 轻度冲突允许，但会降低突破成功率
   */
  tianJiaFuXiuLiuPai: (liuPai: string) => { ok: boolean; msg: string; jingGao?: string };
  /**
   * 移除辅修流派
   */
  yiChuFuXiuLiuPai: (liuPai: string) => { ok: boolean; msg: string };
  /**
   * 增加道痕（带互斥校验）
   * 若新增道痕流派与已有道痕存在重度冲突且超过阈值，有爆体风险
   */
  zengJiaDaoHen: (
    liuPai: string,
    shuLiang: number
  ) => { ok: boolean; msg: string; baoTi?: boolean };
  /**
   * 获取道痕冲突导致的突破成功率减益系数
   */
  getDaoHenChongTuJianYi: () => number;
}

export const selectKongQiaoYaLi = (state: XiuShiState): number =>
  duQuKongQiaoYaLi(state.xiuShi);
export const selectFengXian = (state: XiuShiState) =>
  duQuKongQiaoFengXian(state.xiuShi);
export const selectZouHuoRuMo = (state: XiuShiState): boolean =>
  selectFengXian(state) !== "无";
export const selectYiBaoTi = (state: XiuShiState): boolean =>
  selectFengXian(state) === "爆体";

/** 默认修士数据（一转初阶凡境修士，散修，南疆青茅山） */
const defaultXiuShi: XiuShi = {
  xianJiBianHao: "NJ-LD-047291",
  mingCheng: "无名散修",
  chuShen: "散修",
  suoShuShiLi: "散修联盟",
  zhuanShu: 1,
  xiaoJingJie: "初阶",
  ziZhi: ZiZhiDengJi.YI_DENG,
  shiJueTi: "无",
  zhuXiuLiuPai: "力道",
  fuXiuLiuPai: [],
  xianYuanShi: 0,
  yuanShi: 10,
  shouYuanShengYu: 100,
  dangQianWeiZhi: "南疆 · 青茅山",
  zhuangTai: "待命",
  shengWangZhi: 0,
  kongQiaoFanGu: [],
  xianQiaoXianGu: [],
  daoHenLieBiao: [],
  chouHenLieBiao: [],
  zaiBanChiLing: [],
  xiangHuoYuanLi: 0,
  xiangHuoChengHao: "无",
  leiJiGongFengJinE: 0,
  qiYun: 50,
  qiYunShangXian: 100,
  beiBao: [],
  yiZhiLianGuFang: [],
  yiZhiShaZhao: [],
};

export const useXiuShiStore = create<XiuShiState>((set, get) => ({
  xiuShi: defaultXiuShi,

  setXiuShi: (xiuShi) => set({ xiuShi }),

  updateXiuShi: (partial) =>
    set((state) => {
      const nextXiuShi = { ...state.xiuShi, ...partial };
      // 十绝体：气运上限强制为0，气运值也为0
      if (nextXiuShi.shiJueTi !== "无") {
        nextXiuShi.qiYunShangXian = 0;
        nextXiuShi.qiYun = 0;
      }
      return { xiuShi: nextXiuShi };
    }),

  consumeXianYuan: (amount) => {
    if (!Number.isFinite(amount) || !Number.isInteger(amount) || amount <= 0) {
      return false;
    }
    let ok = false;
    set((state) => {
      if (state.xiuShi.xianYuanShi < amount) return state;
      ok = true;
      return {
        xiuShi: { ...state.xiuShi, xianYuanShi: state.xiuShi.xianYuanShi - amount },
      };
    });
    return ok;
  },

  addXianYuanShi: (amount) => {
    if (!Number.isFinite(amount) || !Number.isInteger(amount)) return;
    set((state) => ({
      xiuShi: { ...state.xiuShi, xianYuanShi: state.xiuShi.xianYuanShi + amount },
    }));
  },

  acceptChiLing: (chiLingId, tuiJianJingJie, fengXianDengJi) => {
    const { xiuShi } = get();
    if (xiuShi.zaiBanChiLing.includes(chiLingId)) {
      return { ok: false, msg: "此敕令已在办理之中。" };
    }
    if ((xiuShi.yiWanChengChiLing ?? []).includes(chiLingId)) {
      return { ok: false, msg: "此敕令已结算完成，不可重复接取。" };
    }
    const chiLing = chiLingList.find((c) => c.id === chiLingId);
    const dangQianShiLi = getShiLiByMingCheng(xiuShi.suoShuShiLi);
    // 散修限制按当前所属判断，出身散修但已结缘者享有宗门庇护
    const shiFouSanXiu =
      !dangQianShiLi ||
      dangQianShiLi.jieYuan?.sanXiuShiLi === true ||
      xiuShi.suoShuShiLi.includes("散修");
    // UI 预校验之外，在状态层复核专属势力、持有上限、境界与散修限制
    const jieGuo = jiaoYanJieQuChiLing({
      tuiJianJingJie: chiLing?.tuiJianJingJie ?? tuiJianJingJie,
      dangQianZhuanShu: xiuShi.zhuanShu,
      zaiBanShu: xiuShi.zaiBanChiLing.length,
      fengXianDengJi: chiLing?.fengXianDengJi ?? fengXianDengJi,
      shiFouSanXiu,
      xianDingShiLiId: chiLing?.xianDingShiLi,
      dangQianShiLiId: dangQianShiLi?.id,
    });
    if (!jieGuo.tongGuo) {
      return { ok: false, msg: jieGuo.cuoWu ?? "接取受限。" };
    }
    set((state) => {
      // 以战养道：接取后重置该敕令胜场计数（游戏化补全；旧档缺字段按 0 起步）
      const jieQuPatch = jiSuanJieQuChiLingPatch(state.xiuShi, chiLingId);
      return {
        xiuShi: {
          ...state.xiuShi,
          zaiBanChiLing: [...state.xiuShi.zaiBanChiLing, chiLingId],
          zhuangTai: "执行中",
          ...jieQuPatch,
        },
      };
    });
    return { ok: true, msg: "敕令接取成功" };
  },

  fangQiChiLing: (chiLingId) =>
    set((state) => ({
      xiuShi: {
        ...state.xiuShi,
        zaiBanChiLing: state.xiuShi.zaiBanChiLing.filter((id) => id !== chiLingId),
        zhuangTai: state.xiuShi.zaiBanChiLing.length <= 1 ? "待命" : state.xiuShi.zhuangTai,
      },
    })),

  wanChengChiLing: (chiLingId) => {
    const { xiuShi } = get();
    if (!xiuShi.zaiBanChiLing.includes(chiLingId)) {
      return { ok: false, msg: "此敕令不在办理中。" };
    }
    const chiLing = chiLingList.find((c) => c.id === chiLingId);
    if (!chiLing) {
      return { ok: false, msg: "敕令数据不存在，无法结算。" };
    }

    // 退出原势力后保留放弃入口，但不得继续提交其专属任务。
    // 势力闸门先于以战养道：已退势力者即使打赢也无法提交，先告知真实原因，避免白跑一场。
    if (chiLing.xianDingShiLi) {
      const xianDingShiLi = getShiLiById(chiLing.xianDingShiLi);
      if (!xianDingShiLi || xiuShi.suoShuShiLi !== xianDingShiLi.mingCheng) {
        return {
          ok: false,
          msg: `你已退出${xianDingShiLi?.mingCheng ?? "原势力"}，不能提交其专属敕令；可选择放弃。`,
        };
      }
    }

    // 以战养道：官方敕令提交前须先在蛊斗中取胜（游戏化补全；旧档缺省按 0，引导前往蛊斗）
    const tiJiaoPanDuan = panDuanChiLingKeTiJiao(xiuShi, chiLingId);
    if (!tiJiaoPanDuan.keTiJiao) {
      return {
        ok: false,
        msg: `此敕令需先在蛊斗中取胜以战养道（当前 ${tiJiaoPanDuan.yiDa}/${tiJiaoPanDuan.menJian}），方可提交。可前往蛊斗历练。`,
      };
    }

    const shiZhuanShu = Boolean(chiLing.xianDingShiLi);
    const gongXunJiangLi = shiZhuanShu
      ? 0
      : GONG_XUN_JIANG_LI[chiLing.fengXianDengJi] ?? 10;
    const shengWangJiangLi = shiZhuanShu ? chiLing.shengWangJiangLi ?? 0 : 0;
    const huoBiBaoChou = jieXiHuoBiBaoChou(chiLing.baoChou);

    set((state) => {
      const nextZaiBan = state.xiuShi.zaiBanChiLing.filter((id) => id !== chiLingId);
      return {
        xiuShi: {
          ...state.xiuShi,
          zaiBanChiLing: nextZaiBan,
          yiWanChengChiLing: [
            ...(state.xiuShi.yiWanChengChiLing ?? []),
            chiLingId,
          ],
          zhuangTai: nextZaiBan.length === 0 ? "待命" : state.xiuShi.zhuangTai,
          yuanShi: state.xiuShi.yuanShi +
            (huoBiBaoChou?.huoBi === "元石" ? huoBiBaoChou.shuLiang : 0),
          xianYuanShi: state.xiuShi.xianYuanShi +
            (huoBiBaoChou?.huoBi === "仙元石" ? huoBiBaoChou.shuLiang : 0),
          shengWangZhi: state.xiuShi.shengWangZhi + shengWangJiangLi,
        },
      };
    });
    if (gongXunJiangLi > 0) get().updateGongXun(gongXunJiangLi);

    const jieSuanXiaoXi = ["敕令完成"];
    if (huoBiBaoChou) {
      jieSuanXiaoXi.push(`${huoBiBaoChou.huoBi} +${huoBiBaoChou.shuLiang}`);
    }
    if (shengWangJiangLi > 0) {
      jieSuanXiaoXi.push(`本势力声望 +${shengWangJiangLi}`);
    }
    if (gongXunJiangLi > 0) {
      jieSuanXiaoXi.push(`天庭功勋 +${gongXunJiangLi}`);
    }
    return { ok: true, msg: `${jieSuanXiaoXi.join("，")}。` };
  },

  // ===== 出生区域 =====
  chuShengQuYu: "南疆",
  chuShengQueRen: false,
  setChuShengQuYu: (quYu) => set({ chuShengQuYu: quYu }),
  confirmChuSheng: () => set({ chuShengQueRen: true }),

  // ===== 认知状态 =====
  renZhiZhuangTai: "通晓外界",
  setRenZhiZhuangTai: (zhuangTai) => set({ renZhiZhuangTai: zhuangTai }),

  // ===== 福地遗民 =====
  fuDiYiMin: false,
  fuDiMingCheng: "狐仙福地",
  setFuDiYiMin: (value) => set({ fuDiYiMin: value }),
  setFuDiMingCheng: (mingCheng) => set({ fuDiMingCheng: mingCheng }),

  // ===== 空窍压力（十绝体凡境，数值均为游戏化补全） =====
  baoTiJingGao: false,
  updateKongQiaoYaLi: (delta) => get().tuiJinKongQiaoYaLi([delta]),
  tuiJinKongQiaoYaLi: (deltas) => {
    const xiuShi = get().xiuShi;
    if (!shiFouShiJueTiFanJing(xiuShi)) return { ok: false, msg: "" };
    const jieGuo = tuiJinKongQiaoYaLi(xiuShi, deltas);
    if (!jieGuo.bianHua) return { ok: false, msg: "" };
    set((state) => ({
      xiuShi: jieGuo.xiuShi,
      baoTiJingGao:
        jieGuo.shiJian.length > 0 ? true : state.baoTiJingGao,
    }));
    return { ok: true, msg: getKongQiaoFengXianWenAn(jieGuo.shiJian) };
  },
  huanJieKongQiaoYaLi: (fangShi) => {
    const jieGuo = jiSuanKongQiaoHuanJie(get().xiuShi, fangShi);
    if (!jieGuo.ok || !jieGuo.bianHua) {
      return { ok: false, msg: jieGuo.msg };
    }
    set({ xiuShi: jieGuo.xiuShi });
    return { ok: true, msg: jieGuo.msg };
  },
  chuFaBaoTiJingGao: () => set({ baoTiJingGao: true }),
  guanBiBaoTiJingGao: () => set({ baoTiJingGao: false }),
  chongZhiKongQiaoYaLi: () => {
    const { xiuShi, baoTiJingGao } = get();
    if (
      xiuShi.shiJueTi === "无" ||
      ((xiuShi.kongQiaoYaLi ?? 0) === 0 &&
        (xiuShi.kongQiaoFengXianZhuangTai ?? "无") === "无")
    ) {
      if (baoTiJingGao) set({ baoTiJingGao: false });
      return;
    }
    set((state) => ({
      xiuShi: {
        ...state.xiuShi,
        kongQiaoYaLi: 0,
        kongQiaoFengXianZhuangTai: "无",
      },
      baoTiJingGao: false,
    }));
  },
  getZhenYuanHuiFuBeiLv: () => {
    const { xiuShi } = get();
    // 十绝体真元产生速度为2倍
    return xiuShi.shiJueTi !== "无" ? 2 : 1;
  },
  getJiChuYaLi: () => {
    const { xiuShi } = get();
    if (!shiFouShiJueTiFanJing(xiuShi)) return 0;
    return SHI_JUE_TI_JI_CHU_YA_LI[xiuShi.zhuanShu] ?? 0;
  },
  gengXinJiChuYaLi: () => {
    const { xiuShi, getJiChuYaLi, chongZhiKongQiaoYaLi } = get();
    if (xiuShi.shiJueTi === "无") return;
    if (xiuShi.zhuanShu >= 6) {
      chongZhiKongQiaoYaLi();
      return;
    }
    const jiChuYaLi = getJiChuYaLi();
    set((state) => ({
      xiuShi: {
        ...state.xiuShi,
        kongQiaoYaLi: jiChuYaLi,
        kongQiaoFengXianZhuangTai: "无",
      },
      baoTiJingGao: false,
    }));
  },
  chuFaZouHuoRuMo: () => {
    const xiuShi = get().xiuShi;
    if (!shiFouShiJueTiFanJing(xiuShi)) {
      return { ok: false, msg: "仅十绝体凡境有空窍压力风险。" };
    }
    if (duQuKongQiaoYaLi(xiuShi) < SHI_JUE_TI_KONG_QIAO_YA_LI.WEI_XIAN_YU_ZHI) {
      return { ok: false, msg: "空窍压力未达危险阈值，暂无走火入魔之险。" };
    }
    if (duQuKongQiaoFengXian(xiuShi) !== "无") {
      return { ok: true, msg: "本轮空窍风险已经结算，不会重复扣减。" };
    }
    const jieGuo = jieSuanDangQianKongQiaoFengXian(xiuShi);
    if (!jieGuo.bianHua) return { ok: false, msg: "当前无需结算空窍风险。" };
    set({ xiuShi: jieGuo.xiuShi, baoTiJingGao: true });
    return {
      ok: true,
      msg: `${getKongQiaoFengXianWenAn(jieGuo.shiJian)}可以元石温养或真元稳固空窍。`,
    };
  },
  daZuoXiuXing: (yongZhenYuan) => {
    const r = daZuoXiuXingGuiZe(get().xiuShi, yongZhenYuan ?? false);
    if (!r.ok) return { ok: false, msg: r.msg };
    // 单次 set：纯编排已各结算一次，禁止再调 kuaiJinShiJieYue / 压力 action 避免重复扣减
    set((state) => ({
      xiuShi: r.xiuShi,
      baoTiJingGao: r.yaLiShiJian.length > 0 ? true : state.baoTiJingGao,
    }));
    return { ok: true, msg: r.msg };
  },

  xianQiaoTuNa: () => {
    const { xiuShi } = get();
    if (xiuShi.zhuanShu < 6 || !xiuShi.xianQiaoLeiXing) {
      return { ok: false, msg: "尚未开辟仙窍，无法吐纳仙元。" };
    }
    const shangXian = getNengLiangShangXian(
      xiuShi.zhuanShu,
      xiuShi.ziZhi,
      xiuShi.kongQiaoChengShu
    );
    const dongQian = getNengLiangYuLiang(xiuShi);
    if (dongQian >= shangXian) {
      return { ok: false, msg: "仙元已满，无需吐纳。" };
    }
    const haoFei = xiuShi.zhuanShu * 5;
    if (xiuShi.yuanShi < haoFei) {
      return {
        ok: false,
        msg: `吐纳需以元石温养仙窍，需元石 × ${haoFei}，当前仅有 ${xiuShi.yuanShi}。`,
      };
    }
    const huiFu = Math.max(10, Math.round(shangXian * 0.15));
    const xinYuLiang = Math.min(shangXian, dongQian + huiFu);
    set((state) => ({
      xiuShi: {
        ...state.xiuShi,
        yuanShi: state.xiuShi.yuanShi - haoFei,
        zhenYuanYuLiang: xinYuLiang,
      },
    }));
    return {
      ok: true,
      msg: `仙窍吐纳毕：消耗元石 × ${haoFei}，仙元 +${xinYuLiang - dongQian}（${xinYuLiang}/${shangXian}）。（游戏化补全）`,
    };
  },

  huanJieXianQiaoYaLi: () => {
    const { xiuShi } = get();
    if (!shiFouShiJueTiXianJing(xiuShi)) {
      return { ok: false, msg: "仅六转以上十绝体需压制仙窍压力。" };
    }
    if (duQuXianQiaoYaLi(xiuShi) <= 0) {
      return { ok: false, msg: "仙窍压力已平复，无需压制。" };
    }
    const xianYuan = getNengLiangYuLiang(xiuShi);
    if (xianYuan < HUAN_JIE_XIAO_HAO_XIAN_YUAN) {
      return {
        ok: false,
        msg: `仙元不足，静心压制需 ${HUAN_JIE_XIAO_HAO_XIAN_YUAN} 点仙元。`,
      };
    }
    // 先按同一份输入计算减压结果，再一次性写回，避免重复结算
    const yaLiJieGuo = tuiJinXianQiaoYaLi(xiuShi, -HUAN_JIE_JIAN_YA);
    const shangXian = getNengLiangShangXian(
      xiuShi.zhuanShu,
      xiuShi.ziZhi,
      xiuShi.kongQiaoChengShu
    );
    const xinXianYuan = Math.min(
      shangXian,
      xianYuan - HUAN_JIE_XIAO_HAO_XIAN_YUAN
    );
    set({
      xiuShi: {
        ...yaLiJieGuo.xiuShi,
        zhenYuanYuLiang: xinXianYuan,
      },
    });
    return {
      ok: true,
      msg: `静心压制：消耗仙元 ${HUAN_JIE_XIAO_HAO_XIAN_YUAN} 点，仙窍压力 -${HUAN_JIE_JIAN_YA}，当前 ${duQuXianQiaoYaLi(yaLiJieGuo.xiuShi)}/100。（游戏化补全）`,
    };
  },

  // ===== 天庭功勋 =====
  gongXunZhi: 0,
  gongXunDengJi: "新晋",
  updateGongXun: (delta) =>
    set((state) => {
      const buShu = Number.isFinite(delta) ? Math.trunc(delta) : 0;
      const newZhi = Math.max(0, state.gongXunZhi + buShu);
      const dengJi = jiSuanGongXunDengJi(newZhi);
      // 功勋挂在 store 根部、不在 xiuShi 里，需单独回写存档
      const daoHao = readCurrentDaoHao();
      if (daoHao) updateGongXunData(daoHao, newZhi, dengJi);
      return { gongXunZhi: newZhi, gongXunDengJi: dengJi };
    }),
  setGongXun: (zhi) =>
    set(() => {
      const anQuan = Number.isFinite(zhi) ? Math.max(0, Math.trunc(zhi)) : 0;
      return { gongXunZhi: anQuan, gongXunDengJi: jiSuanGongXunDengJi(anQuan) };
    }),

  // ===== 蛊界时间 =====
  jieSuanShiJieNian: () => {
    let kouNian = 0;
    set((state) => {
      const xiuShi = state.xiuShi;
      const now = Date.now();
      const { nian, xinShangCiJieSuan } = jiSuanShiJieJieSuan(
        xiuShi.shouYuanZuiHouJieSuan,
        xiuShi.chuangJianShiJian,
        now
      );
      if (nian <= 0) {
        // 未满一年：仅在首次建账时补一个结算起点，避免下次重复从建号日算起
        if (!xiuShi.shouYuanZuiHouJieSuan) {
          return {
            xiuShi: {
              ...xiuShi,
              shouYuanZuiHouJieSuan: xinShangCiJieSuan,
              chuangJianShiJian: xiuShi.chuangJianShiJian ?? new Date(now).toISOString(),
            },
          };
        }
        return {};
      }
      kouNian = nian;
      return {
        xiuShi: {
          ...xiuShi,
          chuangJianShiJian: xiuShi.chuangJianShiJian ?? new Date(now).toISOString(),
          shouYuanShengYu: Math.max(0, xiuShi.shouYuanShengYu - nian),
          shouYuanZuiHouJieSuan: xinShangCiJieSuan,
          zaiJieDaoJiShi:
            xiuShi.zhuanShu >= 6
              ? Math.max(0, (xiuShi.zaiJieDaoJiShi ?? 0) - nian)
              : xiuShi.zaiJieDaoJiShi,
        },
      };
    });
    if (kouNian > 0) {
      get().tuiJinKongQiaoYaLi(Array(kouNian).fill(12));
    }
    return kouNian;
  },

  kuaiJinShiJieNian: (nian) => {
    const qingQiuNian = Number.isFinite(nian) ? Math.trunc(nian) : 0;
    if (qingQiuNian <= 0) {
      return { ok: false, msg: "快近年数必须大于零。" };
    }
    const jieGuo = get().kuaiJinShiJieYue(qingQiuNian * 12);
    if (!jieGuo.ok) return { ok: false, msg: jieGuo.msg };
    return { ok: true, shiJiNian: qingQiuNian, msg: jieGuo.msg };
  },

  kuaiJinShiJieYue: (yue) => {
    const qingQiuYue = Number.isFinite(yue) ? Math.trunc(yue) : 0;
    if (qingQiuYue <= 0) {
      return { ok: false, msg: "快进月数必须大于零。" };
    }

    // 先结清现实时间已经掠过的整年，再处理主动快进，避免重复扣算。
    get().jieSuanShiJieNian();
    const { xiuShi } = get();

    // 六转且开辟仙窍后才受灾劫倒计时约束；低境界只推进蛊界历。
    const shiGuXian = xiuShi.zhuanShu >= 6 && Boolean(xiuShi.xianQiaoLeiXing);
    const daoJiShiYue = shiGuXian
      ? Math.max(0, Math.round((xiuShi.zaiJieDaoJiShi ?? 0) * 12))
      : 0;
    if (shiGuXian && daoJiShiYue <= 0) {
      return { ok: false, msg: "灾劫已至，无需快进，请先应劫。" };
    }

    // 蛊仙最多快进到灾劫降临；低境界不受倒计时限制。
    const shiJiYue = shiGuXian ? Math.min(qingQiuYue, daoJiShiYue) : qingQiuYue;

    // 寿元以整年计：累计满十二个月才扣一年，且至少保留一年。
    const jiLeiYue = (xiuShi.shiJieKuaiJinYue ?? 0) + shiJiYue;
    const kouNian = Math.floor(jiLeiYue / 12);
    if (xiuShi.shouYuanShengYu - kouNian < 1) {
      return {
        ok: false,
        msg: `剩余寿元 ${xiuShi.shouYuanShengYu} 年，快进 ${shiJiYue} 个月需扣 ${kouNian} 年，须至少保留一年。`,
      };
    }

    set((state) => ({
      xiuShi: {
        ...state.xiuShi,
        shouYuanShengYu: state.xiuShi.shouYuanShengYu - kouNian,
        zaiJieDaoJiShi: shiGuXian
          ? Math.max(
              0,
              Math.round(
                ((state.xiuShi.zaiJieDaoJiShi ?? 0) - shiJiYue / 12) * 1000
              ) / 1000
            )
          : state.xiuShi.zaiJieDaoJiShi,
        shiJieKuaiJinNian: (state.xiuShi.shiJieKuaiJinNian ?? 0) + kouNian,
        shiJieKuaiJinYue: jiLeiYue % 12,
      },
    }));

    const shengYuYue = shiGuXian ? Math.max(0, daoJiShiYue - shiJiYue) : 0;
    const yaLiJieGuo = get().tuiJinKongQiaoYaLi(
      Array(shiJiYue).fill(1)
    );
    const shengYuWen = shiGuXian
      ? shengYuYue === 0
        ? "灾劫已经降临。"
        : `灾劫尚余 ${formatNianYue(shengYuYue / 12)}。`
      : "仙窍未辟，只推进蛊界历与寿元，不触发灾劫。";
    return {
      ok: true,
      shiJiYue,
      msg: `已快进 ${formatNianYue(shiJiYue / 12)}，寿元 -${kouNian} 年；${shengYuWen}${yaLiJieGuo.msg ? ` ${yaLiJieGuo.msg}` : ""}`,
    };
  },

  // ===== 真元 / 仙元 =====
  xiaoHaoZhenYuan: (shuLiang) => {
    const { xiuShi } = get();
    const haoFei = Number.isFinite(shuLiang) ? Math.trunc(shuLiang) : 0;
    if (haoFei <= 0) return false;
    const shangXian = getNengLiangShangXian(xiuShi.zhuanShu, xiuShi.ziZhi, xiuShi.kongQiaoChengShu);
    const dongQian = getNengLiangYuLiang(xiuShi);
    if (dongQian < haoFei) return false;
    set((state) => ({
      xiuShi: {
        ...state.xiuShi,
        zhenYuanYuLiang: Math.min(shangXian, dongQian - haoFei),
      },
    }));
    return true;
  },

  huiFuZhenYuan: (shuLiang) => {
    const { xiuShi } = get();
    const huiFu = Number.isFinite(shuLiang) ? Math.trunc(shuLiang) : 0;
    if (huiFu <= 0) return;
    const shangXian = getNengLiangShangXian(xiuShi.zhuanShu, xiuShi.ziZhi, xiuShi.kongQiaoChengShu);
    const dongQian = getNengLiangYuLiang(xiuShi);
    set((state) => ({
      xiuShi: {
        ...state.xiuShi,
        zhenYuanYuLiang: Math.min(shangXian, dongQian + huiFu),
      },
    }));
  },

  yingJie: () => {
    const { xiuShi } = get();
    if (xiuShi.zhuanShu < 6 || !xiuShi.xianQiaoLeiXing) {
      return { ok: false, msg: "仙窍未辟，尚不能应劫。" };
    }

    const daoJiShi = xiuShi.zaiJieDaoJiShi ?? 0;
    if (daoJiShi > 0) {
      return { ok: false, msg: `灾劫尚未降临，还需等待 ${formatNianYue(daoJiShi)}。` };
    }

    const peiZhi = getDuJiePeiZhi(xiuShi.zhuanShu);
    const xianYuanYuLiang = getNengLiangYuLiang(xiuShi);
    if (xianYuanYuLiang < peiZhi.xianYuanXiaoHao) {
      return {
        ok: false,
        msg: `仙元不足，应劫需 ${peiZhi.xianYuanXiaoHao}，当前仅有 ${xianYuanYuLiang}。`,
      };
    }

    const zhuXiuDaoHen =
      xiuShi.daoHenLieBiao.find((d) => d.leiXing === xiuShi.zhuXiuLiuPai)?.shuLiang ?? 0;
    const chengGongLv = jiSuanYingJieChengGongLv(xiuShi.zhuanShu, zhuXiuDaoHen);
    const chengGong = Math.random() < chengGongLv / 100;

    // 先扣仙元并写入新倒计时，连点或重复调用也无法重复结算同一场灾劫。
    if (!get().xiaoHaoZhenYuan(peiZhi.xianYuanXiaoHao)) {
      return { ok: false, msg: "仙元余量发生变化，请重新查看后再应劫。" };
    }

    if (chengGong) {
      set((state) => {
        // 劫雷洗炼仙窍：六转以上十绝体压力回落（游戏化补全）
        const yaLiJieGuo = tuiJinXianQiaoYaLi(
          state.xiuShi,
          -YING_JIE_CHENG_GONG_JIAN_YA
        );
        return {
          xiuShi: {
            ...yaLiJieGuo.xiuShi,
            zaiJieDaoJiShi: peiZhi.zhouQiNian,
            duJieCiShu: (state.xiuShi.duJieCiShu ?? 0) + 1,
          },
        };
      });
      const daoHenJieGuo = get().zengJiaDaoHen(
        xiuShi.zhuXiuLiuPai,
        peiZhi.daoHenJiangLi
      );
      return {
        ok: true,
        chengGong: true,
        msg: daoHenJieGuo.msg,
        zaiJieLeiXing: peiZhi.leiXing,
        xianYuanXiaoHao: peiZhi.xianYuanXiaoHao,
        chengGongLv,
        daoHenBianHua: peiZhi.daoHenJiangLi,
        baoTi: daoHenJieGuo.baoTi,
      };
    }

    let daoHenSunShi = 0;
    let yaLiSuoShuiTiShi = "";
    set((state) => {
      const zhuXiu = state.xiuShi.daoHenLieBiao.find(
        (d) => d.leiXing === state.xiuShi.zhuXiuLiuPai
      );
      const dangQian = zhuXiu?.shuLiang ?? 0;
      daoHenSunShi =
        dangQian > 0
          ? Math.max(1, Math.floor(dangQian * peiZhi.shiBaiDaoHenSunShiBiLi))
          : 0;
      // 应劫失败仙窍受创：六转以上十绝体压力上升，登顶则仙窍缩水（游戏化补全）
      const yaLiJieGuo = tuiJinXianQiaoYaLi(
        {
          ...state.xiuShi,
          zaiJieDaoJiShi: peiZhi.zhouQiNian,
          daoHenLieBiao: state.xiuShi.daoHenLieBiao.map((d) =>
            d.leiXing === state.xiuShi.zhuXiuLiuPai
              ? { ...d, shuLiang: Math.max(0, d.shuLiang - daoHenSunShi) }
              : d
          ),
        },
        YING_JIE_SHI_BAI_ZENG_YA
      );
      if (yaLiJieGuo.suoShui) {
        yaLiSuoShuiTiShi = ` ${yaLiJieGuo.msg}`;
      }
      return { xiuShi: yaLiJieGuo.xiuShi };
    });

    return {
      ok: true,
      chengGong: false,
      msg: `${
        daoHenSunShi > 0
          ? `仙窍受创，主修道痕损毁 ${daoHenSunShi} 道。`
          : "仙窍受创，所幸主修道痕尚浅，未再折损。"
      }${yaLiSuoShuiTiShi}`,
      zaiJieLeiXing: peiZhi.leiXing,
      xianYuanXiaoHao: peiZhi.xianYuanXiaoHao,
      chengGongLv,
      daoHenBianHua: -daoHenSunShi,
    };
  },

  // ===== 道主 =====
  daoZhuLiuPai: null,
  setDaoZhuLiuPai: (liuPai) => set({ daoZhuLiuPai: liuPai }),

  // ===== 已破解传承 =====
  yiPoJieChuanCheng: [],
  addPoJieChuanCheng: (chuanChengId) =>
    set((state) => {
      if (state.yiPoJieChuanCheng.includes(chuanChengId)) return state;
      return { yiPoJieChuanCheng: [...state.yiPoJieChuanCheng, chuanChengId] };
    }),

  lingQuChuanChengJiangLi: (chuanChengId) => {
    const chuanCheng = chuanChengList.find((c) => c.id === chuanChengId);
    if (!chuanCheng) {
      return { ok: false, msg: "世间并无此传承。", jiangLi: [] };
    }

    const xiuShi = get().xiuShi;
    if (!keJinRuChuanCheng(chuanCheng, xiuShi)) {
      return {
        ok: false,
        msg: chuanChengXianZhiTiShi(chuanCheng),
        jiangLi: [],
      };
    }
    const yiFang = new Set(xiuShi.yiZhiLianGuFang ?? []);
    const yiZhao = new Set(xiuShi.yiZhiShaZhao ?? []);
    const xinFang: string[] = [];
    const xinZhao: string[] = [];
    const jiangLi: string[] = [];

    for (const luId of chuanCheng.jiangLiLianGuFang ?? []) {
      const lu = LU_XIAN_BY_ID.get(luId);
      if (!lu || yiFang.has(luId)) continue;
      yiFang.add(luId);
      xinFang.push(luId);
      jiangLi.push(`炼蛊方·${lu.muBiaoMing}`);
    }
    for (const shaZhaoId of chuanCheng.jiangLiShaZhao ?? []) {
      const shaZhao = shaZhaoList.find((s) => s.id === shaZhaoId);
      if (!shaZhao || yiZhao.has(shaZhaoId)) continue;
      yiZhao.add(shaZhaoId);
      xinZhao.push(shaZhaoId);
      jiangLi.push(`杀招·${shaZhao.mingCheng}`);
    }

    set((state) => ({
      yiPoJieChuanCheng: state.yiPoJieChuanCheng.includes(chuanChengId)
        ? state.yiPoJieChuanCheng
        : [...state.yiPoJieChuanCheng, chuanChengId],
      xiuShi: {
        ...state.xiuShi,
        yiZhiLianGuFang: [
          ...(state.xiuShi.yiZhiLianGuFang ?? []),
          ...xinFang,
        ],
        yiZhiShaZhao: [...(state.xiuShi.yiZhiShaZhao ?? []), ...xinZhao],
      },
    }));

    return {
      ok: true,
      msg:
        chuanCheng.xianZhiShenFen
          ? `已承「${chuanCheng.mingCheng}」：此界之外的道，自此与你相连。`
          : jiangLi.length > 0
            ? `已得传承真传：${jiangLi.join("、")}`
            : "传承已破解，其中真传此前已尽在掌中。",
      jiangLi,
    };
  },

  tuiYanLianGuFang: (luId) => {
    const lu = LU_XIAN_BY_ID.get(luId);
    if (!lu) return { ok: false, msg: "天机之中，并无此方。" };
    if ((get().xiuShi.yiZhiLianGuFang ?? []).includes(luId)) {
      return { ok: false, msg: "此方已在掌中。" };
    }

    const daiJia = tuiYanLianGuFangDaiJia(lu);
    const xiuShi = get().xiuShi;
    const yuE = daiJia.huoBi === "元石" ? xiuShi.yuanShi : xiuShi.xianYuanShi;
    if (!Number.isFinite(yuE) || yuE < daiJia.shuLiang) {
      return {
        ok: false,
        msg: `${daiJia.huoBi}不足，推演此方需 ${daiJia.shuLiang} ${daiJia.huoBi}。`,
      };
    }

    set((state) => ({
      xiuShi: {
        ...state.xiuShi,
        yuanShi:
          daiJia.huoBi === "元石"
            ? state.xiuShi.yuanShi - daiJia.shuLiang
            : state.xiuShi.yuanShi,
        xianYuanShi:
          daiJia.huoBi === "仙元石"
            ? state.xiuShi.xianYuanShi - daiJia.shuLiang
            : state.xiuShi.xianYuanShi,
        yiZhiLianGuFang: [
          ...(state.xiuShi.yiZhiLianGuFang ?? []),
          luId,
        ],
      },
    }));
    return { ok: true, msg: `推演既成，已得「${lu.muBiaoMing}」炼方。` };
  },

  tuiYanShaZhao: (shaZhaoId) => {
    const shaZhao = shaZhaoList.find((s) => s.id === shaZhaoId);
    if (!shaZhao) return { ok: false, msg: "世间并无此招。" };
    if ((get().xiuShi.yiZhiShaZhao ?? []).includes(shaZhaoId)) {
      return { ok: false, msg: "此招已悟。" };
    }

    const daiJia = tuiYanShaZhaoDaiJia(shaZhao);
    const xiuShi = get().xiuShi;
    const yuE = daiJia.huoBi === "元石" ? xiuShi.yuanShi : xiuShi.xianYuanShi;
    if (!Number.isFinite(yuE) || yuE < daiJia.shuLiang) {
      return {
        ok: false,
        msg: `${daiJia.huoBi}不足，推演此招需 ${daiJia.shuLiang} ${daiJia.huoBi}。`,
      };
    }

    set((state) => ({
      xiuShi: {
        ...state.xiuShi,
        yuanShi:
          daiJia.huoBi === "元石"
            ? state.xiuShi.yuanShi - daiJia.shuLiang
            : state.xiuShi.yuanShi,
        xianYuanShi:
          daiJia.huoBi === "仙元石"
            ? state.xiuShi.xianYuanShi - daiJia.shuLiang
            : state.xiuShi.xianYuanShi,
        yiZhiShaZhao: [...(state.xiuShi.yiZhiShaZhao ?? []), shaZhaoId],
      },
    }));
    return { ok: true, msg: `推演既成，已悟「${shaZhao.mingCheng}」。` };
  },

  // ===== 颁布任务 =====
  faBuRenWuList: [],
  woFaBuRenWuList: [],
  addFaBuRenWu: (renWuId) =>
    set((state) => {
      if (state.faBuRenWuList.includes(renWuId)) return state;
      return { faBuRenWuList: [...state.faBuRenWuList, renWuId] };
    }),

  faBuRenWu: async (canShu) => {
    const { xiuShi } = get();
    if (!canShu.biaoTi.trim() || !canShu.miaoShu.trim()) {
      return { ok: false, msg: "任务标题与描述不得为空。" };
    }
    // 报酬必须为正整数，拒绝 NaN/小数/负数
    if (
      !Number.isFinite(canShu.baoChouShuLiang) ||
      !Number.isInteger(canShu.baoChouShuLiang) ||
      canShu.baoChouShuLiang <= 0
    ) {
      return { ok: false, msg: "报酬须为正整数。" };
    }
    // 风险等级约束（第五十一章 51.1）
    const dengJiJieGuo = jiaoYanFaBuDengJi(canShu.fengXianDengJi, xiuShi.zhuanShu);
    if (!dengJiJieGuo.tongGuo) {
      return { ok: false, msg: dengJiJieGuo.cuoWu ?? "境界不足。" };
    }
    // 报酬托管 + 手续费
    const { shouXuFei, zongJiKouChu } = jiSuanFaBuFeiYong(
      canShu.baoChouShuLiang,
      canShu.niMing,
    );
    // 本地先扣托管款（服务端复验未过则退还）
    if (!get().consumeHuoBi(canShu.huoBiLeiXing, zongJiKouChu)) {
      return { ok: false, msg: `${canShu.huoBiLeiXing}不足，无法托管报酬。` };
    }

    /** 本地模式：NO_DB / 网络失败时按原逻辑入库本地记录 */
    const benDiRuKu = (): { ok: boolean; msg: string } => {
      const renWuId = `fb-${Date.now()}`;
      const renWu: FaBuRenWu = {
        id: renWuId,
        faBuZheId: canShu.niMing ? "" : xiuShi.xianJiBianHao,
        biaoTi: canShu.biaoTi.trim(),
        miaoShu: canShu.miaoShu.trim(),
        muBiaoQuYu: canShu.muBiaoQuYu,
        fengXianDengJi: canShu.fengXianDengJi,
        baoChou: `${canShu.baoChouShuLiang}块${canShu.huoBiLeiXing}`,
        baoChouTuoGuan: true,
        youXiaoQi: canShu.youXiaoQi,
        xianDingJingJie: canShu.xianDingJingJie || undefined,
        zhuangTai: "招募中",
        jieQuZhe: [],
        niMing: canShu.niMing,
        fuYan: canShu.fuYan?.trim() || undefined,
      };
      set((state) => ({
        faBuRenWuList: [...state.faBuRenWuList, renWuId],
        woFaBuRenWuList: [renWu, ...state.woFaBuRenWuList],
      }));
      return {
        ok: true,
        msg: `敕令已颁布，托管 ${canShu.baoChouShuLiang} 块${canShu.huoBiLeiXing}，手续费 ${shouXuFei} 块${canShu.huoBiLeiXing}。`,
      };
    };

    // API-first：服务端是结算真源（行锁复验境界与余额、扣托管款）
    try {
      const xiangYing = await fetch("/api/ren-wu", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          biaoTi: canShu.biaoTi,
          miaoShu: canShu.miaoShu,
          muBiaoQuYu: canShu.muBiaoQuYu,
          fengXianDengJi: canShu.fengXianDengJi,
          baoChouShuLiang: canShu.baoChouShuLiang,
          huoBiLeiXing: canShu.huoBiLeiXing,
          niMing: canShu.niMing,
          youXiaoQi: canShu.youXiaoQi,
          xianDingJingJie: canShu.xianDingJingJie,
          fuYan: canShu.fuYan,
        }),
      });
      // 503：NO_DB，回落本地
      if (xiangYing.status === 503) return benDiRuKu();
      const shuJu = await xiangYing.json().catch(() => ({}));
      if (!xiangYing.ok) {
        // 服务端复验未过：退还本地托管款
        tuHuanHuoBi(canShu.huoBiLeiXing, zongJiKouChu);
        return { ok: false, msg: shuJu?.error ?? "颁布失败。" };
      }
      // 成功：以服务端余额对账（服务端已扣托管款），写入颁布记录
      const xinBanBen = Number(shuJu.banBen);
      if (Number.isFinite(xinBanBen)) {
        // 服务端已推进存档版本号，本地必须同步，否则下一次上云会被判为冲突
        const { useAuthStore } = await import("./authStore");
        useAuthStore.setState({ cunDangBanBen: xinBanBen });
      }
      const zhi = canShu.huoBiLeiXing === "仙元石" ? "xianYuanShi" : "yuanShi";
      set((state) => ({
        xiuShi: { ...state.xiuShi, [zhi]: Number(shuJu.xinYuE) || 0 },
        woFaBuRenWuList: [shuJu.renWu, ...state.woFaBuRenWuList],
        faBuRenWuList: [...state.faBuRenWuList, shuJu.renWu.id],
      }));
      return { ok: true, msg: shuJu.msg };
    } catch {
      return benDiRuKu();
    }
  },

  // ===== 天意香火 =====
  xiangHuoGongFengJiLu: [],
  addXiangHuoGongFeng: (jiLu) =>
    set((state) => ({
      xiangHuoGongFengJiLu: [jiLu, ...state.xiangHuoGongFengJiLu],
      xiuShi: {
        ...state.xiuShi,
        xiangHuoYuanLi: state.xiuShi.xiangHuoYuanLi + jiLu.yuanLi,
        xiangHuoChengHao: jiLu.chengHao,
        leiJiGongFengJinE: state.xiuShi.leiJiGongFengJinE + jiLu.jinE,
      },
    })),
  xiaoHaoYuanLi: (haoFei, key) => {
    if (!Number.isFinite(haoFei) || !Number.isInteger(haoFei) || haoFei <= 0) {
      return false;
    }
    let ok = false;
    set((state) => {
      if (state.xiuShi.xiangHuoYuanLi < haoFei) return state;
      const yiYou = state.xiuShi.xiangHuoJiNian ?? [];
      // 纪念项一次性兑换，已持有则不再扣愿力
      if (key && yiYou.includes(key)) return state;
      ok = true;
      return {
        xiuShi: {
          ...state.xiuShi,
          xiangHuoYuanLi: state.xiuShi.xiangHuoYuanLi - haoFei,
          xiangHuoJiNian: key ? [...yiYou, key] : yiYou,
        },
      };
    });
    return ok;
  },

  // ===== 宝黄天（第七号强制覆盖包） =====
  baoHuangTianNiMingDaiHao: null,
  setBaoHuangTianNiMingDaiHao: (daiHao) =>
    set({
      baoHuangTianNiMingDaiHao: daiHao && daiHao.trim() ? daiHao.trim() : null,
    }),

  baoHuangTianChuJiaJiLu: {},
  baoHuangTianDongJieJiLu: {},
  baoHuangTianOrders: [],
  baoHuangTianYiGouMai: [],
  baoHuangTianQiuGouList: qiuGouList,

  getBaoHuangTianDaiHao: () => {
    const { xiuShi, baoHuangTianNiMingDaiHao } = get();
    return generateChuJiaZheDaiHao(
      xiuShi.zhuanShu,
      xiuShi.zhuanShu >= 6,
      baoHuangTianNiMingDaiHao ?? undefined,
    );
  },

  consumeHuoBi: (huoBi, amount) => {
    // 金额边界：必须为正整数，拒绝 NaN/Infinity/小数/负数
    if (!Number.isFinite(amount) || !Number.isInteger(amount) || amount <= 0) {
      return false;
    }
    // 校验与扣减放在同一 updater 内，消除 TOCTOU
    let ok = false;
    set((state) => {
      const xiuShi = state.xiuShi;
      if (huoBi === "仙元石") {
        if (xiuShi.xianYuanShi < amount) return state;
        ok = true;
        return { xiuShi: { ...xiuShi, xianYuanShi: xiuShi.xianYuanShi - amount } };
      }
      if (xiuShi.yuanShi < amount) return state;
      ok = true;
      return { xiuShi: { ...xiuShi, yuanShi: xiuShi.yuanShi - amount } };
    });
    return ok;
  },

  baoHuangTianChuJia: async (item, chuJia) => {
    // 出价必须为正整数
    if (!Number.isFinite(chuJia) || !Number.isInteger(chuJia) || chuJia <= 0) {
      return { ok: false, msg: "出价须为正整数。" };
    }
    if (chuJia <= item.dangQianZuiGaoChuJia) {
      return {
        ok: false,
        msg: `出价须高于当前最高价 ${item.dangQianZuiGaoChuJia} ${item.huoBiLeiXing}`,
      };
    }
    const { xiuShi, baoHuangTianNiMingDaiHao, baoHuangTianDongJieJiLu } = get();

    /** 本地模式：NO_DB / 网络失败时按本地冻结模型出价 */
    const benDiChuJia = (): { ok: boolean; msg: string } => {
      // 可用余额 = 总额 − 已冻结总额（防止一份钱押全场）
      const dongJieZongE = Object.values(baoHuangTianDongJieJiLu).reduce((a, b) => a + b, 0);
      const zongE = item.huoBiLeiXing === "仙元石" ? xiuShi.xianYuanShi : xiuShi.yuanShi;
      const keYong = zongE - dongJieZongE;
      if (chuJia > keYong) {
        return {
          ok: false,
          msg: `出价不得超过可用${item.huoBiLeiXing}（可用 ${keYong}，含冻结 ${dongJieZongE}）`,
        };
      }
      const daiHao = generateChuJiaZheDaiHao(
        xiuShi.zhuanShu,
        xiuShi.zhuanShu >= 6,
        baoHuangTianNiMingDaiHao ?? undefined,
      );
      set((state) => ({
        baoHuangTianChuJiaJiLu: { ...state.baoHuangTianChuJiaJiLu, [item.id]: chuJia },
        baoHuangTianDongJieJiLu: { ...state.baoHuangTianDongJieJiLu, [item.id]: chuJia },
      }));
      return {
        ok: true,
        msg: `已匿名出价 ${chuJia} ${item.huoBiLeiXing}（代号：${daiHao}）`,
      };
    };

    // API-first：服务端事务冻结（FOR UPDATE 行锁 + FROZEN 账本）
    try {
      const xiangYing = await fetch("/api/auction/chu-jia", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ shangPinId: item.id, chuJia }),
      });
      // 503：NO_DB，回落本地
      if (xiangYing.status === 503) return benDiChuJia();
      const shuJu = await xiangYing.json().catch(() => ({}));
      if (!xiangYing.ok) {
        return { ok: false, msg: shuJu?.msg ?? shuJu?.error ?? "出价失败。" };
      }
      // 成功：服务端已扣冻结款，余额以服务端为准；本地不再重复冻结（避免双扣）
      const zhi = item.huoBiLeiXing === "仙元石" ? "xianYuanShi" : "yuanShi";
      set((state) => ({
        xiuShi: { ...state.xiuShi, [zhi]: Number(shuJu.xinYuE) || 0 },
        baoHuangTianChuJiaJiLu: { ...state.baoHuangTianChuJiaJiLu, [item.id]: chuJia },
      }));
      return { ok: true, msg: shuJu.msg };
    } catch {
      return benDiChuJia();
    }
  },

  baoHuangTianChengJiao: async (item, chengJiaoJia) => {
    // 成交价必须为正整数
    if (
      !Number.isFinite(chengJiaoJia) ||
      !Number.isInteger(chengJiaoJia) ||
      chengJiaoJia <= 0
    ) {
      return { ok: false, msg: "成交价须为正整数。" };
    }

    /** 本地模式：NO_DB / 网络失败时按本地结算 */
    const benDiChengJiao = (): { ok: boolean; msg: string } => {
      return benDiChengJiaoJieSuan(item, chengJiaoJia);
    };

    // API-first：服务端幂等结拍（条件更新抢占 OPEN → SOLD 闸门）
    try {
      const xiangYing = await fetch("/api/auction/jie-pai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ shangPinId: item.id }),
      });
      // 503：NO_DB，回落本地
      if (xiangYing.status === 503) return benDiChengJiao();
      const shuJu = await xiangYing.json().catch(() => ({}));
      if (!xiangYing.ok) {
        return { ok: false, msg: shuJu?.error ?? "结拍失败。" };
      }
      // 服务端已结算：以服务端存档为准（买家物品已入背包 / 其余人冻结已退还）
      if (typeof shuJu.woYing === "boolean") {
        try {
          const dang = await fetch("/api/cun-dang");
          if (dang.ok) {
            const j = await dang.json();
            if (j?.cunDang && typeof j.cunDang === "object") {
              set({ xiuShi: j.cunDang });
            }
          }
        } catch {
          // 存档拉取失败不阻断结拍提示
        }
        if (shuJu.woYing) {
          const order: BaoHuangTianOrder = {
            id: `bht-order-${Date.now()}`,
            maiJiaId: get().xiuShi.xianJiBianHao,
            maiJiaDaiHao: get().getBaoHuangTianDaiHao(),
            shangPinId: item.id,
            chengJiaoJia,
            chengJiaoShiJian: new Date().toLocaleString("zh-CN", { hour12: false }),
            shuiShouJinE: 0,
            shiFouYiJiaoFu: true,
          };
          set((state) => ({
            baoHuangTianOrders: [order, ...state.baoHuangTianOrders],
            baoHuangTianYiGouMai: [...state.baoHuangTianYiGouMai, item.id],
            baoHuangTianDongJieJiLu: (() => {
              const next = { ...state.baoHuangTianDongJieJiLu };
              delete next[item.id];
              return next;
            })(),
          }));
        } else {
          // 未中拍：清除本地冻结记录（服务端已退还）
          set((state) => {
            const next = { ...state.baoHuangTianDongJieJiLu };
            delete next[item.id];
            return { baoHuangTianDongJieJiLu: next };
          });
        }
      }
      return { ok: true, msg: shuJu.msg ?? "已结拍。" };
    } catch {
      return benDiChengJiao();
    }
  },

  faBuBaoHuangTianQiuGou: (qiuGou) => {
    const { xiuShi, baoHuangTianNiMingDaiHao } = get();
    if (!qiuGou.mingCheng.trim()) return { ok: false, msg: "请填写求购名称" };
    if (qiuGou.biaoJia <= 0) return { ok: false, msg: "标价须大于 0" };
    const chiYou = qiuGou.huoBiLeiXing === "仙元石" ? xiuShi.xianYuanShi : xiuShi.yuanShi;
    if (qiuGou.biaoJia > chiYou) {
      return { ok: false, msg: `${qiuGou.huoBiLeiXing}不足，无法托管标价` };
    }
    // 托管扣款
    if (!get().consumeHuoBi(qiuGou.huoBiLeiXing, qiuGou.biaoJia)) {
      return { ok: false, msg: `${qiuGou.huoBiLeiXing}不足，无法托管标价` };
    }
    const daiHao = generateChuJiaZheDaiHao(
      xiuShi.zhuanShu,
      xiuShi.zhuanShu >= 6,
      baoHuangTianNiMingDaiHao ?? undefined,
    );
    const entry: BaoHuangTianQiuGou = {
      id: `qg-${Date.now()}`,
      mingCheng: qiuGou.mingCheng.trim(),
      leiXing: qiuGou.leiXing,
      biaoJia: qiuGou.biaoJia,
      huoBiLeiXing: qiuGou.huoBiLeiXing,
      faBuZheDaiHao: daiHao,
      faBuShiJian: "今刻",
      shiFouYiChengJiao: false,
    };
    set((state) => ({
      baoHuangTianQiuGouList: [entry, ...state.baoHuangTianQiuGouList],
    }));
    return {
      ok: true,
      msg: `求购已发布，托管 ${qiuGou.biaoJia} ${qiuGou.huoBiLeiXing}`,
    };
  },

  cheXiaoBaoHuangTianQiuGou: (qiuGouId) => {
    const { baoHuangTianQiuGouList } = get();
    const entry = baoHuangTianQiuGouList.find((q) => q.id === qiuGouId);
    if (!entry) return { ok: false, msg: "求购不存在" };
    if (entry.shiFouYiChengJiao) return { ok: false, msg: "求购已成交，无法撤销" };
    set((state) => {
      const nextXiuShi = { ...state.xiuShi };
      if (entry.huoBiLeiXing === "仙元石") nextXiuShi.xianYuanShi += entry.biaoJia;
      else nextXiuShi.yuanShi += entry.biaoJia;
      return {
        xiuShi: nextXiuShi,
        baoHuangTianQiuGouList: state.baoHuangTianQiuGouList.filter(
          (q) => q.id !== qiuGouId,
        ),
      };
    });
    return {
      ok: true,
      msg: `已撤销求购，退还托管 ${entry.biaoJia} ${entry.huoBiLeiXing}`,
    };
  },

  // ===== 宝黄天上架售卖（扩展包八·第六十七章 67.2） =====
  woShangJiaList: [],
  baoHuangTianShangJia: async (shangPin) => {
    const { xiuShi, baoHuangTianNiMingDaiHao, woShangJiaList } = get();
    if (xiuShi.zhuanShu < 6) {
      return { ok: false, msg: "凡境修为不足，无法在宝黄天上架物品。" };
    }
    if (!shangPin.mingCheng.trim()) return { ok: false, msg: "请填写物品名称" };
    if (shangPin.qiPaiJia <= 0) return { ok: false, msg: "起拍价须大于 0" };
    if (shangPin.daoJiShi < 3600) return { ok: false, msg: "倒计时最短 1 小时" };
    if (shangPin.daoJiShi > 604800) return { ok: false, msg: "倒计时最长 7 天" };

    // ===== 仙蛊上架校验（唯一性约束） =====
    // 判断是否为仙蛊：蛊虫类 + 名称含"仙蛊"，或蛊虫类 + 仙元石计价 + 六转及以上描述
    const shiFouXianGu =
      shangPin.leiXing === "蛊虫" &&
      (shangPin.mingCheng.includes("仙蛊") || shangPin.huoBiLeiXing === "仙元石");

    if (shiFouXianGu) {
      // 仙蛊唯一性：检查我已上架的商品中是否有同款仙蛊
      const yiShangJia = woShangJiaList.some(
        (s) => s.shiFouXianGu && s.mingCheng === shangPin.mingCheng.trim(),
      );
      if (yiShangJia) {
        return { ok: false, msg: "汝已上架同款仙蛊。仙蛊唯一，不可同时上架两份。" };
      }
      // 仙蛊唯一性：检查宝黄天公共商品中是否已有同款仙蛊在售
      const gongGongZaiShou = shangPinList.some(
        (s) => s.shiFouXianGu && s.mingCheng === shangPin.mingCheng.trim(),
      );
      if (gongGongZaiShou) {
        return { ok: false, msg: "宝黄天中已有同款仙蛊现世。仙蛊唯一，天意不容有二。" };
      }
      // 校验：玩家必须持有该仙蛊才能上架
      // 从名称中提取仙蛊本名（去掉"X转仙蛊·"前缀）
      const benMing = shangPin.mingCheng.replace(/^[一二三四五六七八九十]+转仙蛊·/, "").trim();
      const duYingGuChong = guChongList.find(
        (g) => g.shiXianGu && (g.mingCheng === benMing || shangPin.mingCheng.includes(g.mingCheng)),
      );
      if (duYingGuChong) {
        const chiYouZhe = xiuShi.xianQiaoXianGu.find(
          (g) => g.guChongId === duYingGuChong.id && g.zhuangTai !== "陨落",
        );
        if (!chiYouZhe) {
          return { ok: false, msg: `汝并未持有「${duYingGuChong.mingCheng}」，无法上架。` };
        }
      }
    }

    /** 本地模式：NO_DB / 网络失败时按原逻辑扣上架费并记录 */
    const benDiShangJia = (): { ok: boolean; msg: string } => {
      // 上架费：起拍价的 1%
      const shangJiaFei = Math.max(1, Math.floor(shangPin.qiPaiJia * BAO_HUANG_TIAN_SHANG_JIA_FEI_LV));
      if (
        !get().consumeHuoBi(shangPin.huoBiLeiXing, shangJiaFei)
      ) {
        return { ok: false, msg: `${shangPin.huoBiLeiXing}不足，无法支付上架费（${shangJiaFei}）` };
      }
      const daiHao = generateChuJiaZheDaiHao(
        get().xiuShi.zhuanShu,
        get().xiuShi.zhuanShu >= 6,
        baoHuangTianNiMingDaiHao ?? undefined,
      );
      const newItem: BaoHuangTianItem = {
        id: `sp-self-${Date.now()}`,
        mingCheng: shangPin.mingCheng.trim(),
        leiXing: shangPin.leiXing,
        dangQianZuiGaoChuJia: shangPin.qiPaiJia,
        huoBiLeiXing: shangPin.huoBiLeiXing,
        chuJiaZheDaiHao: daiHao,
        daoJiShi: shangPin.daoJiShi,
        shiFouXianGu: shiFouXianGu,
        laiYuanQuYu: get().xiuShi.chuShen ?? "未知",
        miaoShu: shangPin.miaoShu.trim() || "卖家暂未填写描述。",
      };
      set((state) => ({
        woShangJiaList: [newItem, ...state.woShangJiaList],
      }));
      return {
        ok: true,
        msg: `上架成功！已收取上架费 ${shangJiaFei} ${shangPin.huoBiLeiXing}（天意收取）。`,
      };
    };

    // API-first：服务端事务扣上架费并建档
    try {
      const xiangYing = await fetch("/api/auction/shang-jia", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mingCheng: shangPin.mingCheng,
          leiXing: shangPin.leiXing,
          miaoShu: shangPin.miaoShu,
          qiPaiJia: shangPin.qiPaiJia,
          huoBiLeiXing: shangPin.huoBiLeiXing,
          daoJiShi: shangPin.daoJiShi,
        }),
      });
      // 503：NO_DB，回落本地
      if (xiangYing.status === 503) return benDiShangJia();
      const shuJu = await xiangYing.json().catch(() => ({}));
      if (!xiangYing.ok) {
        return { ok: false, msg: shuJu?.msg ?? shuJu?.error ?? "上架失败。" };
      }
      // 成功：余额以服务端为准；记录本地售卖列表（公共列表由 shang-pin API 拉取）
      const zhi = shangPin.huoBiLeiXing === "仙元石" ? "xianYuanShi" : "yuanShi";
      const daiHao = generateChuJiaZheDaiHao(
        xiuShi.zhuanShu,
        xiuShi.zhuanShu >= 6,
        baoHuangTianNiMingDaiHao ?? undefined,
      );
      const newItem: BaoHuangTianItem = {
        id: shuJu.paiPinId ?? `sp-self-${Date.now()}`,
        mingCheng: shangPin.mingCheng.trim(),
        leiXing: shangPin.leiXing,
        dangQianZuiGaoChuJia: shangPin.qiPaiJia,
        huoBiLeiXing: shangPin.huoBiLeiXing,
        chuJiaZheDaiHao: daiHao,
        daoJiShi: shangPin.daoJiShi,
        shiFouXianGu: shiFouXianGu,
        laiYuanQuYu: xiuShi.chuShen ?? "未知",
        miaoShu: shangPin.miaoShu.trim() || "卖家暂未填写描述。",
      };
      set((state) => ({
        xiuShi: { ...state.xiuShi, [zhi]: Number(shuJu.xinYuE) || 0 },
        woShangJiaList: [newItem, ...state.woShangJiaList],
      }));
      return { ok: true, msg: shuJu.msg };
    } catch {
      return benDiShangJia();
    }
  },

  juBaoXuJiaQingBao: () => {
    set((state) => ({
      xiuShi: { ...state.xiuShi, shengWangZhi: state.xiuShi.shengWangZhi - 5 },
    }));
    return { ok: true, msg: BAO_HUANG_TIAN_XU_JIA_QING_BAO };
  },

  /** 获取当前宝黄天成交税率（势力联动：正道5%/魔道10%/散修5%） */
  getBaoHuangTianShuiLv: (): number => {
    const { xiuShi } = get();
    const shiLi = getShiLiByMingCheng(xiuShi.suoShuShiLi);
    return shiLi?.jieYuan?.baoHuangTianShuiLv ?? BAO_HUANG_TIAN_CHENG_JIAO_SHUI_LV;
  },

  /* ========== 势力结缘系统 ========== */

  /**
   * 校验是否可以结缘某势力
   * 校验顺序：势力存在 → 境界 → 地域 → 声望
   */
  jiaoYanJieYuan: (shiLiId: string): { ok: boolean; msg: string; moDaoJingGao?: boolean } => {
    const state = get();
    const shiLi = getShiLiById(shiLiId);
    if (!shiLi || !shiLi.jieYuan) return { ok: false, msg: "此势力不存在或不可结缘。" };

    const { zhuanShu, shengWangZhi } = state.xiuShi;
    const { chuShengQuYu } = state;
    const jieYuan = shiLi.jieYuan;

    // 境界硬性限制
    if (zhuanShu < jieYuan.zuiDiJingJie) {
      return { ok: false, msg: JING_JIE_BU_ZU_JIE_YUAN_TI_SHI };
    }

    // 地域限制
    if (jieYuan.teDingWuYu && jieYuan.teDingWuYu !== chuShengQuYu && jieYuan.teDingWuYu !== "五域") {
      return { ok: false, msg: DI_YU_BU_FU_TI_SHI };
    }

    // 声望限制（正道势力）
    if (jieYuan.xuYaoZhengShengWang && shengWangZhi < 0) {
      return { ok: false, msg: SHENG_WANG_BU_ZU_TI_SHI };
    }

    // 魔道势力警告
    if (jieYuan.zhenYing === "魔道") {
      return { ok: true, msg: MO_DAO_JIA_RU_JING_GAO, moDaoJingGao: true };
    }

    return { ok: true, msg: `汝与${shiLi.mingCheng}缘分已至，可立投名状。` };
  },

  /**
   * 正式结缘势力
   * 成功后更新 suoShuShiLi 和 shengWangZhi
   */
  jieYuanShiLi: (shiLiId: string): { ok: boolean; msg: string } => {
    const state = get();
    const jiaoYan = state.jiaoYanJieYuan(shiLiId);
    if (!jiaoYan.ok) return { ok: false, msg: jiaoYan.msg };

    const shiLi = getShiLiById(shiLiId);
    if (!shiLi || !shiLi.jieYuan) return { ok: false, msg: "势力数据异常。" };

    // 更新所属势力和初始声望
    set((s) => ({
      xiuShi: {
        ...s.xiuShi,
        suoShuShiLi: shiLi.mingCheng,
        shengWangZhi: shiLi.jieYuan!.chuShiShengWang,
      },
    }));

    return {
      ok: true,
      msg: `结缘成功！汝已投入${shiLi.mingCheng}门下，初始声望 ${shiLi.jieYuan.chuShiShengWang}。`,
    };
  },

  /**
   * 退出势力（叛出师门）
   * 声望清零，重新归入散修
   */
  tuiChuShiLi: (): { ok: boolean; msg: string } => {
    const state = get();
    const dangQian = state.xiuShi.suoShuShiLi;
    if (!dangQian || dangQian === "散修联盟") {
      return { ok: false, msg: "汝本为散修，何谈退出？" };
    }

    set((s) => ({
      xiuShi: {
        ...s.xiuShi,
        suoShuShiLi: "散修联盟",
        shengWangZhi: 0, // 叛出师门声望清零
      },
    }));

    return {
      ok: true,
      msg: `汝已叛出${dangQian}，重归散修之列。声望受损，好自为之。`,
    };
  },

  /** 增加声望 */
  zengJiaShengWang: (shuLiang: number) => {
    set((state) => ({
      xiuShi: {
        ...state.xiuShi,
        shengWangZhi: state.xiuShi.shengWangZhi + shuLiang,
      },
    }));
  },

  /** 减少声望 */
  jianShaoShengWang: (shuLiang: number) => {
    set((state) => ({
      xiuShi: {
        ...state.xiuShi,
        shengWangZhi: state.xiuShi.shengWangZhi - shuLiang,
      },
    }));
  },

  /* ========== 道痕互斥法则 ========== */

  /**
   * 道痕互斥校验
   * 检测当前修士所有流派（主修+辅修+道痕列表）中的互斥关系
   */
  daoHenHuChiJianYan: () => {
    const { xiuShi } = get();
    // 收集所有流派名称：主修 + 辅修 + 道痕列表中的流派
    const suoYouLiuPai = new Set<string>();
    suoYouLiuPai.add(xiuShi.zhuXiuLiuPai);
    xiuShi.fuXiuLiuPai.forEach((lp) => suoYouLiuPai.add(lp));
    xiuShi.daoHenLieBiao.forEach((d) => suoYouLiuPai.add(d.leiXing));

    const liuPaiArray = Array.from(suoYouLiuPai);
    const chongTuList = jianCeLiuPaiZuHuChi(liuPaiArray);

    // 确定最高冲突等级
    let zuiGaoDengJi: "qing" | "zhong" | "zhongDu" | null = null;
    for (const ct of chongTuList) {
      if (ct.chongTuDengJi === "zhongDu") {
        zuiGaoDengJi = "zhongDu";
        break; // 重度冲突直接最高级，无需继续
      }
      if (ct.chongTuDengJi === "zhong" && zuiGaoDengJi !== "zhong") {
        zuiGaoDengJi = "zhong";
      }
      if (ct.chongTuDengJi === "qing" && !zuiGaoDengJi) {
        zuiGaoDengJi = "qing";
      }
    }

    // 爆体风险检测
    const baoTiJianCe = jianCeBaoTiFengXian(xiuShi.daoHenLieBiao);

    return {
      youChongTu: chongTuList.length > 0,
      chongTuList,
      zuiGaoDengJi,
      baoTiFengXian: baoTiJianCe.youFengXian,
      baoTiShuoMing: baoTiJianCe.shuoMing,
    };
  },

  /**
   * 设置主修流派（带互斥校验）
   * 中/重度冲突直接拒绝，轻度冲突允许但警告
   */
  sheZhiZhuXiuLiuPai: (liuPai: string) => {
    const { xiuShi } = get();
    if (!liuPai.trim()) {
      return { ok: false, msg: "流派名称不能为空。" };
    }
    if (xiuShi.zhuXiuLiuPai === liuPai) {
      return { ok: false, msg: `汝已主修${liuPai}，无需重复设置。` };
    }

    // 检查与所有辅修流派的冲突
    for (const fuXiu of xiuShi.fuXiuLiuPai) {
      const chongTu = jianCeDaoHenHuChi(liuPai, fuXiu);
      if (chongTu) {
        if (chongTu.chongTuDengJi === "zhongDu") {
          return {
            ok: false,
            msg: `道痕互斥！${liuPai}与${fuXiu}为重度对立流派，水火不容，不可同修。${chongTu.shuoMing}`,
          };
        }
        if (chongTu.chongTuDengJi === "zhong") {
          return {
            ok: false,
            msg: `道痕互斥！${liuPai}与${fuXiu}相互克制，不可同时为主辅修。${chongTu.shuoMing}`,
          };
        }
      }
    }

    // 轻度冲突允许，但给出警告（此处仍设置成功，消息中包含警告）
    const qingDuChongTu = xiuShi.fuXiuLiuPai
      .map((fuXiu) => jianCeDaoHenHuChi(liuPai, fuXiu))
      .filter((c): c is DaoHenHuChiDui => c !== null && c.chongTuDengJi === "qing");

    set((state) => ({
      xiuShi: { ...state.xiuShi, zhuXiuLiuPai: liuPai },
    }));

    if (qingDuChongTu.length > 0) {
      const jingGao = qingDuChongTu.map((c) => c.liuPaiB).join("、");
      return {
        ok: true,
        msg: `主修流派已改为${liuPai}。注意：${liuPai}与辅修${jingGao}略有抵触，突破成功率将受到轻微影响。`,
      };
    }

    return { ok: true, msg: `主修流派已改为${liuPai}。` };
  },

  /**
   * 添加辅修流派（带互斥校验）
   * 中/重度冲突直接拒绝，轻度冲突允许但警告
   */
  tianJiaFuXiuLiuPai: (liuPai: string) => {
    const { xiuShi } = get();
    if (!liuPai.trim()) {
      return { ok: false, msg: "流派名称不能为空。" };
    }
    if (xiuShi.zhuXiuLiuPai === liuPai) {
      return { ok: false, msg: `${liuPai}为主修流派，不可重复加入辅修。` };
    }
    if (xiuShi.fuXiuLiuPai.includes(liuPai)) {
      return { ok: false, msg: `汝已辅修${liuPai}，不可重复添加。` };
    }
    if (xiuShi.fuXiuLiuPai.length >= FU_XIU_SHANG_XIAN) {
      return {
        ok: false,
        msg: `辅修已满 ${FU_XIU_SHANG_XIAN} 门。一个人的精力有限，再分心只怕哪一门都走不到底。`,
      };
    }

    // 检查与主修的冲突
    const zhuXiuChongTu = jianCeDaoHenHuChi(liuPai, xiuShi.zhuXiuLiuPai);
    if (zhuXiuChongTu) {
      if (zhuXiuChongTu.chongTuDengJi === "zhongDu") {
        return {
          ok: false,
          msg: `道痕互斥！${liuPai}与主修${xiuShi.zhuXiuLiuPai}为重度对立流派，水火不容，不可同修。${zhuXiuChongTu.shuoMing}`,
        };
      }
      if (zhuXiuChongTu.chongTuDengJi === "zhong") {
        return {
          ok: false,
          msg: `道痕互斥！${liuPai}与主修${xiuShi.zhuXiuLiuPai}相互克制，不可同时为主辅修。${zhuXiuChongTu.shuoMing}`,
        };
      }
    }

    // 检查与其他辅修的冲突
    for (const fuXiu of xiuShi.fuXiuLiuPai) {
      const chongTu = jianCeDaoHenHuChi(liuPai, fuXiu);
      if (chongTu && chongTu.chongTuDengJi !== "qing") {
        return {
          ok: false,
          msg: `道痕互斥！${liuPai}与辅修${fuXiu}相互克制，不可同时辅修。${chongTu.shuoMing}`,
        };
      }
    }

    // 检测轻度冲突（作为警告）
    const qingDuChongTu: string[] = [];
    if (zhuXiuChongTu?.chongTuDengJi === "qing") {
      qingDuChongTu.push(xiuShi.zhuXiuLiuPai);
    }
    for (const fuXiu of xiuShi.fuXiuLiuPai) {
      const chongTu = jianCeDaoHenHuChi(liuPai, fuXiu);
      if (chongTu?.chongTuDengJi === "qing") {
        qingDuChongTu.push(fuXiu);
      }
    }

    set((state) => ({
      xiuShi: {
        ...state.xiuShi,
        fuXiuLiuPai: [...state.xiuShi.fuXiuLiuPai, liuPai],
      },
    }));

    if (qingDuChongTu.length > 0) {
      return {
        ok: true,
        msg: `已添加辅修流派：${liuPai}。`,
        jingGao: `注意：${liuPai}与${qingDuChongTu.join("、")}略有抵触，突破成功率将受到轻微影响。`,
      };
    }

    return { ok: true, msg: `已添加辅修流派：${liuPai}。` };
  },

  /**
   * 移除辅修流派
   */
  yiChuFuXiuLiuPai: (liuPai: string) => {
    const { xiuShi } = get();
    if (!xiuShi.fuXiuLiuPai.includes(liuPai)) {
      return { ok: false, msg: `汝并未辅修${liuPai}。` };
    }
    set((state) => ({
      xiuShi: {
        ...state.xiuShi,
        fuXiuLiuPai: state.xiuShi.fuXiuLiuPai.filter((lp) => lp !== liuPai),
      },
    }));
    return { ok: true, msg: `已移除辅修流派：${liuPai}。` };
  },

  /**
   * 增加道痕（带互斥校验和爆体检测）
   * 重度冲突双方道痕均超过 1000 道时，触发爆体
   */
  zengJiaDaoHen: (liuPai: string, shuLiang: number) => {
    const { xiuShi } = get();
    if (shuLiang <= 0) {
      return { ok: false, msg: "道痕数量必须大于零。" };
    }

    // 先计算新增后的道痕列表（用于检测冲突）
    const yiYou = xiuShi.daoHenLieBiao.find((d) => d.leiXing === liuPai);
    const xinDaoHenLieBiao = yiYou
      ? xiuShi.daoHenLieBiao.map((d) =>
          d.leiXing === liuPai ? { ...d, shuLiang: d.shuLiang + shuLiang } : d
        )
      : [
          ...xiuShi.daoHenLieBiao,
          {
            liuPaiId: liuPai,
            leiXing: liuPai,
            shuLiang: shuLiang,
          },
        ];

    // 检测爆体风险
    const baoTiJianCe = jianCeBaoTiFengXian(xinDaoHenLieBiao);
    if (baoTiJianCe.youFengXian) {
      // 新道痕与压力风险在同一次写入中结算，避免中间存档。
      const yaLiJieGuo = tuiJinKongQiaoYaLi(
        { ...xiuShi, daoHenLieBiao: xinDaoHenLieBiao },
        [SHI_JUE_TI_KONG_QIAO_YA_LI.BAO_TI_YU_ZHI]
      );
      set((state) => ({
        xiuShi: yaLiJieGuo.xiuShi,
        baoTiJingGao:
          yaLiJieGuo.shiJian.length > 0 ? true : state.baoTiJingGao,
      }));
      return {
        ok: false,
        msg: `${baoTiJianCe.shuoMing}${getKongQiaoFengXianWenAn(yaLiJieGuo.shiJian)}`,
        baoTi: true,
      };
    }

    // 正常增加道痕
    set((state) => ({
      xiuShi: { ...state.xiuShi, daoHenLieBiao: xinDaoHenLieBiao },
    }));

    // 检查是否有冲突警告
    const chongTuList = jianCeLiuPaiZuHuChi(
      xinDaoHenLieBiao.map((d) => d.leiXing)
    );
    if (chongTuList.length > 0) {
      const zhongDu = chongTuList.filter((c) => c.chongTuDengJi === "zhongDu");
      const zhong = chongTuList.filter((c) => c.chongTuDengJi === "zhong");
      if (zhongDu.length > 0) {
        return {
          ok: true,
          msg: `获得${liuPai}道痕 ${shuLiang} 道。警告：道痕互斥！${zhongDu[0].shuoMing}`,
        };
      }
      if (zhong.length > 0) {
        return {
          ok: true,
          msg: `获得${liuPai}道痕 ${shuLiang} 道。注意：道痕存在中度冲突，突破成功率将下降。`,
        };
      }
      return {
        ok: true,
        msg: `获得${liuPai}道痕 ${shuLiang} 道。`,
      };
    }

    return { ok: true, msg: `获得${liuPai}道痕 ${shuLiang} 道。` };
  },

  /**
   * 获取道痕冲突导致的突破成功率减益系数
   */
  getDaoHenChongTuJianYi: () => {
    const { xiuShi } = get();
    return jiSuanDaoHenChongTuJianYi(xiuShi.daoHenLieBiao);
  },

  /* ========== 蛊虫喂养系统 ==========
   * 核心法则：蛊是天地真精，有生命有意志，需喂养方能存活。
   * 饱食度机制：0-100，随时间衰减。
   *   >= 50：正常，催动无碍
   *   30-49：饥饿初兆，催动效率略降
   *   10-29：饥饿，躁动不安，催动有失控风险
   *   1-9： 反噬，反噬宿主真元，伤及根本
   *   0：    陨落，蛊虫死亡，不可复生
   */

  /**
   * 喂养单只蛊虫
   * 消耗对应食物，恢复饱食度 30 点
   */
  weiYangGuChong: (guChongId: string, shiFouXianGu: boolean): { ok: boolean; msg: string } => {
    const { xiuShi } = get();
    const guList = shiFouXianGu ? xiuShi.xianQiaoXianGu : xiuShi.kongQiaoFanGu;
    const guChong = guList.find((g) => g.guChongId === guChongId);

    if (!guChong) {
      return { ok: false, msg: "空窍中无此蛊虫。" };
    }
    if (guChong.zhuangTai === "陨落") {
      return { ok: false, msg: "此蛊已陨落，不可复生。" };
    }
    if (guChong.baoShiDu >= 100) {
      return { ok: false, msg: "此蛊饱食已足，无需再喂。" };
    }

    const now = new Date().toLocaleString("zh-CN", { hour12: false });
    const xinBaoShiDu = Math.min(100, guChong.baoShiDu + 30);
    const xinZhuangTai: GuChongZhuangTai =
      xinBaoShiDu >= 50 ? "存活" : xinBaoShiDu >= 30 ? "饥饿" : "反噬";

    set((state) => {
      const nextXiuShi = { ...state.xiuShi };
      if (shiFouXianGu) {
        nextXiuShi.xianQiaoXianGu = nextXiuShi.xianQiaoXianGu.map((g) =>
          g.guChongId === guChongId
            ? { ...g, baoShiDu: xinBaoShiDu, zhuangTai: xinZhuangTai, shangCiWeiYangShiJian: now }
            : g
        );
      } else {
        nextXiuShi.kongQiaoFanGu = nextXiuShi.kongQiaoFanGu.map((g) =>
          g.guChongId === guChongId
            ? { ...g, baoShiDu: xinBaoShiDu, zhuangTai: xinZhuangTai, shangCiWeiYangShiJian: now }
            : g
        );
      }
      return { xiuShi: nextXiuShi };
    });

    return { ok: true, msg: `喂养成功，饱食度恢复至 ${xinBaoShiDu}。` };
  },

  /**
   * 批量喂养所有凡蛊（一键喂养）
   * 返回成功喂养的数量
   */
  piLiangWeiYangFanGu: (): { ok: boolean; msg: string; chengGongShu: number } => {
    const { xiuShi } = get();
    if (xiuShi.kongQiaoFanGu.length === 0) {
      return { ok: false, msg: "空窍中空空如也，无蛊可喂。", chengGongShu: 0 };
    }

    const now = new Date().toLocaleString("zh-CN", { hour12: false });
    let chengGongShu = 0;

    set((state) => {
      const nextXiuShi = { ...state.xiuShi };
      nextXiuShi.kongQiaoFanGu = nextXiuShi.kongQiaoFanGu.map((g) => {
        if (g.zhuangTai === "陨落" || g.baoShiDu >= 100) return g;
        chengGongShu++;
        const xinBaoShiDu = Math.min(100, g.baoShiDu + 30);
        const xinZhuangTai: GuChongZhuangTai =
          xinBaoShiDu >= 50 ? "存活" : xinBaoShiDu >= 30 ? "饥饿" : "反噬";
        return { ...g, baoShiDu: xinBaoShiDu, zhuangTai: xinZhuangTai, shangCiWeiYangShiJian: now };
      });
      return { xiuShi: nextXiuShi };
    });

    if (chengGongShu === 0) {
      return { ok: false, msg: "凡蛊皆已饱食或已陨落。", chengGongShu: 0 };
    }
    return { ok: true, msg: `批量喂养成功，共喂养 ${chengGongShu} 只凡蛊。`, chengGongShu };
  },

  /**
   * 饱食度衰减（时间流逝时调用）
   * 所有存活蛊虫饱食度下降指定数值
   * 返回进入饥饿、反噬、陨落的蛊虫数量
   */
  shuaiJianBaoShiDu: (diaoJianLiang: number) => {
    let jiEZhi = 0;
    let fanShiZhi = 0;
    let yunLuoZhi = 0;

    set((state) => {
      const nextXiuShi = { ...state.xiuShi };

      // 处理凡蛊
      nextXiuShi.kongQiaoFanGu = nextXiuShi.kongQiaoFanGu.map((g) => {
        if (g.zhuangTai === "陨落" || g.zhuangTai === "沉眠") return g;
        const xinBaoShiDu = Math.max(0, g.baoShiDu - diaoJianLiang);
        let xinZhuangTai: GuChongZhuangTai = "存活";
        if (xinBaoShiDu === 0) {
          xinZhuangTai = "陨落";
          yunLuoZhi++;
        } else if (xinBaoShiDu < 10) {
          xinZhuangTai = "反噬";
          if (g.baoShiDu >= 10) fanShiZhi++;
        } else if (xinBaoShiDu < 30) {
          xinZhuangTai = "饥饿";
          if (g.baoShiDu >= 30) jiEZhi++;
        } else {
          xinZhuangTai = "存活";
        }
        return { ...g, baoShiDu: xinBaoShiDu, zhuangTai: xinZhuangTai };
      });

      // 处理仙蛊
      nextXiuShi.xianQiaoXianGu = nextXiuShi.xianQiaoXianGu.map((g) => {
        if (g.zhuangTai === "陨落" || g.zhuangTai === "沉眠") return g;
        const xinBaoShiDu = Math.max(0, g.baoShiDu - diaoJianLiang);
        let xinZhuangTai: GuChongZhuangTai = "存活";
        if (xinBaoShiDu === 0) {
          xinZhuangTai = "陨落";
          yunLuoZhi++;
        } else if (xinBaoShiDu < 10) {
          xinZhuangTai = "反噬";
          if (g.baoShiDu >= 10) fanShiZhi++;
        } else if (xinBaoShiDu < 30) {
          xinZhuangTai = "饥饿";
          if (g.baoShiDu >= 30) jiEZhi++;
        } else {
          xinZhuangTai = "存活";
        }
        return { ...g, baoShiDu: xinBaoShiDu, zhuangTai: xinZhuangTai };
      });

      return { xiuShi: nextXiuShi };
    });

    return { jiEZhi, fanShiZhi, yunLuoZhi };
  },

  /**
   * 设定本命蛊（唯一一只，与宿主性命相连）
   * 本命蛊陨落，宿主亦受重创
   */
  sheDingBenMingGu: (guChongId: string, shiFouXianGu: boolean): { ok: boolean; msg: string } => {
    const { xiuShi } = get();

    // 检查是否已有本命蛊
    const yiYouBenMing = shiFouXianGu
      ? xiuShi.xianQiaoXianGu.some((g) => g.shiBenMingGu)
      : xiuShi.kongQiaoFanGu.some((g) => g.shiBenMingGu);

    if (yiYouBenMing) {
      return { ok: false, msg: "本命蛊唯一，已设定者不可更改。" };
    }

    const guList = shiFouXianGu ? xiuShi.xianQiaoXianGu : xiuShi.kongQiaoFanGu;
    const guChong = guList.find((g) => g.guChongId === guChongId);

    if (!guChong) {
      return { ok: false, msg: "空窍中无此蛊虫，不可立为本命。" };
    }
    if (guChong.zhuangTai === "陨落") {
      return { ok: false, msg: "陨落之蛊，不可为本命。" };
    }

    set((state) => {
      const nextXiuShi = { ...state.xiuShi };
      if (shiFouXianGu) {
        nextXiuShi.xianQiaoXianGu = nextXiuShi.xianQiaoXianGu.map((g) =>
          g.guChongId === guChongId ? { ...g, shiBenMingGu: true } : g
        );
      } else {
        nextXiuShi.kongQiaoFanGu = nextXiuShi.kongQiaoFanGu.map((g) =>
          g.guChongId === guChongId ? { ...g, shiBenMingGu: true } : g
        );
      }
      return { xiuShi: nextXiuShi };
    });

    return { ok: true, msg: "本命已立，自此性命相连，蛊亡人伤。" };
  },

  /**
   * 检查蛊虫是否可催动
   * 陨落者不可催动，饥饿者催动有风险，反噬者催动必伤己
   */
  jianChaKeCuiDong: (guChongId: string): { keCuiDong: boolean; yuanYin?: string } => {
    const { xiuShi } = get();
    const allGu = [...xiuShi.kongQiaoFanGu, ...xiuShi.xianQiaoXianGu];
    const guChong = allGu.find((g) => g.guChongId === guChongId);

    if (!guChong) {
      return { keCuiDong: false, yuanYin: "空窍中无此蛊。" };
    }
    if (guChong.zhuangTai === "陨落") {
      return { keCuiDong: false, yuanYin: "此蛊已陨落，不可催动。" };
    }
    if (guChong.zhuangTai === "沉眠") {
      return { keCuiDong: false, yuanYin: "此蛊沉眠之中，无法催动。" };
    }
    if (guChong.zhuangTai === "反噬") {
      return { keCuiDong: false, yuanYin: "此蛊正反噬宿主，强行催动必伤根本。" };
    }
    if (guChong.zhuangTai === "饥饿") {
      return { keCuiDong: true, yuanYin: "警告：此蛊饥饿，催动有失控之险。" };
    }
    return { keCuiDong: true };
  },

  /* ========== 蛊虫系统（仙蛊唯一性约束） ========== */
  /**
   * 每日签到
   * 凡境：基础 10 元石 + (连签天数-1)×5，第 7 日额外 +30；六转以上改发仙元石。
   * 断签重置为第 1 天。
   */
  qianDao: () => {
    const geShi = (d: Date) =>
      `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    const jin = new Date();
    const jinRi = geShi(jin);
    const zuo = new Date(jin);
    zuo.setDate(zuo.getDate() - 1);
    const zuoRi = geShi(zuo);

    const { xiuShi, updateXiuShi } = get();
    const ji = xiuShi.qianDao;
    if (ji?.zuiHouRiQi === jinRi) {
      return { ok: false, msg: "今日已签，明日再来。" };
    }

    const lianXu = ji && ji.zuiHouRiQi === zuoRi ? ji.lianXuTianShu + 1 : 1;
    const zongTianShu = (ji?.zongTianShu ?? 0) + 1;
    const shiXianJie = xiuShi.zhuanShu >= 6;
    const manQiRi = lianXu % 7 === 0;

    if (shiXianJie) {
      const de = 1 + (manQiRi ? 1 : 0);
      updateXiuShi({
        xianYuanShi: xiuShi.xianYuanShi + de,
        qianDao: { zuiHouRiQi: jinRi, lianXuTianShu: lianXu, zongTianShu },
      });
      return {
        ok: true,
        msg: `签到得仙元石 ${de} 枚，已连签 ${lianXu} 日。`,
        lianXuTianShu: lianXu,
      };
    }

    const de = 10 + (Math.min(lianXu, 7) - 1) * 5 + (manQiRi ? 30 : 0);
    updateXiuShi({
      yuanShi: xiuShi.yuanShi + de,
      qianDao: { zuiHouRiQi: jinRi, lianXuTianShu: lianXu, zongTianShu },
    });
    return {
      ok: true,
      msg: `签到得元石 ${de} 枚，已连签 ${lianXu} 日。`,
      lianXuTianShu: lianXu,
    };
  },

  /** 坊市购买由纯规则一次构造状态，失败不写，成功仅写一次。 */
  gouMaiFanGu: (guChongId: string) => {
    const result = gouMaiFanGuGuiZe(
      get().xiuShi,
      guChongId,
      new Date().toLocaleString("zh-CN", { hour12: false }),
    );
    if (result.ok) set({ xiuShi: result.xiuShi });
    return { ok: result.ok, msg: result.msg };
  },

  /** 蛊斗胜利的所有奖励一次 set，避免多 action 造成部分成功或重复发奖。 */
  jieSuanGuDouShengLi: (duiShouId: string) => {
    const duiShou = getGuDouDuiShou(duiShouId);
    if (!duiShou) {
      return {
        ok: false,
        msg: "对手不存在，无法结算。",
        jiangLi: [],
        shiShouTong: false,
      };
    }
    const dangQian = get().xiuShi;
    const result = jieSuanGuDouShengLiGuiZe(
      dangQian,
      duiShou,
      Math.random(),
      new Date().toLocaleString("zh-CN", { hour12: false }),
    );
    // 以战养道：胜利后在办官方敕令胜场各 +1，与奖励同次 set 避免部分成功或重复结算
    const zhanDouPatch = jiSuanGuDouShengLiChiLingPatch(
      result.xiuShi,
      dangQian.zaiBanChiLing,
    );
    set({ xiuShi: { ...result.xiuShi, ...zhanDouPatch } });
    // 体验闭环：有在办官方敕令时，胜利弹窗补一条「以战养道 +1」提示，
    // 让玩家从敕令页跳来打赢后立刻看到进度变化，而非回列表页猜按钮为何点亮。
    const jiangLi = [...result.jiangLi];
    if (Object.keys(zhanDouPatch).length > 0) {
      jiangLi.push("在办敕令「以战养道」胜场 +1，可返回敕令页提交。");
    }
    return {
      ok: true,
      msg: `${duiShou.mingCheng}倒下了。`,
      jiangLi,
      shiShouTong: result.shiShouTong,
    };
  },

  /**
   * 获得蛊虫
   * 仙蛊唯一性校验：若目标仙蛊为唯一仙蛊且玩家已持有，则禁止获取
   * 凡蛊可重复获取，不限数量
   */
  huoDeGuChong: (guChongId: string): { ok: boolean; msg: string } => {
    const { xiuShi } = get();
    const guChong = guChongList.find((g) => g.id === guChongId);
    if (!guChong) {
      return { ok: false, msg: "蛊虫不存在，获取失败。" };
    }

    // ===== 仙蛊门槛：须六转蛊仙且已辟仙窍（既存旧档仙蛊不删） =====
    if (guChong.shiXianGu) {
      const menJian = jianChaKeHuoDeXianGu(xiuShi);
      if (!menJian.ok) return menJian;
    }

    // ===== 仙蛊唯一性校验（仙窍与空窍都查，防旧档凡蛊栏残留） =====
    if (guChong.shiXianGu && guChong.weiYiXing) {
      if (yiChiYouWeiYiXianGu(xiuShi, guChongId)) {
        return {
          ok: false,
          msg: `仙蛊「${guChong.mingCheng}」已为汝所有。仙蛊唯一，不可重复获取。`,
        };
      }
    }

    if (!guChong.shiXianGu) {
      const rongNa = jianChaKongQiaoRongNa(xiuShi, guChongId);
      if (!rongNa.ok) return { ok: false, msg: rongNa.msg };
    }

    const now = new Date().toLocaleString("zh-CN", { hour12: false });
    const xinGu: ChiYouGuChong = {
      guChongId,
      zhuangTai: "存活",
      baoShiDu: 80,
      shiBenMingGu: false,
      jiTuoWeiZhi: guChong.shiXianGu ? "仙窍" : "空窍",
      huoDeShiJian: now,
      shangCiWeiYangShiJian: now,
    };

    set((state) => {
      const nextXiuShi = { ...state.xiuShi };
      if (guChong.shiXianGu) {
        nextXiuShi.xianQiaoXianGu = [...nextXiuShi.xianQiaoXianGu, xinGu];
      } else {
        nextXiuShi.kongQiaoFanGu = [...nextXiuShi.kongQiaoFanGu, xinGu];
      }
      return { xiuShi: nextXiuShi };
    });

    return {
      ok: true,
      msg: `获得${guChong.shiXianGu ? "仙蛊" : "凡蛊"}「${guChong.mingCheng}」。`,
    };
  },

  /** 合炼由纯函数精确校验和消耗；校验通过掷骰判定，失败亦写（蛊材损毁），成功仅写一次。 */
  heLianGuChong: (
    muBiaoGuChongId: string,
    yuanGuChongIds: string[],
    leiXing: "heLian" | "shengLian" = "heLian",
  ) => {
    const result = jiSuanHeLianXiaoHao(
      get().xiuShi,
      muBiaoGuChongId,
      yuanGuChongIds,
      new Date().toLocaleString("zh-CN", { hour12: false }),
      leiXing,
    );
    if (result.ok) set({ xiuShi: result.xiuShi });
    return {
      ok: result.ok,
      msg: result.msg,
      chengGong: result.chengGong,
      chengGongLv: result.chengGongLv,
    };
  },

  /** 消耗蛊一次性催动：纯函数校验与生效，失败不写；道痕类效果经 zengJiaDaoHen 做互斥/爆体校验。 */
  shiYongGuChong: (guChongId: string): { ok: boolean; msg: string } => {
    const result = shiYongGuChongGuiZe(get().xiuShi, guChongId);
    if (!result.ok) return { ok: false, msg: result.msg };
    set({ xiuShi: result.xiuShi });
    if (result.daoHen) {
      const daoHenJieGuo = get().zengJiaDaoHen(result.daoHen.liuPai, result.daoHen.shuLiang);
      return { ok: true, msg: `${result.msg}${daoHenJieGuo.msg}` };
    }
    return { ok: true, msg: result.msg };
  },

  /* ========== 背包材料系统 ========== */

  /**
   * 添加材料到背包
   * 若材料已存在则叠加数量，否则新增条目并设数量
   */
  addCaiLiao: (caiLiaoId: string, shuLiang: number = 1): { ok: boolean; msg: string } => {
    const caiLiao = getCaiLiaoById(caiLiaoId);
    if (!caiLiao) {
      return { ok: false, msg: "材料不存在，无法添加。" };
    }
    // 数量必须为正整数
    if (
      !Number.isFinite(shuLiang) ||
      !Number.isInteger(shuLiang) ||
      shuLiang <= 0
    ) {
      return { ok: false, msg: "添加数量须为正整数。" };
    }

    set((state) => {
      const nextBeiBao: BeiBaoCaiLiao[] = [...state.xiuShi.beiBao];
      const idx = nextBeiBao.findIndex((c) => c.id === caiLiaoId);
      if (idx >= 0) {
        // 已存在：叠加数量
        nextBeiBao[idx] = {
          ...nextBeiBao[idx],
          shuLiang: nextBeiBao[idx].shuLiang + shuLiang,
        };
      } else {
        // 不存在：新增条目
        nextBeiBao.push({ ...caiLiao, shuLiang });
      }
      return { xiuShi: { ...state.xiuShi, beiBao: nextBeiBao } };
    });

    return {
      ok: true,
      msg: `获得${caiLiao.type}「${caiLiao.name}」×${shuLiang}。`,
    };
  },

  /**
   * 从背包移除材料（按数量扣减，归零时移除条目）
   */
  removeCaiLiao: (caiLiaoId: string, shuLiang: number = 1): { ok: boolean; msg: string } => {
    const caiLiao = getCaiLiaoById(caiLiaoId);
    if (!caiLiao) {
      return { ok: false, msg: "材料不存在。" };
    }
    if (
      !Number.isFinite(shuLiang) ||
      !Number.isInteger(shuLiang) ||
      shuLiang <= 0
    ) {
      return { ok: false, msg: "移除数量须为正整数。" };
    }

    let ok = false;
    set((state) => {
      const idx = state.xiuShi.beiBao.findIndex((c) => c.id === caiLiaoId);
      if (idx < 0) return state; // 不存在，不修改
      const cur = state.xiuShi.beiBao[idx];
      if (cur.shuLiang < shuLiang) return state; // 数量不足，不修改
      ok = true;
      const nextBeiBao = [...state.xiuShi.beiBao];
      const shengYu = cur.shuLiang - shuLiang;
      if (shengYu <= 0) {
        // 归零：移除条目
        nextBeiBao.splice(idx, 1);
      } else {
        nextBeiBao[idx] = { ...cur, shuLiang: shengYu };
      }
      return { xiuShi: { ...state.xiuShi, beiBao: nextBeiBao } };
    });

    if (!ok) {
      return { ok: false, msg: `背包中「${caiLiao.name}」数量不足。` };
    }
    return {
      ok: true,
      msg: `消耗${caiLiao.type}「${caiLiao.name}」×${shuLiang}。`,
    };
  },
}));

/**
 * 本地模式成交结算（NO_DB / 网络失败回落）
 * 与原同步版本逻辑一致：冻结扣款、成交税、发放蛊虫、恩怨录联动
 */
function benDiChengJiaoJieSuan(
  item: BaoHuangTianItem,
  chengJiaoJia: number,
): { ok: boolean; msg: string } {
  const {
    xiuShi,
    baoHuangTianNiMingDaiHao,
    baoHuangTianYiGouMai,
    baoHuangTianDongJieJiLu,
  } = useXiuShiStore.getState();
  // 幂等：已购商品不可重复成交
  if (baoHuangTianYiGouMai.includes(item.id)) {
    return { ok: false, msg: "此商品已成交，不可重复结算。" };
  }
  // 从冻结资金扣款（出价时已冻结），退还出价与成交价的差额
  const dongJieE = baoHuangTianDongJieJiLu[item.id] ?? 0;
  const shiJiKouKuan = Math.min(chengJiaoJia, dongJieE);
  const tuiHuanE = dongJieE - shiJiKouKuan;
  // 仙蛊唯一性校验（在扣款前校验，避免扣了钱才发现不能买）
  if (item.shiFouXianGu) {
    if (yiChiYouWeiYiXianGu(xiuShi, item.id)) {
      return { ok: false, msg: `此仙蛊已为汝所有。仙蛊唯一，不可重复获取。` };
    }
    const yiZaiShou = shangPinList.some(
      (s) => s.shiFouXianGu && s.id !== item.id && s.mingCheng === item.mingCheng,
    );
    if (yiZaiShou) {
      return { ok: false, msg: `宝黄天中已有同款仙蛊在售。仙蛊唯一，天意不容二主。` };
    }
  }
  // 成交税：根据所属势力联动（正道5%/魔道10%/散修5%），默认 5%
  const shiLi = getShiLiByMingCheng(xiuShi.suoShuShiLi);
  const shuiLv = shiLi?.jieYuan?.baoHuangTianShuiLv ?? BAO_HUANG_TIAN_CHENG_JIAO_SHUI_LV;
  const shuiShouJinE = Math.floor(chengJiaoJia * shuiLv);
  const maiJiaDaiHao = generateChuJiaZheDaiHao(
    xiuShi.zhuanShu,
    xiuShi.zhuanShu >= 6,
    baoHuangTianNiMingDaiHao ?? undefined,
  );
  const order: BaoHuangTianOrder = {
    id: `bht-order-${Date.now()}`,
    maiJiaId: xiuShi.xianJiBianHao,
    maiJiaDaiHao,
    shangPinId: item.id,
    chengJiaoJia,
    chengJiaoShiJian: new Date().toLocaleString("zh-CN", { hour12: false }),
    shuiShouJinE,
    shiFouYiJiaoFu: true,
  };
  useXiuShiStore.setState((state) => {
    const nextXiuShi = { ...state.xiuShi };
    if (item.huoBiLeiXing === "仙元石") nextXiuShi.xianYuanShi -= shiJiKouKuan;
    else nextXiuShi.yuanShi -= shiJiKouKuan;
    const nextDongJie = { ...state.baoHuangTianDongJieJiLu };
    delete nextDongJie[item.id];
    // 发放商品（蛊虫居于空窍/仙窍之中，为活体，非道具）
    if (item.shiFouXianGu) {
      const xinGu: ChiYouGuChong = {
        guChongId: item.id,
        zhuangTai: "存活",
        baoShiDu: 80,
        shiBenMingGu: false,
        jiTuoWeiZhi: xiuShi.zhuanShu >= 6 ? "仙窍" : "空窍",
        huoDeShiJian: new Date().toLocaleString("zh-CN", { hour12: false }),
        shangCiWeiYangShiJian: new Date().toLocaleString("zh-CN", { hour12: false }),
      };
      nextXiuShi.xianQiaoXianGu = [...nextXiuShi.xianQiaoXianGu, xinGu];
    } else if (item.leiXing === "蛊虫") {
      const xinGu: ChiYouGuChong = {
        guChongId: item.id,
        zhuangTai: "存活",
        baoShiDu: 80,
        shiBenMingGu: false,
        jiTuoWeiZhi: xiuShi.zhuanShu >= 6 ? "仙窍" : "空窍",
        huoDeShiJian: new Date().toLocaleString("zh-CN", { hour12: false }),
        shangCiWeiYangShiJian: new Date().toLocaleString("zh-CN", { hour12: false }),
      };
      nextXiuShi.kongQiaoFanGu = [...nextXiuShi.kongQiaoFanGu, xinGu];
    }
    // 恩怨录联动：购买情报后，涉及蛊仙自动进入仇杀榜（六十章 60.7）
    if (item.leiXing === "情报" && item.sheJiGuXianDaiHao) {
      const yiYou = nextXiuShi.chouHenLieBiao.some(
        (c) => c.daiHao === item.sheJiGuXianDaiHao,
      );
      if (!yiYou) {
        const duiXiang: ChouHenDuiXiang = {
          daiHao: item.sheJiGuXianDaiHao,
          jingJie: "未知",
          liuPai: "未知",
          zuiHouChuXianDiDian: item.laiYuanQuYu,
          chouHenZhi: -20,
          biaoZhu: "已购其情报",
        };
        nextXiuShi.chouHenLieBiao = [...nextXiuShi.chouHenLieBiao, duiXiang];
      }
    }
    return {
      xiuShi: nextXiuShi,
      baoHuangTianOrders: [order, ...state.baoHuangTianOrders],
      baoHuangTianYiGouMai: [...state.baoHuangTianYiGouMai, item.id],
      baoHuangTianDongJieJiLu: nextDongJie,
    };
  });
  const tuiHuanWenAn = tuiHuanE > 0 ? `，退还冻结差额 ${tuiHuanE}` : "";
  return {
    ok: true,
    msg: `成交！以 ${shiJiKouKuan} ${item.huoBiLeiXing} 得「${item.mingCheng}」${tuiHuanWenAn}。天意抽成 ${shuiShouJinE}（天意收取，用于维持仙网运转）。`,
  };
}

/**
 * 持久化回写：每当 xiuShi 变化，按当前登录道号回写到 users 表。
 * 这是修复"刷新即回档"的核心机制 —— authStore 只在注册/登录时读取，
 * 运行期所有修为/货币变动由此 subscription 落盘。
 */
useXiuShiStore.subscribe((state, prevState) => {
  // 仅在 xiuShi 变化时回写（避免其他状态变动触发无谓 IO）
  if (state.xiuShi === prevState.xiuShi) return;
  const daoHao = readCurrentDaoHao();
  if (!daoHao) return;
  updateXiuShiData(daoHao, state.xiuShi);
  // 云端同步统一由 <CunDangTongBu /> 负责，不在此重复 PUT。
});

/** 仙元等级映射：根据转数获取仙元等级名称 */
export function getXianYuanDengJi(zhuanShu: number): string {
  if (zhuanShu >= 9) return XianYuanDengJi.HUANG_XING;
  if (zhuanShu >= 8) return XianYuanDengJi.BAI_LI;
  if (zhuanShu >= 7) return XianYuanDengJi.HONG_ZAO;
  return XianYuanDengJi.QING_TI;
}

/**
 * 寿元上限（游戏化补全：原著蛊仙靠百年寿蛊延寿，并无按转数递增的固定寿元；
 * 本作为长线养成给出逐转基准值，寿蛊等延寿玩法仍在此之上叠加）
 */
export function getMaxShouYuan(zhuanShu: number): number {
  if (zhuanShu >= 9) return 5000;   // 九转尊者：约五千年
  if (zhuanShu >= 8) return 2000;   // 八转蛊仙：约二千年
  if (zhuanShu >= 7) return 1000;   // 七转蛊仙：约一千年
  if (zhuanShu >= 6) return 500;    // 六转蛊仙：约五百年
  return 100;                       // 凡境蛊师：约百年
}

/** 寿元进度条颜色 */
export function getShouYuanColor(shouYuan: number, maxShouYuan: number = 100): string {
  const ratio = shouYuan / maxShouYuan;
  if (ratio > 0.5) return "var(--xian-primary)";
  if (ratio > 0.2) return "var(--xian-gold)";
  return "var(--xian-danger)";
}

/** 状态标签样式映射 */
export function getZhuangTaiStyle(zhuangTai: XiuShi["zhuangTai"]): {
  bg: string;
  border: string;
  text: string;
} {
  const map: Record<XiuShi["zhuangTai"], { bg: string; border: string; text: string }> = {
    待命: {
      bg: "bg-[var(--xian-primary)]/15",
      border: "border-[var(--xian-primary)]",
      text: "text-[var(--xian-primary)]",
    },
    执行中: {
      bg: "bg-[var(--xian-gold)]/15",
      border: "border-[var(--xian-gold)]",
      text: "text-[var(--xian-gold)]",
    },
    被追杀: {
      bg: "bg-[var(--xian-danger)]/15",
      border: "border-[var(--xian-danger)]",
      text: "text-[var(--xian-danger)]",
    },
    渡劫中: {
      bg: "bg-[#A855F7]/15",
      border: "border-[#A855F7]",
      text: "text-[#A855F7]",
    },
  };
  return map[zhuangTai];
}
