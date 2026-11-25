"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import WarningBanner from "@/components/WarningBanner";
import GuCard from "@/components/GuCard";
import DiBuDaoHang from "@/components/DiBuDaoHang";
import ShiJianKuaiJinKa from "@/components/ShiJianKuaiJinKa";
import XiuXingKa from "@/components/XiuXingKa";
import SouSuoLan, { TIAN_DAO_MANG_MANG_WU_JIE_GUO } from "@/components/SouSuoLan";
import {
  useXiuShiStore,
  getXianYuanDengJi,
  getShouYuanColor,
  getMaxShouYuan,
  getZhuangTaiStyle,
  selectFengXian,
  selectKongQiaoYaLi,
} from "@/store/useXiuShiStore";
import { LiuPaiJingJie, jianCeLiuPaiZuHuChi, jianCeBaoTiFengXian } from "@/types/liuPai";
import type { DaoHenHuChiDui } from "@/types/liuPai";
import { getChengHu } from "@/constants/chengHu";
import { useThemeStore } from "@/store/themeStore";
import { useAuthStore } from "@/store/authStore";
import { JIN_ZHI_LIANG_SE_TI_SHI } from "@/constants/regionTheme";
import {
  getNengLiangMingCheng,
  getNengLiangShangXian,
  getNengLiangYuLiang,
  getNengLiangDengJiMing,
} from "@/constants/zhenYuan";
import { formatGuJieLi, formatNianYue, SHI_JIE_SU_LV_SHUO_MING } from "@/lib/shiJieShiJian";
import { getDuJiePeiZhi } from "@/lib/duJieGuiZe";
import {
  getKongQiaoRongLiang,
  getKongQiaoZhanYong,
} from "@/lib/kongQiaoRongLiang";
import { shiLiList, getShiLiByMingCheng } from "@/data/mock";
import type { ShiLi } from "@/types/shiLi";

const JingJieTuPoClient = dynamic(
  () => import("@/app/jing-jie-tu-po/JingJieTuPoClient"),
  {
    ssr: false,
    loading: () => (
      <div className="min-h-screen flex items-center justify-center bg-[var(--xian-base)] font-mono text-xs text-[var(--xian-gold)] tracking-widest">
        正在展开破境之路……
      </div>
    ),
  }
);

/**
 * 仙籍页（个人面板）
 * 修士个人信息面板，展示完整的修士信息
 * 白金黄视觉主题：珍珠白背景、纯白卡片、暗金边框、亮金高光
 */

// ========== 道痕数量映射流派境界 ==========
function getLiuPaiJingJieByDaoHen(daoHen: number): LiuPaiJingJie {
  if (daoHen >= 300000) return "无上大宗师";
  if (daoHen >= 100000) return "大宗师";
  if (daoHen >= 10000) return "宗师";
  if (daoHen >= 1000) return "大师";
  if (daoHen > 0) return "普通";
  return "无";
}

// ========== 中文数字转数 ==========
function zhuanShuToChinese(zhuanShu: number): string {
  const map: Record<number, string> = {
    1: "一",
    2: "二",
    3: "三",
    4: "四",
    5: "五",
    6: "六",
    7: "七",
    8: "八",
    9: "九",
    10: "十",
  };
  return map[zhuanShu] || String(zhuanShu);
}

// ========== 灾劫道痕增量说明 ==========
const ZAI_JIE_DAO_HEN_SHUO_MING = [
  { jie: "地灾", jia: 250 },
  { jie: "天劫", jia: 750 },
  { jie: "浩劫", jia: 7250 },
  { jie: "万劫", jia: 86750 },
];

// ========== 成尊四条件 ==========
const CHENG_ZUN_SI_TIAO_JIAN = [
  {
    xuHao: "壹",
    neiRong: "仙窍本源产白荔仙元",
    shuoMing: "仙窍本源从红枣仙元蜕变为白荔仙元，方有尊者之基。",
  },
  {
    xuHao: "贰",
    neiRong: "主修流派道痕至少三十万",
    shuoMing: "道痕累积三十万，是流派道主的入门门槛。",
  },
  {
    xuHao: "叁",
    neiRong: "流派境界达无上大宗师",
    shuoMing: "于流派之道登峰造极，方称无上大宗师。",
  },
  {
    xuHao: "肆",
    neiRong: "突破天道封锁",
    shuoMing: "九天之上，天道封锁。破之，方能成就尊者。",
  },
];

