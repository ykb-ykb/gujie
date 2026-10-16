"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import WarningBanner from "@/components/WarningBanner";
import GuCard from "@/components/GuCard";
import GuButton from "@/components/GuButton";
import { chuShengQuYuList } from "@/data/mock";
import type { ChuShengQuYu } from "@/types";

/* ========== 常量定义 ========== */

/** 福地遗民特殊开局 */
const FU_DI_YI_MIN: ChuShengQuYu = {
  id: "fu-di-yi-min",
  mingCheng: "福地遗民",
  leiXing: "五域",
  jieBiMingCheng: "无（完全隔绝）",
  zhuSeDiao: "#2A1A1A",
  fuSe: "var(--xian-danger)",
  diXingTeZheng: "封闭的小型福地，资源有限，完全不知外界存在。",
  daoHenQingXiang: "随机，取决于福地类型。",
  shiLiGeJu: "无外界势力，仅有福地内的遗民群落。",
  chuShiZiYuan: ["1块元石", "1只一转凡蛊", "福地残缺地图"],
  renZhiZhuangTai: "完全隔绝",
  kaiQiaoDiDian: "福地内的灵泉旁，由部落巫祝主持。",
  kaiQiaoYiShi: "古老的部落开窍仪式。",
  teSeWeiXian: "完全不了解五域两天的存在，一切从零开始探索；福地资源有限，发展受限。",
  keXinHaoXuanZe: true,
};

/** 认知状态标签样式映射 */
const REN_ZHI_ZHUANG_TAI_STYLE: Record<string, { bg: string; border: string; text: string }> = {
  通晓外界: {
    bg: "bg-[var(--xian-primary)]/15",
    border: "border-[var(--xian-primary)]",
    text: "text-[var(--xian-primary)]",
  },
  模糊认知: {
    bg: "bg-[var(--xian-gold)]/15",
    border: "border-[var(--xian-gold)]",
    text: "text-[var(--xian-gold)]",
  },
  完全隔绝: {
    bg: "bg-[var(--xian-danger)]/15",
    border: "border-[var(--xian-danger)]",
    text: "text-[var(--xian-danger)]",
  },
};

/* ========== 主组件 ========== */

