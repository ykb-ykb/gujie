"use client";

import { useState, useMemo, type ReactNode } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import WarningBanner from "@/components/WarningBanner";
import GuCard from "@/components/GuCard";
import DiBuDaoHang from "@/components/DiBuDaoHang";
import SouSuoLan, { TIAN_DAO_MANG_MANG_WU_JIE_GUO } from "@/components/SouSuoLan";
import { guChongList, liuPaiList, zhangJieAnXu } from "@/data/mock";
import { useXiuShiStore } from "@/store/useXiuShiStore";
import type { GuChong } from "@/types";

/**
 * 万蛊图录列表页
 * 天下蛊虫，尽在掌中
 * 严格遵循《蛊真人》原著设定
 */

// ========== 转数选项 ==========
const ZHUAN_SHU_OPTIONS = [
  { key: "all", label: "全部" },
  { key: "1", label: "一转" },
  { key: "2", label: "二转" },
  { key: "3", label: "三转" },
  { key: "4", label: "四转" },
  { key: "5", label: "五转" },
  { key: "6", label: "六转" },
  { key: "7", label: "七转" },
  { key: "8", label: "八转" },
  { key: "9", label: "九转" },
];

// ========== 类型选项 ==========
const LEI_XING_OPTIONS = [
  { key: "all", label: "全部" },
  { key: "fan", label: "凡蛊" },
  { key: "xian", label: "仙蛊" },
];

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

// ========== 转数标识（0 转表示原著未明示） ==========
function zhuanShuBiaoShi(zhuanShu: number): string {
  return zhuanShu === 0 ? "转数未考" : `${zhuanShuToChinese(zhuanShu)}转`;
}

// ========== 蛊虫卡片组件 ==========
function GuChongCard({
  guChong,
  index,
  yiYongYou,
}: {
  guChong: GuChong;
  index: number;
  yiYongYou: boolean;
}) {
  const isXianGu = guChong.shiXianGu;
  const isJiuZhuanPlus = guChong.zhuanShu >= 9 && isXianGu;

  // 卡片变体
  const cardVariant = isXianGu ? "gold" : "default";
  const hasGlow = isXianGu;

  // 转数徽章颜色
  const badgeColor = isXianGu ? "var(--xian-gold)" : "var(--xian-primary)";
  const badgeBg = isXianGu ? "rgba(197, 160, 89, 0.15)" : "rgba(197, 160, 89, 0.1)";

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3, delay: index * 0.04 }}
      whileHover={{ y: -2 }}
    >
      <Link
        href={`/wan-gu-tu-lu/${guChong.id}`}
        className="block h-full"
        aria-label={`${guChong.mingCheng}，${zhuanShuBiaoShi(guChong.zhuanShu)}${
          isXianGu ? "仙蛊" : "凡蛊"
        }，${guChong.liuPai}`}
      >
        <GuCard
          variant={cardVariant}
          glow={hasGlow}
          className="p-3 cursor-pointer h-full flex flex-col"
        >
        {/* 九转额外发光效果 */}
        {isJiuZhuanPlus && (
          <div className="absolute inset-0 pointer-events-none">
            <div
              className="absolute inset-0 opacity-30"
              style={{
                boxShadow: "inset 0 0 20px rgba(197, 160, 89, 0.4)",
              }}
            />
          </div>
        )}

        {/* 顶部：转数标识 + 持有状态 */}
        <div className="flex items-start justify-between mb-4">
          <div
            className="px-2 py-0.5 border font-mono text-[10px] tracking-wider"
            style={{
              color: badgeColor,
              borderColor: badgeColor,
              backgroundColor: badgeBg,
            }}
          >
            {zhuanShuBiaoShi(guChong.zhuanShu)}
            {isXianGu && <span className="ml-0.5">·仙</span>}
          </div>
          <span
            className="px-1.5 py-0.5 border font-mono text-[9px] tracking-wider flex-shrink-0"
            style={
              yiYongYou
                ? {
                    color: "var(--xian-primary)",
                    borderColor: "var(--xian-primary)",
                    backgroundColor: "rgba(197, 160, 89, 0.12)",
                  }
                : {
                    color: "var(--xian-muted)",
                    borderColor: "var(--xian-line)",
                    backgroundColor: "transparent",
                  }
            }
          >
            {yiYongYou ? "已拥有" : "未拥有"}
          </span>
        </div>

        {/* 中间：蛊虫名称 */}
        <div className="flex-1 flex items-center justify-center py-4">
          <h3
            className="title-serif text-lg text-center tracking-widest leading-tight"
            style={{
              color: isXianGu ? "var(--xian-gold)" : "var(--xian-primary)",
              textShadow: isJiuZhuanPlus ? "0 0 8px rgba(197, 160, 89, 0.5)" : "none",
            }}
          >
            {guChong.mingCheng}
          </h3>
        </div>

        {/* 底部：流派 + 类型 */}
        <div className="pt-2 border-t border-[var(--xian-line)]/60">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] text-[var(--xian-muted)] truncate max-w-[60%]">
              {guChong.liuPai.split("、")[0]}
            </span>
            <span
              className="font-mono text-[10px] flex-shrink-0 ml-1"
              style={{ color: isXianGu ? "var(--xian-gold)" : "var(--xian-primary)" }}
            >
              {guChong.leiXing}
            </span>
          </div>
        </div>
      </GuCard>
      </Link>
    </motion.div>
  );
}

