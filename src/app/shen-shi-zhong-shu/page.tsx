"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import WarningBanner from "@/components/WarningBanner";
import GuCard from "@/components/GuCard";
import DiBuDaoHang from "@/components/DiBuDaoHang";
import TianYiGongGaoBanner from "@/components/TianYiGongGaoBanner";
import QuYuZhuTiGuanLi from "@/components/QuYuZhuTiGuanLi";
import QuYuBeiJing from "@/components/QuYuBeiJing";
import QuanJuSouSuo from "@/components/QuanJuSouSuo";
import XinShouYinDao from "@/components/XinShouYinDao";
import { useXiuShiStore, getShouYuanColor, getMaxShouYuan, getZhuangTaiStyle } from "@/store/useXiuShiStore";
import { duQuGuDouDaoHenMeiRi } from "@/lib/guDouJiangLi";
import { formatNianYue } from "@/lib/shiJieShiJian";
import type { TianYiGongGao } from "@/types";
import { getChengHu } from "@/constants/chengHu";
import { XIANG_HUO_MING_LU_KAI_QI } from "@/constants/shiShe";
import { jieXiQuYuZhuTi } from "@/constants/regionTheme";
import {
  getNengLiangMingCheng,
  getNengLiangShangXian,
  getNengLiangYuLiang,
  getNengLiangDengJiMing,
} from "@/constants/zhenYuan";
import {
  BAO_HUANG_TIAN_FAN_JING_JIN_RU,
  isLiangTianShengLing,
} from "@/types/baoHuangTian";

/**
 * 神识中枢首页
 * 仙网接入后的主控制台，展示修士核心信息与功能入口
 */

// ========== 仙网情报池 ==========
const QING_BAO_CHI = [
  { time: "寅时三刻", content: "南疆十万大山深处地脉异动，疑有野生仙蛊出世。" },
  { time: "寅时一刻", content: "北原三处福地同时遭遇地灾，长生天启动镇运天宫。" },
  { time: "丑时末刻", content: "天庭悬赏通缉方源（六转），献其踪迹者赏仙元石。" },
  { time: "丑时中刻", content: "影宗分魂最近一次出现在西漠狂炎界壁附近。" },
  { time: "子时末刻", content: "东海苍水界壁因地潮而脆弱，跨域蛊仙请注意仙元消耗。" },
  { time: "子时初刻", content: "中洲圣贤界壁检测到未知空间波动，疑似上古战阵复苏。" },
  { time: "亥时三刻", content: "南疆青茅山古月一族招募蛊师，镇压太阴河倒流。" },
  { time: "亥时初刻", content: "北原长生天运道异动，巨阳仙尊仙僵似乎有所感应。" },
];

// ========== 灵脉信号强度 ==========
const LING_MAI_XIN_HAO = [
  { level: 1, label: "微弱" },
  { level: 2, label: "一般" },
  { level: 3, label: "良好" },
  { level: 4, label: "优秀" },
  { level: 5, label: "满格" },
];

// ========== XianWangStatus 组件 ==========
function XianWangStatus() {
  const xiuShi = useXiuShiStore((s) => s.xiuShi);
  const chengHu = getChengHu(xiuShi.zhuanShu);
  const [currentTime, setCurrentTime] = useState("");
  const [signalLevel] = useState(4); // 灵脉信号强度

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const hours = now.getHours().toString().padStart(2, "0");
      const minutes = now.getMinutes().toString().padStart(2, "0");
      const seconds = now.getSeconds().toString().padStart(2, "0");
      setCurrentTime(`${hours}:${minutes}:${seconds}`);
    };
    updateTime();
    const timer = setInterval(updateTime, 1000);
    return () => clearInterval(timer);
  }, []);

  const signalInfo = LING_MAI_XIN_HAO[signalLevel - 1];

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.1 }}
      className="flex items-center justify-between px-4 py-3 border-b border-[var(--xian-line)]"
    >
      {/* 左侧：仙网连接状态 */}
      <div className="flex items-center gap-2">
        <div className="relative">
          <div className="w-2 h-2 bg-[var(--xian-primary)] animate-breathe" />
          <div className="absolute inset-0 w-2 h-2 bg-[var(--xian-primary)]/50 blur-[2px] animate-breathe" />
        </div>
        <span className="font-mono text-xs text-[var(--xian-primary)] tracking-wider">
          {chengHu}，仙网已连接
        </span>
      </div>

      {/* 右侧：时间 + 信号 */}
      <div className="flex items-center gap-4">
        <span className="font-mono text-xs text-[var(--xian-muted)]">
          {currentTime}
        </span>
        <div className="flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((i) => (
            <div
              key={i}
              className={`w-1 ${
                i <= signalLevel ? "bg-[var(--xian-primary)]" : "bg-[var(--xian-line)]"
              }`}
              style={{ height: `${i * 3 + 4}px` }}
            />
          ))}
          <span className="font-mono text-[10px] text-[var(--xian-muted)] ml-1">
            {signalInfo.label}
          </span>
        </div>
      </div>
    </motion.div>
  );
}

