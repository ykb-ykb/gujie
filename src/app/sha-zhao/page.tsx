"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import WarningBanner from "@/components/WarningBanner";
import GuCard from "@/components/GuCard";
import DiBuDaoHang from "@/components/DiBuDaoHang";
import SouSuoLan, { TIAN_DAO_MANG_MANG_WU_JIE_GUO } from "@/components/SouSuoLan";
import { shaZhaoList, liuPaiList } from "@/data/mock";
import { useAuthStore } from "@/store/authStore";
import { useXiuShiStore } from "@/store/useXiuShiStore";
import { tuiYanShaZhaoDaiJia, WEI_WU_SHA_ZHAO_SHUO_MING } from "@/lib/shaZhaoTuiYan";
import type { ShaZhao } from "@/types";
import { ShaZhaoLeiXing, SHA_ZHAO_BEN_ZHI } from "@/types";
import { shaZhaoLuJing } from "@/constants/gongKaiLuJing";

/**
 * 杀招图录列表页
 * 以蛊为基，组合成招
 * 严格遵循《蛊真人》原著设定
 */

// ========== 类型筛选选项 ==========
const LEI_XING_OPTIONS = [
  { key: "all", label: "全部" },
  { key: ShaZhaoLeiXing.CHANG_GUI, label: "常规杀招" },
  { key: ShaZhaoLeiXing.ZHAN_CHANG, label: "战场杀招" },
  { key: ShaZhaoLeiXing.XIAN_GU_WU, label: "仙蛊屋" },
  { key: ShaZhaoLeiXing.DANG_DAI_GU_ZHEN, label: "当代蛊阵" },
  { key: ShaZhaoLeiXing.SHANG_GU_ZHAN_ZHEN, label: "上古战阵" },
  { key: ShaZhaoLeiXing.TU_TENG, label: "图腾杀招" },
  { key: ShaZhaoLeiXing.HUN_XIU_FU_NENG, label: "魂修赋能" },
];

// ========== 仙凡筛选选项 ==========
const JING_JIE_OPTIONS = [
  { key: "all", label: "全部" },
  { key: "fan", label: "凡道杀招" },
  { key: "xian", label: "仙道杀招" },
];

// ========== 效果筛选选项 ==========
const XIAO_GUO_OPTIONS = [
  { key: "all", label: "全部" },
  { key: "攻伐", label: "攻伐" },
  { key: "防御", label: "防御" },
  { key: "挪移", label: "挪移" },
  { key: "治疗", label: "治疗" },
  { key: "侦查", label: "侦查" },
  { key: "辅助", label: "辅助" },
];

// ========== 杀招类型颜色映射 ==========
function getLeiXingColor(leiXing: ShaZhaoLeiXing): { color: string; bg: string; borderColor: string } {
  const map: Record<ShaZhaoLeiXing, { color: string; bg: string; borderColor: string }> = {
    [ShaZhaoLeiXing.CHANG_GUI]: {
      color: "var(--xian-primary)",
      bg: "rgba(197, 160, 89, 0.1)",
      borderColor: "var(--xian-primary)",
    },
    [ShaZhaoLeiXing.ZHAN_CHANG]: {
      color: "var(--xian-danger)",
      bg: "rgba(255, 51, 51, 0.1)",
      borderColor: "var(--xian-danger)",
    },
    [ShaZhaoLeiXing.XIAN_GU_WU]: {
      color: "var(--xian-gold)",
      bg: "rgba(197, 160, 89, 0.15)",
      borderColor: "var(--xian-gold)",
    },
    [ShaZhaoLeiXing.DANG_DAI_GU_ZHEN]: {
      color: "var(--xian-muted)",
      bg: "rgba(107, 123, 117, 0.1)",
      borderColor: "var(--xian-muted)",
    },
    [ShaZhaoLeiXing.SHANG_GU_ZHAN_ZHEN]: {
      color: "var(--xian-gold)",
      bg: "rgba(197, 160, 89, 0.1)",
      borderColor: "var(--xian-gold)",
    },
    [ShaZhaoLeiXing.TU_TENG]: {
      color: "var(--xian-primary)",
      bg: "rgba(197, 160, 89, 0.08)",
      borderColor: "var(--xian-primary)",
    },
    [ShaZhaoLeiXing.HUN_XIU_FU_NENG]: {
      color: "#9966FF",
      bg: "rgba(153, 102, 255, 0.1)",
      borderColor: "#9966FF",
    },
  };
  return map[leiXing] || map[ShaZhaoLeiXing.CHANG_GUI];
}