export default function ChuShengDianPage() {
  const router = useRouter();

  /* ---- 状态 ---- */

  const [xuanZhongQuYuId, setXuanZhongQuYuId] = useState<string | null>(null);
  const [showQueRenTanChuang, setShowQueRenTanChuang] = useState(false);

  /* ---- 计算属性 ---- */

  /** 五域列表 */
  const wuYuList = useMemo(
    () => chuShengQuYuList.filter((q) => q.leiXing === "五域"),
    [],
  );

  /** 两天列表 */
  const liangTianList = useMemo(
    () => chuShengQuYuList.filter((q) => q.leiXing === "两天"),
    [],
  );

  /** 当前选中的区域 */
  const dangQianQuYu = useMemo(() => {
    if (!xuanZhongQuYuId) return null;
    if (xuanZhongQuYuId === "fu-di-yi-min") return FU_DI_YI_MIN;
    return chuShengQuYuList.find((q) => q.id === xuanZhongQuYuId) ?? null;
  }, [xuanZhongQuYuId]);

  /* ---- 事件处理 ---- */

  const handleQuYuXuanZe = (id: string) => {
    setXuanZhongQuYuId(id);
  };

  const handleQueRenTouTai = () => {
    if (!xuanZhongQuYuId) return;
    setShowQueRenTanChuang(true);
  };

  const handleZuiZhongQueRen = () => {
    // 确认后跳转至神识中枢
    router.push("/shen-shi-zhong-shu");
  };

  const handleQuXiao = () => {
    setShowQueRenTanChuang(false);
  };

  /* ---- 渲染 ---- */

  return (
    <div className="min-h-screen bg-[var(--xian-base)] text-[var(--xian-primary)] flex flex-col">
      {/* 顶部警告横幅 */}
      <WarningBanner variant="blood" />

      {/* 主内容区 */}
      <div className="flex-1 px-4 py-6 pb-40 overflow-y-auto">
        {/* 顶部标题 */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-8"
        >
          <h1 className="title-serif text-3xl text-[var(--xian-gold)] mb-2 tracking-widest">
            选择出生之地
          </h1>
          <p className="text-sm text-[var(--xian-muted)] font-mono tracking-wider">
            投胎转世，地域为基
          </p>
        </motion.div>

        {/* 五域选择区 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="mb-8"
        >
          <h2 className="title-serif text-lg text-[var(--xian-primary)] mb-4 flex items-center gap-2">
            <span className="w-1 h-5 bg-[var(--xian-primary)]" />
            五域
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
            {wuYuList.map((quYu, index) => {
              const isSelected = xuanZhongQuYuId === quYu.id;
              const renZhiStyle = REN_ZHI_ZHUANG_TAI_STYLE[quYu.renZhiZhuangTai] ?? REN_ZHI_ZHUANG_TAI_STYLE["通晓外界"];
              return (
                <motion.div
                  key={quYu.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: 0.15 + index * 0.05 }}
                  onClick={() => handleQuYuXuanZe(quYu.id)}
                  className={`
                    relative clip-card p-4 cursor-pointer transition-all duration-300
                    border-2
                    ${isSelected ? "scale-[1.02]" : "hover:scale-[1.01]"}
                  `}
                  style={{
                    backgroundColor: isSelected
                      ? `${quYu.zhuSeDiao}CC`
                      : `${quYu.zhuSeDiao}66`,
                    borderColor: isSelected ? quYu.fuSe : `${quYu.fuSe}4D`,
                    boxShadow: isSelected
                      ? `0 0 20px ${quYu.fuSe}4D, inset 0 0 20px ${quYu.fuSe}1A`
                      : "none",
                  }}
                >
                  {/* 区域名称 */}
                  <h3
                    className="title-serif text-2xl mb-2 tracking-wider"
                    style={{ color: quYu.fuSe }}
                  >
                    {quYu.mingCheng}
                  </h3>

                  {/* 界壁名称 */}
                  <p className="text-xs text-[var(--xian-muted)] font-mono mb-3">
                    {quYu.jieBiMingCheng}
                  </p>

                  {/* 道痕倾向 */}
                  <div className="mb-3">
                    <span className="text-[10px] text-[var(--xian-muted)] font-mono">
                      道痕倾向
                    </span>
                    <p className="text-xs text-[var(--xian-primary)]/80 font-mono mt-0.5">
                      {quYu.daoHenQingXiang}
                    </p>
                  </div>

                  {/* 初始资源 */}
                  <div className="mb-3">
                    <span className="text-[10px] text-[var(--xian-muted)] font-mono">
                      初始资源
                    </span>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {quYu.chuShiZiYuan.slice(0, 2).map((ziYuan, idx) => (
                        <span
                          key={idx}
                          className="text-[10px] font-mono px-1.5 py-0.5 border border-[var(--xian-line)] text-[var(--xian-primary)]/70"
                        >
                          {ziYuan}
                        </span>
                      ))}
                      {quYu.chuShiZiYuan.length > 2 && (
                        <span className="text-[10px] font-mono text-[var(--xian-muted)]">
                          +{quYu.chuShiZiYuan.length - 2}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* 认知状态标签 */}
                  <div className="flex justify-end">
                    <span
                      className={`
                        text-[10px] font-mono px-2 py-0.5 border
                        ${renZhiStyle.bg} ${renZhiStyle.border} ${renZhiStyle.text}
                      `}
                    >
                      {quYu.renZhiZhuangTai}
                    </span>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>

        {/* 特殊开局区 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="mb-8"
        >
          <h2 className="title-serif text-lg text-[var(--xian-danger)] mb-4 flex items-center gap-2">
            <span className="w-1 h-5 bg-[var(--xian-danger)]" />
            特殊开局
          </h2>
          <div
            onClick={() => handleQuYuXuanZe("fu-di-yi-min")}
            className={`
              relative clip-card p-5 cursor-pointer transition-all duration-300
              border-2
              ${xuanZhongQuYuId === "fu-di-yi-min" ? "scale-[1.01]" : "hover:scale-[1.005]"}
            `}
            style={{
              backgroundColor: xuanZhongQuYuId === "fu-di-yi-min"
                ? `${FU_DI_YI_MIN.zhuSeDiao}E0`
                : `${FU_DI_YI_MIN.zhuSeDiao}80`,
              borderColor: "var(--xian-danger)",
              boxShadow: xuanZhongQuYuId === "fu-di-yi-min"
                ? "0 0 24px rgba(255, 51, 51, 0.4), inset 0 0 24px rgba(255, 51, 51, 0.1)"
                : "0 0 12px rgba(255, 51, 51, 0.2)",
            }}
          >
            <div className="flex flex-col md:flex-row md:items-center gap-4">
              {/* 左侧：名称和状态 */}
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h3 className="title-serif text-2xl text-[var(--xian-danger)] tracking-wider">
                    福地遗民
                  </h3>
                  <span className="text-[10px] font-mono px-2 py-0.5 border border-[var(--xian-danger)] bg-[var(--xian-danger)]/15 text-[var(--xian-danger)]">
                    完全隔绝
                  </span>
                </div>
                <p className="text-sm text-[var(--xian-primary)]/70 font-mono leading-relaxed">
                  你将出生在一个封闭的福地中，完全不知道外界的存在。
                </p>
              </div>

              {/* 右侧：警告 */}
              <div className="md:w-64">
                <div className="border border-[var(--xian-danger)]/50 bg-[var(--xian-danger)]/10 p-3 clip-card">
                  <p className="text-xs text-[var(--xian-danger)] font-mono">
                    ⚠ 此开局难度极高，不推荐新手选择。
                  </p>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* 两天区域（置灰不可选） */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="mb-8"
        >
          <h2 className="title-serif text-lg text-[var(--xian-muted)] mb-4 flex items-center gap-2">
            <span className="w-1 h-5 bg-[var(--xian-muted)]" />
            两天（需六转以上解锁）
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {liangTianList.map((quYu, index) => (
              <motion.div
                key={quYu.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.45 + index * 0.05 }}
                className="relative clip-card p-4 opacity-40 pointer-events-none"
                style={{
                  backgroundColor: `${quYu.zhuSeDiao}40`,
                  border: `2px solid ${quYu.fuSe}33`,
                  filter: "grayscale(60%)",
                }}
              >
                {/* 锁图标 */}
                <div className="absolute top-3 right-3 text-[var(--xian-muted)]">
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                    />
                  </svg>
                </div>

                <h3
                  className="title-serif text-xl mb-2 tracking-wider"
                  style={{ color: quYu.fuSe }}
                >
                  {quYu.mingCheng}
                </h3>

                <p className="text-xs text-[var(--xian-muted)] font-mono mb-3">
                  {quYu.jieBiMingCheng}
                </p>

                <p className="text-xs text-[var(--xian-muted)] font-mono">
                  道痕倾向：{quYu.daoHenQingXiang}
                </p>
              </motion.div>
            ))}
          </div>
          <p className="text-xs text-[var(--xian-muted)] font-mono mt-3 text-center">
            初始境界不足，无法选择两天出生点
          </p>
        </motion.div>

        {/* 选中区域详情面板 */}
        <AnimatePresence>
          {dangQianQuYu && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
              className="overflow-hidden mb-8"
            >
              <GuCard
                className="p-5"
                variant={
                  dangQianQuYu.id === "fu-di-yi-min" ? "blood" : "gold"
                }
                glow
              >
                <h3 className="title-serif text-base text-[var(--xian-gold)] mb-4 flex items-center gap-2">
                  <span
                    className="w-2 h-2"
                    style={{ backgroundColor: dangQianQuYu.fuSe }}
                  />
                  {dangQianQuYu.mingCheng} · 详情
                </h3>

                <div className="space-y-4">
                  {/* 地形特征 */}
                  <div>
                    <span className="text-xs text-[var(--xian-muted)] font-mono block mb-1">
                      地形特征
                    </span>
                    <p className="text-sm text-[var(--xian-primary)]/80 font-mono leading-relaxed">
                      {dangQianQuYu.diXingTeZheng}
                    </p>
                  </div>

                  {/* 势力格局 */}
                  <div>
                    <span className="text-xs text-[var(--xian-muted)] font-mono block mb-1">
                      势力格局
                    </span>
                    <p className="text-sm text-[var(--xian-primary)]/80 font-mono leading-relaxed">
                      {dangQianQuYu.shiLiGeJu}
                    </p>
                  </div>

                  {/* 特色危险 */}
                  <div>
                    <span className="text-xs text-[var(--xian-muted)] font-mono block mb-1">
                      特色危险
                    </span>
                    <p className="text-sm text-[var(--xian-danger)]/80 font-mono leading-relaxed">
                      {dangQianQuYu.teSeWeiXian}
                    </p>
                  </div>

                  {/* 开窍地点与仪式 */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-[var(--xian-line)]">
                    <div>
                      <span className="text-xs text-[var(--xian-muted)] font-mono block mb-1">
                        开窍地点
                      </span>
                      <p className="text-sm text-[var(--xian-primary)]/80 font-mono leading-relaxed">
                        {dangQianQuYu.kaiQiaoDiDian}
                      </p>
                    </div>
                    <div>
                      <span className="text-xs text-[var(--xian-muted)] font-mono block mb-1">
                        开窍仪式
                      </span>
                      <p className="text-sm text-[var(--xian-primary)]/80 font-mono leading-relaxed">
                        {dangQianQuYu.kaiQiaoYiShi}
                      </p>
                    </div>
                  </div>

                  {/* 初始资源（完整） */}
                  <div className="pt-2 border-t border-[var(--xian-line)]">
                    <span className="text-xs text-[var(--xian-muted)] font-mono block mb-2">
                      初始资源
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {dangQianQuYu.chuShiZiYuan.map((ziYuan, idx) => (
                        <span
                          key={idx}
                          className="text-xs font-mono px-2 py-1 border border-[var(--xian-gold)]/50 bg-[var(--xian-gold)]/10 text-[var(--xian-gold)] clip-card"
                        >
                          {ziYuan}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </GuCard>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* 底部确认区 */}
      <div className="fixed bottom-0 left-0 right-0 bg-[var(--xian-base)] border-t border-[var(--xian-line)] px-4 py-4 z-40">
        <div className="max-w-2xl mx-auto">
          {/* 警告文字 */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.6 }}
            className="text-xs text-[var(--xian-danger)] font-mono text-center mb-3 leading-relaxed"
          >
            ⚠ 出生地域一经确认，不可更改。不同的地域难以互通，且有着独特的资源，需谨慎选择。
          </motion.p>

          {/* 确认按钮 */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.7 }}
          >
            <GuButton
              variant="gold"
              size="lg"
              onClick={handleQueRenTouTai}
              disabled={!xuanZhongQuYuId}
              className="w-full max-w-md mx-auto block"
            >
              确定投胎
            </GuButton>
          </motion.div>
        </div>
      </div>

      {/* 二次确认弹窗 */}
      <AnimatePresence>
        {showQueRenTanChuang && dangQianQuYu && (
          <>
            {/* 遮罩层 */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center px-4"
              onClick={handleQuXiao}
            >
              {/* 弹窗内容 */}
              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                transition={{ duration: 0.3 }}
                className="w-full max-w-md"
                onClick={(e) => e.stopPropagation()}
              >
                <GuCard variant="blood" glow className="p-6">
                  {/* 标题 */}
                  <h3 className="title-serif text-xl text-[var(--xian-danger)] text-center mb-4 tracking-widest">
                    天道昭昭，不可逆也
                  </h3>

                  {/* 分割线 */}
                  <div className="border-t border-[var(--xian-danger)]/30 my-4" />

                  {/* 内容 */}
                  <p className="text-sm text-[var(--xian-primary)]/80 font-mono text-center leading-relaxed mb-6">
                    确认投胎至
                    <span
                      className="mx-1 title-serif text-base"
                      style={{ color: dangQianQuYu.fuSe }}
                    >
                      {dangQianQuYu.mingCheng}
                    </span>
                    ？此选择不可更改。
                  </p>

                  {/* 按钮组 */}
                  <div className="flex gap-3">
                    <GuButton
                      variant="ghost"
                      size="md"
                      onClick={handleQuXiao}
                      className="flex-1"
                    >
                      再想想
                    </GuButton>
                    <GuButton
                      variant="blood"
                      size="md"
                      onClick={handleZuiZhongQueRen}
                      className="flex-1"
                    >
                      确认投胎
                    </GuButton>
                  </div>
                </GuCard>
              </motion.div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
