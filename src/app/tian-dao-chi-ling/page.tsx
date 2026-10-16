"use client";

import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import WarningBanner from "@/components/WarningBanner";
import GuCard from "@/components/GuCard";
import DiBuDaoHang from "@/components/DiBuDaoHang";
import SouSuoLan, { TIAN_DAO_MANG_MANG_WU_JIE_GUO } from "@/components/SouSuoLan";
import { chiLingList } from "@/data/mock";
import type { TianDaoChiLing } from "@/types";
import { ChiLingDengJi, ChiLingZhuangTai, CHI_LING_DENG_JI_YAN_SE } from "@/types";
import { useXiuShiStore } from "@/store/useXiuShiStore";
import {
  BAO_HUANG_TIAN_FAN_JING_JIN_RU,
  isLiangTianShengLing,
} from "@/types/baoHuangTian";

/**
 * 天道敕令台列表页
 * 天庭敕令发布系统 - 五域修士接取任务之地
 */

// ========== 等级筛选选项 ==========
const DENG_JI_TABS = [
  { key: "all", label: "全部" },
  { key: ChiLingDengJi.FAN_DAO, label: ChiLingDengJi.FAN_DAO },
  { key: ChiLingDengJi.XIAN_DAO, label: ChiLingDengJi.XIAN_DAO },
  { key: ChiLingDengJi.SHENG_SI_JU, label: ChiLingDengJi.SHENG_SI_JU },
];

// ========== 状态筛选选项 ==========
const ZHUANG_TAI_OPTIONS = [
  { key: "all", label: "全部" },
  { key: ChiLingZhuangTai.DAI_LING_QU, label: ChiLingZhuangTai.DAI_LING_QU },
  { key: ChiLingZhuangTai.JIN_XING_ZHONG, label: ChiLingZhuangTai.JIN_XING_ZHONG },
  { key: ChiLingZhuangTai.YI_WAN_CHENG, label: ChiLingZhuangTai.YI_WAN_CHENG },
];

// ========== 五域筛选选项 ==========
const WU_YU_OPTIONS = ["全部", "南疆", "北原", "东海", "西漠", "中洲"];

// ========== 状态标签颜色映射 ==========
function getZhuangTaiYanSe(zhuangTai: ChiLingZhuangTai): string {
  switch (zhuangTai) {
    case ChiLingZhuangTai.DAI_LING_QU:
      return "var(--xian-primary)";
    case ChiLingZhuangTai.JIN_XING_ZHONG:
      return "var(--xian-gold)";
    case ChiLingZhuangTai.YI_WAN_CHENG:
      return "var(--xian-muted)";
    case ChiLingZhuangTai.YI_SHI_BAI:
      return "var(--xian-danger)";
    default:
      return "var(--xian-muted)";
  }
}