// ========== 修士头部信息卡片 ==========
function XiuShiTouBu({ onTuPoClick }: { onTuPoClick: () => void }) {
  const xiuShi = useXiuShiStore((s) => s.xiuShi);
  const chuShengQuYu = useXiuShiStore((s) => s.chuShengQuYu);
  const xianYuanDengJi = getNengLiangDengJiMing(xiuShi.zhuanShu);
  const zhuangTaiStyle = getZhuangTaiStyle(xiuShi.zhuangTai);
  const chengHu = getChengHu(xiuShi.zhuanShu);
  const shiXianJing = xiuShi.zhuanShu >= 6;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.15 }}
    >
      <GuCard className="p-5" variant="gold" glow={true}>
        {/* 顶部：仙籍编号 + 状态标签 */}
        <div className="flex items-start justify-between mb-5">
          <div className="font-mono text-[11px] text-[var(--xian-muted)] tracking-[0.15em]">
            仙籍 · {xiuShi.xianJiBianHao}
          </div>
          <div
            className={`px-2.5 py-0.5 border ${zhuangTaiStyle.bg} ${zhuangTaiStyle.border} ${zhuangTaiStyle.text} font-mono text-[10px] tracking-wider`}
          >
            {xiuShi.zhuangTai}
          </div>
        </div>

        {/* 道号（特大号） */}
        <div className="mb-4 text-center">
          <h2
            className="title-serif text-4xl text-[var(--xian-gold)] tracking-[0.3em] mb-2"
            style={{ textShadow: "0 0 20px rgba(197, 160, 89, 0.3)" }}
          >
            {xiuShi.mingCheng}
          </h2>
          <div className="font-mono text-xs text-[var(--xian-muted)] tracking-wider">
            <span className="text-[var(--xian-gold)]">{chengHu}</span> · {xiuShi.chuShen} ·{" "}
            {xiuShi.suoShuShiLi}
          </div>
        </div>

        {/* 境界 + 仙元等级 */}
        <div className="grid grid-cols-2 gap-4 pt-4 border-t border-[var(--xian-line)]">
          <div className="text-center">
            <div className="font-mono text-[10px] text-[var(--xian-muted)] tracking-wider mb-1">
              境 界
            </div>
            <div className="title-serif text-2xl text-[var(--xian-gold)] tracking-wider">
              {zhuanShuToChinese(xiuShi.zhuanShu)}转
              <span className="text-sm ml-1 text-[var(--xian-muted)]">
                {xiuShi.xiaoJingJie}
              </span>
            </div>
          </div>
          <div className="text-center">
            <div className="font-mono text-[10px] text-[var(--xian-muted)] tracking-wider mb-1">
              {shiXianJing ? "仙元等级" : "真元等阶"}
            </div>
            <div className="title-serif text-lg text-[var(--xian-ink)] tracking-wider">
              {xianYuanDengJi}
            </div>
          </div>
        </div>

        {/* 流派 + 出生地 */}
        <div className="grid grid-cols-2 gap-4 pt-4 mt-4 border-t border-[var(--xian-line)]">
          <div className="text-center">
            <div className="font-mono text-[10px] text-[var(--xian-muted)] tracking-wider mb-1">
              主修流派
            </div>
            <div className="title-serif text-base text-[var(--xian-ink)] tracking-wider">
              {xiuShi.zhuXiuLiuPai}
            </div>
          </div>
          <div className="text-center">
            <div className="font-mono text-[10px] text-[var(--xian-muted)] tracking-wider mb-1">
              出生地
            </div>
            <div className="title-serif text-base text-[var(--xian-ink)] tracking-wider">
              {chuShengQuYu}
            </div>
          </div>
        </div>

        {/* 辅修流派 */}
        {xiuShi.fuXiuLiuPai.length > 0 && (
          <div className="pt-4 mt-4 border-t border-[var(--xian-line)]">
            <div className="font-mono text-[10px] text-[var(--xian-muted)] tracking-wider mb-2 text-center">
              辅修流派
            </div>
            <div className="flex flex-wrap justify-center gap-2">
              {xiuShi.fuXiuLiuPai.map((liuPai) => (
                <span
                  key={liuPai}
                  className="px-2 py-1 font-mono text-[10px] text-[var(--xian-ink)] border border-[var(--xian-line)] tracking-wider"
                >
                  {liuPai}
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="pt-4 mt-4 border-t border-[var(--xian-line)]">
          <button
            type="button"
            onClick={onTuPoClick}
            className="w-full py-3 border border-[var(--xian-gold)] bg-[var(--xian-gold)]/10 text-[var(--xian-gold)] font-mono text-sm tracking-[0.3em] hover:bg-[var(--xian-gold)]/20 transition-colors clip-card"
          >
            境 界 突 破
          </button>
        </div>
      </GuCard>
    </motion.div>
  );
}

// ========== 属性面板（真元/空窍 + 寿元 + 货币） ==========
function ShuXingMianBan() {
  const xiuShi = useXiuShiStore((s) => s.xiuShi);
  const kongQiaoYaLi = useXiuShiStore(selectKongQiaoYaLi);
  const kongQiaoFengXian = useXiuShiStore(selectFengXian);
  const maxShouYuan = getMaxShouYuan(xiuShi.zhuanShu);
  const shouYuanColor = getShouYuanColor(xiuShi.shouYuanShengYu, maxShouYuan);

  // 蛊界历：现实流转加主动快进（客户端计算，避免服务端/客户端时间不一致）
  const [guJieLi, setGuJieLi] = useState("");
  useEffect(() => {
    const gengXin = () =>
      setGuJieLi(
        formatGuJieLi(
          xiuShi.chuangJianShiJian,
          Date.now(),
          xiuShi.shiJieKuaiJinNian,
          xiuShi.shiJieKuaiJinYue
        )
      );
    gengXin();
    const dingShiQi = setInterval(gengXin, 60_000);
    return () => clearInterval(dingShiQi);
  }, [xiuShi.chuangJianShiJian, xiuShi.shiJieKuaiJinNian, xiuShi.shiJieKuaiJinYue]);

  // 寿元最大值（六转蛊仙约500年寿元）
  const shouYuanPercent = Math.min((xiuShi.shouYuanShengYu / maxShouYuan) * 100, 100);

  const shiXianJing = xiuShi.zhuanShu >= 6;

  // 真元（六转以下）/ 仙元（六转及以上）：同一份能量的两种称谓
  const nengLiangMingCheng = getNengLiangMingCheng(xiuShi.zhuanShu);
  const nengLiangDengJi = getNengLiangDengJiMing(xiuShi.zhuanShu);
  const nengLiangShangXian = getNengLiangShangXian(xiuShi.zhuanShu, xiuShi.ziZhi, xiuShi.kongQiaoChengShu);
  const nengLiangYuLiang = getNengLiangYuLiang(xiuShi);
  const nengLiangBaiFenBi =
    nengLiangShangXian > 0
      ? Math.round((nengLiangYuLiang / nengLiangShangXian) * 100)
      : 0;
  const kongQiaoMingCheng = shiXianJing ? "仙窍" : "空窍";

  // 空窍压力（仅凡境且十绝体相关，此处作展示用）
  const kongQiaoMaxYaLi = 100;
  const kongQiaoYaLiPercent = Math.min((kongQiaoYaLi / kongQiaoMaxYaLi) * 100, 100);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.25 }}
    >
      <GuCard className="p-4">
        {/* 标题 */}
        <h3 className="title-serif text-sm text-[var(--xian-ink)] tracking-wider mb-4 pb-2 border-b border-[var(--xian-line)] flex items-center gap-2">
          <span className="w-1.5 h-1.5 bg-[var(--xian-gold)]" />
          修 为 状 态
        </h3>

        {xiuShi.tianWaiZhiMo && (
          <div className="mb-4 px-3 py-2 border border-[var(--xian-danger)]/40 bg-[var(--xian-danger)]/5">
            <span className="font-mono text-[10px] text-[var(--xian-danger)] tracking-widest">
              隐 · 天外之魔
            </span>
            <p className="font-mono text-[9px] text-[var(--xian-muted)] mt-1 leading-relaxed">
              此界之外来客。唯此身可承盗天真传。
            </p>
          </div>
        )}

        {/* 寿元剩余 */}
        <div className="mb-4">
          <div className="flex items-center justify-between mb-1.5">
            <span className="font-mono text-[10px] text-[var(--xian-muted)] tracking-wider">
              寿元剩余
            </span>
            <span
              className="font-mono text-xs font-bold"
              style={{ color: shouYuanColor }}
            >
              {xiuShi.shouYuanShengYu} / {maxShouYuan} 年
            </span>
          </div>
          <div className="w-full h-2.5 bg-[var(--xian-line)] skew-progress overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${shouYuanPercent}%` }}
              transition={{ duration: 1, delay: 0.5, ease: "easeOut" }}
              className="h-full"
              style={{ backgroundColor: shouYuanColor }}
            />
          </div>
          <div className="font-mono text-[9px] text-[var(--xian-muted)] mt-1 text-right tracking-wider">
            {guJieLi || "蛊界历 …"} · {SHI_JIE_SU_LV_SHUO_MING}
          </div>
        </div>

        {/* 真元（凡境）/ 仙元（仙境） */}
        <div className="mb-4">
          <div className="flex items-center justify-between mb-1.5">
            <span className="font-mono text-[10px] text-[var(--xian-muted)] tracking-wider">
              {nengLiangMingCheng}余量 · {nengLiangDengJi}
            </span>
            <span className="font-mono text-xs text-[var(--xian-gold)] font-bold">
              {nengLiangYuLiang} / {nengLiangShangXian}
              <span className="text-[var(--xian-muted)] ml-1 font-normal">
                {nengLiangBaiFenBi}%
              </span>
            </span>
          </div>
          <div className="w-full h-2.5 bg-[var(--xian-line)] skew-progress overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${nengLiangBaiFenBi}%` }}
              transition={{ duration: 1, delay: 0.6, ease: "easeOut" }}
              className="h-full"
              style={{
                backgroundImage: "linear-gradient(to right, #C5A059, #FFD700)",
              }}
            />
          </div>
          <div className="font-mono text-[9px] text-[var(--xian-muted)] mt-1 text-right tracking-wider">
            {kongQiaoMingCheng}状态 · 运转正常
          </div>
        </div>

        {/* 空窍压力（游戏化补全，仅十绝体凡境显示） */}
        {!shiXianJing && xiuShi.shiJueTi !== "无" && (
          <div className="mb-4">
            <div className="flex items-center justify-between mb-1.5">
              <span className="font-mono text-[10px] text-[var(--xian-muted)] tracking-wider">
                空窍压力 · 游戏化补全
              </span>
              <span className="font-mono text-xs text-[var(--xian-danger)] font-bold">
                {kongQiaoYaLi} / {kongQiaoMaxYaLi} · {kongQiaoFengXian === "无" ? "稳定" : kongQiaoFengXian}
              </span>
            </div>
            <div className="w-full h-2 bg-[var(--xian-line)] skew-progress overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${kongQiaoYaLiPercent}%` }}
                transition={{ duration: 1, delay: 0.65, ease: "easeOut" }}
                className="h-full bg-[var(--xian-danger)]"
              />
            </div>
          </div>
        )}

        {/* 货币：仙元石 + 元石（仙境两者都显，凡境只显元石） */}
        <div
          className={`grid gap-3 pt-3 border-t border-[var(--xian-line)] ${
            shiXianJing ? "grid-cols-2" : "grid-cols-1"
          }`}
        >
          {shiXianJing && (
            <div className="flex flex-col items-center gap-1">
              <span className="font-mono text-[10px] text-[var(--xian-muted)] tracking-wider">
                仙元石
              </span>
              <span className="font-mono text-lg text-[var(--xian-gold)] font-bold">
                {xiuShi.xianYuanShi}
                <span className="text-xs ml-0.5 text-[var(--xian-muted)]">块</span>
              </span>
            </div>
          )}
          <div className="flex flex-col items-center gap-1">
            <span className="font-mono text-[10px] text-[var(--xian-muted)] tracking-wider">
              元 石
            </span>
            <span className="font-mono text-lg text-[var(--xian-ink)] font-bold">
              {xiuShi.yuanShi.toLocaleString()}
              <span className="text-xs ml-0.5 text-[var(--xian-muted)]">枚</span>
            </span>
          </div>
        </div>
      </GuCard>
    </motion.div>
  );
}

