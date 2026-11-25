"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import WarningBanner from "@/components/WarningBanner";
import GuCard from "@/components/GuCard";
import DiBuDaoHang from "@/components/DiBuDaoHang";
import QuYuZhuTiGuanLi from "@/components/QuYuZhuTiGuanLi";
import YeWaiYuXi from "@/components/YeWaiYuXi";
import SouSuoLan, { TIAN_DAO_MANG_MANG_WU_JIE_GUO } from "@/components/SouSuoLan";
import { tianDiMiJingList } from "@/data/mock";
import type { TianDiMiJing, MiJingGongNeng, YeWaiYuXiShiJian } from "@/types";
import { YE_WAI_YU_XI_GAI_LV } from "@/types";
import { shengChengYuXi } from "@/lib/yeWaiYuXi";
import { miJingLuJing } from "@/constants/gongKaiLuJing";
import { useXiuShiStore } from "@/store/useXiuShiStore";

/**
 * 天地秘境图鉴页
 * 道痕汇聚，天地钟灵
 * 严格遵循《蛊真人》原著设定
 * 第十四章 · 天地秘境图鉴规范
 */

// ========== 流派筛选选项 ==========
const LIU_PAI_OPTIONS = [
  { key: "all", label: "全部" },
  { key: "魂道", label: "魂道" },
  { key: "气道", label: "气道" },
  { key: "宙道", label: "宙道" },
  { key: "律道", label: "律道" },
  { key: "信道", label: "信道" },
  { key: "智道", label: "智道" },
  { key: "属性不明", label: "属性不明" },
];

// ========== 类型筛选选项 ==========
const LEI_XING_OPTIONS = [
  { key: "all", label: "全部" },
  { key: "资源产出型", label: "资源产出型" },
  { key: "实力增幅型", label: "实力增幅型" },
  { key: "世界运转型", label: "世界运转型" },
];

// ========== 功能类型颜色映射 ==========
function getGongNengYanSe(gongNengLeiXing: MiJingGongNeng): string {
  switch (gongNengLeiXing) {
    case "资源产出型":
      return "var(--xian-primary)";
    case "实力增幅型":
      return "#9966CC";
    case "世界运转型":
      return "var(--xian-gold)";
    default:
      return "var(--xian-muted)";
  }
}

// ========== 获取卡片变体 ==========
function getCardVariant(
  gongNengLeiXing: MiJingGongNeng
): "default" | "gold" | "green" {
  switch (gongNengLeiXing) {
    case "世界运转型":
      return "gold";
    case "资源产出型":
      return "green";
    default:
      return "default";
  }
}

// ========== 生成任务推荐 ==========
function generateRenWuTuiJian(miJing: TianDiMiJing): string[] {
  const renWu: string[] = [];
  const mingCheng = miJing.mingCheng;

  if (miJing.gongNengLeiXing === "资源产出型") {
    renWu.push(
      `探索${mingCheng}外围，采集相关资源×3，报酬：5块仙元石。`
    );
    renWu.push(
      `深入${mingCheng}核心区域，获取珍稀产出，报酬：20块仙元石。`
    );
    renWu.push(
      `勘测${mingCheng}周边地脉走势，绘制详细地形图，报酬：10块仙元石。`
    );
  } else if (miJing.gongNengLeiXing === "实力增幅型") {
    renWu.push(
      `进入${mingCheng}修行一月，记录境界变化数据，报酬：8块仙元石。`
    );
    renWu.push(
      `在${mingCheng}中突破当前境界瓶颈，报酬：15块仙元石。`
    );
    renWu.push(
      `勘测${mingCheng}内部道痕分布规律，报酬：12块仙元石。`
    );
  } else {
    renWu.push(
      `观测${mingCheng}运转节律，记录三日内变化，报酬：10块仙元石。`
    );
    renWu.push(
      `探查${mingCheng}与五域地脉的关联节点，报酬：18块仙元石。`
    );
    renWu.push(
      `在${mingCheng}周边布设观测阵纹，持续传输数据，报酬：25块仙元石。`
    );
  }

  return renWu.slice(0, 3);
}