// ========== 筛选栏组件 ==========
function ShaiXuanLan({
  zhuanShu,
  setZhuanShu,
  leiXing,
  setLeiXing,
  chiYou,
  setChiYou,
  liuPai,
  setLiuPai,
  onReset,
  isOpen,
  onClose,
}: {
  zhuanShu: string;
  setZhuanShu: (v: string) => void;
  leiXing: string;
  setLeiXing: (v: string) => void;
  chiYou: string;
  setChiYou: (v: string) => void;
  liuPai: string;
  setLiuPai: (v: string) => void;
  onReset: () => void;
  isOpen: boolean;
  onClose: () => void;
}) {
  const filterContent = (
    <div className="space-y-5">
      {/* 转数筛选 */}
      <div>
        <h4 className="font-mono text-xs text-[var(--xian-primary)] mb-2 tracking-wider">
          ◇ 转 数
        </h4>
        <div className="grid grid-cols-4 gap-1.5">
          {ZHUAN_SHU_OPTIONS.map((opt) => {
            const active = zhuanShu === opt.key;
            const isXianZhuan = opt.key !== "all" && parseInt(opt.key) >= 6;
            return (
              <button
                key={opt.key}
                onClick={() => setZhuanShu(opt.key)}
                className="py-1 px-1 font-mono text-[10px] tracking-wider border transition-all duration-200"
                style={{
                  borderColor: active
                    ? isXianZhuan
                      ? "var(--xian-gold)"
                      : "var(--xian-primary)"
                    : "var(--xian-line)",
                  color: active
                    ? isXianZhuan
                      ? "var(--xian-gold)"
                      : "var(--xian-primary)"
                    : "var(--xian-muted)",
                  backgroundColor: active
                    ? isXianZhuan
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

      {/* 类型筛选 */}
      <div>
        <h4 className="font-mono text-xs text-[var(--xian-primary)] mb-2 tracking-wider">
          ◇ 类 型
        </h4>
        <div className="grid grid-cols-3 gap-1.5">
          {LEI_XING_OPTIONS.map((opt) => {
            const active = leiXing === opt.key;
            const isXian = opt.key === "xian";
            return (
              <button
                key={opt.key}
                onClick={() => setLeiXing(opt.key)}
                className="py-1.5 px-2 font-mono text-[11px] tracking-wider border transition-all duration-200"
                style={{
                  borderColor: active
                    ? isXian
                      ? "var(--xian-gold)"
                      : "var(--xian-primary)"
                    : "var(--xian-line)",
                  color: active
                    ? isXian
                      ? "var(--xian-gold)"
                      : "var(--xian-primary)"
                    : "var(--xian-muted)",
                  backgroundColor: active
                    ? isXian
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

      {/* 持有状态筛选 */}
      <div>
        <h4 className="font-mono text-xs text-[var(--xian-primary)] mb-2 tracking-wider">
          ◇ 持 有
        </h4>
        <div className="grid grid-cols-3 gap-1.5">
          {[
            { key: "all", label: "全部" },
            { key: "you", label: "已拥有" },
            { key: "wu", label: "未拥有" },
          ].map((opt) => {
            const active = chiYou === opt.key;
            return (
              <button
                key={opt.key}
                onClick={() => setChiYou(opt.key)}
                className="py-1.5 px-2 font-mono text-[11px] tracking-wider border transition-all duration-200"
                style={{
                  borderColor: active ? "var(--xian-primary)" : "var(--xian-line)",
                  color: active ? "var(--xian-primary)" : "var(--xian-muted)",
                  backgroundColor: active
                    ? "rgba(197, 160, 89, 0.08)"
                    : "transparent",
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

// ========== 主页面 ==========
export default function WanGuTuLuPage({
  fenLeiSuoYin,
}: {
  fenLeiSuoYin?: ReactNode;
}) {
  const [zhuanShu, setZhuanShu] = useState<string>("all");
  const [leiXing, setLeiXing] = useState<string>("all");
  const [liuPai, setLiuPai] = useState<string>("all");
  const [chiYou, setChiYou] = useState<string>("all");
  const [filterOpen, setFilterOpen] = useState<boolean>(false);
  const [souSuoCi, setSouSuoCi] = useState("");

  // 空窍凡蛊 + 仙窍仙蛊即玩家持有的全部蛊虫
  const kongQiaoFanGu = useXiuShiStore((s) => s.xiuShi.kongQiaoFanGu);
  const xianQiaoXianGu = useXiuShiStore((s) => s.xiuShi.xianQiaoXianGu);
  const chiYouGuIds = useMemo(
    () =>
      new Set(
        [...kongQiaoFanGu, ...xianQiaoXianGu].map((gu) => gu.guChongId)
      ),
    [kongQiaoFanGu, xianQiaoXianGu]
  );

  // 筛选逻辑
  const filteredList = useMemo(() => {
    const ci = souSuoCi.trim().toLowerCase();
    return guChongList.filter((gu) => {
      // 转数筛选
      if (zhuanShu !== "all" && gu.zhuanShu !== parseInt(zhuanShu)) return false;
      // 类型筛选（凡蛊/仙蛊）
      if (leiXing === "fan" && gu.shiXianGu) return false;
      if (leiXing === "xian" && !gu.shiXianGu) return false;
      // 流派筛选
      if (liuPai !== "all") {
        // 支持多流派（如"月道、冰道"）的匹配
        const guLiuPaiList = gu.liuPai.split("、");
        if (!guLiuPaiList.includes(liuPai)) return false;
      }
      // 持有状态筛选
      if (chiYou === "you" && !chiYouGuIds.has(gu.id)) return false;
      if (chiYou === "wu" && chiYouGuIds.has(gu.id)) return false;
      // 搜索：蛊虫名称、转数、流派、类型（第五十七章）
      if (ci) {
        const leiXingWen = gu.shiXianGu ? "仙蛊" : "凡蛊";
        const zhuanShuWen = gu.zhuanShu === 0 ? "未考" : `${gu.zhuanShu}转`;
        const mingZhong =
          gu.mingCheng.toLowerCase().includes(ci) ||
          gu.liuPai.toLowerCase().includes(ci) ||
          leiXingWen.includes(ci) ||
          zhuanShuWen.includes(ci) ||
          gu.zhuanShu.toString() === ci;
        if (!mingZhong) return false;
      }
      return true;
    });
  }, [zhuanShu, leiXing, liuPai, souSuoCi, chiYou, chiYouGuIds]);

  // 重置筛选
  const handleReset = () => {
    setZhuanShu("all");
    setLeiXing("all");
    setLiuPai("all");
    setChiYou("all");
  };

  // 统计仙蛊和凡蛊数量
  const xianGuCount = filteredList.filter((g) => g.shiXianGu).length;
  const fanGuCount = filteredList.length - xianGuCount;
  const yiYongYouCount = filteredList.filter((g) => chiYouGuIds.has(g.id)).length;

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
            万蛊图录
          </h1>
          <p className="font-mono text-xs text-[var(--xian-muted)] tracking-[0.2em]">
            天下蛊虫，尽在掌中
          </p>
        </div>
      </motion.div>

      {fenLeiSuoYin}

      {/* 主内容区：左侧筛选 + 右侧网格 */}
      <div className="flex-1 px-4 py-4 max-w-6xl mx-auto w-full">
        <div className="flex gap-6">
          {/* 左侧筛选栏 */}
          <ShaiXuanLan
            zhuanShu={zhuanShu}
            setZhuanShu={setZhuanShu}
            leiXing={leiXing}
            setLeiXing={setLeiXing}
            chiYou={chiYou}
            setChiYou={setChiYou}
            liuPai={liuPai}
            setLiuPai={setLiuPai}
            onReset={handleReset}
            isOpen={filterOpen}
            onClose={() => setFilterOpen(false)}
          />

          {/* 右侧主内容 */}
          <div className="flex-1 min-w-0">
            {/* 搜索栏（第五十七章：蛊虫名称 / 转数 / 流派 / 类型） */}
            <div className="mb-4">
              <SouSuoLan
                value={souSuoCi}
                onChange={setSouSuoCi}
                placeholder="搜索蛊虫名称、转数、流派、类型…"
              />
            </div>

            {/* 原著章节志入口 */}
            <Link href="/yuan-zhu-zhang-jie" className="block mb-4 group">
              <div className="relative overflow-hidden border border-[var(--xian-gold)]/35 bg-[var(--xian-gold)]/5 px-4 py-3 flex items-center gap-3 transition-colors duration-200 hover:border-[var(--xian-gold)]/70">
                <span className="text-xl text-[var(--xian-gold)]">❖</span>
                <div className="min-w-0">
                  <p className="title-serif text-sm text-[var(--xian-gold)] tracking-widest">
                    原著章节志
                  </p>
                  <p className="font-mono text-[10px] text-[var(--xian-muted)] mt-0.5">
                    一章一章，重走蛊修世界 · 青茅山篇已录 {zhangJieAnXu.length} 章
                  </p>
                </div>
                <span className="ml-auto flex-shrink-0 font-mono text-[10px] text-[var(--xian-gold)]/70 group-hover:text-[var(--xian-gold)] transition-colors">
                  展卷 →
                </span>
              </div>
            </Link>

            {/* 移动端筛选按钮 + 统计 */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3, delay: 0.2 }}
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
                共 <span className="text-[var(--xian-primary)]">{filteredList.length}</span> 只
                <span className="text-[var(--xian-muted)]/60"> · 已拥有 {yiYongYouCount}</span>
              </span>
            </motion.div>

            {/* 桌面端统计栏 */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3, delay: 0.2 }}
              className="hidden lg:flex items-center justify-between mb-4"
            >
              <div className="flex items-center gap-4">
                <span className="font-mono text-[11px] text-[var(--xian-muted)]">
                  共 <span className="text-[var(--xian-primary)]">{filteredList.length}</span> 只蛊虫
                </span>
                <span className="font-mono text-[10px] text-[var(--xian-muted)]/60">
                  凡蛊 {fanGuCount} · 仙蛊 {xianGuCount} · 已拥有 {yiYongYouCount}
                </span>
              </div>
              <span className="font-mono text-[10px] text-[var(--xian-muted)]/60">
                按转数排序
              </span>
            </motion.div>

            {/* 蛊虫网格 */}
            {filteredList.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                {filteredList.map((guChong, index) => (
                  <GuChongCard
                    key={guChong.id}
                    guChong={guChong}
                    index={index}
                    yiYongYou={chiYouGuIds.has(guChong.id)}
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
                  {souSuoCi.trim() ? TIAN_DAO_MANG_MANG_WU_JIE_GUO : "暂无符合条件的蛊虫"}
                </p>
                <p className="font-mono text-xs text-[var(--xian-muted)]/60">
                  请尝试调整筛选条件
                </p>
              </motion.div>
            )}
          </div>
        </div>
      </div>

      {/* 4. 底部导航栏（图鉴tab激活） */}
      <DiBuDaoHang />
    </div>
  );
}