// ========== 道痕面板（仅蛊仙六转及以上显示） ==========
function DaoHenMianBan() {
  const xiuShi = useXiuShiStore((s) => s.xiuShi);

  // 六转前隐藏道痕字段
  if (xiuShi.zhuanShu < 6) {
    return null;
  }

  // 主修流派道痕
  const zhuXiuDaoHen = xiuShi.daoHenLieBiao.find(
    (d) => d.leiXing === xiuShi.zhuXiuLiuPai
  );
  // 辅修流派道痕
  const fuXiuDaoHenList = xiuShi.daoHenLieBiao.filter(
    (d) => d.leiXing !== xiuShi.zhuXiuLiuPai
  );
  // 道痕总数
  const zongDaoHen = xiuShi.daoHenLieBiao.reduce((sum, d) => sum + d.shuLiang, 0);

  // 道痕互斥检测
  const daoHenLeiXingList = xiuShi.daoHenLieBiao.map((d) => d.leiXing);
  const huChiList = jianCeLiuPaiZuHuChi(daoHenLeiXingList);
  const youHuChi = huChiList.length > 0;
  const baoTiJianCe = jianCeBaoTiFengXian(xiuShi.daoHenLieBiao);

  // 获取冲突等级对应的颜色和文字
  const getChongTuYanSe = (dengJi: DaoHenHuChiDui["chongTuDengJi"]): string => {
    switch (dengJi) {
      case "zhongDu":
        return "var(--xian-danger)";
      case "zhong":
        return "#F97316";
      case "qing":
        return "var(--xian-gold)";
    }
  };
  const getChongTuBiaoJi = (dengJi: DaoHenHuChiDui["chongTuDengJi"]): string => {
    switch (dengJi) {
      case "zhongDu":
        return "重度相冲";
      case "zhong":
        return "中度相冲";
      case "qing":
        return "轻度相斥";
    }
  };

  // 六至九转依次面对地灾、天劫、浩劫、万劫
  const peiZhi = getDuJiePeiZhi(xiuShi.zhuanShu);
  const xiaYiJie = { jie: peiZhi.leiXing, jia: peiZhi.daoHenJiangLi };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.35 }}
    >
      <GuCard className="p-4">
        {/* 标题 */}
        <h3 className="title-serif text-sm text-[var(--xian-ink)] tracking-wider mb-4 pb-2 border-b border-[var(--xian-line)] flex items-center gap-2">
          <span className="w-1.5 h-1.5 bg-[var(--xian-gold)]" />
          道 痕
        </h3>

        {/* 主修流派道痕（大字） */}
        <div className="text-center mb-4 pb-4 border-b border-[var(--xian-line)]">
          <div className="font-mono text-[10px] text-[var(--xian-muted)] tracking-wider mb-1">
            主修 · {zhuXiuDaoHen?.leiXing || xiuShi.zhuXiuLiuPai}
          </div>
          <div
            className="title-serif text-4xl text-[var(--xian-gold)] tracking-widest"
            style={{ textShadow: "0 0 15px rgba(197, 160, 89, 0.25)" }}
          >
            {zhuXiuDaoHen?.shuLiang.toLocaleString() || 0}
          </div>
          <div className="font-mono text-[10px] text-[var(--xian-muted)] mt-1">
            道 痕
          </div>
        </div>

        {/* 辅修流派道痕列表 */}
        {fuXiuDaoHenList.length > 0 && (
          <div className="space-y-2 mb-4">
            {fuXiuDaoHenList.map((daoHen) => {
              // 检查该道痕是否与主修或其他道痕存在互斥关系
              const yuZhuXiuHuChi = huChiList.find(
                (c) =>
                  (c.liuPaiA === daoHen.leiXing && c.liuPaiB === xiuShi.zhuXiuLiuPai) ||
                  (c.liuPaiB === daoHen.leiXing && c.liuPaiA === xiuShi.zhuXiuLiuPai)
              );
              const yuQiTaFuXiuHuChi = huChiList.some(
                (c) =>
                  (c.liuPaiA === daoHen.leiXing && fuXiuDaoHenList.some((d) => d.leiXing === c.liuPaiB)) ||
                  (c.liuPaiB === daoHen.leiXing && fuXiuDaoHenList.some((d) => d.leiXing === c.liuPaiA))
              );
              const youChongTu = !!yuZhuXiuHuChi || yuQiTaFuXiuHuChi;
              const chongTuDengJi = yuZhuXiuHuChi?.chongTuDengJi || "qing";
              return (
                <div
                  key={daoHen.liuPaiId}
                  className="flex items-center justify-between"
                >
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs text-[var(--xian-muted)]">
                      辅修 · {daoHen.leiXing}
                    </span>
                    {youChongTu && (
                      <span
                        className="font-mono text-[9px] px-1 py-0.5 border animate-breathe"
                        style={{
                          color: getChongTuYanSe(chongTuDengJi),
                          borderColor: getChongTuYanSe(chongTuDengJi),
                        }}
                      >
                        {getChongTuBiaoJi(chongTuDengJi)}
                      </span>
                    )}
                  </div>
                  <span className="font-mono text-xs text-[var(--xian-ink)]">
                    {daoHen.shuLiang.toLocaleString()} 道痕
                  </span>
                </div>
              );
            })}
          </div>
        )}

        {/* 道痕互斥警告 */}
        {youHuChi && (
          <div
            className="mb-4 p-3 border"
            style={{
              borderColor: baoTiJianCe.youFengXian
                ? "var(--xian-danger)"
                : "rgba(249, 115, 22, 0.5)",
              backgroundColor: baoTiJianCe.youFengXian
                ? "rgba(239, 68, 68, 0.08)"
                : "rgba(249, 115, 22, 0.05)",
            }}
          >
            <div className="flex items-center gap-2 mb-2">
              <span
                className="text-sm"
                style={{
                  color: baoTiJianCe.youFengXian
                    ? "var(--xian-danger)"
                    : "#F97316",
                }}
              >
                ⚠
              </span>
              <span
                className="font-mono text-[11px] font-bold"
                style={{
                  color: baoTiJianCe.youFengXian
                    ? "var(--xian-danger)"
                    : "#F97316",
                }}
              >
                道痕互斥警告
              </span>
            </div>
            {baoTiJianCe.youFengXian ? (
              <p className="font-mono text-[10px] text-[var(--xian-danger)] leading-relaxed animate-breathe">
                {baoTiJianCe.shuoMing}
              </p>
            ) : (
              <div className="space-y-1">
                {huChiList.slice(0, 3).map((chongTu, idx) => (
                  <p
                    key={idx}
                    className="font-mono text-[10px] leading-relaxed"
                    style={{ color: getChongTuYanSe(chongTu.chongTuDengJi) }}
                  >
                    · {chongTu.liuPaiA} ↔ {chongTu.liuPaiB}（
                    {getChongTuBiaoJi(chongTu.chongTuDengJi)}）：
                    {chongTu.shuoMing}
                  </p>
                ))}
                {huChiList.length > 3 && (
                  <p className="font-mono text-[9px] text-[var(--xian-muted)]">
                    ……另有 {huChiList.length - 3} 组道痕相斥
                  </p>
                )}
                <p className="font-mono text-[9px] text-[var(--xian-muted)] mt-1">
                  道痕冲突将降低突破成功率，重度冲突可能导致爆体而亡。
                </p>
              </div>
            )}
          </div>
        )}

        {/* 道痕总数 */}
        <div className="flex items-center justify-between pt-3 border-t border-[var(--xian-line)]">
          <span className="font-mono text-xs text-[var(--xian-muted)] tracking-wider">
            道痕总数
          </span>
          <span className="font-mono text-sm text-[var(--xian-gold)] font-bold">
            {zongDaoHen.toLocaleString()} 道
          </span>
        </div>

        {/* 灾劫道痕增量说明 */}
        <div className="mt-4 pt-3 border-t border-dashed border-[var(--xian-line)]">
          <div className="font-mono text-[10px] text-[var(--xian-muted)] tracking-wider mb-2">
            灾劫道痕增量
          </div>
          <div className="grid grid-cols-4 gap-1 text-center">
            {ZAI_JIE_DAO_HEN_SHUO_MING.map((item) => (
              <div key={item.jie}>
                <div className="font-mono text-[9px] text-[var(--xian-muted)]">
                  {item.jie}
                </div>
                <div className="font-mono text-[10px] text-[var(--xian-gold)]">
                  +{item.jia}
                </div>
              </div>
            ))}
          </div>
          <div className="mt-2 font-mono text-[9px] text-[var(--xian-muted)] text-center leading-relaxed">
            渡过灾劫，道痕自增。下次{xiaYiJie.jie}可增 {xiaYiJie.jia} 道痕
          </div>
        </div>
      </GuCard>
    </motion.div>
  );
}

