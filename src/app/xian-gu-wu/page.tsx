"use client";

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import WarningBanner from "@/components/WarningBanner";
import GuCard from "@/components/GuCard";
import DiBuDaoHang from "@/components/DiBuDaoHang";
import { xianGuWuList, liuPaiList, wuYuList } from "@/data/mock";
import type { XianGuWu } from "@/types";
import { XIAN_GU_WU_ZHAN_LI_YUE_SHU } from "@/types";

/**
 * 仙蛊屋图录列表页
 * 阵道巅峰，移动堡垒
 * 严格遵循《蛊真人》原著设定
 */

// ========== 转数筛选选项 ==========
const ZHUAN_SHU_OPTIONS = [
  { key: "all", label: "全部" },
  { key: "6", label: "六转" },
  { key: "7", label: "七转" },
  { key: "8", label: "八转" },
  { key: "9", label: "九转" },
];

// ========== 中文数字转数 ==========
function zhuanShuToChinese(zhuanShu: number): string {
  const map: Record<number, string> = {
    6: "六",
    7: "七",
    8: "八",
    9: "九",
  };
  return map[zhuanShu] || String(zhuanShu);
}

// ========== 转数徽章样式 ==========
function getZhuanShuBadge(zhuanShu: number): {
  color: string;
  bg: string;
  borderColor: string;
  textShadow: string;
} {
  if (zhuanShu >= 9) {
    return {
      color: "var(--xian-gold)",
      bg: "rgba(197, 160, 89, 0.2)",
      borderColor: "var(--xian-gold)",
      textShadow: "0 0 8px rgba(197, 160, 89, 0.6)",
    };
  }
  if (zhuanShu === 8) {
    return {
      color: "var(--xian-gold)",
      bg: "rgba(197, 160, 89, 0.15)",
      borderColor: "var(--xian-gold)",
      textShadow: "0 0 4px rgba(197, 160, 89, 0.4)",
    };
  }
  if (zhuanShu === 7) {
    return {
      color: "var(--xian-primary)",
      bg: "rgba(197, 160, 89, 0.1)",
      borderColor: "var(--xian-primary)",
      textShadow: "none",
    };
  }
  return {
    color: "var(--xian-muted)",
    bg: "rgba(107, 123, 117, 0.1)",
    borderColor: "var(--xian-muted)",
    textShadow: "none",
  };
}

// ========== 仙蛊屋卡片变体 ==========
function getCardVariant(zhuanShu: number): {
  variant: "gold" | "green" | "default";
  glow: boolean;
  strongGlow: boolean;
} {
  if (zhuanShu >= 9) {
    return { variant: "gold", glow: true, strongGlow: true };
  }
  if (zhuanShu === 8) {
    return { variant: "gold", glow: true, strongGlow: false };
  }
  if (zhuanShu === 7) {
    return { variant: "green", glow: false, strongGlow: false };
  }
  return { variant: "default", glow: false, strongGlow: false };
}