// ========== XiuShiPanel 组件 ==========
function XiuShiPanel() {
  const xiuShi = useXiuShiStore((s) => s.xiuShi);
  const xianYuanDengJi = getNengLiangDengJiMing(xiuShi.zhuanShu);
  const maxShouYuan = getMaxShouYuan(xiuShi.zhuanShu);
  const shouYuanColor = getShouYuanColor(xiuShi.shouYuanShengYu, maxShouYuan);
  const zhuangTaiStyle = getZhuangTaiStyle(xiuShi.zhuangTai);

  // 寿元最大值（六转蛊仙约500年寿元，凡境约100年）
  const shouYuanPercent = Math.min((xiuShi.shouYuanShengYu / maxShouYuan) * 100, 100);

  // 真元（六转以下）/ 仙元（六转及以上）
  const nengLiangMingCheng = getNengLiangMingCheng(xiuShi.zhuanShu);
  const nengLiangShangXian = getNengLiangShangXian(xiuShi.zhuanShu, xiuShi.ziZhi, xiuShi.kongQiaoChengShu);
  const nengLiangYuLiang = getNengLiangYuLiang(xiuShi);
  const nengLiangPercent =
    nengLiangShangXian > 0
      ? Math.round((nengLiangYuLiang / nengLiangShangXian) * 100)
      : 0;

  // 凡境/仙境区分
  const shiXianJing = xiuShi.zhuanShu >= 6;
  const dengJiMingCheng = shiXianJing ? "仙元等级" : "真元等级";
  const huoBiMingCheng = shiXianJing ? "仙元石" : "元石";
  const huoBiShuLiang = shiXianJing ? xiuShi.xianYuanShi : xiuShi.yuanShi;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.2 }}
    >
      <GuCard className="p-5" variant="default" glow={false}>
        {/* 顶部：仙籍编号 + 状态标签 */}
        <div className="flex items-start justify-between mb-4">
          <div className="font-mono text-[11px] text-[var(--xian-muted)] tracking-[0.15em]">
            仙籍 · {xiuShi.xianJiBianHao}
          </div>
          <div
            className={`px-2 py-0.5 border ${zhuangTaiStyle.bg} ${zhuangTaiStyle.border} ${zhuangTaiStyle.text} font-mono text-[10px] tracking-wider`}
          >
            {xiuShi.zhuangTai}
          </div>
        </div>

        {/* 境界大字 */}
        <div className="mb-4">
          <h2 className="title-serif text-3xl text-[var(--xian-primary)] tracking-wider mb-1">
            {xiuShi.zhuanShu}转 · {xiuShi.xiaoJingJie}
          </h2>
          <div className="font-mono text-sm text-[var(--xian-muted)]">
            {xiuShi.zhuXiuLiuPai}修士
          </div>
        </div>

        {/* 信息网格 */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          {/* 等级 */}
          <div className="flex flex-col gap-1">
            <span className="font-mono text-[10px] text-[var(--xian-muted)] tracking-wider">
              {dengJiMingCheng}
            </span>
            <span className="font-mono text-sm text-[var(--xian-primary)]">
              {xianYuanDengJi}
            </span>
          </div>
          {/* 货币 */}
          <div className="flex flex-col gap-1">
            <span className="font-mono text-[10px] text-[var(--xian-muted)] tracking-wider">
              {huoBiMingCheng}
            </span>
            <span className="font-mono text-sm text-[var(--xian-gold)] font-bold">
              {huoBiShuLiang.toLocaleString()} 块
            </span>
          </div>
        </div>

        {/* 寿元进度条 */}
        <div className="mb-4">
          <div className="flex items-center justify-between mb-1.5">
            <span className="font-mono text-[10px] text-[var(--xian-muted)] tracking-wider">
              寿元剩余
            </span>
            <span
              className="font-mono text-xs font-bold"
              style={{ color: shouYuanColor }}
            >
              {xiuShi.shouYuanShengYu} 年
            </span>
          </div>
          <div className="w-full h-2 bg-[var(--xian-line)] skew-progress overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${shouYuanPercent}%` }}
              transition={{ duration: 1, delay: 0.5, ease: "easeOut" }}
              className="h-full"
              style={{ backgroundColor: shouYuanColor }}
            />
          </div>
        </div>

        {/* 能量余量进度条 */}
        <div className="mb-4">
          <div className="flex items-center justify-between mb-1.5">
            <span className="font-mono text-[10px] text-[var(--xian-muted)] tracking-wider">
              {nengLiangMingCheng}
            </span>
            <span className="font-mono text-xs text-[var(--xian-primary)] font-bold">
              {nengLiangYuLiang} / {nengLiangShangXian}
              <span className="text-[var(--xian-muted)] ml-1 font-normal">
                {nengLiangPercent}%
              </span>
            </span>
          </div>
          <div className="w-full h-2 bg-[var(--xian-line)] skew-progress overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${nengLiangPercent}%` }}
              transition={{ duration: 1, delay: 0.6, ease: "easeOut" }}
              className="h-full bg-[var(--xian-primary)]"
            />
          </div>
        </div>

        {/* 当前位置 */}
        <div className="flex items-center gap-2 pt-3 border-t border-[var(--xian-line)]">
          <span className="text-[var(--xian-primary)] text-sm">◎</span>
          <span className="font-mono text-xs text-[var(--xian-primary)]">
            {xiuShi.dangQianWeiZhi}
          </span>
        </div>
      </GuCard>
    </motion.div>
  );
}