// ========== 流派境界面板 ==========
function LiuPaiJingJieMianBan() {
  const xiuShi = useXiuShiStore((s) => s.xiuShi);

  // 主修流派道痕与境界
  const zhuXiuDaoHen = xiuShi.daoHenLieBiao.find(
    (d) => d.leiXing === xiuShi.zhuXiuLiuPai
  );
  const zhuXiuJingJie = getLiuPaiJingJieByDaoHen(zhuXiuDaoHen?.shuLiang || 0);

  // 辅修流派道痕与境界
  const fuXiuDaoHenList = xiuShi.daoHenLieBiao.filter(
    (d) => d.leiXing !== xiuShi.zhuXiuLiuPai
  );

  // 六转前隐藏流派境界详细
  if (xiuShi.zhuanShu < 6) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.45 }}
      >
        <GuCard className="p-4">
          <h3 className="title-serif text-sm text-[var(--xian-ink)] tracking-wider mb-4 pb-2 border-b border-[var(--xian-line)] flex items-center gap-2">
            <span className="w-1.5 h-1.5 bg-[var(--xian-gold)]" />
            流派境界
          </h3>
          <div className="text-center py-3">
            <div className="font-mono text-[10px] text-[var(--xian-muted)] tracking-wider mb-2">
              主修 · {xiuShi.zhuXiuLiuPai}
            </div>
            <div className="title-serif text-xl text-[var(--xian-gold)] tracking-widest">
              {zhuXiuJingJie}
            </div>
          </div>
        </GuCard>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.45 }}
    >
      <GuCard className="p-4">
        {/* 标题 */}
        <h3 className="title-serif text-sm text-[var(--xian-ink)] tracking-wider mb-4 pb-2 border-b border-[var(--xian-line)] flex items-center gap-2">
          <span className="w-1.5 h-1.5 bg-[var(--xian-gold)]" />
          流派境界
        </h3>

        {/* 主修流派境界 */}
        <div className="text-center mb-4 pb-4 border-b border-[var(--xian-line)]">
          <div className="font-mono text-[10px] text-[var(--xian-muted)] tracking-wider mb-2">
            主修 · {xiuShi.zhuXiuLiuPai}
          </div>
          <div
            className="title-serif text-2xl text-[var(--xian-gold)] tracking-widest"
            style={{ textShadow: "0 0 10px rgba(197, 160, 89, 0.3)" }}
          >
            {zhuXiuJingJie}
          </div>
        </div>

        {/* 辅修流派境界 */}
        {fuXiuDaoHenList.length > 0 && (
          <div className="space-y-2">
            {fuXiuDaoHenList.map((daoHen) => {
              const jingJie = getLiuPaiJingJieByDaoHen(daoHen.shuLiang);
              return (
                <div
                  key={daoHen.liuPaiId}
                  className="flex items-center justify-between"
                >
                  <span className="font-mono text-xs text-[var(--xian-muted)]">
                    辅修 · {daoHen.leiXing}
                  </span>
                  <span className="font-mono text-xs text-[var(--xian-ink)]">
                    {jingJie}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </GuCard>
    </motion.div>
  );
}

// ========== 仙窍信息面板（仅蛊仙） ==========
function XianQiaoXinXi() {
  const router = useRouter();
  const xiuShi = useXiuShiStore((s) => s.xiuShi);
  const peiZhi = getDuJiePeiZhi(xiuShi.zhuanShu);
  const daoJiShi = xiuShi.zaiJieDaoJiShi ?? 0;

  // 凡蛊师不显示仙窍信息
  if (xiuShi.zhuanShu < 6 || !xiuShi.xianQiaoLeiXing) {
    return null;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.55 }}
    >
      <GuCard className="p-4" variant="gold">
        {/* 标题 */}
        <h3 className="title-serif text-sm text-[var(--xian-gold)] tracking-wider mb-4 pb-2 border-b border-[var(--xian-line)] flex items-center gap-2">
          <span className="w-1.5 h-1.5 bg-[var(--xian-gold)]" />
          仙 窍
        </h3>

        <div className="grid grid-cols-3 gap-3 text-center">
          {/* 仙窍类型 */}
          <div>
            <div className="font-mono text-[10px] text-[var(--xian-muted)] tracking-wider mb-1">
              类 型
            </div>
            <div className="title-serif text-base text-[var(--xian-gold)] tracking-wider">
              {xiuShi.xianQiaoLeiXing}
            </div>
          </div>

          {/* 福地等级 */}
          <div>
            <div className="font-mono text-[10px] text-[var(--xian-muted)] tracking-wider mb-1">
              等 级
            </div>
            <div className="title-serif text-sm text-[var(--xian-ink)] tracking-wider">
              {xiuShi.fuDiDengJi || "未知"}
            </div>
          </div>

          {/* 灾劫倒计时 */}
          <div>
            <div className="font-mono text-[10px] text-[var(--xian-muted)] tracking-wider mb-1">
              灾劫倒计时
            </div>
            <div className="title-serif text-base text-[var(--xian-danger)] tracking-wider">
              {daoJiShi <= 0 ? "已至" : formatNianYue(daoJiShi)}
            </div>
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-[var(--xian-line)]/60 flex items-center justify-between gap-3">
          <p className="font-mono text-[10px] text-[var(--xian-muted)] leading-relaxed">
            下一场：{peiZhi.leiXing} · 已成功 {xiuShi.duJieCiShu ?? 0} 次
          </p>
          <button
            type="button"
            onClick={() => router.push("/du-jie")}
            className="shrink-0 px-3 py-2 border border-[var(--xian-gold)] text-[var(--xian-gold)] font-mono text-[10px] tracking-wider"
          >
            {daoJiShi <= 0 ? "立即应劫" : "查看应劫"}
          </button>
        </div>
      </GuCard>
    </motion.div>
  );
}

// ========== 成尊四条件（仅仙境可见） ==========
function ChengZunSiTiaoJian() {
  const xiuShi = useXiuShiStore((s) => s.xiuShi);

  // 凡境不显示
  if (xiuShi.zhuanShu < 6) {
    return null;
  }

  // 计算各条件完成度（模拟）
  const zhuXiuDaoHen = xiuShi.daoHenLieBiao.find(
    (d) => d.leiXing === xiuShi.zhuXiuLiuPai
  );
  const daoHenShu = zhuXiuDaoHen?.shuLiang || 0;
  const daoHenWanCheng = Math.min((daoHenShu / 300000) * 100, 100);

  const zhuXiuJingJie = getLiuPaiJingJieByDaoHen(daoHenShu);
  const jingJieWanCheng = zhuXiuJingJie === "无上大宗师" ? 100 : daoHenWanCheng * 0.8;

  // 仙元等级判断（七转红枣仙元 → 八转白荔仙元 → 九转黄杏仙元）
  const xianYuanDengJi = getXianYuanDengJi(xiuShi.zhuanShu);
  const baiLiWanCheng =
    xianYuanDengJi === "黄杏仙元" ? 100 : xianYuanDengJi === "白荔仙元" ? 60 : 30;

  // 天道封锁（九转才能突破）
  const tianDaoWanCheng = xiuShi.zhuanShu >= 9 ? 100 : xiuShi.zhuanShu * 10;

  const tiaoJianZhuangTai = [
    baiLiWanCheng,
    daoHenWanCheng,
    jingJieWanCheng,
    tianDaoWanCheng,
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.58 }}
    >
      <GuCard className="p-4" variant="gold" glow={true}>
        {/* 标题 */}
        <h3 className="title-serif text-sm text-[var(--xian-gold)] tracking-wider mb-4 pb-2 border-b border-[var(--xian-line)] flex items-center gap-2">
          <span>◆</span> 成 尊 四 要 件
        </h3>

        <div className="space-y-3">
          {CHENG_ZUN_SI_TIAO_JIAN.map((tiaoJian, idx) => {
            const wanCheng = tiaoJianZhuangTai[idx];
            const wanChengLe = wanCheng >= 100;
            return (
              <div
                key={tiaoJian.xuHao}
                className="p-3 border border-[var(--xian-line)]"
                style={{
                  backgroundColor: wanChengLe
                    ? "rgba(255, 215, 0, 0.08)"
                    : "transparent",
                }}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`w-6 h-6 flex items-center justify-center border text-xs font-mono tracking-wider flex-shrink-0 ${
                      wanChengLe
                        ? "border-[var(--xian-gold)] text-[var(--xian-gold)]"
                        : "border-[var(--xian-line)] text-[var(--xian-muted)]"
                    }`}
                  >
                    {tiaoJian.xuHao}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-mono text-xs text-[var(--xian-ink)] tracking-wider mb-1">
                      {tiaoJian.neiRong}
                    </div>
                    <div className="font-mono text-[10px] text-[var(--xian-muted)] leading-relaxed">
                      {tiaoJian.shuoMing}
                    </div>
                    {/* 进度条 */}
                    <div className="mt-2 w-full h-1 bg-[var(--xian-line)] skew-progress overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${wanCheng}%` }}
                        transition={{
                          duration: 1,
                          delay: 0.7 + idx * 0.1,
                          ease: "easeOut",
                        }}
                        className="h-full"
                        style={{
                          background: wanChengLe
                            ? "linear-gradient(to right, #C5A059, #FFD700)"
                            : "var(--xian-muted)",
                        }}
                      />
                    </div>
                    <div className="mt-1 font-mono text-[9px] text-[var(--xian-muted)] text-right">
                      {wanCheng >= 100 ? "已达成" : `${wanCheng.toFixed(1)}%`}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <p className="mt-4 font-mono text-[10px] text-[var(--xian-muted)] tracking-wider text-center leading-relaxed">
          四件俱全，方可言尊。道阻且长，行则将至。
        </p>
      </GuCard>
    </motion.div>
  );
}

// ========== 蛊虫概览 ==========
function GuChongGaiLan() {
  const router = useRouter();
  const xiuShi = useXiuShiStore((s) => s.xiuShi);

  const guChongShuLiang = xiuShi.kongQiaoFanGu.length;
  const xianGuShuLiang = xiuShi.xianQiaoXianGu.length;
  const kongQiaoRongLiang = getKongQiaoRongLiang(xiuShi);
  const kongQiaoZhanYong = getKongQiaoZhanYong(xiuShi.kongQiaoFanGu);

  // 签到状态（日期在客户端挂载后取值，避免预渲染时固化）
  const qianDaoJi = xiuShi.qianDao;
  const [jinRiZiFu, setJinRiZiFu] = useState("");
  useEffect(() => {
    const d = new Date();
    // 日期须在客户端挂载后取值，避免服务端时区与预渲染固化
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setJinRiZiFu(
      `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`,
    );
  }, []);
  const jinRiYiQian = jinRiZiFu !== "" && qianDaoJi?.zuiHouRiQi === jinRiZiFu;
  const lianXuTianShu = qianDaoJi?.lianXuTianShu ?? 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.65 }}
    >
      <GuCard
        className="p-4 cursor-pointer"
        variant="default"
        onClick={() => router.push("/wan-gu-tu-lu")}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 flex items-center justify-center border border-[var(--xian-line)]">
              <span className="text-xl text-[var(--xian-gold)]">◈</span>
            </div>
            <div>
              <h3 className="title-serif text-sm text-[var(--xian-ink)] tracking-wider mb-0.5">
                蛊虫概览
              </h3>
              <p className="font-mono text-[10px] text-[var(--xian-muted)]">
                点击查看万蛊图录
              </p>
            </div>
          </div>

          <div className="text-right">
            <div className="font-mono text-sm text-[var(--xian-ink)]">
              {guChongShuLiang + xianGuShuLiang}
              <span className="text-xs ml-0.5 text-[var(--xian-muted)]">只</span>
            </div>
            <div className="font-mono text-[10px] text-[var(--xian-gold)]">
              仙蛊 {xianGuShuLiang} 只
            </div>
            <div className="font-mono text-[10px] text-[var(--xian-muted)]">
              {xiuShi.zhuanShu >= 6 ? "仙窍" : "空窍"} {kongQiaoZhanYong}/{kongQiaoRongLiang} 蛊位
            </div>
          </div>
        </div>
      </GuCard>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.7 }}
      >
        <GuCard
          className="p-4 cursor-pointer"
          variant="default"
          onClick={() => router.push("/qian-dao")}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 flex items-center justify-center border border-[var(--xian-line)]">
                <span className="text-xl text-[var(--xian-gold)]">◷</span>
              </div>
              <div>
                <h3 className="title-serif text-sm text-[var(--xian-ink)] tracking-wider mb-0.5">
                  每日签到
                </h3>
                <p className="font-mono text-[10px] text-[var(--xian-muted)]">
                  连签七日，元石自来
                </p>
              </div>
            </div>
            <div className="text-right">
              <div className="font-mono text-sm text-[var(--xian-ink)]">
                {lianXuTianShu}
                <span className="text-xs ml-0.5 text-[var(--xian-muted)]">日</span>
              </div>
              <div className="font-mono text-[10px] text-[var(--xian-gold)]">
                {jinRiYiQian ? "今日已签" : "今日未签"}
              </div>
            </div>
          </div>
        </GuCard>
      </motion.div>
    </motion.div>
  );
}