// ========== 杀招卡片组件 ==========
function ShaZhaoCard({
  shaZhao,
  index,
  yiZhi,
  keTuiYan,
  onTuiYan,
}: {
  shaZhao: ShaZhao;
  index: number;
  yiZhi: boolean;
  keTuiYan: boolean;
  onTuiYan: (id: string) => void;
}) {
  const isXianDao = shaZhao.shiXianDaoShaZhao;
  const isCanFang = shaZhao.shiXianGuCanFang;
  const leiXingColor = getLeiXingColor(shaZhao.leiXingFenLei);
  const daiJia = tuiYanShaZhaoDaiJia(shaZhao);

  // 卡片变体：仙道杀招用金色边框发光
  const cardVariant = isXianDao ? "gold" : "default";
  const hasGlow = isXianDao;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      whileHover={{ y: -2 }}
    >
      <GuCard
        variant={cardVariant}
        glow={hasGlow}
        className="p-3 h-full flex flex-col"
      >
        {/* 顶部：杀招类型标签 */}
        <div className="flex items-start justify-between mb-3">
          <div
            className="px-2 py-0.5 border font-mono text-[10px] tracking-wider"
            style={{
              color: leiXingColor.color,
              borderColor: leiXingColor.borderColor,
              backgroundColor: leiXingColor.bg,
            }}
          >
            {shaZhao.leiXingFenLei}
          </div>
          {/* 凡道/仙道/仙蛊残方标识 */}
          <div
            className="px-1.5 py-0.5 border font-mono text-[9px] tracking-wider"
            style={{
              color: isXianDao || isCanFang ? "var(--xian-gold)" : "var(--xian-muted)",
              borderColor: isXianDao || isCanFang ? "var(--xian-gold)" : "var(--xian-line)",
              backgroundColor:
                isXianDao || isCanFang ? "rgba(197, 160, 89, 0.15)" : "transparent",
            }}
          >
            {isCanFang ? "仙蛊残方" : isXianDao ? "仙道杀招" : "凡道杀招"}
          </div>
        </div>

        {/* 中间：杀招名称 */}
        <div className="flex-1 flex items-center justify-center py-3">
          {/* 标题同时是详情页入口（可抓取链接）；点击不触发卡片展开 */}
          <Link
            href={shaZhaoLuJing(shaZhao.id)}
            onClick={(e) => e.stopPropagation()}
            className="block hover:opacity-80 transition-opacity"
            aria-label={`查看${shaZhao.mingCheng}杀招详情`}
          >
            <h3
              className="title-serif text-base text-center tracking-widest leading-tight"
              style={{
                color: isXianDao ? "var(--xian-gold)" : "var(--xian-primary)",
                textShadow: isXianDao ? "0 0 6px rgba(197, 160, 89, 0.4)" : "none",
              }}
            >
              {shaZhao.mingCheng}
            </h3>
          </Link>
        </div>

        {/* 底部：流派 + 效果 + 需蛊数量 */}
        <div className="pt-2 border-t border-[var(--xian-line)]/60 space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] text-[var(--xian-muted)] truncate max-w-[55%]">
              {shaZhao.liuPai.split("+")[0]}
            </span>
            <span
              className="font-mono text-[10px] flex-shrink-0 ml-1"
              style={{ color: "var(--xian-primary)" }}
            >
              {shaZhao.xiaoGuoFenLei}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] text-[var(--xian-muted)]/80">
              {yiZhi ? `需蛊 ${shaZhao.suoXuGuChong.length}只` : "需蛊 ？只"}
            </span>
            {!yiZhi && (
              <span className="font-mono text-[9px] text-[var(--xian-muted)]/60">
                未得此招
              </span>
            )}
          </div>
        </div>

        <details className="mt-2 pt-2 border-t border-[var(--xian-line)]/60 group">
          <summary className="cursor-pointer select-none font-mono text-[10px] text-[var(--xian-primary)] tracking-wider">
            {yiZhi ? "蛊方详情" : "蛊方未得"}
          </summary>
          {yiZhi ? (
            <div className="mt-2 space-y-2 font-mono text-[10px] leading-relaxed text-[var(--xian-muted)]">
              <p>{shaZhao.miaoShu || "暂无杀招描述。"}</p>
              <p>
                <span className="text-[var(--xian-primary)]">核心：</span>
                {shaZhao.heXinGuChong.join("、")}
              </p>
              <p>
                <span className="text-[var(--xian-primary)]">辅助：</span>
                {shaZhao.fuZhuGuChong.length > 0 ? shaZhao.fuZhuGuChong.join("、") : "无"}
              </p>
            </div>
          ) : (
            <div className="mt-2 space-y-2">
              <p className="font-mono text-[10px] leading-relaxed text-[var(--xian-muted)]/70">
                {WEI_WU_SHA_ZHAO_SHUO_MING}
              </p>
              <button
                type="button"
                onClick={() => onTuiYan(shaZhao.id)}
                disabled={!keTuiYan}
                className="w-full font-mono text-[10px] px-2 py-1 border border-[var(--xian-gold)]/60 text-[var(--xian-gold)] transition-colors hover:bg-[var(--xian-gold)]/10 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {keTuiYan
                  ? `推演此招 · ${daiJia.shuLiang} ${daiJia.huoBi}`
                  : "登录后推演"}
              </button>
            </div>
          )}
        </details>
      </GuCard>
    </motion.div>
  );
}