// ========== 秘境卡片组件 ==========
function MiJingCard({
  miJing,
  index,
  onClick,
}: {
  miJing: TianDiMiJing;
  index: number;
  onClick: () => void;
}) {
  const gongNengYanSe = getGongNengYanSe(miJing.gongNengLeiXing);
  const cardVariant = getCardVariant(miJing.gongNengLeiXing);
  const hasGlow = miJing.gongNengLeiXing === "世界运转型";
  const isZhanJu = miJing.yiBeiZhanJu;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: isZhanJu ? 0.7 : 1, scale: 1 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      whileHover={{ y: -2 }}
      className="h-full"
    >
      <GuCard
        variant={cardVariant}
        glow={hasGlow}
        className="p-4 cursor-pointer h-full flex flex-col"
        onClick={onClick}
      >
        {/* 顶部：类型标签 */}
        <div className="flex items-start justify-between mb-3">
          <span
            className="px-2 py-0.5 border font-mono text-[10px] tracking-wider"
            style={{
              color: gongNengYanSe,
              borderColor: gongNengYanSe,
              backgroundColor: `${gongNengYanSe}15`,
            }}
          >
            {miJing.gongNengLeiXing}
          </span>
        </div>

        {/* 中间：秘境名称 */}
        <div className="flex-1 flex flex-col justify-center py-3">
          {/* 标题同时是详情页入口（可抓取链接）；点击不触发卡片弹层 */}
          <Link
            href={miJingLuJing(miJing.id)}
            onClick={(e) => e.stopPropagation()}
            className="block hover:opacity-80 transition-opacity"
            aria-label={`查看${miJing.mingCheng}秘境详情`}
          >
            <h3
              className="title-serif text-xl text-center tracking-widest leading-tight mb-2"
              style={{
                color:
                  miJing.gongNengLeiXing === "世界运转型" ? "var(--xian-gold)" : "var(--xian-primary)",
                textShadow:
                  miJing.gongNengLeiXing === "世界运转型"
                    ? "0 0 8px rgba(197, 160, 89, 0.5)"
                    : "none",
              }}
            >
              {miJing.mingCheng}
            </h3>
          </Link>
          <p className="font-mono text-[11px] text-center text-[var(--xian-muted)] tracking-wider">
            {miJing.daoTu}
          </p>
        </div>

        {/* 描述（截断） */}
        <p className="font-mono text-[11px] text-[var(--xian-muted)] leading-relaxed line-clamp-2 mb-3">
          {miJing.miaoShu}
        </p>

        {/* 底部：占据状态 */}
        <div className="pt-2 border-t border-[var(--xian-line)]/60">
          <div className="flex items-center justify-between">
            <span
              className="font-mono text-[10px] tracking-wider"
              style={{
                color: isZhanJu ? "var(--xian-muted)" : "var(--xian-primary)",
              }}
            >
              {isZhanJu ? "已被占据" : "未被占据"}
            </span>
            {isZhanJu && miJing.zhanJuZhe && (
              <span className="font-mono text-[10px] text-[var(--xian-gold)] truncate max-w-[60%]">
                {miJing.zhanJuZhe}
              </span>
            )}
          </div>
        </div>
      </GuCard>
    </motion.div>
  );
}