// ========== RuKouKaPian 组件 ==========
function RuKouKaPian() {
  const router = useRouter();
  const xiuShi = useXiuShiStore((s) => s.xiuShi);

  // 今日已领蛊斗道痕次数：日期只在客户端取，避免服务端预渲染与本地时区不一致导致水合错位
  const [jinRiDaoHen, setJinRiDaoHen] = useState(0);
  useEffect(() => {
    setJinRiDaoHen(
      duQuGuDouDaoHenMeiRi(
        useXiuShiStore.getState().xiuShi,
        new Date().toLocaleString("zh-CN", { hour12: false }),
      ),
    );
  }, [xiuShi.daoHenLieBiao, xiuShi.guDouDaoHenMeiRi]);

  // 在办敕令数量
  const zaiBanShuLiang = xiuShi.zaiBanChiLing.length;

  // 最近一条全局情报
  const zuiJinQingBao = "南疆十万大山深处出现天道裂痕";

  // 宗门法旨文案（根据势力）
  const isSanXiu = xiuShi.suoShuShiLi.includes("散修");
  const zongMenFaZhiText = isSanXiu ? "查看散修联盟公告" : `${xiuShi.suoShuShiLi}法旨`;

  const entries = [
    {
      key: "gu-dou",
      title: "蛊斗",
      // 凡境把每日道痕进度放在入口卡上：回中枢即可见还差几胜，不必点进去才知道有日限收益。
      desc:
        xiuShi.zhuanShu >= 1 && xiuShi.zhuanShu <= 5
          ? jinRiDaoHen >= 3
            ? `${xiuShi.zhuanShu}转修士，可战${xiuShi.zhuanShu + 1}转以下 · 今日道痕 3/3 已领满，明日再来`
            : `${xiuShi.zhuanShu}转修士，可战${xiuShi.zhuanShu + 1}转以下 · 今日道痕 ${jinRiDaoHen}/3（每日3胜各+1）`
          : `${xiuShi.zhuanShu}转修士，可战${xiuShi.zhuanShu + 1}转以下`,
      icon: "⚔",
      path: "/gu-dou",
      color: "var(--xian-danger)",
      delay: 0.25,
    },
    {
      key: "gu-ju",
      title: "蛊局",
      desc: "十二旬养蛊：觅食、分配、开战，喂不饱的蛊会饿死",
      icon: "蛊",
      path: "/gu-ju",
      color: "#D97706",
      delay: 0.27,
    },
    {
      key: "xian-zhi",
      title: "我的仙职",
      desc: zaiBanShuLiang > 0 ? `${zaiBanShuLiang} 道敕令在办` : "当前无在办敕令",
      icon: "⚑",
      path: "/tian-dao-chi-ling",
      color: "var(--xian-primary)",
      delay: 0.3,
    },
    {
      key: "xian-wang",
      title: "仙网情报",
      desc: zuiJinQingBao,
      icon: "✉",
      path: "/chuan-xun",
      color: "var(--xian-gold)",
      delay: 0.4,
    },
    {
      key: "zong-men",
      title: "宗门法旨",
      desc: zongMenFaZhiText,
      icon: "卍",
      path: isSanXiu ? "/shi-li/san-xiu-lian-meng" : "/shi-li",
      color: "#A855F7",
      delay: 0.5,
    },
    {
      key: "sheng-lian",
      title: "升炼台",
      desc: "以同名蛊为材，升炼高一转",
      icon: "◉",
      path: "/sheng-lian",
      color: "#E07A5F",
      delay: 0.55,
    },
    {
      key: "du-shi-fang",
      title: "赌石坊",
      desc: "青纹石十元石起切，石中或藏蛊",
      icon: "◈",
      path: "/du-shi-fang",
      color: "#8D6E63",
      delay: 0.6,
    },
    {
      key: "fang-shi",
      title: "凡境坊市",
      desc: "明码购凡蛊，备齐力道底蛊",
      icon: "市",
      path: "/fang-shi",
      color: "var(--xian-gold)",
      delay: 0.63,
    },
    {
      key: "du-jie",
      title: "仙窍应劫",
      desc:
        xiuShi.zhuanShu < 6
          ? "开辟仙窍后开启"
          : (xiuShi.zaiJieDaoJiShi ?? 0) > 0
            ? `灾劫尚余 ${formatNianYue(xiuShi.zaiJieDaoJiShi ?? 0)}`
            : "灾劫已至，可前往应劫",
      icon: "劫",
      path: "/du-jie",
      color: "var(--xian-danger)",
      delay: 0.65,
    },
  ];

  return (
    <div className="grid grid-cols-3 gap-3">
      {entries.map((entry) => (
        <motion.div
          key={entry.key}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: entry.delay }}
        >
          <GuCard
            className="p-3 h-full cursor-pointer"
            variant="default"
            onClick={() => router.push(entry.path)}
          >
            <div className="flex flex-col h-full">
              {/* 图标 */}
              <div
                className="text-xl mb-2"
                style={{ color: entry.color }}
              >
                {entry.icon}
              </div>
              {/* 标题 */}
              <div
                className="title-serif text-sm mb-1"
                style={{ color: entry.color }}
              >
                {entry.title}
              </div>
              {/* 描述 */}
              <div className="font-mono text-[10px] text-[var(--xian-muted)] leading-relaxed line-clamp-2">
                {entry.desc}
              </div>
            </div>
          </GuCard>
        </motion.div>
      ))}
    </div>
  );
}

