"use client";

import { useState, useMemo, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import WarningBanner from "@/components/WarningBanner";
import GuCard from "@/components/GuCard";
import GuButton from "@/components/GuButton";
import DiBuDaoHang from "@/components/DiBuDaoHang";
import { useXiuShiStore } from "@/store/useXiuShiStore";
import { useAuthStore } from "@/store/authStore";
import { shangPinList } from "@/data/mock";
import type {
  BaoHuangTianItem,
  BaoHuangTianShangPinLeiXing,
  BaoHuangTianShiChangQu,
  HuoBiLeiXing,
} from "@/types";
import {
  getBaoHuangTianQuanXian,
  isLiangTianShengLing,
  BAO_HUANG_TIAN_SHI_CHANG_QU_LIST,
  SHEN_SHI_CHU_QIAO_WEN_AN,
  BAO_HUANG_TIAN_FAN_JING_JIN_RU,
  BAO_HUANG_TIAN_WU_JIE_GUO,
  BAO_HUANG_TIAN_LIU_PAI,
  BAO_HUANG_TIAN_CHENG_JIAO_SHUI_LV,
  BAO_HUANG_TIAN_SHUI_SHOU_QU_XIANG,
  BAO_HUANG_TIAN_SHANG_JIA_FEI_LV,
  DAO_JI_SHI_XUAN_XIANG,
  keRuBaoHuangTian,
} from "@/types";

/**
 * 宝黄天（第七号强制覆盖包 · 第六十 / 六十一 / 六十二章）
 *
 * 独立的精神虚拟空间：UI 固定为白金色系（纯白 #FFFFFF + 暗金 #C5A059 + 亮金 #FFD700），
 * 不随用户所在区域的主题色改变。进入时播放「神识入宝黄」过场。
 */

// ========== 宝黄天固定白金色板（覆盖全局主题变量，自成一套） ==========
const BAO_HUANG_TIAN_THEME = {
  "--xian-base": "#FFFFFF",
  "--xian-paper": "#FFFFFF",
  "--xian-inset": "#FAF7F0",
  "--xian-line": "#C5A059",
  "--xian-gold": "#C5A059",
  "--xian-bright-gold": "#FFD700",
  "--xian-accent": "#FFC107",
  "--xian-ink": "#1A1A1A",
  "--xian-muted": "#8C7A5B",
  "--xian-primary": "#B8860B",
  "--xian-danger": "#D32F2F",
  "--xian-warn-bg": "#FFF8E7",
  "--xian-region": "#C5A059",
} as React.CSSProperties;

// ========== 五大核心模块（六十章 60.4） + 扩展包八新增 ==========
const MO_KUAI: { key: string; label: string; fu: string }[] = [
  { key: "仙材", label: "仙材交易行", fu: "仙材流通" },
  { key: "蛊虫", label: "蛊虫拍卖行", fu: "凡仙同拍" },
  { key: "情报", label: "情报黑市", fu: "虚实自辨" },
  { key: "传承残方", label: "传承残方", fu: "杀招合炼" },
  { key: "求购", label: "发布求购", fu: "悬赏所求" },
];

/** 功能入口（上架 + 颁布悬赏，扩展包八·第六十七章） */
const GONG_NENG_RU_KOU: { key: string; label: string; fu: string; icon: string }[] = [
  { key: "shang-jia", label: "上架物品", fu: "寄售万宝", icon: "⇧" },
  { key: "xuan-shang", label: "颁布悬赏", fu: "悬赏求才", icon: "⚑" },
];

// ========== 商品类型图标 ==========
const LEI_XING_ICON: Record<BaoHuangTianShangPinLeiXing, string> = {
  仙材: "❖",
  蛊虫: "◈",
  情报: "✦",
  传承残方: "卍",
};

// ========== 货币筛选 ==========
const HUO_BI_OPTIONS: { key: "all" | HuoBiLeiXing; label: string }[] = [
  { key: "all", label: "全部货币" },
  { key: "元石", label: "元石" },
  { key: "仙元石", label: "仙元石" },
];

// ========== 价格区间筛选（六十章 60.6） ==========
const JIA_GE_OPTIONS = [
  { key: "all", label: "价格不限" },
  { key: "low", label: "低价（≤50）" },
  { key: "mid", label: "中价（51-200）" },
  { key: "high", label: "高价（>200）" },
];

// ========== 剩余时间筛选（六十章 60.6） ==========
const SHI_JIAN_OPTIONS = [
  { key: "all", label: "全部" },
  { key: "ending", label: "即将结束" },
  { key: "new", label: "新上架" },
];

// ========== 倒计时格式化 ==========
function formatDaoJiShi(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

// ========== 神识入宝黄 过场遮罩（六十章 60.2，1.5 秒） ==========
function ShenShiRuChang({ onDone }: { onDone: () => void }) {
  useEffect(() => {
    const timer = setTimeout(onDone, 1500);
    return () => clearTimeout(timer);
  }, [onDone]);

  return (
    <div className="bht-shenshi-overlay">
      <div className="bht-liuguang-bar" />
      <div className="bht-liuguang-bar bht-liuguang-bar-2" />
      <div className="relative z-10 text-center px-6">
        <div className="text-4xl mb-4 text-[#C5A059]">宮</div>
        <p className="title-serif text-xl tracking-[0.35em] text-[#C5A059]">
          {SHEN_SHI_CHU_QIAO_WEN_AN}
        </p>
        <p className="font-mono text-[10px] tracking-[0.3em] text-[#8C7A5B] mt-3">
          万宝流通 · 神识入界
        </p>
      </div>
    </div>
  );
}

// ========== 商品卡片 ==========
function ShangPinCard({
  shangPin,
  index,
  woChuJia,
  woDaiHao,
  onChuJia,
  onJieShu,
  onJuBao,
}: {
  shangPin: BaoHuangTianItem;
  index: number;
  woChuJia?: number;
  woDaiHao: string;
  onChuJia: (sp: BaoHuangTianItem) => void;
  onJieShu: (sp: BaoHuangTianItem) => void;
  onJuBao: (sp: BaoHuangTianItem) => void;
}) {
  const [remain, setRemain] = useState(shangPin.daoJiShi);
  const jieSuanRef = useRef(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setRemain((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (remain === 0 && !jieSuanRef.current) {
      jieSuanRef.current = true;
      onJieShu(shangPin);
    }
  }, [remain, shangPin, onJieShu]);

  const isXianYuanShi = shangPin.huoBiLeiXing === "仙元石";
  const isQingBao = shangPin.leiXing === "情报";
  const isUrgent = remain < 3600 && remain > 0;
  const isEnded = remain <= 0;

  // 我方出价高于基准时，我方即为当前最高出价者
  const woWeiZuiGao = !!woChuJia && woChuJia > shangPin.dangQianZuiGaoChuJia;
  const zuiGaoChuJia = woWeiZuiGao ? (woChuJia as number) : shangPin.dangQianZuiGaoChuJia;
  const chuJiaZheDaiHao = woWeiZuiGao ? woDaiHao : shangPin.chuJiaZheDaiHao;

  const priceColor = isXianYuanShi ? "var(--xian-gold)" : "var(--xian-primary)";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.04 }}
    >
      <GuCard variant={isXianYuanShi ? "gold" : "default"} className="p-4">
        {/* 顶部：类型图标 + 名称 + 当前出价 */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <span className="text-base flex-shrink-0" style={{ color: priceColor }}>
              {LEI_XING_ICON[shangPin.leiXing]}
            </span>
            <div className="min-w-0">
              <h3
                className="title-serif text-base tracking-wider truncate"
                style={{ color: isXianYuanShi ? "var(--xian-gold)" : "var(--xian-primary)" }}
              >
                {shangPin.mingCheng}
              </h3>
              <div className="font-mono text-[10px] text-[var(--xian-muted)] mt-0.5">
                {shangPin.laiYuanQuYu}
                {shangPin.liuPai ? ` · ${shangPin.liuPai}` : ""}
                {shangPin.shiFouXianGu ? " · 仙蛊唯一" : ""}
              </div>
            </div>
          </div>
          <div className="text-right flex-shrink-0 ml-2">
            <div className="font-mono text-[10px] text-[var(--xian-muted)] mb-0.5">当前最高</div>
            <div className="font-mono text-sm font-bold" style={{ color: priceColor }}>
              {zuiGaoChuJia} {shangPin.huoBiLeiXing}
            </div>
          </div>
        </div>

        {/* 描述 */}
        <p className="font-mono text-xs text-[var(--xian-muted)] leading-relaxed mb-3 line-clamp-2">
          {shangPin.miaoShu}
        </p>

        {/* 情报可信度 */}
        {isQingBao && shangPin.qingBaoKeXinDu && (
          <div className="mb-3">
            <span
              className="px-1.5 py-0.5 border font-mono text-[10px] tracking-wider"
              style={{
                borderColor:
                  shangPin.qingBaoKeXinDu === "已证实"
                    ? "var(--xian-primary)"
                    : shangPin.qingBaoKeXinDu === "待考证"
                    ? "var(--xian-gold)"
                    : "var(--xian-danger)",
                color:
                  shangPin.qingBaoKeXinDu === "已证实"
                    ? "var(--xian-primary)"
                    : shangPin.qingBaoKeXinDu === "待考证"
                    ? "var(--xian-gold)"
                    : "var(--xian-danger)",
              }}
            >
              可信度 · {shangPin.qingBaoKeXinDu}
            </span>
          </div>
        )}

        {/* 底部：出价者 + 倒计时 + 操作 */}
        <div className="flex items-end justify-between">
          <div className="space-y-1 min-w-0">
            <div className="font-mono text-[10px] text-[var(--xian-muted)] truncate">
              出价者：
              <span style={{ color: woWeiZuiGao ? "var(--xian-gold)" : "var(--xian-muted)" }}>
                {chuJiaZheDaiHao}
              </span>
            </div>
            <div className="flex items-center gap-1">
              <span className="font-mono text-[10px] text-[var(--xian-muted)]">剩余：</span>
              <span
                className={`font-mono text-[11px] font-bold ${isUrgent ? "animate-breathe" : ""}`}
                style={{
                  color: isEnded
                    ? "var(--xian-muted)"
                    : isUrgent
                    ? "var(--xian-danger)"
                    : "var(--xian-primary)",
                }}
              >
                {isEnded ? "已结拍" : formatDaoJiShi(remain)}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            {isQingBao && shangPin.qingBaoKeXinDu === "不可信" && (
              <button
                type="button"
                onClick={() => onJuBao(shangPin)}
                className="px-2 py-1 font-mono text-[10px] border border-[var(--xian-danger)] text-[var(--xian-danger)] tracking-wider"
              >
                举报
              </button>
            )}
            <GuButton
              size="sm"
              variant={isXianYuanShi ? "gold" : "primary"}
              disabled={isEnded}
              onClick={() => onChuJia(shangPin)}
            >
              出 价
            </GuButton>
          </div>
        </div>
      </GuCard>
    </motion.div>
  );
}

// ========== 出价弹窗 ==========
function ChuJiaModal({
  shangPin,
  isOpen,
  woChuJia,
  chiYou,
  onClose,
  onConfirm,
}: {
  shangPin: BaoHuangTianItem | null;
  isOpen: boolean;
  woChuJia?: number;
  chiYou: number;
  onClose: () => void;
  onConfirm: (price: number) => void;
}) {
  const [chuJia, setChuJia] = useState<string>("");
  const [error, setError] = useState<string>("");

  if (!shangPin) return null;

  const minPrice = shangPin.dangQianZuiGaoChuJia + 1;
  const isXianYuanShi = shangPin.huoBiLeiXing === "仙元石";
  const priceColor = isXianYuanShi ? "var(--xian-gold)" : "var(--xian-primary)";

  const handleConfirm = () => {
    const num = Number(chuJia);
    if (!Number.isFinite(num) || num <= 0) {
      setError("请输入有效价格");
      return;
    }
    if (num <= shangPin.dangQianZuiGaoChuJia) {
      setError(`出价须高于当前最高价 ${shangPin.dangQianZuiGaoChuJia} ${shangPin.huoBiLeiXing}`);
      return;
    }
    if (num > chiYou) {
      setError(`出价不得超过持有${shangPin.huoBiLeiXing}总额（当前 ${chiYou}）`);
      return;
    }
    onConfirm(num);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-black/70 z-50"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-[90%] max-w-sm"
          >
            <GuCard variant="gold" glow className="p-5">
              <h3 className="title-serif text-lg tracking-widest text-center mb-1 text-[var(--xian-gold)]">
                出 价
              </h3>
              <p className="font-mono text-[10px] text-[var(--xian-muted)] text-center tracking-wider mb-4">
                宝黄天非实名制，出价者以代号相称
              </p>

              <div className="mb-4 pb-4 border-b border-[var(--xian-line)]">
                <div className="font-mono text-[10px] text-[var(--xian-muted)] mb-1">商品</div>
                <div className="title-serif text-base tracking-wider text-[var(--xian-gold)]">
                  {shangPin.mingCheng}
                </div>
              </div>

              <div className="mb-4 grid grid-cols-2 gap-3">
                <div>
                  <div className="font-mono text-[10px] text-[var(--xian-muted)] mb-1">当前最高</div>
                  <div className="font-mono text-sm font-bold" style={{ color: priceColor }}>
                    {shangPin.dangQianZuiGaoChuJia} {shangPin.huoBiLeiXing}
                  </div>
                </div>
                <div>
                  <div className="font-mono text-[10px] text-[var(--xian-muted)] mb-1">我的持有</div>
                  <div className="font-mono text-sm font-bold" style={{ color: priceColor }}>
                    {chiYou} {shangPin.huoBiLeiXing}
                  </div>
                </div>
              </div>

              {woChuJia ? (
                <p className="font-mono text-[10px] text-[var(--xian-gold)] mb-3">
                  我已出价 {woChuJia} {shangPin.huoBiLeiXing}
                </p>
              ) : null}

              <div className="mb-5">
                <div className="font-mono text-[10px] text-[var(--xian-muted)] mb-1.5">
                  我的出价 <span className="text-[var(--xian-danger)]">*</span>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    value={chuJia}
                    onChange={(e) => {
                      setChuJia(e.target.value);
                      setError("");
                    }}
                    placeholder={`最低 ${minPrice}`}
                    min={minPrice}
                    className="flex-1 px-3 py-2.5 font-mono text-sm bg-[var(--xian-inset)] border border-[var(--xian-line)] text-[var(--xian-primary)] outline-none focus:border-[var(--xian-gold)] placeholder:text-[var(--xian-muted)]/50"
                    style={{
                      clipPath:
                        "polygon(6px 0, 100% 0, 100% calc(100% - 6px), calc(100% - 6px) 100%, 0 100%, 0 6px)",
                    }}
                  />
                  <span className="font-mono text-sm flex-shrink-0" style={{ color: priceColor }}>
                    {shangPin.huoBiLeiXing}
                  </span>
                </div>
                {error && (
                  <p className="font-mono text-[10px] text-[var(--xian-danger)] mt-1.5">{error}</p>
                )}
              </div>

              <div className="flex gap-3">
                <GuButton variant="ghost" size="md" className="flex-1" onClick={onClose}>
                  取 消
                </GuButton>
                <GuButton variant="gold" size="md" className="flex-1" onClick={handleConfirm}>
                  确认出价
                </GuButton>
              </div>
            </GuCard>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

// ========== 求购模块 ==========
function QiuGouMoKuai({
  myDaiHao,
  onToast,
}: {
  myDaiHao: string;
  onToast: (msg: string) => void;
}) {
  const qiuGouList = useXiuShiStore((s) => s.baoHuangTianQiuGouList);
  const faBu = useXiuShiStore((s) => s.faBuBaoHuangTianQiuGou);
  const cheXiao = useXiuShiStore((s) => s.cheXiaoBaoHuangTianQiuGou);

  const [mingCheng, setMingCheng] = useState("");
  const [leiXing, setLeiXing] = useState<BaoHuangTianShangPinLeiXing>("蛊虫");
  const [biaoJia, setBiaoJia] = useState("");
  const [huoBi, setHuoBi] = useState<HuoBiLeiXing>("仙元石");

  const handleFaBu = () => {
    const res = faBu({
      mingCheng,
      leiXing,
      biaoJia: Number(biaoJia),
      huoBiLeiXing: huoBi,
    });
    onToast(res.msg);
    if (res.ok) {
      setMingCheng("");
      setBiaoJia("");
    }
  };

  return (
    <div className="space-y-4">
      <GuCard variant="gold" className="p-4 space-y-3">
        <h3 className="title-serif text-sm tracking-wider text-[var(--xian-gold)] pb-2 border-b border-[var(--xian-line)]">
          发布求购 · 托管标价
        </h3>
        <div>
          <div className="font-mono text-[10px] text-[var(--xian-muted)] mb-1.5">求购名称</div>
          <input
            value={mingCheng}
            onChange={(e) => setMingCheng(e.target.value)}
            placeholder="如：六转仙蛊·定仙游"
            className="w-full px-3 py-2 font-mono text-xs bg-[var(--xian-inset)] border border-[var(--xian-line)] text-[var(--xian-primary)] outline-none focus:border-[var(--xian-gold)] placeholder:text-[var(--xian-muted)]/50"
            style={{
              clipPath:
                "polygon(6px 0, 100% 0, 100% calc(100% - 6px), calc(100% - 6px) 100%, 0 100%, 0 6px)",
            }}
          />
        </div>
        <div className="flex gap-3">
          <div className="flex-1">
            <div className="font-mono text-[10px] text-[var(--xian-muted)] mb-1.5">类型</div>
            <select
              value={leiXing}
              onChange={(e) => setLeiXing(e.target.value as BaoHuangTianShangPinLeiXing)}
              className="w-full px-2.5 py-2 font-mono text-[11px] bg-[var(--xian-inset)] border border-[var(--xian-line)] text-[var(--xian-muted)] outline-none focus:border-[var(--xian-gold)]"
            >
              {(["仙材", "蛊虫", "情报", "传承残方"] as BaoHuangTianShangPinLeiXing[]).map((l) => (
                <option key={l} value={l} className="bg-white">
                  {l}
                </option>
              ))}
            </select>
          </div>
          <div className="flex-1">
            <div className="font-mono text-[10px] text-[var(--xian-muted)] mb-1.5">货币</div>
            <select
              value={huoBi}
              onChange={(e) => setHuoBi(e.target.value as HuoBiLeiXing)}
              className="w-full px-2.5 py-2 font-mono text-[11px] bg-[var(--xian-inset)] border border-[var(--xian-line)] text-[var(--xian-muted)] outline-none focus:border-[var(--xian-gold)]"
            >
              <option value="元石" className="bg-white">
                元石
              </option>
              <option value="仙元石" className="bg-white">
                仙元石
              </option>
            </select>
          </div>
        </div>
        <div>
          <div className="font-mono text-[10px] text-[var(--xian-muted)] mb-1.5">标价（发布即托管）</div>
          <input
            type="number"
            value={biaoJia}
            onChange={(e) => setBiaoJia(e.target.value)}
            placeholder="输入标价"
            min={1}
            className="w-full px-3 py-2 font-mono text-xs bg-[var(--xian-inset)] border border-[var(--xian-line)] text-[var(--xian-primary)] outline-none focus:border-[var(--xian-gold)] placeholder:text-[var(--xian-muted)]/50"
            style={{
              clipPath:
                "polygon(6px 0, 100% 0, 100% calc(100% - 6px), calc(100% - 6px) 100%, 0 100%, 0 6px)",
            }}
          />
        </div>
        <GuButton variant="gold" size="md" className="w-full" onClick={handleFaBu}>
          发布求购
        </GuButton>
      </GuCard>

      <div className="space-y-3">
        {qiuGouList.map((q, index) => {
          const woDe = q.faBuZheDaiHao === myDaiHao;
          return (
            <motion.div
              key={q.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, delay: index * 0.04 }}
            >
              <GuCard className="p-3">
                <div className="flex items-start justify-between mb-2">
                  <h4 className="title-serif text-sm tracking-wider text-[var(--xian-primary)]">
                    {q.mingCheng}
                  </h4>
                  <span className="font-mono text-xs font-bold text-[var(--xian-gold)]">
                    {q.biaoJia} {q.huoBiLeiXing}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="font-mono text-[10px] text-[var(--xian-muted)]">
                    {q.leiXing} · 发布者 {q.faBuZheDaiHao} · {q.faBuShiJian}
                  </div>
                  {woDe && !q.shiFouYiChengJiao && (
                    <button
                      type="button"
                      onClick={() => {
                        const res = cheXiao(q.id);
                        onToast(res.msg);
                      }}
                      className="px-2 py-0.5 font-mono text-[10px] border border-[var(--xian-danger)] text-[var(--xian-danger)]"
                    >
                      撤销
                    </button>
                  )}
                  {q.shiFouYiChengJiao && (
                    <span className="font-mono text-[10px] text-[var(--xian-muted)]">已成交</span>
                  )}
                </div>
              </GuCard>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

// ========== 主页面 ==========
export default function BaoHuangTianPage() {
  const router = useRouter();
  const zhuanShu = useXiuShiStore((s) => s.xiuShi.zhuanShu);
  const xianYuanShi = useXiuShiStore((s) => s.xiuShi.xianYuanShi);
  const yuanShi = useXiuShiStore((s) => s.xiuShi.yuanShi);
  const chuShengQuYu = useXiuShiStore((s) => s.chuShengQuYu);
  const baoHuangTianChuJiaJiLu = useXiuShiStore((s) => s.baoHuangTianChuJiaJiLu);
  const chuJia = useXiuShiStore((s) => s.baoHuangTianChuJia);
  const chengJiao = useXiuShiStore((s) => s.baoHuangTianChengJiao);
  const juBao = useXiuShiStore((s) => s.juBaoXuJiaQingBao);
  const getDaiHao = useXiuShiStore((s) => s.getBaoHuangTianDaiHao);
  const shangJia = useXiuShiStore((s) => s.baoHuangTianShangJia);
  const woShangJiaList = useXiuShiStore((s) => s.woShangJiaList);
  const getShuiLv = useXiuShiStore((s) => s.getBaoHuangTianShuiLv);

  // 神识入宝黄 过场
  const [ruChang, setRuChang] = useState(true);

  // 访问权限（扩展包八·第六十七章 修订版）
  const shiFouLiangTian = isLiangTianShengLing(chuShengQuYu);
  const quanXian = useMemo(
    () => getBaoHuangTianQuanXian(zhuanShu, shiFouLiangTian),
    [zhuanShu, shiFouLiangTian],
  );
  const keRu = keRuBaoHuangTian(quanXian);
  const [shiChangQu, setShiChangQu] = useState<BaoHuangTianShiChangQu>(
    quanXian.shiChangQu === "禁止进入" ? "核心内市" : quanXian.shiChangQu,
  );
  const [jinRuTanChuang, setJinRuTanChuang] = useState(false);

  // 模块与筛选
  const [moKuai, setMoKuai] = useState<string>("仙材");
  const [guanJianCi, setGuanJianCi] = useState("");
  const [huoBi, setHuoBi] = useState<"all" | HuoBiLeiXing>("all");
  const [jiaGe, setJiaGe] = useState("all");
  const [shiJian, setShiJian] = useState("all");

  // 出价弹窗
  const [modalOpen, setModalOpen] = useState(false);
  const [selected, setSelected] = useState<BaoHuangTianItem | null>(null);

  // 上架弹窗（扩展包八·67.2）
  const [shangJiaOpen, setShangJiaOpen] = useState(false);
  const [shangJiaLeiXing, setShangJiaLeiXing] = useState<BaoHuangTianShangPinLeiXing>("仙材");
  const [shangJiaMingCheng, setShangJiaMingCheng] = useState("");
  const [shangJiaMiaoShu, setShangJiaMiaoShu] = useState("");
  const [shangJiaJiaGe, setShangJiaJiaGe] = useState("");
  const [shangJiaDaoJiShi, setShangJiaDaoJiShi] = useState(86400);

  // 提示
  const [toast, setToast] = useState<string | null>(null);
  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3200);
  }, []);

  const myDaiHao = getDaiHao();

  // 服务端拍品列表（完整版：DB 就绪时拉取真实拍品；NO_DB 时回落 mock）
  const [fuWuQiLieBiao, setFuWuQiLieBiao] = useState<BaoHuangTianItem[]>([]);
  const [shuaXinDingShi, setShuaXinDingShi] = useState(true);
  // 登录模式：仅 server 模式保持 20s 轮询；local 模式（无库）首次探测后停止，避免恒 503 的空转请求
  const dengLuMoShi = useAuthStore((s) => s.moShi);
  useEffect(() => {
    let quXiao = false;
    const laQu = async () => {
      try {
        const xiangYing = await fetch("/api/auction/shang-pin", { cache: "no-store" });
        if (xiangYing.status === 503) {
          setFuWuQiLieBiao([]); // NO_DB：回落 mock
          return;
        }
        if (!xiangYing.ok) return;
        const shuJu = await xiangYing.json();
        if (!quXiao && Array.isArray(shuJu?.shangPinList)) {
          // 服务端拍品 + 我本地上架的拍品（服务端列表已含本人上架）
          const serverIds = new Set<string>(
            shuJu.shangPinList.map((sp: BaoHuangTianItem) => sp.id),
          );
          const benDiDuYou = woShangJiaList.filter((sp) => !serverIds.has(sp.id));
          setFuWuQiLieBiao([...shuJu.shangPinList, ...benDiDuYou]);
        }
      } catch {
        // 网络失败：保持现状（mock）
      }
    };
    void laQu();
    // 首次探测照常执行（用于判定模式）；定时轮询只在 server 模式开启
    const dingShi =
      dengLuMoShi === "server" ? setInterval(() => void laQu(), 20000) : null;
    return () => {
      quXiao = true;
      if (dingShi) clearInterval(dingShi);
    };
  }, [shuaXinDingShi, woShangJiaList, dengLuMoShi]);

  // 当前市场区可展示的货币（null 表示不限；凡境不可进入时按核心内市占位）
  const keShiHuoBi: HuoBiLeiXing | null =
    shiChangQu === "核心内市" ? "仙元石" : null;

  // 筛选逻辑
  const filteredList = useMemo(() => {
    const moKuaiPeiZhi = MO_KUAI.find((m) => m.key === moKuai);
    const leiXing = moKuaiPeiZhi && moKuaiPeiZhi.key !== "求购" ? moKuaiPeiZhi.key : null;
    const kw = guanJianCi.trim();

    return (fuWuQiLieBiao.length > 0 ? fuWuQiLieBiao : shangPinList).filter((sp) => {
      if (leiXing && sp.leiXing !== leiXing) return false;
      if (keShiHuoBi && sp.huoBiLeiXing !== keShiHuoBi) return false;
      if (huoBi !== "all" && sp.huoBiLeiXing !== huoBi) return false;
      if (jiaGe === "low" && sp.dangQianZuiGaoChuJia > 50) return false;
      if (jiaGe === "mid" && (sp.dangQianZuiGaoChuJia <= 50 || sp.dangQianZuiGaoChuJia > 200)) return false;
      if (jiaGe === "high" && sp.dangQianZuiGaoChuJia <= 200) return false;
      if (shiJian === "ending" && sp.daoJiShi > 600) return false;
      if (shiJian === "new" && sp.daoJiShi < 7200) return false;
      if (kw) {
        const hay = `${sp.mingCheng}${sp.miaoShu}${sp.liuPai ?? ""}${sp.laiYuanQuYu}`;
        if (!hay.includes(kw)) return false;
      }
      return true;
    });
  }, [moKuai, guanJianCi, huoBi, jiaGe, shiJian, keShiHuoBi, fuWuQiLieBiao]);

  // 出价
  const handleChuJia = (sp: BaoHuangTianItem) => {
    setSelected(sp);
    setModalOpen(true);
  };

  const handleConfirmChuJia = async (price: number) => {
    if (!selected) return;
    const res = await chuJia(selected, price);
    showToast(res.msg);
    if (res.ok) setModalOpen(false);
  };

  // 结拍结算（六十章 60.5）
  const handleJieShu = useCallback(
    (item: BaoHuangTianItem) => {
      void (async () => {
        const woJia = baoHuangTianChuJiaJiLu[item.id];
        if (woJia && woJia > item.dangQianZuiGaoChuJia) {
          const res = await chengJiao(item, woJia);
          showToast(res.msg);
        } else {
          showToast(`${BAO_HUANG_TIAN_LIU_PAI}（${item.mingCheng}）`);
        }
      })();
    },
    [baoHuangTianChuJiaJiLu, chengJiao, showToast],
  );

  const handleJuBao = (sp: BaoHuangTianItem) => {
    const res = juBao();
    showToast(`${sp.mingCheng}：${res.msg}`);
  };

  // 市场区切换（凡境禁止切换，弹出禁入提示）
  const handleShiChangQu = (q: BaoHuangTianShiChangQu) => {
    if (!keRu) {
      setJinRuTanChuang(true);
      return;
    }
    const keJin =
      quanXian.shiChangQu === "全域"
        ? true
        : quanXian.shiChangQu === "核心内市"
        ? q === "核心内市"
        : false;
    if (!keJin) {
      setJinRuTanChuang(true);
      return;
    }
    setShiChangQu(q);
  };

  // 上架物品（扩展包八·67.2）
  const handleShangJia = async () => {
    if (!keRu) {
      setJinRuTanChuang(true);
      return;
    }
    const jiaGeNum = Number(shangJiaJiaGe);
    if (!shangJiaMingCheng.trim()) {
      showToast("请填写物品名称");
      return;
    }
    if (!jiaGeNum || jiaGeNum <= 0) {
      showToast("请输入有效的起拍价");
      return;
    }
    const res = await shangJia({
      mingCheng: shangJiaMingCheng,
      leiXing: shangJiaLeiXing,
      miaoShu: shangJiaMiaoShu,
      qiPaiJia: jiaGeNum,
      huoBiLeiXing: "仙元石",
      daoJiShi: shangJiaDaoJiShi,
    });
    showToast(res.msg);
    if (res.ok) {
      setShangJiaOpen(false);
      setShangJiaMingCheng("");
      setShangJiaMiaoShu("");
      setShangJiaJiaGe("");
      setShangJiaDaoJiShi(86400);
    }
  };

  // 颁布悬赏（跳转天道敕令台·颁布页，扩展包八·67.3）
  const handleXuanShang = () => {
    if (!keRu) {
      setJinRuTanChuang(true);
      return;
    }
    router.push("/fa-bu-ren-wu");
  };

  // 持有货币
  const chiYou = selected
    ? selected.huoBiLeiXing === "仙元石"
      ? xianYuanShi
      : yuanShi
    : 0;

  return (
    <div className="theme-light min-h-screen flex flex-col bg-[var(--xian-base)] pb-20" style={BAO_HUANG_TIAN_THEME}>
      {/* 神识入宝黄 过场（六十章 60.2） */}
      <AnimatePresence>{ruChang && <ShenShiRuChang onDone={() => setRuChang(false)} />}</AnimatePresence>

      {/* 凡境禁入整页遮罩（扩展包八·第六十七章 67.1 · 强化版） */}
      {!keRu && !ruChang && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center px-6"
          style={{
            ...BAO_HUANG_TIAN_THEME,
            background:
              "linear-gradient(180deg, #FFFEF7 0%, #FAF7F0 40%, #F5EFE0 100%)",
          }}
        >
          {/* 背景金色光晕装饰 */}
          <div
            className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full opacity-20 pointer-events-none"
            style={{
              background:
                "radial-gradient(circle, rgba(255,215,0,0.4) 0%, rgba(197,160,89,0.1) 40%, transparent 70%)",
              filter: "blur(40px)",
            }}
          />

          <div className="text-center max-w-sm w-full relative z-10">
            {/* 金色边框提示卡片 */}
            <div
              className="relative p-[2px] rounded-sm"
              style={{
                background:
                  "linear-gradient(135deg, #FFD700 0%, #C5A059 35%, #FFD700 50%, #C5A059 65%, #FFD700 100%)",
                boxShadow:
                  "0 0 40px rgba(255,215,0,0.25), 0 0 80px rgba(197,160,89,0.15), inset 0 1px 0 rgba(255,255,255,0.8)",
              }}
            >
              <div
                className="bg-[#FFFEF7] px-6 py-8"
                style={{
                  clipPath:
                    "polygon(12px 0, 100% 0, 100% calc(100% - 12px), calc(100% - 12px) 100%, 0 100%, 0 12px)",
                }}
              >
                {/* 顶部装饰纹 */}
                <div className="flex items-center justify-center gap-3 mb-5">
                  <span className="text-[#C5A059] text-lg">⟡</span>
                  <span className="text-[#FFD700] text-sm">◇</span>
                  <span className="text-[#C5A059] text-lg">⟡</span>
                </div>

                {/* 禁入图标 */}
                <div
                  className="w-16 h-16 mx-auto mb-4 flex items-center justify-center border-2 rounded-full"
                  style={{ borderColor: "#C5A059" }}
                >
                  <span className="text-3xl" style={{ color: "#D32F2F" }}>
                    ⊘
                  </span>
                </div>

                {/* 主标题 */}
                <h2
                  className="title-serif text-xl tracking-[0.3em] mb-4"
                  style={{ color: "#B8860B" }}
                >
                  凡境修为不足，无法进入宝黄天
                </h2>

                {/* 分割线 */}
                <div
                  className="mx-auto mb-4 h-px w-24"
                  style={{
                    background:
                      "linear-gradient(90deg, transparent, #C5A059, transparent)",
                  }}
                />

                {/* 提示内容 */}
                <p
                  className="font-mono text-[12px] leading-[1.8] tracking-wide"
                  style={{ color: "#8C7A5B" }}
                >
                  宝黄天为仙域交易圣地，凡境蛊师不可踏入。
                </p>
                <p
                  className="font-mono text-[12px] leading-[1.8] tracking-wide mt-1"
                  style={{ color: "#8C7A5B" }}
                >
                  修为达到六转蛊仙后方可进入。
                </p>

                {/* 底部装饰纹 */}
                <div className="flex items-center justify-center gap-3 mt-6 mb-5">
                  <span className="text-[#C5A059]/50 text-sm">◇</span>
                  <span className="text-[#FFD700]/70 text-xs">⟡</span>
                  <span className="text-[#C5A059]/50 text-sm">◇</span>
                </div>

                {/* 返回按钮 */}
                <button
                  type="button"
                  onClick={() => router.back()}
                  className="px-8 py-2.5 font-mono text-[12px] tracking-[0.25em] transition-all duration-300 hover:shadow-lg"
                  style={{
                    border: "1px solid #C5A059",
                    color: "#B8860B",
                    backgroundColor: "rgba(197,160,89,0.08)",
                    clipPath:
                      "polygon(8px 0, 100% 0, 100% calc(100% - 8px), calc(100% - 8px) 100%, 0 100%, 0 8px)",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor =
                      "rgba(255,215,0,0.15)";
                    e.currentTarget.style.boxShadow =
                      "0 0 20px rgba(255,215,0,0.3)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor =
                      "rgba(197,160,89,0.08)";
                    e.currentTarget.style.boxShadow = "none";
                  }}
                >
                  返 回
                </button>
              </div>
            </div>

            {/* 底部小字 */}
            <p
              className="font-mono text-[10px] mt-6 tracking-[0.2em]"
              style={{ color: "#C5A059" }}
            >
              万宝流通 · 神识入界
            </p>
          </div>
        </div>
      )}

      {/* 顶部金色警告横幅 */}
      <WarningBanner variant="gold" />

      {/* 页面标题 + 权限状态 */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
        className="px-4 pt-4 pb-3 border-b border-[var(--xian-line)]"
      >
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="title-serif text-2xl text-[var(--xian-gold)] tracking-widest mb-1">
                宝黄天
              </h1>
              <p className="font-mono text-xs text-[var(--xian-muted)] tracking-[0.2em]">
                万宝流通 · 神识入界
              </p>
            </div>
            <div className="text-right">
              <div className="font-mono text-[10px] text-[var(--xian-muted)] mb-0.5">当前市场区</div>
              <div className="title-serif text-base text-[var(--xian-gold)] tracking-wider">
                {shiChangQu}
              </div>
            </div>
          </div>

          {/* 权限说明 */}
          <div className="mt-3 flex items-start gap-2">
            <span className="text-[var(--xian-gold)] text-sm flex-shrink-0 mt-0.5">⟡</span>
            <div className="space-y-1">
              <p className="font-mono text-[11px] text-[var(--xian-muted)] leading-relaxed">
                {quanXian.quanXianMiaoShu}
              </p>
              {!keRu && (
                <p className="font-mono text-[11px] text-[var(--xian-danger)] leading-relaxed">
                  {BAO_HUANG_TIAN_FAN_JING_JIN_RU}
                </p>
              )}
            </div>
          </div>

          {/* 市场区切换 */}
          <div className="flex gap-1.5 mt-3">
            {BAO_HUANG_TIAN_SHI_CHANG_QU_LIST.map((q) => {
              const active = shiChangQu === q;
              const keJin =
                quanXian.shiChangQu === "全域"
                  ? true
                  : quanXian.shiChangQu === "核心内市"
                  ? q === "核心内市"
                  : false;
              return (
                <button
                  key={q}
                  type="button"
                  onClick={() => handleShiChangQu(q)}
                  disabled={!keRu}
                  className="px-3 py-1 font-mono text-[11px] tracking-wider border transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed"
                  style={{
                    clipPath:
                      "polygon(4px 0, 100% 0, 100% calc(100% - 4px), calc(100% - 4px) 100%, 0 100%, 0 4px)",
                    borderColor: active ? "var(--xian-gold)" : "var(--xian-line)",
                    color: active ? "var(--xian-gold)" : keJin ? "var(--xian-muted)" : "var(--xian-line)",
                    backgroundColor: active ? "rgba(197,160,89,0.1)" : "transparent",
                  }}
                >
                  {q}
                  {!keJin && keRu ? " ⊘" : ""}
                </button>
              );
            })}
          </div>
        </div>
      </motion.div>

      <div className="flex-1 px-4 py-4 max-w-2xl mx-auto w-full space-y-4">
        {/* 市场规则说明 */}
        <GuCard variant="gold" className="p-4">
          <div className="space-y-2">
            <div className="flex items-start gap-2">
              <span className="text-[var(--xian-gold)] text-sm flex-shrink-0 mt-0.5">⟡</span>
              <p className="font-mono text-xs text-[var(--xian-gold)]/90 leading-relaxed">
                宝黄天为非实名制交易市场，所有交易均以代号相称。
              </p>
            </div>
            <div className="flex items-start gap-2">
              <span className="text-[var(--xian-gold)]/60 text-sm flex-shrink-0 mt-0.5">◇</span>
              <p className="font-mono text-[11px] text-[var(--xian-muted)] leading-relaxed">
                六转仙元石为宝黄天最常见交易货币；七转以下交易多使用仙元石结算。
              </p>
            </div>
            <div className="flex items-start gap-2">
              <span className="text-[var(--xian-gold)]/60 text-sm flex-shrink-0 mt-0.5">◇</span>
              <p className="font-mono text-[11px] text-[var(--xian-muted)] leading-relaxed">
                成交收取 {getShuiLv() * 100}% 成交税（{BAO_HUANG_TIAN_SHUI_SHOU_QU_XIANG}）。
              </p>
            </div>
            <div className="flex items-start gap-2">
              <span className="text-[var(--xian-gold)]/60 text-sm flex-shrink-0 mt-0.5">◇</span>
              <p className="font-mono text-[11px] text-[var(--xian-muted)] leading-relaxed">
                我的代号：{myDaiHao}
              </p>
            </div>
          </div>
        </GuCard>

        {/* 功能入口：上架物品 + 颁布悬赏（扩展包八·第六十七章） */}
        <div className="grid grid-cols-2 gap-3">
          {GONG_NENG_RU_KOU.map((g) => (
            <button
              key={g.key}
              type="button"
              onClick={() => {
                if (g.key === "shang-jia") setShangJiaOpen(true);
                else if (g.key === "xuan-shang") handleXuanShang();
              }}
              disabled={!keRu}
              className="group text-left"
            >
              <GuCard
                variant="gold"
                className="p-4 transition-all duration-300 group-hover:shadow-[0_0_20px_rgba(197,160,89,0.3)] group-disabled:opacity-40 group-disabled:cursor-not-allowed"
                glow={keRu}
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 flex items-center justify-center text-xl text-[var(--xian-gold)] border border-[var(--xian-gold)]/40 bg-[var(--xian-gold)]/5">
                    {g.icon}
                  </div>
                  <div>
                    <div className="title-serif text-sm text-[var(--xian-gold)] tracking-wider mb-0.5">
                      {g.label}
                    </div>
                    <div className="font-mono text-[10px] text-[var(--xian-muted)] tracking-wider">
                      {g.fu}
                    </div>
                  </div>
                </div>
              </GuCard>
            </button>
          ))}
        </div>

        {/* 独立搜索栏 + 筛选（六十章 60.6） */}
        <GuCard className="p-3 space-y-3">
          <div className="flex items-center gap-2">
            <span className="text-[var(--xian-muted)] text-sm">⌕</span>
            <input
              value={guanJianCi}
              onChange={(e) => setGuanJianCi(e.target.value)}
              placeholder="搜索宝黄天商品、类型、出价者代号…"
              className="flex-1 px-2.5 py-1.5 font-mono text-[12px] bg-[var(--xian-inset)] border border-[var(--xian-line)] text-[var(--xian-primary)] outline-none focus:border-[var(--xian-gold)] placeholder:text-[var(--xian-muted)]/50"
              style={{
                clipPath:
                  "polygon(4px 0, 100% 0, 100% calc(100% - 4px), calc(100% - 4px) 100%, 0 100%, 0 4px)",
              }}
            />
          </div>
          <div className="flex gap-3">
            <div className="flex-1">
              <div className="font-mono text-[10px] text-[var(--xian-muted)] mb-1.5 tracking-wider">◇ 货币</div>
              <select
                value={huoBi}
                onChange={(e) => setHuoBi(e.target.value as "all" | HuoBiLeiXing)}
                className="w-full px-2.5 py-1.5 font-mono text-[11px] bg-[var(--xian-inset)] border border-[var(--xian-line)] text-[var(--xian-muted)] outline-none focus:border-[var(--xian-gold)]"
              >
                {HUO_BI_OPTIONS.map((o) => (
                  <option key={o.key} value={o.key} className="bg-white">
                    {o.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex-1">
              <div className="font-mono text-[10px] text-[var(--xian-muted)] mb-1.5 tracking-wider">◇ 价格区间</div>
              <select
                value={jiaGe}
                onChange={(e) => setJiaGe(e.target.value)}
                className="w-full px-2.5 py-1.5 font-mono text-[11px] bg-[var(--xian-inset)] border border-[var(--xian-line)] text-[var(--xian-muted)] outline-none focus:border-[var(--xian-gold)]"
              >
                {JIA_GE_OPTIONS.map((o) => (
                  <option key={o.key} value={o.key} className="bg-white">
                    {o.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex-1">
              <div className="font-mono text-[10px] text-[var(--xian-muted)] mb-1.5 tracking-wider">◇ 剩余时间</div>
              <select
                value={shiJian}
                onChange={(e) => setShiJian(e.target.value)}
                className="w-full px-2.5 py-1.5 font-mono text-[11px] bg-[var(--xian-inset)] border border-[var(--xian-line)] text-[var(--xian-muted)] outline-none focus:border-[var(--xian-gold)]"
              >
                {SHI_JIAN_OPTIONS.map((o) => (
                  <option key={o.key} value={o.key} className="bg-white">
                    {o.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </GuCard>

        {/* 五大模块 Tab */}
        <div className="flex gap-1 overflow-x-auto pb-1">
          {MO_KUAI.map((m) => {
            const active = moKuai === m.key;
            return (
              <button
                key={m.key}
                type="button"
                onClick={() => setMoKuai(m.key)}
                className="flex-shrink-0 px-3 py-1.5 font-mono text-[11px] tracking-wider border transition-all duration-200"
                style={{
                  clipPath:
                    "polygon(4px 0, 100% 0, 100% calc(100% - 4px), calc(100% - 4px) 100%, 0 100%, 0 4px)",
                  borderColor: active ? "var(--xian-gold)" : "var(--xian-line)",
                  color: active ? "var(--xian-gold)" : "var(--xian-muted)",
                  backgroundColor: active ? "rgba(197,160,89,0.1)" : "transparent",
                }}
              >
                {m.label}
              </button>
            );
          })}
        </div>

        {/* 模块内容 */}
        {moKuai === "求购" ? (
          <QiuGouMoKuai myDaiHao={myDaiHao} onToast={showToast} />
        ) : (
          <>
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] text-[var(--xian-muted)]">
                共 <span className="text-[var(--xian-gold)]">{filteredList.length}</span> 件商品
              </span>
              <span className="font-mono text-[10px] text-[var(--xian-muted)]/60">
                {shiChangQu} · {keShiHuoBi ?? "全货币"}
              </span>
            </div>

            {filteredList.length > 0 ? (
              <div className="space-y-3">
                {filteredList.map((sp, index) => (
                  <ShangPinCard
                    key={sp.id}
                    shangPin={sp}
                    index={index}
                    woChuJia={baoHuangTianChuJiaJiLu[sp.id]}
                    woDaiHao={myDaiHao}
                    onChuJia={handleChuJia}
                    onJieShu={handleJieShu}
                    onJuBao={handleJuBao}
                  />
                ))}
              </div>
            ) : (
              <div className="py-20 text-center">
                <div className="text-4xl text-[var(--xian-line)] mb-4">⟡</div>
                <p className="font-mono text-sm text-[var(--xian-muted)] tracking-wider">
                  {BAO_HUANG_TIAN_WU_JIE_GUO}
                </p>
              </div>
            )}
          </>
        )}
      </div>

      {/* 出价弹窗 */}
      <ChuJiaModal
        key={selected ? `${selected.id}-${modalOpen}` : "none"}
        shangPin={selected}
        isOpen={modalOpen}
        woChuJia={selected ? baoHuangTianChuJiaJiLu[selected.id] : undefined}
        chiYou={chiYou}
        onClose={() => setModalOpen(false)}
        onConfirm={handleConfirmChuJia}
      />

      {/* 上架弹窗（扩展包八·第六十七章 67.2） */}
      <AnimatePresence>
        {shangJiaOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 z-50"
              onClick={() => setShangJiaOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-[92%] max-w-md max-h-[85vh] overflow-y-auto"
            >
              <GuCard variant="gold" glow className="p-5">
                <h3 className="title-serif text-lg text-[var(--xian-gold)] tracking-widest text-center mb-4">
                  上架物品
                </h3>
                <div className="space-y-3">
                  {/* 类型选择 */}
                  <div>
                    <div className="font-mono text-[10px] text-[var(--xian-muted)] mb-1.5 tracking-wider">
                      ◇ 物品类型
                    </div>
                    <div className="flex gap-1.5 flex-wrap">
                      {(["仙材", "蛊虫", "情报", "传承残方"] as const).map((lx) => {
                        const active = shangJiaLeiXing === lx;
                        return (
                          <button
                            key={lx}
                            type="button"
                            onClick={() => setShangJiaLeiXing(lx)}
                            className="px-2.5 py-1 font-mono text-[11px] border transition-all"
                            style={{
                              borderColor: active ? "var(--xian-gold)" : "var(--xian-line)",
                              color: active ? "var(--xian-gold)" : "var(--xian-muted)",
                              backgroundColor: active ? "rgba(197,160,89,0.1)" : "transparent",
                            }}
                          >
                            {lx}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  {/* 名称 */}
                  <div>
                    <div className="font-mono text-[10px] text-[var(--xian-muted)] mb-1.5 tracking-wider">
                      ◇ 物品名称
                    </div>
                    <input
                      value={shangJiaMingCheng}
                      onChange={(e) => setShangJiaMingCheng(e.target.value)}
                      placeholder="请输入物品名称"
                      className="w-full px-3 py-2 font-mono text-[12px] bg-[var(--xian-inset)] border border-[var(--xian-line)] text-[var(--xian-primary)] outline-none focus:border-[var(--xian-gold)] placeholder:text-[var(--xian-muted)]/40"
                    />
                  </div>
                  {/* 描述 */}
                  <div>
                    <div className="font-mono text-[10px] text-[var(--xian-muted)] mb-1.5 tracking-wider">
                      ◇ 物品描述
                    </div>
                    <textarea
                      value={shangJiaMiaoShu}
                      onChange={(e) => setShangJiaMiaoShu(e.target.value)}
                      placeholder="描述物品的来历、效用、品相…"
                      rows={3}
                      className="w-full px-3 py-2 font-mono text-[12px] bg-[var(--xian-inset)] border border-[var(--xian-line)] text-[var(--xian-primary)] outline-none focus:border-[var(--xian-gold)] placeholder:text-[var(--xian-muted)]/40 resize-none"
                    />
                  </div>
                  {/* 起拍价 */}
                  <div>
                    <div className="font-mono text-[10px] text-[var(--xian-muted)] mb-1.5 tracking-wider">
                      ◇ 起拍价（仙元石）
                    </div>
                    <input
                      type="number"
                      min={1}
                      value={shangJiaJiaGe}
                      onChange={(e) => setShangJiaJiaGe(e.target.value)}
                      placeholder="请输入起拍价"
                      className="w-full px-3 py-2 font-mono text-[12px] bg-[var(--xian-inset)] border border-[var(--xian-line)] text-[var(--xian-primary)] outline-none focus:border-[var(--xian-gold)] placeholder:text-[var(--xian-muted)]/40"
                    />
                    <p className="font-mono text-[10px] text-[var(--xian-muted)]/70 mt-1">
                      上架费：{shangJiaJiaGe ? Math.max(1, Math.floor(Number(shangJiaJiaGe) * BAO_HUANG_TIAN_SHANG_JIA_FEI_LV)) : 0} 仙元石（{BAO_HUANG_TIAN_SHANG_JIA_FEI_LV * 100}%，天意收取）
                    </p>
                  </div>
                  {/* 倒计时 */}
                  <div>
                    <div className="font-mono text-[10px] text-[var(--xian-muted)] mb-1.5 tracking-wider">
                      ◇ 拍卖时长
                    </div>
                    <div className="flex gap-1.5 flex-wrap">
                      {DAO_JI_SHI_XUAN_XIANG.map((opt) => {
                        const active = shangJiaDaoJiShi === opt.miao;
                        return (
                          <button
                            key={opt.miao}
                            type="button"
                            onClick={() => setShangJiaDaoJiShi(opt.miao)}
                            className="px-2.5 py-1 font-mono text-[11px] border transition-all"
                            style={{
                              borderColor: active ? "var(--xian-gold)" : "var(--xian-line)",
                              color: active ? "var(--xian-gold)" : "var(--xian-muted)",
                              backgroundColor: active ? "rgba(197,160,89,0.1)" : "transparent",
                            }}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
                <div className="flex gap-3 mt-5">
                  <GuButton variant="ghost" size="sm" className="flex-1" onClick={() => setShangJiaOpen(false)}>
                    取消
                  </GuButton>
                  <GuButton variant="gold" size="sm" className="flex-1" onClick={handleShangJia}>
                    确认上架
                  </GuButton>
                </div>
              </GuCard>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* 凡境禁入弹窗（扩展包八·第六十七章 67.1） */}
      <AnimatePresence>
        {jinRuTanChuang && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 z-50"
              onClick={() => setJinRuTanChuang(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-[88%] max-w-sm"
            >
              <GuCard variant="gold" glow className="p-6 text-center">
                <div className="text-3xl text-[var(--xian-danger)] mb-3">⊘</div>
                <p className="font-mono text-sm text-[var(--xian-danger)] leading-relaxed tracking-wider">
                  {BAO_HUANG_TIAN_FAN_JING_JIN_RU}
                </p>
                <p className="font-mono text-[11px] text-[var(--xian-muted)] mt-3 leading-relaxed">
                  宝黄天为仙道交易之地，凡境神识薄弱，无法穿透其壁垒。
                </p>
                <div className="mt-5">
                  <GuButton variant="ghost" size="sm" onClick={() => setJinRuTanChuang(false)}>
                    知晓
                  </GuButton>
                </div>
              </GuCard>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* 全局提示 */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-24 left-1/2 -translate-x-1/2 z-[60] w-[90%] max-w-md"
          >
            <div className="px-4 py-3 border border-[var(--xian-gold)] bg-[var(--xian-warn-bg)]">
              <p className="font-mono text-xs text-[var(--xian-ink)] leading-relaxed text-center">
                {toast}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 底部导航栏 */}
      <DiBuDaoHang />
    </div>
  );
}