// ========== 传承记录 ==========
function ChuanChengJiLu() {
  const router = useRouter();
  const yiPoJieChuanCheng = useXiuShiStore((s) => s.yiPoJieChuanCheng);
  const chuanChengShu = yiPoJieChuanCheng.length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.6 }}
    >
      <GuCard
        className="p-4 cursor-pointer"
        variant="gold"
        onClick={() => router.push("/chuan-cheng")}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 flex items-center justify-center border border-[var(--xian-line)]">
              <span className="text-xl text-[var(--xian-gold)]">承</span>
            </div>
            <div>
              <h3 className="title-serif text-sm text-[var(--xian-ink)] tracking-wider mb-0.5">
                传承记录
              </h3>
              <p className="font-mono text-[10px] text-[var(--xian-muted)]">
                已破解传承 · 点击查看
              </p>
            </div>
          </div>

          <div className="text-right">
            <div className="font-mono text-sm text-[var(--xian-ink)]">
              {chuanChengShu}
              <span className="text-xs ml-0.5 text-[var(--xian-muted)]">处</span>
            </div>
          </div>
        </div>
      </GuCard>
    </motion.div>
  );
}

// ========== 天意香火入口 ==========
function XiangHuoRuKou() {
  const router = useRouter();
  const xiuShi = useXiuShiStore((s) => s.xiuShi);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.7 }}
    >
      <GuCard
        variant="gold"
        className="p-4 cursor-pointer"
        glow={true}
        onClick={() => router.push("/xian-ji/xiang-huo")}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 flex items-center justify-center border border-[var(--xian-gold)]/40">
              <span className="text-xl text-[var(--xian-gold)]">◎</span>
            </div>
            <div>
              <h3 className="title-serif text-sm text-[var(--xian-gold)] tracking-wider mb-0.5">
                天意香火
              </h3>
              <p className="font-mono text-[10px] text-[var(--xian-muted)]">
                燃香供奉 · 助仙网运转
              </p>
            </div>
          </div>

          <div className="text-right">
            <div className="font-mono text-sm text-[var(--xian-gold)] font-bold">
              {xiuShi.xiangHuoYuanLi}
              <span className="text-xs ml-0.5 text-[var(--xian-muted)]">愿力</span>
            </div>
            <div className="font-mono text-[10px] text-[var(--xian-muted)]">
              称号 · {xiuShi.xiangHuoChengHao}
            </div>
          </div>
        </div>

        {/* 愿力换算公式提示 */}
        <div className="mt-3 pt-3 border-t border-dashed border-[var(--xian-line)]">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] text-[var(--xian-muted)] tracking-wider">
              愿力换算
            </span>
            <span className="font-mono text-[10px] text-[var(--xian-gold)]">
              愿力 = 金额 × 3
            </span>
          </div>
        </div>
      </GuCard>
    </motion.div>
  );
}