// ========== 敕令卡片组件 ==========
function ChiLingCard({ chiLing, index }: { chiLing: TianDaoChiLing; index: number }) {
  const router = useRouter();
  const dengJiYanSe = CHI_LING_DENG_JI_YAN_SE[chiLing.fengXianDengJi];
  const zhuangTaiYanSe = getZhuangTaiYanSe(chiLing.zhuangTai);

  // 卡片变体和光晕
  const cardVariant =
    chiLing.fengXianDengJi === ChiLingDengJi.SHENG_SI_JU
      ? "blood"
      : chiLing.fengXianDengJi === ChiLingDengJi.XIAN_DAO
      ? "gold"
      : "default";
  const hasGlow = chiLing.fengXianDengJi !== ChiLingDengJi.FAN_DAO;

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
    >
      <GuCard
        variant={cardVariant}
        glow={hasGlow}
        className="p-4 cursor-pointer"
        onClick={() => router.push(`/tian-dao-chi-ling/${chiLing.id}`)}
      >
        {/* 顶部：代号 + 等级标签 + 报酬 */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-2">
            {/* 敕令代号 */}
            <span className="font-mono text-[11px] text-[var(--xian-muted)] tracking-wider">
              {chiLing.daiHao}
            </span>
            {/* 等级标签 */}
            <span
              className="px-1.5 py-0.5 border font-mono text-[10px] tracking-wider"
              style={{
                color: dengJiYanSe,
                borderColor: dengJiYanSe,
                backgroundColor: `${dengJiYanSe}15`,
              }}
            >
              {chiLing.fengXianDengJi}
            </span>
          </div>
          {/* 报酬 */}
          <span
            className="font-mono text-xs font-bold"
            style={{ color: dengJiYanSe }}
          >
            {chiLing.baoChou}
          </span>
        </div>

        {/* 标题 */}
        <h3 className="title-serif text-lg text-[var(--xian-primary)] mb-3 leading-snug tracking-wide">
          {chiLing.biaoTi}
        </h3>

        {/* 中间信息：委托人 · 目标区域 · 推荐境界 */}
        <div className="space-y-1.5 mb-3">
          <div className="flex items-center gap-2">
            <span className="font-mono text-[11px] text-[var(--xian-muted)] w-16 flex-shrink-0">
              委托人
            </span>
            <span className="font-mono text-xs text-[var(--xian-primary)]/80">
              {chiLing.weiTuoRen}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-[11px] text-[var(--xian-muted)] w-16 flex-shrink-0">
              目标区域
            </span>
            <span className="font-mono text-xs text-[var(--xian-primary)]/80">
              {chiLing.muBiaoQuYu}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-[11px] text-[var(--xian-muted)] w-16 flex-shrink-0">
              推荐境界
            </span>
            <span className="font-mono text-xs text-[var(--xian-gold)]">
              {chiLing.tuiJianJingJie}
            </span>
          </div>
        </div>

        {/* 情报提示 */}
        <div className="flex items-start gap-1.5 mb-3 pt-2 border-t border-[var(--xian-line)]/60">
          <span className="text-xs text-[var(--xian-muted)] flex-shrink-0 mt-0.5">⚠</span>
          <p className="font-mono text-[11px] text-[var(--xian-muted)] leading-relaxed">
            {chiLing.qingBaoTiShi}
          </p>
        </div>

        {/* 底部：状态标签 + 截止时间 */}
        <div className="flex items-center justify-between">
          <span
            className="px-2 py-0.5 border font-mono text-[10px] tracking-wider"
            style={{
              color: zhuangTaiYanSe,
              borderColor: zhuangTaiYanSe,
              backgroundColor: `${zhuangTaiYanSe}15`,
            }}
          >
            {chiLing.zhuangTai}
          </span>
          <span className="font-mono text-[11px] text-[var(--xian-muted)]">
            {chiLing.jieZhiShiJian}
          </span>
        </div>
      </GuCard>
    </motion.div>
  );
}