// ========== 宝黄天核心入口（第七号强制覆盖包·60.1 入口一 / 扩展包八·权限修订） ==========
function BaoHuangTianRuKou() {
  const router = useRouter();
  const xiuShi = useXiuShiStore((s) => s.xiuShi);
  const chuShengQuYu = useXiuShiStore((s) => s.chuShengQuYu);
  const [jinRuTanChuang, setJinRuTanChuang] = useState(false);
  const shiFouLiangTian = isLiangTianShengLing(chuShengQuYu);
  const keRu = xiuShi.zhuanShu >= 6 || shiFouLiangTian;

  const handleClick = () => {
    if (!keRu) {
      setJinRuTanChuang(true);
      return;
    }
    router.push("/bao-huang-tian");
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.55 }}
      >
        <GuCard
          variant="gold"
          glow={keRu}
          className={`p-4 relative overflow-hidden transition-all duration-300 ${
            keRu ? "cursor-pointer hover:shadow-[0_0_25px_rgba(197,160,89,0.25)]" : "opacity-50 cursor-not-allowed"
          }`}
          onClick={handleClick}
        >
          {/* 暗金色背景微光 */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                "radial-gradient(ellipse at top right, rgba(197,160,89,0.14) 0%, transparent 62%)",
            }}
          />
          <div className="relative flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 flex items-center justify-center border border-[var(--xian-gold)]/50">
                <span className="text-2xl text-[var(--xian-gold)]">宮</span>
              </div>
              <div>
                <h3 className="title-serif text-base text-[var(--xian-gold)] tracking-wider mb-0.5">
                  宝黄天
                </h3>
                <p className="font-mono text-[10px] text-[var(--xian-muted)]">
                  {keRu ? "万宝流通，神识入界" : "凡境禁入 · 仙道方可"}
                </p>
              </div>
            </div>
            <div className="text-right">
              <div className="font-mono text-[10px] text-[var(--xian-muted)] mb-0.5">
                {xiuShi.zhuanShu}转 · {keRu ? "仙元石" : "未解锁"}
              </div>
              <div className="font-mono text-sm text-[var(--xian-gold)] font-bold">
                {keRu ? xiuShi.xianYuanShi : "—"}
                <span className="text-xs ml-0.5 text-[var(--xian-muted)]">
                  {keRu ? "块" : ""}
                </span>
              </div>
            </div>
          </div>
          {!keRu && (
            <div className="absolute top-2 right-3 font-mono text-[9px] text-[var(--xian-danger)] tracking-wider">
              禁入
            </div>
          )}
        </GuCard>
      </motion.div>

      {/* 凡境禁入弹窗 */}
      {jinRuTanChuang && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-6"
          onClick={() => setJinRuTanChuang(false)}
        >
          <div
            className="w-full max-w-sm"
            onClick={(e) => e.stopPropagation()}
          >
            <GuCard variant="gold" glow className="p-6 text-center">
              <div className="text-3xl text-[var(--xian-danger)] mb-3">⊘</div>
              <p className="font-mono text-sm text-[var(--xian-danger)] leading-relaxed tracking-wider">
                {BAO_HUANG_TIAN_FAN_JING_JIN_RU}
              </p>
              <p className="font-mono text-[11px] text-[var(--xian-muted)] mt-3 leading-relaxed">
                宝黄天为仙道交易圣地，非仙不能入。
              </p>
              <div className="mt-5">
                <button
                  type="button"
                  onClick={() => setJinRuTanChuang(false)}
                  className="px-5 py-1.5 font-mono text-xs tracking-wider border border-[var(--xian-line)] text-[var(--xian-muted)] hover:border-[var(--xian-gold)] hover:text-[var(--xian-gold)] transition-all"
                >
                  知晓
                </button>
              </div>
            </GuCard>
          </div>
        </div>
      )}
    </>
  );
}