// ========== 筛选栏组件 ==========
function ShaiXuanLan({
  liuPai,
  setLiuPai,
  leiXing,
  setLeiXing,
}: {
  liuPai: string;
  setLiuPai: (v: string) => void;
  leiXing: string;
  setLeiXing: (v: string) => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.2 }}
      className="space-y-3"
    >
      {/* 流派筛选 Tab */}
      <div>
        <h4 className="font-mono text-[10px] text-[var(--xian-muted)] mb-2 tracking-wider">
          ◇ 流 派
        </h4>
        <div className="flex gap-1 overflow-x-auto pb-1 scrollbar-hide">
          {LIU_PAI_OPTIONS.map((opt) => {
            const active = liuPai === opt.key;
            return (
              <button
                key={opt.key}
                onClick={() => setLiuPai(opt.key)}
                className={`
                  flex-shrink-0 px-2.5 py-1 font-mono text-[10px] tracking-wider
                  transition-all duration-200 border
                `}
                style={{
                  borderColor: active ? "var(--xian-gold)" : "var(--xian-line)",
                  color: active ? "var(--xian-gold)" : "var(--xian-muted)",
                  backgroundColor: active
                    ? "rgba(197, 160, 89, 0.1)"
                    : "transparent",
                }}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 类型筛选 Tab */}
      <div>
        <h4 className="font-mono text-[10px] text-[var(--xian-muted)] mb-2 tracking-wider">
          ◇ 类 型
        </h4>
        <div className="flex gap-1 overflow-x-auto pb-1 scrollbar-hide">
          {LEI_XING_OPTIONS.map((opt) => {
            const active = leiXing === opt.key;
            const yanSe =
              opt.key === "世界运转型"
                ? "var(--xian-gold)"
                : opt.key === "资源产出型"
                ? "var(--xian-primary)"
                : opt.key === "实力增幅型"
                ? "#9966CC"
                : "var(--xian-gold)";
            return (
              <button
                key={opt.key}
                onClick={() => setLeiXing(opt.key)}
                className={`
                  flex-shrink-0 px-2.5 py-1 font-mono text-[10px] tracking-wider
                  transition-all duration-200 border
                `}
                style={{
                  borderColor: active ? yanSe : "var(--xian-line)",
                  color: active ? yanSe : "var(--xian-muted)",
                  backgroundColor: active ? `${yanSe}15` : "transparent",
                }}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}

// ========== 详情弹窗组件 ==========
function MiJingDetailModal({
  miJing,
  onClose,
  onExplore,
}: {
  miJing: TianDiMiJing | null;
  onClose: () => void;
  onExplore: (miJing: TianDiMiJing) => void;
}) {
  if (!miJing) return null;

  const gongNengYanSe = getGongNengYanSe(miJing.gongNengLeiXing);
  const cardVariant = getCardVariant(miJing.gongNengLeiXing);
  const hasGlow = miJing.gongNengLeiXing === "世界运转型";
  const renWuList = generateRenWuTuiJian(miJing);

  return (
    <AnimatePresence>
      {miJing && (
        <>
          {/* 深色区域强制覆盖（幽天 / 魂道 / 暗道类秘境） */}
          <QuYuZhuTiGuanLi key={miJing.id} quYuMing={miJing.mingCheng} />
          {/* 遮罩 */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-black/70 z-50"
            onClick={onClose}
          />
          {/* 弹窗内容 */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none"
          >
            <div
              className="w-full max-w-md max-h-[85vh] overflow-y-auto pointer-events-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <GuCard
                variant={cardVariant}
                glow={hasGlow}
                className="p-5"
              >
                {/* 关闭按钮 */}
                <button
                  onClick={onClose}
                  className="absolute top-3 right-3 text-[var(--xian-muted)] hover:text-[var(--xian-primary)] transition-colors text-lg z-10"
                >
                  ✕
                </button>

                {/* 顶部：类型标签 */}
                <div className="mb-4">
                  <span
                    className="px-2.5 py-0.5 border font-mono text-[10px] tracking-wider"
                    style={{
                      color: gongNengYanSe,
                      borderColor: gongNengYanSe,
                      backgroundColor: `${gongNengYanSe}15`,
                    }}
                  >
                    {miJing.gongNengLeiXing}
                  </span>
                </div>

                {/* 秘境名称 */}
                <h2
                  className="title-serif text-2xl tracking-widest mb-2"
                  style={{
                    color:
                      miJing.gongNengLeiXing === "世界运转型"
                        ? "var(--xian-gold)"
                        : "var(--xian-primary)",
                    textShadow:
                      miJing.gongNengLeiXing === "世界运转型"
                        ? "0 0 10px rgba(197, 160, 89, 0.5)"
                        : "none",
                  }}
                >
                  {miJing.mingCheng}
                </h2>

                {/* 所属流派 */}
                <p className="font-mono text-xs text-[var(--xian-muted)] tracking-wider mb-4">
                  {miJing.daoTu}
                </p>

                {/* 分隔线 */}
                <div className="border-t border-[var(--xian-line)]/60 mb-4" />

                {/* 功能描述 */}
                <div className="mb-4">
                  <h4 className="font-mono text-[11px] text-[var(--xian-gold)] mb-2 tracking-wider">
                    ◇ 功能描述
                  </h4>
                  <p className="font-mono text-xs text-[var(--xian-primary)]/80 leading-relaxed">
                    {miJing.miaoShu}
                  </p>
                </div>

                {/* 占据状态 */}
                <div className="mb-4">
                  <h4 className="font-mono text-[11px] text-[var(--xian-gold)] mb-2 tracking-wider">
                    ◇ 占据状态
                  </h4>
                  <div className="flex items-center gap-2">
                    <span
                      className="px-2 py-0.5 border font-mono text-[10px] tracking-wider"
                      style={{
                        color: miJing.yiBeiZhanJu ? "var(--xian-muted)" : "var(--xian-primary)",
                        borderColor: miJing.yiBeiZhanJu ? "var(--xian-muted)" : "var(--xian-primary)",
                        backgroundColor: miJing.yiBeiZhanJu
                          ? "rgba(107, 123, 117, 0.1)"
                          : "rgba(197, 160, 89, 0.1)",
                      }}
                    >
                      {miJing.yiBeiZhanJu ? "已被占据" : "未被占据"}
                    </span>
                    {miJing.yiBeiZhanJu && miJing.zhanJuZhe && (
                      <span className="font-mono text-xs text-[var(--xian-gold)]">
                        · {miJing.zhanJuZhe}
                      </span>
                    )}
                  </div>
                </div>

                {/* 位置信息 */}
                <div className="mb-4">
                  <h4 className="font-mono text-[11px] text-[var(--xian-gold)] mb-2 tracking-wider">
                    ◇ 位置信息
                  </h4>
                  <p className="font-mono text-xs text-[var(--xian-muted)] leading-relaxed">
                    位置待考
                  </p>
                </div>

                {/* 相关任务推荐 */}
                <div className="mb-4">
                  <h4 className="font-mono text-[11px] text-[var(--xian-gold)] mb-2 tracking-wider">
                    ◇ 相关任务推荐
                  </h4>
                  <div className="space-y-2">
                    {renWuList.map((renWu, idx) => (
                      <div
                        key={idx}
                        className="p-2.5 border border-[var(--xian-line)] bg-[var(--xian-base)]/50"
                        style={{
                          clipPath:
                            "polygon(4px 0, 100% 0, 100% calc(100% - 4px), calc(100% - 4px) 100%, 0 100%, 0 4px)",
                        }}
                      >
                        <p className="font-mono text-[11px] text-[var(--xian-primary)]/80 leading-relaxed">
                          {renWu}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 情报提示 */}
                <div className="p-3 border border-[var(--xian-gold)]/30 bg-[var(--xian-gold)]/5">
                  <div className="flex items-start gap-2">
                    <span className="text-[var(--xian-gold)] text-sm flex-shrink-0 mt-0.5">
                      ⚠
                    </span>
                    <div className="space-y-1.5">
                      <p className="font-mono text-[10px] text-[var(--xian-gold)] tracking-wider">
                        情 报 提 示
                      </p>
                      <p className="font-mono text-[11px] text-[var(--xian-muted)] leading-relaxed">
                        天地秘境为半只九转仙蛊级别的终极资源点，目标区域内大概率存在八转及以上蛊仙争夺者。建议境界：七转以上。
                      </p>
                    </div>
                  </div>
                </div>

                {/* 探索按钮（第五十四章 54.4：野外探索有概率触发遇袭） */}
                <button
                  onClick={() => onExplore(miJing)}
                  className="w-full mt-4 py-2.5 font-mono text-xs tracking-[0.2em] border border-[var(--xian-gold)] text-[var(--xian-gold)] hover:bg-[var(--xian-gold)]/10 transition-colors"
                  style={{
                    clipPath:
                      "polygon(6px 0, 100% 0, 100% calc(100% - 6px), calc(100% - 6px) 100%, 0 100%, 0 6px)",
                  }}
                >
                  入 秘 境 探 索
                </button>
              </GuCard>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

// ========== 主页面 ==========
export default function TianDiMiJingPage() {
  const xiuShi = useXiuShiStore((s) => s.xiuShi);
  const [liuPai, setLiuPai] = useState<string>("all");
  const [leiXing, setLeiXing] = useState<string>("all");
  const [selectedMiJing, setSelectedMiJing] = useState<TianDiMiJing | null>(
    null
  );
  const [yuXiShiJian, setYuXiShiJian] = useState<YeWaiYuXiShiJian | null>(null);
  const [tanXiTishi, setTanXiTishi] = useState<string | null>(null);
  const [souSuoCi, setSouSuoCi] = useState("");

  // 入秘境探索：按概率触发野外遇袭（第五十四章 54.4）
  const ruMiJingTanSuo = (miJing: TianDiMiJing) => {
    setSelectedMiJing(null);
    if (Math.random() < YE_WAI_YU_XI_GAI_LV) {
      setYuXiShiJian(shengChengYuXi());
    } else {
      setTanXiTishi(`你深入${miJing.mingCheng}探查一番，未有异动，安然归来。`);
      setTimeout(() => setTanXiTishi(null), 2600);
    }
  };

  // 筛选逻辑
  const filteredList = useMemo(() => {
    const ci = souSuoCi.trim().toLowerCase();
    return tianDiMiJingList.filter((miJing) => {
      // 流派筛选
      if (liuPai !== "all" && miJing.daoTu !== liuPai) return false;
      // 类型筛选
      if (leiXing !== "all" && miJing.gongNengLeiXing !== leiXing) return false;
      // 搜索：秘境名称、所属流派、区域（第五十七章）
      if (ci) {
        const mingZhong =
          miJing.mingCheng.toLowerCase().includes(ci) ||
          miJing.daoTu.toLowerCase().includes(ci) ||
          miJing.miaoShu.toLowerCase().includes(ci);
        if (!mingZhong) return false;
      }
      return true;
    });
  }, [liuPai, leiXing, souSuoCi]);

  // 统计各类型数量
  const ziYuanCount = filteredList.filter(
    (m) => m.gongNengLeiXing === "资源产出型"
  ).length;
  const shiLiCount = filteredList.filter(
    (m) => m.gongNengLeiXing === "实力增幅型"
  ).length;
  const shiJieCount = filteredList.filter(
    (m) => m.gongNengLeiXing === "世界运转型"
  ).length;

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
        <div className="max-w-2xl mx-auto">
          <h1 className="title-serif text-2xl text-[var(--xian-gold)] tracking-widest mb-1">
            天地秘境
          </h1>
          <p className="font-mono text-xs text-[var(--xian-muted)] tracking-[0.2em]">
            道痕汇聚，天地钟灵
          </p>
        </div>
      </motion.div>

      {/* 主内容区 */}
      <div className="flex-1 px-4 py-4 space-y-4 max-w-2xl mx-auto w-full">
        {/* 3. 说明卡片（暗金色边框） */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.15 }}
        >
          <GuCard variant="gold" className="p-4">
            <div className="space-y-2">
              <p className="font-mono text-xs text-[var(--xian-primary)]/80 leading-relaxed">
                天地秘境是天地间某一种流派道痕最集中的地方。
              </p>
              <p className="font-mono text-xs text-[var(--xian-gold)]/90 leading-relaxed">
                天地秘境为半只九转仙蛊级别的终极资源点。
              </p>
            </div>
          </GuCard>
        </motion.div>

        {/* 4. 搜索栏（第五十七章：秘境名称 / 所属流派 / 区域） */}
        <SouSuoLan
          value={souSuoCi}
          onChange={setSouSuoCi}
          placeholder="搜索秘境名称、所属流派、区域…"
        />

        {/* 5. 筛选栏 */}
        <ShaiXuanLan
          liuPai={liuPai}
          setLiuPai={setLiuPai}
          leiXing={leiXing}
          setLeiXing={setLeiXing}
        />

        {/* 结果统计 */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3, delay: 0.25 }}
          className="flex items-center justify-between"
        >
          <span className="font-mono text-[11px] text-[var(--xian-muted)]">
            共 <span className="text-[var(--xian-gold)]">{filteredList.length}</span> 处秘境
          </span>
          <span className="font-mono text-[10px] text-[var(--xian-muted)]/60">
            资源 {ziYuanCount} · 增幅 {shiLiCount} · 运转 {shiJieCount}
          </span>
        </motion.div>

        {/* 5. 秘境卡片网格 */}
        {filteredList.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {filteredList.map((miJing, index) => (
              <MiJingCard
                key={miJing.id}
                miJing={miJing}
                index={index}
                onClick={() => setSelectedMiJing(miJing)}
              />
            ))}
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3, delay: 0.3 }}
            className="py-16 text-center"
          >
            <div className="text-3xl text-[var(--xian-line)] mb-3">◈</div>
            <p className="font-mono text-sm text-[var(--xian-muted)] tracking-wider">
              {souSuoCi.trim() ? TIAN_DAO_MANG_MANG_WU_JIE_GUO : "暂无符合条件的秘境"}
            </p>
            <p className="font-mono text-xs text-[var(--xian-muted)]/60 mt-1">
              请尝试调整筛选条件
            </p>
          </motion.div>
        )}
      </div>

      {/* 6. 详情弹窗 */}
      <MiJingDetailModal
        miJing={selectedMiJing}
        onClose={() => setSelectedMiJing(null)}
        onExplore={ruMiJingTanSuo}
      />

      {/* 7. 野外遇袭弹窗（第五十四章 54.4） */}
      {yuXiShiJian && (
        <YeWaiYuXi
          shiJian={yuXiShiJian}
          dangQianZhuanShu={xiuShi.zhuanShu}
          onClose={() => setYuXiShiJian(null)}
        />
      )}

      {/* 8. 探索提示 toast */}
      <AnimatePresence>
        {tanXiTishi && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.25 }}
            className="fixed bottom-24 left-1/2 -translate-x-1/2 z-[70] max-w-[90vw]"
          >
            <div className="px-4 py-2.5 border border-[var(--xian-gold)]/60 bg-[var(--xian-paper)]">
              <p className="font-mono text-[11px] text-[var(--xian-gold)] text-center leading-relaxed">
                {tanXiTishi}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 9. 底部导航栏 */}
      <DiBuDaoHang />
    </div>
  );
}