// ========== 仙网视界（双主题手动切换，强制覆盖包五·第四条） ==========
function XianWangShiJie() {
  const userPreference = useThemeStore((s) => s.userPreference);
  const activeTheme = useThemeStore((s) => s.activeTheme);
  const setUserPreference = useThemeStore((s) => s.setUserPreference);

  // 深色区域压制期间禁止手动切换
  const beiYaZhi = activeTheme === "REGION_FORCED";
  const dangQian: "LIGHT" | "DARK" = activeTheme === "LIGHT" ? "LIGHT" : "DARK";

  const xuanXiang: { key: "LIGHT" | "DARK"; ming: string }[] = [
    { key: "LIGHT", ming: "阳世显照（亮色）" },
    { key: "DARK", ming: "幽界暗视（深色）" },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.7 }}
    >
      <h3 className="title-serif text-sm text-[var(--xian-gold)] tracking-wider mb-4 pb-2 border-b border-[var(--xian-line)] flex items-center gap-2">
        <span>◐</span> 仙网视界
      </h3>
      <GuCard className="p-4" variant="default">
        <div className={`grid grid-cols-2 gap-3 ${beiYaZhi ? "disabled-state" : ""}`}>
          {xuanXiang.map((x) => {
            const active = dangQian === x.key;
            return (
              <button
                key={x.key}
                type="button"
                disabled={beiYaZhi}
                onClick={() => setUserPreference(x.key)}
                className={`py-3 px-2 font-mono text-xs tracking-wider border transition-colors clip-card ${
                  active
                    ? "border-[var(--xian-gold)] text-[var(--xian-gold)] bg-[var(--xian-gold)]/10"
                    : "border-[var(--xian-line)] text-[var(--xian-muted)] hover:border-[var(--xian-muted)]"
                }`}
              >
                {x.ming}
              </button>
            );
          })}
        </div>
        <p className="mt-3 font-mono text-[10px] text-[var(--xian-muted)] tracking-wider">
          当前偏好：{userPreference === "LIGHT" ? "阳世显照" : "幽界暗视"}
          {beiYaZhi ? " · 区域强制覆盖中" : ""}
        </p>
        {beiYaZhi && (
          <p className="mt-1 font-mono text-[10px] text-[var(--xian-danger)] tracking-wider">
            {JIN_ZHI_LIANG_SE_TI_SHI}
          </p>
        )}
      </GuCard>
    </motion.div>
  );
}

// ========== 宝黄天匿名代号（第七号强制覆盖包·60.5 出价者代号） ==========
function BaoHuangTianDaiHaoSheZhi() {
  const { xiuShi, baoHuangTianNiMingDaiHao, setBaoHuangTianNiMingDaiHao } =
    useXiuShiStore();
  const [shuRu, setShuRu] = useState(baoHuangTianNiMingDaiHao ?? "");
  const [tiShi, setTiShi] = useState("");

  // 默认代号：六转及以上为「匿名蛊仙」，五转及以下为「神秘散修」
  const moRenDaiHao =
    xiuShi.zhuanShu >= 6
      ? `匿名蛊仙 Lv.${xiuShi.zhuanShu}`
      : `神秘散修 Lv.${xiuShi.zhuanShu}`;

  const baoCun = () => {
    const zhi = shuRu.trim();
    if (zhi.length > 12) {
      setTiShi("代号不得超过 12 字，天意不受冗名。");
      return;
    }
    setBaoHuangTianNiMingDaiHao(zhi ? zhi : null);
    setTiShi(zhi ? "匿名代号已锁定，全局固定。" : "已恢复默认代号。");
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.72 }}
    >
      <h3 className="title-serif text-sm text-[var(--xian-gold)] tracking-wider mb-4 pb-2 border-b border-[var(--xian-line)] flex items-center gap-2">
        <span>◈</span> 宝黄天匿名代号
      </h3>
      <GuCard className="p-4" variant="gold">
        <p className="font-mono text-[10px] text-[var(--xian-muted)] tracking-wider leading-relaxed mb-3">
          仙籍设定一次，全局固定。宝黄天出价、求购、成交皆以此代号示人，不露真名。
        </p>
        <input
          type="text"
          value={shuRu}
          maxLength={12}
          onChange={(e) => setShuRu(e.target.value)}
          placeholder={moRenDaiHao}
          className="w-full px-3 py-2.5 bg-transparent border border-[var(--xian-line)] text-[var(--xian-ink)] font-mono text-xs tracking-wider outline-none focus:border-[var(--xian-gold)] clip-card"
        />
        <button
          type="button"
          onClick={baoCun}
          className="mt-3 w-full py-2.5 font-mono text-xs tracking-[0.2em] border border-[var(--xian-gold)] text-[var(--xian-gold)] hover:bg-[var(--xian-gold)]/10 transition-colors clip-card"
        >
          锁 定 代 号
        </button>
        <p className="mt-3 font-mono text-[10px] text-[var(--xian-muted)] tracking-wider">
          当前代号：<span className="text-[var(--xian-gold)]">{baoHuangTianNiMingDaiHao ?? moRenDaiHao}</span>
        </p>
        {tiShi && (
          <p className="mt-1 font-mono text-[10px] text-[var(--xian-ink)] tracking-wider">
            {tiShi}
          </p>
        )}
      </GuCard>
    </motion.div>
  );
}

// ========== 底部操作区 ==========
function CaoZuoQu() {
  const router = useRouter();
  const dengChu = useAuthStore((s) => s.dengChu);
  const [tuiChuZhong, setTuiChuZhong] = useState(false);

  const handleTuiChu = async () => {
    if (tuiChuZhong) return;
    setTuiChuZhong(true);
    await dengChu();
    router.replace("/");
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.75 }}
      className="space-y-3"
    >
      {/* 关于按钮 */}
      <GuCard className="p-4 cursor-pointer" variant="default" onClick={() => router.push("/guan-yu")}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 flex items-center justify-center border border-[var(--xian-line)]">
              <span className="text-base text-[var(--xian-muted)]">卍</span>
            </div>
            <span className="font-mono text-sm text-[var(--xian-muted)] tracking-wider">
              关 于
            </span>
          </div>
          <span className="text-[var(--xian-muted)] text-sm">›</span>
        </div>
      </GuCard>

      {/* 退出登录按钮 */}
      <GuCard
        className={`p-4 ${tuiChuZhong ? "opacity-60" : "cursor-pointer"}`}
        variant="blood"
        onClick={handleTuiChu}
      >
        <div className="flex items-center justify-center gap-2">
          <span className="text-base text-[var(--xian-danger)]">⏻</span>
          <span className="font-mono text-sm text-[var(--xian-danger)] tracking-[0.3em]">
            {tuiChuZhong ? "退 出 中……" : "退 出 登 录"}
          </span>
        </div>
      </GuCard>
    </motion.div>
  );
}