// ========== XianWangXinXi 组件 ==========
function XianWangXinXi() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.6 }}
    >
      <GuCard className="p-4">
        {/* 标题栏 */}
        <div className="flex items-center justify-between mb-3 pb-2 border-b border-[var(--xian-line)]">
          <h3 className="title-serif text-sm text-[var(--xian-primary)] tracking-wider flex items-center gap-2">
            <span className="w-1.5 h-1.5 bg-[var(--xian-primary)] animate-breathe" />
            仙网情报流
          </h3>
          <span className="font-mono text-[10px] text-[var(--xian-muted)]">
            实时更新
          </span>
        </div>

        {/* 竖向滚动信息流 */}
        <div className="relative h-48 overflow-hidden">
          <div className="absolute inset-0">
            <motion.div
              animate={{ y: ["0%", "-50%"] }}
              transition={{
                duration: 30,
                repeat: Infinity,
                ease: "linear",
              }}
              className="flex flex-col gap-3"
            >
              {[...QING_BAO_CHI, ...QING_BAO_CHI].map((item, index) => (
                <div
                  key={index}
                  className="flex gap-3 pb-3 border-b border-[var(--xian-line)]/50 last:border-0"
                >
                  {/* 时间戳 */}
                  <div className="flex-shrink-0 w-16">
                    <span className="font-mono text-[10px] text-[var(--xian-muted)]">
                      {item.time}
                    </span>
                  </div>
                  {/* 内容 */}
                  <div className="flex-1">
                    <p className="font-mono text-xs text-[var(--xian-primary)]/80 leading-relaxed">
                      {item.content}
                    </p>
                  </div>
                </div>
              ))}
            </motion.div>
          </div>
          {/* 顶部渐变遮罩 */}
          <div className="absolute top-0 left-0 right-0 h-6 bg-gradient-to-b from-[var(--xian-paper)] to-transparent pointer-events-none z-10"
            style={{ background: "linear-gradient(to bottom, var(--xian-paper), transparent)" }}
          />
          {/* 底部渐变遮罩 */}
          <div className="absolute bottom-0 left-0 right-0 h-6 pointer-events-none z-10"
            style={{ background: "linear-gradient(to top, var(--xian-paper), transparent)" }}
          />
        </div>
      </GuCard>
    </motion.div>
  );
}