// ========== 仙蛊屋卡片组件 ==========
function XianGuWuCard({ xianGuWu, index }: { xianGuWu: XianGuWu; index: number }) {
  const badge = getZhuanShuBadge(xianGuWu.zhuanShu);
  const cardStyle = getCardVariant(xianGuWu.zhuanShu);
  const nameColor = xianGuWu.zhuanShu >= 8 ? "var(--xian-gold)" : "var(--xian-primary)";

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.35, delay: index * 0.08 }}
      whileHover={{ y: -3 }}
      className="h-full"
    >
      <GuCard
        variant={cardStyle.variant}
        glow={cardStyle.glow}
        className="p-4 cursor-pointer h-full flex flex-col relative"
      >
        {/* 九转强发光内层效果 */}
        {cardStyle.strongGlow && (
          <div className="absolute inset-0 pointer-events-none">
            <div
              className="absolute inset-0 opacity-40"
              style={{
                boxShadow: "inset 0 0 30px rgba(197, 160, 89, 0.3)",
              }}
            />
          </div>
        )}

        {/* 顶部：转数徽章 */}
        <div className="flex items-start justify-between mb-4 relative z-10">
          <div
            className="px-3 py-1 border font-mono text-xs tracking-widest"
            style={{
              color: badge.color,
              borderColor: badge.borderColor,
              backgroundColor: badge.bg,
              textShadow: badge.textShadow,
            }}
          >
            {zhuanShuToChinese(xianGuWu.zhuanShu)}转仙蛊屋
          </div>
        </div>

        {/* 名称区 */}
        <div className="flex-1 flex flex-col items-center justify-center py-4 relative z-10">
          <h2
            className="title-serif text-2xl text-center tracking-[0.3em] leading-tight mb-3"
            style={{
              color: nameColor,
              textShadow:
                xianGuWu.zhuanShu >= 9
                  ? "0 0 12px rgba(197, 160, 89, 0.6)"
                  : xianGuWu.zhuanShu === 8
                  ? "0 0 8px rgba(197, 160, 89, 0.4)"
                  : "none",
            }}
          >
            {xianGuWu.mingCheng}
          </h2>

          {/* 流派 + 位置 */}
          <div className="flex items-center gap-3 font-mono text-[11px] text-[var(--xian-muted)]">
            <span>{xianGuWu.liuPai.split("+")[0]}</span>
            <span className="text-[var(--xian-line)]">·</span>
            <span>{xianGuWu.weiZhi}</span>
          </div>
        </div>

        {/* 底部信息区 */}
        <div className="pt-3 border-t border-[var(--xian-line)]/60 space-y-2 relative z-10">
          {/* 核心仙蛊 */}
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] text-[var(--xian-muted)]/80">
              核心仙蛊
            </span>
            <span
              className="font-mono text-[11px] truncate max-w-[60%] text-right"
              style={{ color: xianGuWu.zhuanShu >= 8 ? "var(--xian-gold)" : "var(--xian-primary)" }}
            >
              {xianGuWu.heXinXianGu}
            </span>
          </div>

          {/* 所有者 */}
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] text-[var(--xian-muted)]/80">
              所有者
            </span>
            <span className="font-mono text-[11px] text-[var(--xian-muted)] truncate max-w-[60%] text-right">
              {xianGuWu.suoYouZhe}
            </span>
          </div>

          {/* 附带杀招 */}
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] text-[var(--xian-muted)]/80">
              附带杀招
            </span>
            <span className="font-mono text-[11px] text-[var(--xian-primary)]">
              {xianGuWu.fuDaiShaZhao.length} 招
            </span>
          </div>
        </div>
      </GuCard>
    </motion.div>
  );
}