// ========== 势力归属卡片 ==========
function ShiLiGuiShuKaPian() {
  const xiuShi = useXiuShiStore((s) => s.xiuShi);
  const chuShengQuYu = useXiuShiStore((s) => s.chuShengQuYu);
  const [jieYuanTanKai, setJieYuanTanKai] = useState(false);
  const dangQianShiLi = getShiLiByMingCheng(xiuShi.suoShuShiLi);
  const shiSanXiu =
    !dangQianShiLi || dangQianShiLi.jieYuan?.sanXiuShiLi || xiuShi.suoShuShiLi === "散修联盟";

  const zhenYingYanSe = (() => {
    if (!dangQianShiLi?.jieYuan) return "var(--xian-muted)";
    switch (dangQianShiLi.jieYuan.zhenYing) {
      case "正道":
        return "var(--xian-gold)";
      case "魔道":
        return "var(--xian-danger)";
      default:
        return "var(--xian-muted)";
    }
  })();

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.5 }}
      >
        <GuCard className="p-4" variant="gold">
          <h3 className="title-serif text-sm text-[var(--xian-gold)] tracking-wider mb-4 pb-2 border-b border-[var(--xian-line)] flex items-center justify-between">
            <span className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 bg-[var(--xian-gold)]" />
              势力归属
            </span>
            {dangQianShiLi?.jieYuan && (
              <span
                className="font-mono text-[10px] tracking-wider px-2 py-0.5 border"
                style={{ color: zhenYingYanSe, borderColor: zhenYingYanSe }}
              >
                {dangQianShiLi.jieYuan.zhenYing}
              </span>
            )}
          </h3>

          <div className="space-y-3">
            {/* 势力名称 */}
            <div className="flex items-center justify-between">
              <div className="font-mono text-[11px] text-[var(--xian-muted)] tracking-wider">
                所属势力
              </div>
              <div className="title-serif text-base" style={{ color: zhenYingYanSe }}>
                {xiuShi.suoShuShiLi || "游历散修"}
              </div>
            </div>

            {/* 声望 */}
            <div className="flex items-center justify-between">
              <div className="font-mono text-[11px] text-[var(--xian-muted)] tracking-wider">
                声望值
              </div>
              <div
                className="font-mono text-sm"
                style={{
                  color:
                    xiuShi.shengWangZhi >= 0
                      ? "var(--xian-gold)"
                      : "var(--xian-danger)",
                }}
              >
                {xiuShi.shengWangZhi >= 0 ? "+" : ""}
                {xiuShi.shengWangZhi}
              </div>
            </div>

            {/* 势力特色 */}
            {dangQianShiLi?.jieYuan && !shiSanXiu && (
              <div className="pt-2 border-t border-[var(--xian-line)]">
                <p className="font-mono text-[11px] text-[var(--xian-ink)] leading-relaxed">
                  {dangQianShiLi.jieYuan.shiLiTeSe}
                </p>
              </div>
            )}

            {/* 散修提示 */}
            {shiSanXiu && (
              <div className="pt-2 border-t border-[var(--xian-line)]">
                <p className="font-mono text-[11px] text-[var(--xian-muted)] leading-relaxed italic">
                  游历散修，无门无派。虽不受约束，亦难获宗门庇佑。
                </p>
              </div>
            )}

            {/* 操作按钮 */}
            <div className="pt-2">
              {shiSanXiu ? (
                <button
                  type="button"
                  onClick={() => setJieYuanTanKai(true)}
                  className="w-full py-2 font-mono text-xs tracking-[0.3em] border border-[var(--xian-gold)] text-[var(--xian-gold)] hover:bg-[var(--xian-gold)] hover:text-[var(--xian-ink)] transition-colors clip-card"
                >
                  寻 访 势 力
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    if (confirm("叛出师门将声望清零，汝可敢？")) {
                      useXiuShiStore.getState().tuiChuShiLi();
                    }
                  }}
                  className="w-full py-2 font-mono text-xs tracking-[0.3em] border border-[var(--xian-danger)] text-[var(--xian-danger)] hover:bg-[var(--xian-danger)] hover:text-white transition-colors clip-card"
                >
                  叛 出 师 门
                </button>
              )}
            </div>
          </div>
        </GuCard>
      </motion.div>

      {/* 结缘弹窗 */}
      {jieYuanTanKai && (
        <JieYuanTanKuang
          chuShengQuYu={chuShengQuYu}
          zhuanShu={xiuShi.zhuanShu}
          shengWangZhi={xiuShi.shengWangZhi}
          onClose={() => setJieYuanTanKai(false)}
        />
      )}
    </>
  );
}