// ========== 香火名录入口 ==========
function XiangHuoMingLuRuKou() {
  const router = useRouter();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.7 }}
    >
      <GuCard
        variant="gold"
        className="p-4 cursor-pointer"
        onClick={() => router.push("/xiang-huo-ming-lu")}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 flex items-center justify-center border border-[var(--xian-gold)]/40">
              <span className="text-lg text-[var(--xian-gold)]">◎</span>
            </div>
            <div>
              <h3 className="title-serif text-sm text-[var(--xian-gold)] tracking-wider mb-0.5">
                香火名录
              </h3>
              <p className="font-mono text-[10px] text-[var(--xian-muted)]">
                燃香留名 · 仙网共鉴
              </p>
            </div>
          </div>
          <span className="text-[var(--xian-gold)] text-sm">›</span>
        </div>
      </GuCard>
    </motion.div>
  );
}

// ========== 入门课业（按出生地与境界择定的初始任务） ==========
const QU_YU_KE_YE: Record<string, string> = {
  中洲: "中洲圣贤之地，古派林立。先在城郊听一场讲道，再定本命流派。",
  南疆: "南疆瘴疠，部族山寨各自为政。先在青茅山下开窍，才谈得上立足。",
  北原: "北原苦寒，黄金家族牧骑为王。先熬过一场白灾，再论开窍。",
  西漠: "西漠黄沙，商队与家族把持水眼。先寻一处绿洲落脚，依商规开窍。",
  东海: "东海潮急，海岛散修如沙。先随蜃船出一趟海，在风浪里开窍。",
  白天: "白天灵气最盛，天庭法度森严。开窍亦须记名，莫要犯了天规。",
  黑天: "黑天无光，影宗窥伺。开窍须避人耳目，行事务必谨慎。",
};

interface RuMenKeYeHang {
  key: string;
  biaoTi: string;
  miaoShu: string;
  yiWanCheng: boolean;
  path: string;
}