// ========== 筛选栏组件 ==========
function ShaiXuanLan({
  zhuanShu,
  setZhuanShu,
  liuPai,
  setLiuPai,
  quYu,
  setQuYu,
  onReset,
  isOpen,
  onClose,
}: {
  zhuanShu: string;
  setZhuanShu: (v: string) => void;
  liuPai: string;
  setLiuPai: (v: string) => void;
  quYu: string;
  setQuYu: (v: string) => void;
  onReset: () => void;
  isOpen: boolean;
  onClose: () => void;
}) {
  const filterContent = (
    <div className="space-y-5">
      {/* 转数筛选 */}
      <div>
        <h4 className="font-mono text-xs text-[var(--xian-gold)] mb-2 tracking-wider">
          ◇ 转 数
        </h4>
        <div className="grid grid-cols-3 gap-1.5">
          {ZHUAN_SHU_OPTIONS.map((opt) => {
            const active = zhuanShu === opt.key;
            const isGaoZhuan = opt.key !== "all" && parseInt(opt.key) >= 8;
            return (
              <button
                key={opt.key}
                onClick={() => setZhuanShu(opt.key)}
                className="py-1.5 px-1 font-mono text-[11px] tracking-wider border transition-all duration-200"
                style={{
                  borderColor: active
                    ? isGaoZhuan
                      ? "var(--xian-gold)"
                      : "var(--xian-primary)"
                    : "var(--xian-line)",
                  color: active
                    ? isGaoZhuan
                      ? "var(--xian-gold)"
                      : "var(--xian-primary)"
                    : "var(--xian-muted)",
                  backgroundColor: active
                    ? isGaoZhuan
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

      {/* 流派筛选 */}
      <div>
        <h4 className="font-mono text-xs text-[var(--xian-gold)] mb-2 tracking-wider">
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
            hover:border-[var(--xian-gold)]/50 focus:border-[var(--xian-gold)]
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

      {/* 区域筛选 */}
      <div>
        <h4 className="font-mono text-xs text-[var(--xian-gold)] mb-2 tracking-wider">
          ◇ 区 域
        </h4>
        <div className="grid grid-cols-3 gap-1.5">
          <button
            onClick={() => setQuYu("all")}
            className="py-1.5 px-1 font-mono text-[11px] tracking-wider border transition-all duration-200"
            style={{
              borderColor: quYu === "all" ? "var(--xian-gold)" : "var(--xian-line)",
              color: quYu === "all" ? "var(--xian-gold)" : "var(--xian-muted)",
              backgroundColor: quYu === "all" ? "rgba(197, 160, 89, 0.1)" : "transparent",
            }}
          >
            全部
          </button>
          {wuYuList.map((wy) => {
            const active = quYu === wy.mingCheng;
            return (
              <button
                key={wy.mingCheng}
                onClick={() => setQuYu(wy.mingCheng)}
                className="py-1.5 px-1 font-mono text-[11px] tracking-wider border transition-all duration-200"
                style={{
                  borderColor: active ? "var(--xian-gold)" : "var(--xian-line)",
                  color: active ? "var(--xian-gold)" : "var(--xian-muted)",
                  backgroundColor: active ? "rgba(197, 160, 89, 0.1)" : "transparent",
                }}
              >
                {wy.mingCheng}
              </button>
            );
          })}
        </div>
      </div>

      {/* 重置按钮 */}
      <button
        onClick={onReset}
        className="
          w-full py-2 font-mono text-[11px] tracking-[0.2em]
          border border-[var(--xian-line)] text-[var(--xian-muted)]
          transition-all duration-200
          hover:border-[var(--xian-gold)]/50 hover:text-[var(--xian-gold)]
          active:bg-[var(--xian-gold)]/10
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
          <GuCard variant="gold" className="p-4">
            {filterContent}
          </GuCard>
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
                <h3 className="title-serif text-lg text-[var(--xian-gold)] tracking-widest">
                  筛选条件
                </h3>
                <button
                  onClick={onClose}
                  className="text-[var(--xian-muted)] hover:text-[var(--xian-gold)] transition-colors text-xl"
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

// ========== 仙蛊屋战力说明组件 ==========
function ZhanLiShuoMing() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.5 }}
      className="mt-6 p-4 border border-[var(--xian-gold)]/40"
      style={{
        backgroundColor: "rgba(197, 160, 89, 0.08)",
        clipPath:
          "polygon(8px 0, 100% 0, 100% calc(100% - 8px), calc(100% - 8px) 100%, 0 100%, 0 8px)",
      }}
    >
      <div className="flex items-start gap-3">
        <span className="text-[var(--xian-gold)] text-base flex-shrink-0 mt-0.5">⚔</span>
        <div>
          <h4 className="font-mono text-xs text-[var(--xian-gold)] tracking-wider mb-2">
            仙蛊屋战力约束
          </h4>
          <p className="font-mono text-[11px] text-[var(--xian-muted)] leading-relaxed tracking-wide">
            {XIAN_GU_WU_ZHAN_LI_YUE_SHU}
          </p>
        </div>
      </div>
    </motion.div>
  );
}

// ========== 主页面 ==========
export default function XianGuWuTuLuPage() {
  const [zhuanShu, setZhuanShu] = useState<string>("all");
  const [liuPai, setLiuPai] = useState<string>("all");
  const [quYu, setQuYu] = useState<string>("all");
  const [filterOpen, setFilterOpen] = useState<boolean>(false);

  // 筛选逻辑
  const filteredList = useMemo(() => {
    return xianGuWuList.filter((xgw) => {
      // 转数筛选
      if (zhuanShu !== "all" && xgw.zhuanShu !== parseInt(zhuanShu)) return false;
      // 流派筛选（支持多流派匹配，如"宿命道+智道+星道"）
      if (liuPai !== "all") {
        const xgwLiuPaiList = xgw.liuPai.split("+");
        if (!xgwLiuPaiList.includes(liuPai)) return false;
      }
      // 区域筛选
      if (quYu !== "all" && xgw.weiZhi !== quYu) return false;
      return true;
    });
  }, [zhuanShu, liuPai, quYu]);

  // 重置筛选
  const handleReset = () => {
    setZhuanShu("all");
    setLiuPai("all");
    setQuYu("all");
  };

  // 统计九转和八转数量
  const jiuZhuanCount = filteredList.filter((x) => x.zhuanShu >= 9).length;
  const baZhuanCount = filteredList.filter((x) => x.zhuanShu === 8).length;

  return (
    <div className="min-h-screen flex flex-col bg-[var(--xian-base)] pb-20">
      {/* 1. 顶部金色警告横幅 */}
      <WarningBanner variant="gold" />

      {/* 2. 页面标题区 */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
        className="px-4 pt-4 pb-3 border-b border-[var(--xian-line)]"
      >
        <div className="max-w-6xl mx-auto">
          <h1 className="title-serif text-2xl text-[var(--xian-gold)] tracking-widest mb-1">
            仙蛊屋图录
          </h1>
          <p className="font-mono text-xs text-[var(--xian-muted)] tracking-[0.2em]">
            阵道巅峰，移动堡垒
          </p>
        </div>
      </motion.div>

      {/* 主内容区：左侧筛选 + 右侧网格 */}
      <div className="flex-1 px-4 py-4 max-w-6xl mx-auto w-full">
        <div className="flex gap-6">
          {/* 左侧筛选栏 */}
          <ShaiXuanLan
            zhuanShu={zhuanShu}
            setZhuanShu={setZhuanShu}
            liuPai={liuPai}
            setLiuPai={setLiuPai}
            quYu={quYu}
            setQuYu={setQuYu}
            onReset={handleReset}
            isOpen={filterOpen}
            onClose={() => setFilterOpen(false)}
          />

          {/* 右侧主内容 */}
          <div className="flex-1 min-w-0">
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
                  hover:border-[var(--xian-gold)]/50 hover:text-[var(--xian-gold)]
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
                共 <span className="text-[var(--xian-gold)]">{filteredList.length}</span> 座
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
                  共 <span className="text-[var(--xian-gold)]">{filteredList.length}</span> 座仙蛊屋
                </span>
                <span className="font-mono text-[10px] text-[var(--xian-muted)]/60">
                  九转 {jiuZhuanCount} · 八转 {baZhuanCount}
                </span>
              </div>
              <span className="font-mono text-[10px] text-[var(--xian-muted)]/60">
                按转数排序
              </span>
            </motion.div>

            {/* 仙蛊屋网格 */}
            {filteredList.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredList.map((xianGuWu, index) => (
                  <XianGuWuCard
                    key={xianGuWu.id}
                    xianGuWu={xianGuWu}
                    index={index}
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
                  暂无符合条件的仙蛊屋
                </p>
                <p className="font-mono text-xs text-[var(--xian-muted)]/60">
                  请尝试调整筛选条件
                </p>
              </motion.div>
            )}

            {/* 仙蛊屋战力说明 */}
            <ZhanLiShuoMing />
          </div>
        </div>
      </div>

      {/* 4. 底部导航栏 */}
      <DiBuDaoHang />
    </div>
  );
}