// ========== 结缘弹窗 ==========
function JieYuanTanKuang({
  chuShengQuYu,
  zhuanShu,
  shengWangZhi,
  onClose,
}: {
  chuShengQuYu: string;
  zhuanShu: number;
  shengWangZhi: number;
  onClose: () => void;
}) {
  const [xuanZhongShiLi, setXuanZhongShiLi] = useState<ShiLi | null>(null);
  const [shuaXinJi, setShuaXinJi] = useState(0);

  // 筛选出玩家可尝试结缘的势力（含未达条件但可查看的）
  const keJieYuanShiLi = shiLiList.filter((s) => s.jieYuan);

  const getDengJiYanSe = (dengJi?: string) => {
    switch (dengJi) {
      case "顶级":
        return "#FFD700";
      case "内门":
        return "#C5A059";
      default:
        return "#8C7A5B";
    }
  };

  const getZhenYingYanSe = (zhenYing?: string) => {
    switch (zhenYing) {
      case "正道":
        return "#C5A059";
      case "魔道":
        return "#8B0000";
      default:
        return "#8C7A5B";
    }
  };

  const nengFouJieYuan = (shiLi: ShiLi): { keYi: boolean; yuanYin: string } => {
    if (!shiLi.jieYuan) return { keYi: false, yuanYin: "不可结缘" };
    const jy = shiLi.jieYuan;
    if (zhuanShu < jy.zuiDiJingJie) {
      return { keYi: false, yuanYin: `需${jy.zuiDiJingJie}转` };
    }
    if (jy.teDingWuYu && jy.teDingWuYu !== chuShengQuYu && jy.teDingWuYu !== "五域") {
      return { keYi: false, yuanYin: `需${jy.teDingWuYu}出身` };
    }
    if (jy.xuYaoZhengShengWang && shengWangZhi < 0) {
      return { keYi: false, yuanYin: "声望为负" };
    }
    return { keYi: true, yuanYin: "可结缘" };
  };

  const handleQueRenJieYuan = () => {
    if (!xuanZhongShiLi) return;
    const jiaoYan = useXiuShiStore.getState().jiaoYanJieYuan(xuanZhongShiLi.id);
    if (!jiaoYan.ok) {
      alert(jiaoYan.msg);
      return;
    }
    // 魔道势力：先弹出投名状警告，二次确认后方可结缘
    if (jiaoYan.moDaoJingGao) {
      if (!confirm(jiaoYan.msg)) return;
    }
    const res = useXiuShiStore.getState().jieYuanShiLi(xuanZhongShiLi.id);
    if (res.ok) {
      setShuaXinJi((n) => n + 1);
      onClose();
    } else {
      alert(res.msg);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-[#FDFBF7] border-t-2 border-[var(--xian-gold)] sm:border-2 sm:clip-card"
        onClick={(e) => e.stopPropagation()}
        style={{ maxHeight: "85vh" }}
      >
        {/* 标题 */}
        <div className="p-4 border-b border-[var(--xian-line)] flex items-center justify-between">
          <h3 className="title-serif text-lg text-[var(--xian-ink)] tracking-widest">
            势力结缘
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="text-[var(--xian-muted)] hover:text-[var(--xian-ink)] text-xl"
          >
            ×
          </button>
        </div>

        {/* 说明 */}
        <div className="px-4 py-3 border-b border-[var(--xian-line)] bg-[#FAF7F0]">
          <p className="font-mono text-[11px] text-[var(--xian-muted)] leading-relaxed">
            结缘乃修行大事。宗门庇佑资源丰厚，然规矩森严；散修逍遥无拘，却无依无靠。
            <br />
            汝当前境界：<span className="text-[var(--xian-ink)]">{zhuanShu} 转</span>
            ，出生地：<span className="text-[var(--xian-ink)]">{chuShengQuYu}</span>
            ，声望：
            <span
              style={{
                color: shengWangZhi >= 0 ? "#C5A059" : "#8B0000",
              }}
            >
              {shengWangZhi >= 0 ? "+" : ""}
              {shengWangZhi}
            </span>
          </p>
        </div>

        {/* 势力列表 */}
        <div className="overflow-y-auto p-4 space-y-2" style={{ maxHeight: "50vh" }}>
          {keJieYuanShiLi.map((shiLi) => {
            const jieGuo = nengFouJieYuan(shiLi);
            const isSelected = xuanZhongShiLi?.id === shiLi.id;
            return (
              <div
                key={shiLi.id}
                onClick={() => jieGuo.keYi && setXuanZhongShiLi(shiLi)}
                className={`p-3 border transition-colors ${
                  isSelected
                    ? "border-[var(--xian-gold)] bg-[#FAF7F0]"
                    : jieGuo.keYi
                      ? "border-[var(--xian-line)] hover:border-[var(--xian-gold)] cursor-pointer"
                      : "border-[var(--xian-line)] opacity-50 cursor-not-allowed"
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="title-serif text-sm text-[var(--xian-ink)]">
                    {shiLi.mingCheng}
                  </span>
                  <span
                    className="font-mono text-[10px] px-1.5 py-0.5 border"
                    style={{
                      color: getZhenYingYanSe(shiLi.jieYuan?.zhenYing),
                      borderColor: getZhenYingYanSe(shiLi.jieYuan?.zhenYing),
                    }}
                  >
                    {shiLi.jieYuan?.zhenYing}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] text-[var(--xian-muted)]">
                    {shiLi.jieYuan?.dengJi}级 · {shiLi.suoZaiQuYu}
                  </span>
                  <span
                    className="font-mono text-[10px]"
                    style={{
                      color: jieGuo.keYi
                        ? getDengJiYanSe(shiLi.jieYuan?.dengJi)
                        : "#8B0000",
                    }}
                  >
                    {jieGuo.yuanYin}
                  </span>
                </div>
                <p className="font-mono text-[10px] text-[var(--xian-muted)] mt-1.5 leading-relaxed line-clamp-2">
                  {shiLi.jieYuan?.shiLiTeSe}
                </p>
              </div>
            );
          })}
        </div>

        {/* 底部操作 */}
        <div className="p-4 border-t border-[var(--xian-line)] flex gap-3">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2.5 font-mono text-xs tracking-[0.3em] border border-[var(--xian-line)] text-[var(--xian-muted)] hover:border-[var(--xian-ink)] hover:text-[var(--xian-ink)] transition-colors clip-card"
          >
            取 消
          </button>
          <button
            type="button"
            onClick={handleQueRenJieYuan}
            disabled={!xuanZhongShiLi}
            className={`flex-1 py-2.5 font-mono text-xs tracking-[0.3em] transition-colors clip-card ${
              xuanZhongShiLi
                ? "bg-[var(--xian-gold)] text-[var(--xian-ink)] hover:brightness-110"
                : "bg-[var(--xian-line)] text-[var(--xian-muted)] cursor-not-allowed"
            }`}
          >
            立 投 名 状
          </button>
        </div>
      </div>
    </div>
  );
}

// ========== 主页面 ==========
export default function XianJiPage() {
  const [souSuoCi, setSouSuoCi] = useState("");
  const [zhanKaiTuPo, setZhanKaiTuPo] = useState(false);
  const xiuShi = useXiuShiStore((s) => s.xiuShi);
  const shiGuXian = xiuShi.zhuanShu >= 6 && Boolean(xiuShi.xianQiaoLeiXing);
  const ci = souSuoCi.trim().toLowerCase();

  // 仙籍页搜索范围：个人蛊虫、传承、香火记录（扩展包六·第五十七章）
  const souSuoXiangMu = [
    {
      key: "gu-chong",
      jianCi: ["蛊虫", "仙蛊", "蛊", "图录", "概览"],
      node: <GuChongGaiLan />,
    },
    {
      key: "chuan-cheng",
      jianCi: ["传承", "记录", "破解"],
      node: <ChuanChengJiLu />,
    },
    {
      key: "xiang-huo",
      jianCi: ["香火", "供奉", "愿力", "燃香"],
      node: <XiangHuoRuKou />,
    },
  ];
  const mingZhongXiangMu = ci
    ? souSuoXiangMu.filter((x) =>
        x.jianCi.some(
          (k) => k.toLowerCase().includes(ci) || ci.includes(k.toLowerCase())
        )
      )
    : souSuoXiangMu;

  // 仙籍页专属白金黄主题变量覆盖：
  // 珍珠白(#FDFBF7)背景、纯白(#FFFFFF)卡片、暗金(#C5A059)边框、柔和金影
  const pageThemeStyle: React.CSSProperties = {
    "--xian-base": "#FDFBF7",
    "--xian-paper": "#FFFFFF",
    "--xian-line": "#E5DCC8",
    "--xian-gold": "#C5A059",
    "--xian-bright-gold": "#FFD700",
    "--xian-ink": "#1A1A1A",
    "--xian-muted": "#8C7A5B",
    "--xian-shadow": "0 4px 12px rgba(197, 160, 89, 0.15)",
  } as React.CSSProperties;

  if (zhanKaiTuPo) {
    return (
      <JingJieTuPoClient
        qianRu
        onBack={() => setZhanKaiTuPo(false)}
      />
    );
  }

  return (
    <div
      className="min-h-screen flex flex-col bg-[var(--xian-base)] pb-20 xian-ji-page"
      style={pageThemeStyle}
    >
      {/* 1. 顶部警告横幅 */}
      <WarningBanner variant="green" />

      {/* 2. 页面标题区 */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
        className="px-4 pt-4 pb-3 border-b border-[var(--xian-line)]"
      >
        <div className="max-w-md mx-auto">
          <h1 className="title-serif text-2xl text-[var(--xian-ink)] tracking-widest mb-1">
            仙籍
          </h1>
          <p className="font-mono text-xs text-[var(--xian-muted)] tracking-[0.2em]">
            修士印记
          </p>
        </div>
      </motion.div>

      {/* 主内容区 */}
      <div className="flex-1 px-4 py-4 space-y-4 max-w-md mx-auto w-full">
        {/* 搜索栏（第五十七章：我的仙蛊 / 传承记录 / 香火） */}
        <SouSuoLan
          value={souSuoCi}
          onChange={setSouSuoCi}
          placeholder="搜索我的仙蛊、传承记录、香火…"
        />

        {/* 修士头部信息卡片（含真实破境入口） */}
        <XiuShiTouBu onTuPoClick={() => setZhanKaiTuPo(true)} />

        {/* 凡俗时间跳过：未辟仙窍时置于仙籍前部 */}
        {!shiGuXian && <ShiJianKuaiJinKa shiGuXian={false} />}

        {/* 打坐修行：仅凡境一至五转显示（组件内部守卫） */}
        <XiuXingKa />

        {/* 属性面板（修为状态） */}
        <ShuXingMianBan />

        {/* 道痕面板（仅仙境） */}
        <DaoHenMianBan />

        {/* 流派境界 */}
        <LiuPaiJingJieMianBan />

        {/* 势力归属（扩展包·势力结缘系统） */}
        <ShiLiGuiShuKaPian />

        {/* 仙窍信息（仅蛊仙） */}
        <XianQiaoXinXi />

        {/* 成尊四条件（仅仙境） */}
        <ChengZunSiTiaoJian />

        {/* 蛊虫概览 / 传承记录 / 天意香火入口（受搜索过滤） */}
        {mingZhongXiangMu.length > 0 ? (
          mingZhongXiangMu.map((xiang) => (
            <div key={xiang.key}>{xiang.node}</div>
          ))
        ) : (
          <div className="py-12 text-center">
            <div className="text-3xl text-[var(--xian-line)] mb-3">◈</div>
            <p className="font-mono text-sm text-[var(--xian-muted)] tracking-wider">
              {TIAN_DAO_MANG_MANG_WU_JIE_GUO}
            </p>
          </div>
        )}

        {/* 仙网视界（双主题手动切换） */}
        <XianWangShiJie />

        {/* 宝黄天匿名代号 */}
        <BaoHuangTianDaiHaoSheZhi />

        {/* 底部操作区 */}
        <CaoZuoQu />
      </div>

      {/* 底部导航栏（仙籍tab激活） */}
      <DiBuDaoHang />
    </div>
  );
}