function RuMenKeYe() {
  const router = useRouter();
  const xiuShi = useXiuShiStore((s) => s.xiuShi);
  const chuShengQuYu = useXiuShiStore((s) => s.chuShengQuYu);
  const shiXian = xiuShi.zhuanShu >= 6;
  const quYuKeYe = QU_YU_KE_YE[chuShengQuYu] ?? "仙网未录此地详情，一切须自行摸索。";

  const keYeList: RuMenKeYeHang[] = [];

  if (shiXian) {
    keYeList.push({
      key: "xian-qiao",
      biaoTi: "立仙窍",
      miaoShu: `${chuShengQuYu}出身，既入仙道，先立仙窍：六转七转为福地，八转方成洞天。`,
      yiWanCheng: Boolean(xiuShi.xianQiaoLeiXing),
      path: "/du-jie",
    });
    keYeList.push({
      key: "du-jie",
      biaoTi: "应第一次灾劫",
      miaoShu: "仙窍既成，灾劫必至。渡过一次，方算真正的蛊仙。",
      yiWanCheng: (xiuShi.duJieCiShu ?? 0) > 0,
      path: "/du-jie",
    });
    keYeList.push({
      key: "xian-gu",
      biaoTi: "纳仙蛊",
      miaoShu: `以${xiuShi.zhuXiuLiuPai}为本，仙窍之中当有一只合道仙蛊。`,
      yiWanCheng: xiuShi.xianQiaoXianGu.length > 0,
      path: "/bao-huang-tian",
    });
  } else {
    keYeList.push({
      key: "kai-qiao",
      biaoTi: "定籍开窍",
      miaoShu: `${quYuKeYe}以希望蛊开窍，资质天定，不可更改。`,
      yiWanCheng: xiuShi.kaiQiao !== false,
      path: "/chu-sheng-dian",
    });
    keYeList.push({
      key: "fan-gu",
      biaoTi: "得首只凡蛊",
      miaoShu: `空窍既开，须有蛊傍身；可去赌石坊切石，或去蛊斗挑战偷蛊贼，首胜必得小光蛊。${xiuShi.zhuXiuLiuPai}一路，尤为要紧。`,
      yiWanCheng: xiuShi.kongQiaoFanGu.length > 0,
      path: "/gu-dou",
    });
  }

  keYeList.push({
    key: "chi-ling",
    biaoTi: "接第一道敕令",
    miaoShu:
      "天道敕令殿常年悬榜，接一道力所能及的差事，换些修行资粮；资财有余，亦可自费悬赏，托他人办事。",
    yiWanCheng: xiuShi.zaiBanChiLing.length > 0,
    path: "/tian-dao-chi-ling",
  });

  if (!shiXian) {
    keYeList.push({
      key: "sha-zhao",
      biaoTi: "悟第一式杀招",
      miaoShu: `以${xiuShi.zhuXiuLiuPai}为根，耗资推演或得师门秘传，悟出一式属于自己的杀招。`,
      yiWanCheng: (xiuShi.yiZhiShaZhao?.length ?? 0) > 0,
      path: "/sha-zhao",
    });
  }

  const yiWanShu = keYeList.filter((k) => k.yiWanCheng).length;
  const jinDu = Math.round((yiWanShu / keYeList.length) * 100);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.15 }}
    >
      <GuCard className="p-4">
        <div className="flex items-start justify-between mb-1">
          <h3 className="title-serif text-sm text-[var(--xian-gold)] tracking-wider">
            入门课业
          </h3>
          <span className="font-mono text-[10px] text-[var(--xian-gold)]">
            {yiWanShu}/{keYeList.length}
          </span>
        </div>
        <p className="font-mono text-[10px] text-[var(--xian-muted)] mb-3">
          {chuShengQuYu} · {xiuShi.zhuanShu}转 · 仙网依你的出身与境界所拟
        </p>

        <div className="w-full h-1 bg-[var(--xian-line)] mb-3 overflow-hidden">
          <div
            className="h-full bg-[var(--xian-gold)] transition-all duration-500"
            style={{ width: `${jinDu}%` }}
          />
        </div>

        <div className="space-y-2">
          {keYeList.map((keYe) => (
            <button
              key={keYe.key}
              type="button"
              onClick={() => router.push(keYe.path)}
              className={`w-full text-left flex items-start gap-2.5 p-2 border transition-colors ${
                keYe.yiWanCheng
                  ? "border-[var(--xian-line)]/50 opacity-55"
                  : "border-[var(--xian-line)] hover:border-[var(--xian-gold)]/60"
              }`}
            >
              <span
                className={`flex-shrink-0 w-4 h-4 mt-0.5 flex items-center justify-center border font-mono text-[9px] ${
                  keYe.yiWanCheng
                    ? "border-[var(--xian-primary)] text-[var(--xian-primary)]"
                    : "border-[var(--xian-muted)] text-transparent"
                }`}
              >
                ✓
              </span>
              <span className="flex-1 min-w-0">
                <span
                  className={`block font-mono text-[11px] tracking-wider ${
                    keYe.yiWanCheng
                      ? "text-[var(--xian-muted)]"
                      : "text-[var(--xian-primary)]"
                  }`}
                >
                  {keYe.biaoTi}
                </span>
                <span className="block font-mono text-[10px] text-[var(--xian-muted)] leading-relaxed mt-0.5">
                  {keYe.miaoShu}
                </span>
              </span>
              <span className="flex-shrink-0 font-mono text-[10px] text-[var(--xian-gold)]/70 mt-0.5">
                ›
              </span>
            </button>
          ))}
        </div>

        <p className="font-mono text-[9px] text-[var(--xian-muted)]/70 mt-3 leading-relaxed">
          {yiWanShu === keYeList.length
            ? "课业已了。此后仙途，全凭自择。"
            : "课业只作引路，不另发赏；资粮须自去挣。"}
        </p>
      </GuCard>
    </motion.div>
  );
}