// ========== 筛选栏组件 ==========
function ShaiXuanLan({
  jingJie,
  setJingJie,
  leiXing,
  setLeiXing,
  xiaoGuo,
  setXiaoGuo,
  liuPai,
  setLiuPai,
  onReset,
  isOpen,
  onClose,
}: {
  jingJie: string;
  setJingJie: (v: string) => void;
  leiXing: string;
  setLeiXing: (v: string) => void;
  xiaoGuo: string;
  setXiaoGuo: (v: string) => void;
  liuPai: string;
  setLiuPai: (v: string) => void;
  onReset: () => void;
  isOpen: boolean;
  onClose: () => void;
}) {
  const filterContent = (
    <div className="space-y-5">
      {/* 仙凡筛选 */}
      <div>
        <h4 className="font-mono text-xs text-[var(--xian-primary)] mb-2 tracking-wider">
          ◇ 仙 凡
        </h4>
        <div className="grid grid-cols-3 gap-1.5">
          {JING_JIE_OPTIONS.map((opt) => {
            const active = jingJie === opt.key;
            return (
              <button
                key={opt.key}
                onClick={() => setJingJie(opt.key)}
                className="py-1.5 px-1 font-mono text-[10px] tracking-wider border transition-all duration-200"
                style={{
                  borderColor: active ? "var(--xian-primary)" : "var(--xian-line)",
                  color: active ? "var(--xian-primary)" : "var(--xian-muted)",
                  backgroundColor: active ? "rgba(197, 160, 89, 0.08)" : "transparent",
                }}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 类型筛选 */}
      <div>
        <h4 className="font-mono text-xs text-[var(--xian-primary)] mb-2 tracking-wider">
          ◇ 类 型
        </h4>
        <div className="grid grid-cols-2 gap-1.5">
          {LEI_XING_OPTIONS.map((opt) => {
            const active = leiXing === opt.key;
            const isGold =
              opt.key === ShaZhaoLeiXing.XIAN_GU_WU ||
              opt.key === ShaZhaoLeiXing.SHANG_GU_ZHAN_ZHEN;
            return (
              <button
                key={opt.key}
                onClick={() => setLeiXing(opt.key)}
                className="py-1 px-1 font-mono text-[10px] tracking-wider border transition-all duration-200"
                style={{
                  borderColor: active
                    ? isGold
                      ? "var(--xian-gold)"
                      : "var(--xian-primary)"
                    : "var(--xian-line)",
                  color: active
                    ? isGold
                      ? "var(--xian-gold)"
                      : "var(--xian-primary)"
                    : "var(--xian-muted)",
                  backgroundColor: active
                    ? isGold
                      ? "rgba(197, 160, 89, 0.1)"
                      : "rgba(197, 160, 89, 0.08)"
                    : "transparent",
                }}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 效果筛选 */}
      <div>
        <h4 className="font-mono text-xs text-[var(--xian-primary)] mb-2 tracking-wider">
          ◇ 效 果
        </h4>
        <div className="grid grid-cols-3 gap-1.5">
          {XIAO_GUO_OPTIONS.map((opt) => {
            const active = xiaoGuo === opt.key;
            return (
              <button
                key={opt.key}
                onClick={() => setXiaoGuo(opt.key)}
                className="py-1.5 px-2 font-mono text-[11px] tracking-wider border transition-all duration-200"
                style={{
                  borderColor: active ? "var(--xian-primary)" : "var(--xian-line)",
                  color: active ? "var(--xian-primary)" : "var(--xian-muted)",
                  backgroundColor: active ? "rgba(197, 160, 89, 0.08)" : "transparent",
                }}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 流派筛选 */}
      <div>
        <h4 className="font-mono text-xs text-[var(--xian-primary)] mb-2 tracking-wider">
          ◇ 流 派
        </h4>
        <select
          value={liuPai}
          onChange={(e) => setLiuPai(e.target.value)}
          className="
            w-full px-3 py-2 font-mono text-[11px] tracking-wider
            bg-[var(--xian-paper)] border border-[var(--xian-line)]
            text-[var(--xian-muted)] outline-none
            cursor-pointer
            transition-colors duration-200
            hover:border-[var(--xian-primary)]/50 focus:border-[var(--xian-primary)]
          "
          style={{
            clipPath:
              "polygon(6px 0, 100% 0, 100% calc(100% - 6px), calc(100% - 6px) 100%, 0 100%, 0 6px)",
          }}
        >
          <option value="all" className="bg-[var(--xian-paper)]">
            全部流派
          </option>
          {liuPaiList.map((lp) => (
            <option key={lp.id} value={lp.mingCheng} className="bg-[var(--xian-paper)]">
              {lp.mingCheng}
              {lp.weiKaiChuang ? "（未开创）" : ""}
              {lp.feiLiuPai ? "（非流派）" : ""}
            </option>
          ))}
        </select>
      </div>

      {/* 重置按钮 */}
      <button
        onClick={onReset}
        className="
          w-full py-2 font-mono text-[11px] tracking-[0.2em]
          border border-[var(--xian-line)] text-[var(--xian-muted)]
          transition-all duration-200
          hover:border-[var(--xian-primary)]/50 hover:text-[var(--xian-primary)]
          active:bg-[var(--xian-primary)]/10
        "
        style={{
          clipPath:
            "polygon(6px 0, 100% 0, 100% calc(100% - 6px), calc(100% - 6px) 100%, 0 100%, 0 6px)",
        }}
      >
        重 置 筛 选
      </button>
    </div>
  );

  return (
    <>
      {/* 桌面端：固定左侧筛选栏 */}
      <div className="hidden lg:block lg:w-56 xl:w-64 flex-shrink-0">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4, delay: 0.15 }}
          className="sticky top-4"
        >
          <GuCard className="p-4">{filterContent}</GuCard>
        </motion.div>
      </div>

      {/* 移动端：抽屉式筛选栏 */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* 遮罩 */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 bg-black/60 z-40 lg:hidden"
              onClick={onClose}
            />
            {/* 抽屉 */}
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.3, ease: "easeOut" }}
              className="fixed top-0 left-0 bottom-0 w-72 max-w-[80%] bg-[var(--xian-base)] z-50 overflow-y-auto lg:hidden border-r border-[var(--xian-line)]"
            >
              {/* 抽屉头部 */}
              <div className="flex items-center justify-between p-4 border-b border-[var(--xian-line)]">
                <h3 className="title-serif text-lg text-[var(--xian-primary)] tracking-widest">
                  筛选条件
                </h3>
                <button
                  onClick={onClose}
                  className="text-[var(--xian-muted)] hover:text-[var(--xian-primary)] transition-colors text-xl"
                >
                  ✕
                </button>
              </div>
              {/* 抽屉内容 */}
              <div className="p-4">{filterContent}</div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

// ========== 杀招本质提示组件 ==========
function BenZhiTiShi() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.25 }}
      className="mb-4 p-3 border border-[var(--xian-line)] bg-[var(--xian-paper)]/50"
      style={{
        clipPath:
          "polygon(6px 0, 100% 0, 100% calc(100% - 6px), calc(100% - 6px) 100%, 0 100%, 0 6px)",
      }}
    >
      <div className="flex items-start gap-2">
        <span className="text-[var(--xian-muted)] text-sm flex-shrink-0 mt-0.5">ℹ</span>
        <p className="font-mono text-[11px] text-[var(--xian-muted)] leading-relaxed tracking-wide">
          {SHA_ZHAO_BEN_ZHI}
        </p>
      </div>
    </motion.div>
  );
}

// ========== 主页面 ==========
export default function ShaZhaoTuLuPage() {
  const [jingJie, setJingJie] = useState<string>("all");
  const [leiXing, setLeiXing] = useState<string>("all");
  const [xiaoGuo, setXiaoGuo] = useState<string>("all");
  const [liuPai, setLiuPai] = useState<string>("all");
  const [filterOpen, setFilterOpen] = useState<boolean>(false);
  const [souSuoCi, setSouSuoCi] = useState("");
  const [tiShi, setTiShi] = useState("");

  const isLoggedIn = useAuthStore((s) => s.isLoggedIn);
  const yiZhiShaZhao = useXiuShiStore((s) => s.xiuShi.yiZhiShaZhao);
  const tuiYanShaZhao = useXiuShiStore((s) => s.tuiYanShaZhao);

  const yiZhiSet = useMemo(
    () => new Set(yiZhiShaZhao ?? []),
    [yiZhiShaZhao],
  );

  const chuTuiYan = (shaZhaoId: string) => {
    setTiShi(tuiYanShaZhao(shaZhaoId).msg);
  };

  // 筛选逻辑
  const filteredList = useMemo(() => {
    const ci = souSuoCi.trim().toLowerCase();
    return shaZhaoList.filter((sz) => {
      // 仙凡筛选
      if (jingJie === "fan" && sz.shiXianDaoShaZhao) return false;
      if (jingJie === "xian" && !sz.shiXianDaoShaZhao) return false;
      // 类型筛选
      if (leiXing !== "all" && sz.leiXingFenLei !== leiXing) return false;
      // 效果筛选
      if (xiaoGuo !== "all" && sz.xiaoGuoFenLei !== xiaoGuo) return false;
      // 流派筛选（支持多流派匹配，如"血道+月道"）
      if (liuPai !== "all") {
        const szLiuPaiList = sz.liuPai.split("+");
        if (!szLiuPaiList.includes(liuPai)) return false;
      }
      // 搜索：杀招名称、所属流派与说明；未得此招者不可按蛊方搜索
      if (ci) {
        const mingZhong =
          sz.mingCheng.toLowerCase().includes(ci) ||
          sz.liuPai.toLowerCase().includes(ci) ||
          sz.miaoShu?.toLowerCase().includes(ci) ||
          (yiZhiSet.has(sz.id) &&
            sz.suoXuGuChong.some((g) => g.toLowerCase().includes(ci)));
        if (!mingZhong) return false;
      }
      return true;
    });
  }, [jingJie, leiXing, xiaoGuo, liuPai, souSuoCi, yiZhiSet]);

  // 重置筛选
  const handleReset = () => {
    setJingJie("all");
    setLeiXing("all");
    setXiaoGuo("all");
    setLiuPai("all");
  };

  // 统计凡道、仙道杀招和仙蛊残方数量
  const xianDaoCount = filteredList.filter((s) => s.shiXianDaoShaZhao).length;
  const fanDaoCount = filteredList.length - xianDaoCount;
  const canFangCount = filteredList.filter((s) => s.shiXianGuCanFang).length;

  return (
    <div className="min-h-screen flex flex-col bg-[var(--xian-base)] pb-20">
      {/* 1. 顶部绿色警告横幅 */}
      <WarningBanner variant="green" />

      {/* 2. 页面标题区 */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
        className="px-4 pt-4 pb-3 border-b border-[var(--xian-line)]"
      >
        <div className="max-w-6xl mx-auto">
          <h1 className="title-serif text-2xl text-[var(--xian-primary)] tracking-widest mb-1">
            杀招图录
          </h1>
          <p className="font-mono text-xs text-[var(--xian-muted)] tracking-[0.2em]">
            以蛊为基，组合成招
          </p>
        </div>
      </motion.div>

      {/* 主内容区：左侧筛选 + 右侧网格 */}
      <div className="flex-1 px-4 py-4 max-w-6xl mx-auto w-full">
        <div className="flex gap-6">
          {/* 左侧筛选栏 */}
          <ShaiXuanLan
            jingJie={jingJie}
            setJingJie={setJingJie}
            leiXing={leiXing}
            setLeiXing={setLeiXing}
            xiaoGuo={xiaoGuo}
            setXiaoGuo={setXiaoGuo}
            liuPai={liuPai}
            setLiuPai={setLiuPai}
            onReset={handleReset}
            isOpen={filterOpen}
            onClose={() => setFilterOpen(false)}
          />

          {/* 右侧主内容 */}
          <div className="flex-1 min-w-0">
            {/* 搜索栏（第五十七章：杀招名称 / 所属流派 / 所需蛊虫） */}
            <div className="mb-4">
              <SouSuoLan
                value={souSuoCi}
                onChange={setSouSuoCi}
                placeholder="搜索杀招名称、所属流派、所需蛊虫…"
              />
            </div>
            {/* 杀招本质提示 */}
            <BenZhiTiShi />

            {/* 移动端筛选按钮 + 统计 */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3, delay: 0.3 }}
              className="flex items-center justify-between mb-4 lg:hidden"
            >
              <button
                onClick={() => setFilterOpen(true)}
                className="
                  flex items-center gap-2 px-3 py-1.5
                  border border-[var(--xian-line)]
                  font-mono text-[11px] text-[var(--xian-muted)]
                  transition-colors duration-200
                  hover:border-[var(--xian-primary)]/50 hover:text-[var(--xian-primary)]
                "
                style={{
                  clipPath:
                    "polygon(4px 0, 100% 0, 100% calc(100% - 4px), calc(100% - 4px) 100%, 0 100%, 0 4px)",
                }}
              >
                <span>◇</span>
                <span>筛选</span>
              </button>

              <span className="font-mono text-[11px] text-[var(--xian-muted)]">
                共 <span className="text-[var(--xian-primary)]">{filteredList.length}</span> 招 ·
                已悟 <span className="text-[var(--xian-gold)]">{yiZhiSet.size}</span>
              </span>
            </motion.div>

            {tiShi && (
              <p className="font-mono text-[10px] text-[var(--xian-gold)]/90 mb-2">
                {tiShi}
              </p>
            )}

            {/* 桌面端统计栏 */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3, delay: 0.3 }}
              className="hidden lg:flex items-center justify-between mb-4"
            >
              <div className="flex items-center gap-4">
                <span className="font-mono text-[11px] text-[var(--xian-muted)]">
                  共 <span className="text-[var(--xian-primary)]">{filteredList.length}</span> 招杀招
                </span>
                <span className="font-mono text-[10px] text-[var(--xian-muted)]/60">
                  凡道 {fanDaoCount} · 仙道 {xianDaoCount} · 残方 {canFangCount}
                </span>
              </div>
              <span className="font-mono text-[10px] text-[var(--xian-muted)]/60">
                按类型排序
              </span>
            </motion.div>

            {/* 杀招网格 */}
            {filteredList.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                {filteredList.map((shaZhao, index) => (
                  <ShaZhaoCard
                    key={shaZhao.id}
                    shaZhao={shaZhao}
                    index={index}
                    yiZhi={yiZhiSet.has(shaZhao.id)}
                    keTuiYan={isLoggedIn}
                    onTuiYan={chuTuiYan}
                  />
                ))}
              </div>
            ) : (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.3, delay: 0.3 }}
                className="py-20 text-center"
              >
                <div className="text-4xl text-[var(--xian-line)] mb-4">◈</div>
                <p className="font-mono text-sm text-[var(--xian-muted)] tracking-wider mb-2">
                  {souSuoCi.trim() ? TIAN_DAO_MANG_MANG_WU_JIE_GUO : "暂无符合条件的杀招"}
                </p>
                <p className="font-mono text-xs text-[var(--xian-muted)]/60">
                  请尝试调整筛选条件
                </p>
              </motion.div>
            )}
          </div>
        </div>
      </div>

      {/* 4. 底部导航栏 */}
      <DiBuDaoHang />
    </div>
  );
}