// ========== 筛选栏组件 ==========
function ShaiXuanLan({
  dengJi,
  setDengJi,
  zhuangTai,
  setZhuangTai,
  quYu,
  setQuYu,
}: {
  dengJi: string;
  setDengJi: (v: string) => void;
  zhuangTai: string;
  setZhuangTai: (v: string) => void;
  quYu: string;
  setQuYu: (v: string) => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.2 }}
      className="space-y-3"
    >
      {/* 等级筛选 Tab - 斜切风格 */}
      <div className="flex gap-1 overflow-x-auto pb-1 scrollbar-hide">
        {DENG_JI_TABS.map((tab) => {
          const active = dengJi === tab.key;
          const yanSe =
            tab.key === "all"
              ? "var(--xian-primary)"
              : CHI_LING_DENG_JI_YAN_SE[tab.key as ChiLingDengJi];
          return (
            <button
              key={tab.key}
              onClick={() => setDengJi(tab.key)}
              className={`
                flex-shrink-0 px-3 py-1.5 font-mono text-[11px] tracking-wider
                transition-all duration-200
              `}
              style={{
                transform: "skewX(-12deg)",
                backgroundColor: active ? `${yanSe}15` : "transparent",
                border: `1px solid ${active ? yanSe : "var(--xian-line)"}`,
                color: active ? yanSe : "var(--xian-muted)",
              }}
            >
              <span style={{ transform: "skewX(12deg)", display: "inline-block" }}>
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* 状态 + 区域 筛选 */}
      <div className="flex items-center gap-3">
        {/* 状态筛选 */}
        <div className="flex-1 flex gap-1 overflow-x-auto scrollbar-hide">
          {ZHUANG_TAI_OPTIONS.map((opt) => {
            const active = zhuangTai === opt.key;
            return (
              <button
                key={opt.key}
                onClick={() => setZhuangTai(opt.key)}
                className={`
                  flex-shrink-0 px-2 py-1 font-mono text-[10px] tracking-wider
                  transition-all duration-200
                  border
                `}
                style={{
                  borderColor: active ? "var(--xian-primary)" : "var(--xian-line)",
                  color: active ? "var(--xian-primary)" : "var(--xian-muted)",
                  backgroundColor: active ? "rgba(197,160,89,0.1)" : "transparent",
                }}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        {/* 区域筛选 */}
        <select
          value={quYu}
          onChange={(e) => setQuYu(e.target.value)}
          className="
            flex-shrink-0 px-2 py-1 font-mono text-[10px] tracking-wider
            bg-[var(--xian-paper)] border border-[var(--xian-line)]
            text-[var(--xian-muted)] outline-none
            cursor-pointer
            transition-colors duration-200
            hover:border-[var(--xian-primary)]/50
          "
          style={{
            clipPath: "polygon(4px 0, 100% 0, 100% calc(100% - 4px), calc(100% - 4px) 100%, 0 100%, 0 4px)",
          }}
        >
          {WU_YU_OPTIONS.map((yu) => (
            <option key={yu} value={yu} className="bg-[var(--xian-paper)]">
              {yu}
            </option>
          ))}
        </select>
      </div>
    </motion.div>
  );
}

// ========== 主页面 ==========
export default function TianDaoChiLingPage() {
  const router = useRouter();
  const { xiuShi, chuShengQuYu } = useXiuShiStore();
  const [dengJi, setDengJi] = useState<string>("all");
  const [zhuangTai, setZhuangTai] = useState<string>("all");
  const [quYu, setQuYu] = useState<string>("全部");
  const [souSuoCi, setSouSuoCi] = useState("");
  // 宝黄天入口禁入弹窗（扩展包八·权限修订）
  const [bhtJinRu, setBhtJinRu] = useState(false);
  const bhtKeRu = xiuShi.zhuanShu >= 6 || isLiangTianShengLing(chuShengQuYu);

  const handleBaoHuangTian = () => {
    if (!bhtKeRu) {
      setBhtJinRu(true);
      return;
    }
    router.push("/bao-huang-tian");
  };

  // 筛选逻辑
  const filteredList = useMemo(() => {
    const ci = souSuoCi.trim().toLowerCase();
    return chiLingList.filter((item) => {
      // 等级筛选
      if (dengJi !== "all" && item.fengXianDengJi !== dengJi) return false;
      // 状态筛选
      if (zhuangTai !== "all" && item.zhuangTai !== zhuangTai) return false;
      // 区域筛选
      if (quYu !== "全部" && item.muBiaoQuYu !== quYu) return false;
      // 搜索：敕令标题、委托人、目标区域（第五十七章）
      if (ci) {
        const mingZhong =
          item.biaoTi.toLowerCase().includes(ci) ||
          item.weiTuoRen.toLowerCase().includes(ci) ||
          item.muBiaoQuYu.toLowerCase().includes(ci);
        if (!mingZhong) return false;
      }
      return true;
    });
  }, [dengJi, zhuangTai, quYu, souSuoCi]);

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
        <div className="flex items-start justify-between">
          <div>
            <h1 className="title-serif text-2xl text-[var(--xian-gold)] tracking-widest mb-1">
              天道敕令台
            </h1>
            <p className="font-mono text-xs text-[var(--xian-muted)] tracking-[0.2em]">
              天庭敕令发布系统
            </p>
          </div>

          {/* 宝黄天快捷入口（第七号强制覆盖包·60.1 入口二 / 扩展包八·权限修订） */}
          <button
            type="button"
            onClick={handleBaoHuangTian}
            disabled={!bhtKeRu}
            className={`flex-shrink-0 flex items-center gap-1.5 px-2.5 py-1.5 border transition-colors ${
              bhtKeRu
                ? "border-[var(--xian-gold)]/60 text-[var(--xian-gold)] hover:border-[var(--xian-gold)]"
                : "border-[var(--xian-line)]/40 text-[var(--xian-muted)]/40 cursor-not-allowed"
            }`}
            style={{
              clipPath:
                "polygon(5px 0, 100% 0, 100% calc(100% - 5px), calc(100% - 5px) 100%, 0 100%, 0 5px)",
            }}
          >
            <span className="text-base">宮</span>
            <span className="font-mono text-[11px] tracking-wider">宝黄天</span>
          </button>
        </div>
      </motion.div>

      {/* 主内容区 */}
      <div className="flex-1 px-4 py-4 space-y-4 max-w-md mx-auto w-full">
        {/* 搜索栏（第五十七章：敕令标题 / 委托人 / 目标区域） */}
        <SouSuoLan
          value={souSuoCi}
          onChange={setSouSuoCi}
          placeholder="搜索敕令标题、委托人、目标区域…"
        />

        {/* 3. 筛选栏 */}
        <ShaiXuanLan
          dengJi={dengJi}
          setDengJi={setDengJi}
          zhuangTai={zhuangTai}
          setZhuangTai={setZhuangTai}
          quYu={quYu}
          setQuYu={setQuYu}
        />

        {/* 结果统计 */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3, delay: 0.25 }}
          className="flex items-center justify-between"
        >
          <span className="font-mono text-[11px] text-[var(--xian-muted)]">
            共 <span className="text-[var(--xian-primary)]">{filteredList.length}</span> 道敕令
          </span>
          <span className="font-mono text-[10px] text-[var(--xian-muted)]/60">
            按发布时间排序
          </span>
        </motion.div>

        {/* 4. 敕令列表 */}
        <div className="space-y-3">
          {filteredList.length > 0 ? (
            filteredList.map((chiLing, index) => (
              <ChiLingCard key={chiLing.id} chiLing={chiLing} index={index} />
            ))
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3, delay: 0.3 }}
              className="py-16 text-center"
            >
              <div className="text-3xl text-[var(--xian-line)] mb-3">◈</div>
              <p className="font-mono text-sm text-[var(--xian-muted)] tracking-wider">
                {souSuoCi.trim() ? TIAN_DAO_MANG_MANG_WU_JIE_GUO : "暂无符合条件的敕令"}
              </p>
            </motion.div>
          )}
        </div>
      </div>

      {/* 宝黄天凡境禁入弹窗 */}
      {bhtJinRu && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-6"
          onClick={() => setBhtJinRu(false)}
        >
          <div className="w-full max-w-sm" onClick={(e) => e.stopPropagation()}>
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
                  onClick={() => setBhtJinRu(false)}
                  className="px-5 py-1.5 font-mono text-xs tracking-wider border border-[var(--xian-line)] text-[var(--xian-muted)] hover:border-[var(--xian-gold)] hover:text-[var(--xian-gold)] transition-all"
                >
                  知晓
                </button>
              </div>
            </GuCard>
          </div>
        </div>
      )}

      {/* 5. 底部导航栏（仙令tab激活） */}
      <DiBuDaoHang />
    </div>
  );
}