// ========== 主页面 ==========
export default function ShenShiZhongShuPage() {
  const xiuShi = useXiuShiStore((s) => s.xiuShi);
  // 依据当前位置解析区域：进入幽天/魂道/暗道等深色区域时强制覆盖主题
  const quYuZhuTi = jieXiQuYuZhuTi(xiuShi.dangQianWeiZhi);

  // 天意公告改为读线上已发布内容；取不到就不显示，不再使用假公告。
  const [gongGaoList, setGongGaoList] = useState<TianYiGongGao[]>([]);
  useEffect(() => {
    let quXiao = false;
    void (async () => {
      try {
        const r = await fetch("/api/tian-yi/gong-gao", { cache: "no-store" });
        if (!r.ok) return;
        const j = (await r.json()) as {
          gongGao?: { id: string; tianYiGongGao: string; faBuShiJian: string }[];
        };
        if (quXiao) return;
        setGongGaoList(
          (j.gongGao ?? []).map((g) => ({
            id: g.id,
            neiRong: g.tianYiGongGao,
            faBuShiJian: g.faBuShiJian,
            yiFaBu: true,
            yiErCiQueRen: true,
          }))
        );
      } catch {
        // 公告属于附加信息，失败时不打断主界面
      }
    })();
    return () => {
      quXiao = true;
    };
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[var(--xian-base)] pb-20 relative overflow-hidden">
      {/* 地域底纹：南疆绿意 / 西漠黄沙 / 东海潮光 / 北原苍草 / 中洲青石 */}
      <QuYuBeiJing mingCheng={quYuZhuTi.mingCheng} />

      {/* 区域主题绑定：深色区域强制覆盖，离开自动恢复用户偏好 */}
      <QuYuZhuTiGuanLi key={quYuZhuTi.mingCheng} quYuMing={quYuZhuTi.mingCheng} />

      {/* 1. 顶部滚动警告横幅 */}
      <WarningBanner variant="green" />

      {/* 1.5 天意全服公告滚动横幅 */}
      <TianYiGongGaoBanner gongGaoList={gongGaoList} />

      {/* 2. 仙网连接状态栏 */}
      <XianWangStatus />

      {/* 主内容区 */}
      <div className="flex-1 px-4 py-4 space-y-4 max-w-md mx-auto w-full">
        {/* 3. 全局搜索栏（关键词「宝黄天/交易/拍卖」首条为宝黄天入口） */}
        <QuanJuSouSuo />

        {/* 3.5 修士核心面板 */}
        <XiuShiPanel />

        {/* 3.6 入门课业：依出生地与境界择定的初始任务 */}
        <RuMenKeYe />

        {/* 4. 三大入口卡片 */}
        <RuKouKaPian />

        {/* 4.5 宝黄天核心入口（万宝流通 · 神识入界） */}
        <BaoHuangTianRuKou />

        {/* 5. 仙网实时信息滚动 */}
        <XianWangXinXi />

        {/* 6. 香火名录入口（暂未开放） */}
        {XIANG_HUO_MING_LU_KAI_QI && <XiangHuoMingLuRuKou />}
      </div>

      {/* 6. 底部导航栏 */}
      <DiBuDaoHang />

      {/* 7. 新手引导：首次进入神识中枢时弹出一次 */}
      <XinShouYinDao />
    </div>
  );
}
