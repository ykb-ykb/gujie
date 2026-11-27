"use client";

import { Suspense, useCallback, useEffect, useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter, useSearchParams } from "next/navigation";
import WarningBanner from "@/components/WarningBanner";
import GuCard from "@/components/GuCard";
import DiBuDaoHang from "@/components/DiBuDaoHang";
import SouSuoLan, { TIAN_DAO_MANG_MANG_WU_JIE_GUO } from "@/components/SouSuoLan";
import { chiLingList, getShiLiByMingCheng } from "@/data/mock";
import type { TianDaoChiLing, HuoBiLeiXing, FaBuRenWu } from "@/types";
import { ChiLingDengJi, ChiLingZhuangTai, CHI_LING_DENG_JI_YAN_SE } from "@/types";
import { useXiuShiStore } from "@/store/useXiuShiStore";
import { panDuanChiLingKeTiJiao } from "@/lib/chiLingZhanDou";
import type { XiuShi } from "@/types/xiuShi";
import { useAuthStore } from "@/store/authStore";
import { jiaoYanFaBuDengJi } from "@/lib/renWuGuiZe";
import { yingSheChiLing } from "@/lib/chiLingZhuanHuan";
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
const WU_YU_OPTIONS = ["全部", "南疆", "北原", "东海", "西漠", "中洲", "五域"];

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
function ChiLingCard({ chiLing, index, xiuShi }: { chiLing: TianDaoChiLing; index: number; xiuShi: XiuShi }) {
  const router = useRouter();
  const dengJiYanSe = CHI_LING_DENG_JI_YAN_SE[chiLing.fengXianDengJi];
  const zhuangTaiYanSe = getZhuangTaiYanSe(chiLing.zhuangTai);
  // 以战养道：在办官方敕令展示提交所需蛊斗胜场进度（游戏化补全；服务端敕令不在 zaiBanChiLing，不显示）
  const zaiBanGuanFang = xiuShi.zaiBanChiLing.includes(chiLing.id);
  const tiJiaoJinDu = zaiBanGuanFang ? panDuanChiLingKeTiJiao(xiuShi, chiLing.id) : null;
  const yiZhanSe = tiJiaoJinDu?.keTiJiao ? "var(--xian-primary)" : "var(--xian-danger)";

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
          <div className="flex flex-wrap items-center gap-2">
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
            {chiLing.id.startsWith("cl-") && (
              <span className="px-1.5 py-0.5 border border-[var(--xian-primary)]/60 font-mono text-[10px] tracking-wider text-[var(--xian-primary)]">
                天庭常驻
              </span>
            )}
            {tiJiaoJinDu && (
              <span
                className="px-1.5 py-0.5 border font-mono text-[10px] tracking-wider"
                style={{ color: yiZhanSe, borderColor: yiZhanSe, backgroundColor: `${yiZhanSe}15` }}
              >
                以战养道 {Math.min(tiJiaoJinDu.yiDa, tiJiaoJinDu.menJian)}/{tiJiaoJinDu.menJian}
              </span>
            )}
            {chiLing.xianDingShiLi && (
              <span className="px-1.5 py-0.5 border border-[var(--xian-gold)]/60 font-mono text-[10px] tracking-wider text-[var(--xian-gold)]">
                势力专属 · 游戏化补全
              </span>
            )}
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
          {chiLing.xianDingShiLi && (
            <div className="flex items-center gap-2">
              <span className="font-mono text-[11px] text-[var(--xian-muted)] w-16 flex-shrink-0">
                额外报酬
              </span>
              <span className="font-mono text-xs text-[var(--xian-gold)]">
                本势力声望 +{chiLing.shengWangJiangLi ?? 0} · 不记天庭功勋
              </span>
            </div>
          )}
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
  fanWei,
  setFanWei,
  dangQianShiLiMingCheng,
  youZhuanShuRenWu,
}: {
  dengJi: string;
  setDengJi: (v: string) => void;
  zhuangTai: string;
  setZhuangTai: (v: string) => void;
  quYu: string;
  setQuYu: (v: string) => void;
  fanWei: string;
  setFanWei: (v: string) => void;
  dangQianShiLiMingCheng: string;
  youZhuanShuRenWu: boolean;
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

      {/* 公开 / 本势力专属筛选 */}
      <div className="space-y-1.5">
        <div className="flex gap-1">
          {[
            { key: "all", label: "全部可见" },
            { key: "ben-shi-li", label: "本势力专属" },
          ].map((tab) => {
            const active = fanWei === tab.key;
            const disabled = tab.key === "ben-shi-li" && !youZhuanShuRenWu;
            return (
              <button
                key={tab.key}
                type="button"
                disabled={disabled}
                onClick={() => setFanWei(tab.key)}
                className="flex-1 px-2 py-1.5 border font-mono text-[11px] tracking-wider transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                style={{
                  borderColor: active ? "var(--xian-gold)" : "var(--xian-line)",
                  color: active ? "var(--xian-gold)" : "var(--xian-muted)",
                  backgroundColor: active ? "rgba(197,160,89,0.1)" : "transparent",
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
        <p className="font-mono text-[10px] text-[var(--xian-muted)] leading-relaxed">
          {youZhuanShuRenWu
            ? `${dangQianShiLiMingCheng}：专属外务发放货币与本势力声望，不记天庭功勋。`
            : "中立与散修势力无阵营专属敕令。"}
          专属任务、等级与奖励数值均为游戏化补全。
        </p>
      </div>
    </motion.div>
  );
}

// ========== 五域选项 ==========
const WU_YU_XUAN_ZE = ["中洲", "南疆", "北原", "西漠", "东海"];

// ========== 风险等级选项 ==========
const FENG_XIAN_XUAN_ZE = [
  { key: ChiLingDengJi.FAN_DAO, label: "凡道杂役" },
  { key: ChiLingDengJi.XIAN_DAO, label: "仙道悬赏" },
  { key: ChiLingDengJi.SHENG_SI_JU, label: "生死杀局" },
];

// ========== 主页面 ==========
export default function TianDaoChiLingPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[var(--xian-base)] flex items-center justify-center font-mono text-sm text-[var(--xian-muted)]">
          翻阅天道敕令……
        </div>
      }
    >
      <TianDaoChiLingPageContent />
    </Suspense>
  );
}

function TianDaoChiLingPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const xiuShi = useXiuShiStore((s) => s.xiuShi);
  const chuShengQuYu = useXiuShiStore((s) => s.chuShengQuYu);
  const moShi = useAuthStore((s) => s.moShi);
  const [dengJi, setDengJi] = useState<string>("all");
  const [zhuangTai, setZhuangTai] = useState<string>("all");
  const [quYu, setQuYu] = useState<string>("全部");
  const [fanWei, setFanWei] = useState<string>(
    searchParams.get("fanWei") === "ben-shi-li" ? "ben-shi-li" : "all",
  );
  const [souSuoCi, setSouSuoCi] = useState("");
  const dangQianShiLi = getShiLiByMingCheng(xiuShi.suoShuShiLi);
  const dangQianShiLiId = dangQianShiLi?.id;
  const youZhuanShuRenWu = Boolean(
    dangQianShiLi?.jieYuan &&
    !dangQianShiLi.jieYuan.sanXiuShiLi &&
    dangQianShiLi.jieYuan.zhenYing !== "中立"
  );
  // 宝黄天入口禁入弹窗（扩展包八·权限修订）
  const [bhtJinRu, setBhtJinRu] = useState(false);
  const bhtKeRu = xiuShi.zhuanShu >= 6 || isLiangTianShengLing(chuShengQuYu);

  // ===== 颁布敕令弹层 =====
  const [showFaBu, setShowFaBu] = useState(false);
  const [biaoTi, setBiaoTi] = useState("");
  const [miaoShu, setMiaoShu] = useState("");
  const [muBiaoQuYu, setMuBiaoQuYu] = useState("南疆");
  const [fengXianDengJi, setFengXianDengJi] = useState<ChiLingDengJi>(ChiLingDengJi.FAN_DAO);
  const [huoBiLeiXing, setHuoBiLeiXing] = useState<HuoBiLeiXing>("元石");
  const [baoChouShuLiang, setBaoChouShuLiang] = useState("");
  const [tiShiMsg, setTiShiMsg] = useState("");
  const [tiShiType, setTiShiType] = useState<"success" | "error">("success");
  const [showTiShi, setShowTiShi] = useState(false);

  // 敕令列表（全服真实数据，来自 /api/ren-wu）
  const [chiLingState, setChiLingState] = useState<TianDaoChiLing[]>([]);
  const [lieBiaoJiaZai, setLieBiaoJiaZai] = useState(true);
  const [lieBiaoCuoWu, setLieBiaoCuoWu] = useState("");
  const [zhengZaiFaBu, setZhengZaiFaBu] = useState(false);

  // 天庭常驻敕令（内置任务，本地存档结算）：公开 + 本势力专属
  const guanFangChiLing = useMemo(
    () =>
      chiLingList
        .filter(
          (item) =>
            (!item.xianDingShiLi || item.xianDingShiLi === dangQianShiLiId) &&
            !(xiuShi.yiWanChengChiLing ?? []).includes(item.id),
        )
        .map((item) =>
          xiuShi.zaiBanChiLing.includes(item.id)
            ? { ...item, zhuangTai: ChiLingZhuangTai.JIN_XING_ZHONG }
            : item,
        ),
    [dangQianShiLiId, xiuShi.zaiBanChiLing, xiuShi.yiWanChengChiLing],
  );

  // 全服敕令（服务端）与天庭常驻敕令合并展示；离线仅展示常驻敕令
  const keJianChiLing = useMemo(() => {
    if (moShi !== "server") return guanFangChiLing;
    const yiYou = new Set(chiLingState.map((item) => item.id));
    return [...chiLingState, ...guanFangChiLing.filter((item) => !yiYou.has(item.id))];
  }, [moShi, chiLingState, guanFangChiLing]);

  // ===== 拉取全服敕令（仅服务端模式） =====
  const laQuChiLing = useCallback(async () => {
    try {
      const xiangYing = await fetch("/api/ren-wu", { cache: "no-store" });
      const shuJu = await xiangYing.json().catch(() => ({}));
      if (!xiangYing.ok) {
        setChiLingState([]);
        setLieBiaoCuoWu(shuJu?.error ?? "敕令台神识紊乱，未能取回敕令。");
        return;
      }
      const lieBiao: FaBuRenWu[] = Array.isArray(shuJu?.renWuList) ? shuJu.renWuList : [];
      setChiLingState(lieBiao.map(yingSheChiLing));
      setLieBiaoCuoWu("");
    } catch {
      setChiLingState([]);
      setLieBiaoCuoWu("敕令台神识紊乱，未能取回敕令。");
    } finally {
      setLieBiaoJiaZai(false);
    }
  }, []);

  useEffect(() => {
    if (moShi !== "server") return;
    void (async () => {
      await laQuChiLing();
    })();
  }, [moShi, laQuChiLing]);

  const handleBaoHuangTian = () => {
    if (!bhtKeRu) {
      setBhtJinRu(true);
      return;
    }
    router.push("/bao-huang-tian");
  };

  // ===== 颁布敕令：打开弹层（重置表单） =====
  const openFaBu = () => {
    setBiaoTi("");
    setMiaoShu("");
    setMuBiaoQuYu("南疆");
    setFengXianDengJi(ChiLingDengJi.FAN_DAO);
    setHuoBiLeiXing("元石");
    setBaoChouShuLiang("");
    setShowFaBu(true);
  };

  // ===== 颁布敕令：提交（走全服真实颁布链路） =====
  const handleFaBu = () => {
    if (zhengZaiFaBu) return;
    // 字段校验
    if (!biaoTi.trim()) {
      showError("请填写任务标题。");
      return;
    }
    if (biaoTi.trim().length > 30) {
      showError("任务标题不得超过 30 字。");
      return;
    }
    if (!miaoShu.trim()) {
      showError("请填写任务描述。");
      return;
    }
    if (miaoShu.trim().length > 200) {
      showError("任务描述不得超过 200 字。");
      return;
    }
    const shuLiang = parseInt(baoChouShuLiang, 10);
    if (isNaN(shuLiang) || shuLiang <= 0) {
      showError("请填写有效的报酬数量。");
      return;
    }

    // 境界校验：凡境（<6转）不得发布仙道悬赏和生死杀局
    const dengJiJieGuo = jiaoYanFaBuDengJi(fengXianDengJi, xiuShi.zhuanShu);
    if (!dengJiJieGuo.tongGuo) {
      showError(dengJiJieGuo.cuoWu ?? "境界不足，无法颁布此等级敕令。");
      return;
    }

    setZhengZaiFaBu(true);
    void (async () => {
      const jieGuo = await useXiuShiStore.getState().faBuRenWu({
        biaoTi: biaoTi.trim(),
        miaoShu: miaoShu.trim(),
        muBiaoQuYu,
        fengXianDengJi,
        niMing: false,
        youXiaoQi: "30",
        xianDingJingJie: "",
        baoChouShuLiang: shuLiang,
        huoBiLeiXing,
      });
      setZhengZaiFaBu(false);
      if (!jieGuo.ok) {
        showError(jieGuo.msg);
        return;
      }
      setShowFaBu(false);
      showSuccess(jieGuo.msg);
      await laQuChiLing();
    })();
  };

  // ===== 提示工具 =====
  const showSuccess = (msg: string) => {
    setTiShiMsg(msg);
    setTiShiType("success");
    setShowTiShi(true);
    setTimeout(() => setShowTiShi(false), 2500);
  };
  const showError = (msg: string) => {
    setTiShiMsg(msg);
    setTiShiType("error");
    setShowTiShi(true);
    setTimeout(() => setShowTiShi(false), 2500);
  };

  // 筛选逻辑
  const filteredList = useMemo(() => {
    const ci = souSuoCi.trim().toLowerCase();
    return keJianChiLing.filter((item) => {
      // 默认仅显示公开与当前势力专属；已接取的旧势力任务保留放弃入口
      if (
        item.xianDingShiLi &&
        item.xianDingShiLi !== dangQianShiLiId &&
        !xiuShi.zaiBanChiLing.includes(item.id)
      ) {
        return false;
      }
      if (fanWei === "ben-shi-li" && item.xianDingShiLi !== dangQianShiLiId) {
        return false;
      }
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
  }, [
    dengJi,
    zhuangTai,
    quYu,
    fanWei,
    souSuoCi,
    keJianChiLing,
    dangQianShiLiId,
    xiuShi.zaiBanChiLing,
  ]);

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
          fanWei={fanWei}
          setFanWei={setFanWei}
          dangQianShiLiMingCheng={xiuShi.suoShuShiLi}
          youZhuanShuRenWu={youZhuanShuRenWu}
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
              <ChiLingCard key={chiLing.id} chiLing={chiLing} index={index} xiuShi={xiuShi} />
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
                {moShi !== "server"
                  ? "天意未降敕令"
                  : lieBiaoJiaZai
                    ? "翻阅天道敕令……"
                    : lieBiaoCuoWu
                      ? lieBiaoCuoWu
                      : souSuoCi.trim()
                        ? TIAN_DAO_MANG_MANG_WU_JIE_GUO
                        : fanWei === "ben-shi-li" && !youZhuanShuRenWu
                          ? "中立与散修势力无阵营专属敕令"
                          : chiLingState.length === 0
                            ? "天意未降敕令"
                            : "暂无符合条件的敕令"}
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

      {/* ===== 颁布敕令 FAB 按钮 ===== */}
      <motion.button
        type="button"
        onClick={openFaBu}
        className="fixed z-40 flex flex-col items-center justify-center"
        style={{
          right: "16px",
          bottom: "24px",
          width: "64px",
          height: "64px",
          borderRadius: "50%",
          background: "linear-gradient(135deg, #D4AF37 0%, #C5A059 50%, #8B6914 100%)",
          boxShadow: "0 4px 20px rgba(197, 160, 89, 0.5), 0 0 30px rgba(212, 175, 55, 0.3)",
          border: "2px solid #E8D5A3",
        }}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
      >
        <span className="text-[var(--xian-paper)] text-2xl font-bold leading-none">+</span>
        <span className="text-[var(--xian-paper)] font-mono text-[9px] tracking-wider mt-0.5">
          颁布敕令
        </span>
      </motion.button>

      {/* ===== 颁布敕令全屏弹层 ===== */}
      <AnimatePresence>
        {showFaBu && (
          <>
            {/* 遮罩层 */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 z-50 bg-black/70"
              onClick={() => setShowFaBu(false)}
            />
            {/* 底部滑入面板 */}
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="fixed inset-x-0 bottom-0 z-50 max-h-[85vh] overflow-y-auto"
              style={{
                background: "var(--xian-base)",
                borderTop: "1px solid var(--xian-gold)",
                borderTopLeftRadius: "16px",
                borderTopRightRadius: "16px",
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="px-5 pt-4 pb-8 max-w-md mx-auto">
                {/* 顶部拉手 */}
                <div className="flex justify-center mb-4">
                  <div
                    className="w-10 h-1 rounded-full"
                    style={{ background: "var(--xian-line)" }}
                  />
                </div>

                {/* 标题 */}
                <div className="text-center mb-6">
                  <h2
                    className="title-serif text-xl tracking-widest mb-1"
                    style={{ color: "var(--xian-gold)" }}
                  >
                    颁布敕令
                  </h2>
                  <p className="font-mono text-[11px] text-[var(--xian-muted)] tracking-wider">
                    天庭敕令发布系统 · 押金托管
                  </p>
                </div>

                {/* 表单字段 */}
                <div className="space-y-4">
                  {/* 任务标题 */}
                  <div>
                    <label className="block font-mono text-[11px] text-[var(--xian-gold)] tracking-wider mb-1.5">
                      任务标题 <span className="text-[var(--xian-danger)]">*</span>
                    </label>
                    <input
                      type="text"
                      value={biaoTi}
                      onChange={(e) => setBiaoTi(e.target.value.slice(0, 30))}
                      placeholder="请输入敕令标题（最多30字）"
                      className="w-full px-3 py-2 font-mono text-sm bg-[var(--xian-paper)] border border-[var(--xian-line)] text-[var(--xian-primary)] outline-none focus:border-[var(--xian-gold)] transition-colors"
                      style={{
                        clipPath: "polygon(4px 0, 100% 0, 100% calc(100% - 4px), calc(100% - 4px) 100%, 0 100%, 0 4px)",
                      }}
                    />
                    <div className="text-right mt-1">
                      <span className="font-mono text-[10px] text-[var(--xian-muted)]">
                        {biaoTi.length}/30
                      </span>
                    </div>
                  </div>

                  {/* 任务描述 */}
                  <div>
                    <label className="block font-mono text-[11px] text-[var(--xian-gold)] tracking-wider mb-1.5">
                      任务描述 <span className="text-[var(--xian-danger)]">*</span>
                    </label>
                    <textarea
                      value={miaoShu}
                      onChange={(e) => setMiaoShu(e.target.value.slice(0, 200))}
                      placeholder="请详细描述任务内容（最多200字）"
                      rows={4}
                      className="w-full px-3 py-2 font-mono text-sm bg-[var(--xian-paper)] border border-[var(--xian-line)] text-[var(--xian-primary)] outline-none focus:border-[var(--xian-gold)] transition-colors resize-none"
                      style={{
                        clipPath: "polygon(4px 0, 100% 0, 100% calc(100% - 4px), calc(100% - 4px) 100%, 0 100%, 0 4px)",
                      }}
                    />
                    <div className="text-right mt-1">
                      <span className="font-mono text-[10px] text-[var(--xian-muted)]">
                        {miaoShu.length}/200
                      </span>
                    </div>
                  </div>

                  {/* 目标区域 */}
                  <div>
                    <label className="block font-mono text-[11px] text-[var(--xian-gold)] tracking-wider mb-1.5">
                      目标区域
                    </label>
                    <select
                      value={muBiaoQuYu}
                      onChange={(e) => setMuBiaoQuYu(e.target.value)}
                      className="w-full px-3 py-2 font-mono text-sm bg-[var(--xian-paper)] border border-[var(--xian-line)] text-[var(--xian-primary)] outline-none focus:border-[var(--xian-gold)] transition-colors cursor-pointer"
                      style={{
                        clipPath: "polygon(4px 0, 100% 0, 100% calc(100% - 4px), calc(100% - 4px) 100%, 0 100%, 0 4px)",
                      }}
                    >
                      {WU_YU_XUAN_ZE.map((yu) => (
                        <option key={yu} value={yu} className="bg-[var(--xian-paper)]">
                          {yu}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* 风险等级 */}
                  <div>
                    <label className="block font-mono text-[11px] text-[var(--xian-gold)] tracking-wider mb-1.5">
                      风险等级
                    </label>
                    <div className="flex gap-2">
                      {FENG_XIAN_XUAN_ZE.map((opt) => {
                        const active = fengXianDengJi === opt.key;
                        const yanSe = CHI_LING_DENG_JI_YAN_SE[opt.key];
                        return (
                          <button
                            key={opt.key}
                            type="button"
                            onClick={() => setFengXianDengJi(opt.key)}
                            className="flex-1 px-2 py-2 font-mono text-[11px] tracking-wider border transition-all"
                            style={{
                              borderColor: active ? yanSe : "var(--xian-line)",
                              color: active ? yanSe : "var(--xian-muted)",
                              backgroundColor: active ? `${yanSe}15` : "transparent",
                              clipPath: "polygon(4px 0, 100% 0, 100% calc(100% - 4px), calc(100% - 4px) 100%, 0 100%, 0 4px)",
                            }}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* 报酬类型 + 数量 */}
                  <div>
                    <label className="block font-mono text-[11px] text-[var(--xian-gold)] tracking-wider mb-1.5">
                      报酬 <span className="text-[var(--xian-danger)]">*</span>
                    </label>
                    <div className="flex gap-2">
                      {/* 报酬类型 */}
                      <div className="w-28 flex-shrink-0">
                        <select
                          value={huoBiLeiXing}
                          onChange={(e) => setHuoBiLeiXing(e.target.value as HuoBiLeiXing)}
                          className="w-full px-2 py-2 font-mono text-sm bg-[var(--xian-paper)] border border-[var(--xian-line)] text-[var(--xian-primary)] outline-none focus:border-[var(--xian-gold)] transition-colors cursor-pointer"
                          style={{
                            clipPath: "polygon(4px 0, 100% 0, 100% calc(100% - 4px), calc(100% - 4px) 100%, 0 100%, 0 4px)",
                          }}
                        >
                          <option value="元石" className="bg-[var(--xian-paper)]">元石</option>
                          <option value="仙元石" className="bg-[var(--xian-paper)]">仙元石</option>
                        </select>
                      </div>
                      {/* 报酬数量 */}
                      <div className="flex-1">
                        <input
                          type="number"
                          min="1"
                          value={baoChouShuLiang}
                          onChange={(e) => setBaoChouShuLiang(e.target.value)}
                          placeholder="请输入数量"
                          className="w-full px-3 py-2 font-mono text-sm bg-[var(--xian-paper)] border border-[var(--xian-line)] text-[var(--xian-primary)] outline-none focus:border-[var(--xian-gold)] transition-colors"
                          style={{
                            clipPath: "polygon(4px 0, 100% 0, 100% calc(100% - 4px), calc(100% - 4px) 100%, 0 100%, 0 4px)",
                          }}
                        />
                      </div>
                    </div>
                    <p className="font-mono text-[10px] text-[var(--xian-muted)] mt-1.5">
                      当前持有：{huoBiLeiXing === "仙元石" ? xiuShi.xianYuanShi : xiuShi.yuanShi} 块{huoBiLeiXing}
                    </p>
                  </div>

                  {/* 托管押金说明 */}
                  <div
                    className="p-3 border"
                    style={{
                      borderColor: "var(--xian-line)",
                      backgroundColor: "rgba(197, 160, 89, 0.05)",
                    }}
                  >
                    <p className="font-mono text-[11px] text-[var(--xian-muted)] leading-relaxed">
                      <span style={{ color: "var(--xian-gold)" }}>须知：</span>
                      颁布敕令须全额托管报酬押金，任务完成后由天庭结算发放。若任务取消，押金原路退还。
                    </p>
                  </div>
                </div>

                {/* 按钮组 */}
                <div className="flex gap-3 mt-6">
                  <button
                    type="button"
                    onClick={() => setShowFaBu(false)}
                    className="flex-1 py-2.5 font-mono text-sm tracking-wider border border-[var(--xian-line)] text-[var(--xian-muted)] hover:border-[var(--xian-primary)] hover:text-[var(--xian-primary)] transition-all"
                    style={{
                      clipPath: "polygon(6px 0, 100% 0, 100% calc(100% - 6px), calc(100% - 6px) 100%, 0 100%, 0 6px)",
                    }}
                  >
                    再想想
                  </button>
                  <button
                    type="button"
                    onClick={handleFaBu}
                    disabled={zhengZaiFaBu}
                    className="flex-1 py-2.5 font-mono text-sm tracking-wider border text-[var(--xian-paper)] hover:opacity-90 transition-all disabled:opacity-60 disabled:cursor-not-allowed"
                    style={{
                      borderColor: "var(--xian-gold)",
                      background: "linear-gradient(135deg, #D4AF37 0%, #C5A059 100%)",
                      clipPath: "polygon(6px 0, 100% 0, 100% calc(100% - 6px), calc(100% - 6px) 100%, 0 100%, 0 6px)",
                    }}
                  >
                    发布敕令
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* ===== Toast 提示 ===== */}
      <AnimatePresence>
        {showTiShi && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.2 }}
            className="fixed top-20 left-1/2 -translate-x-1/2 z-[60] px-5 py-2.5 font-mono text-xs tracking-wider border"
            style={{
              borderColor: tiShiType === "success" ? "var(--xian-gold)" : "var(--xian-danger)",
              backgroundColor: "var(--xian-base)",
              color: tiShiType === "success" ? "var(--xian-gold)" : "var(--xian-danger)",
              boxShadow: tiShiType === "success"
                ? "0 4px 20px rgba(197, 160, 89, 0.3)"
                : "0 4px 20px rgba(255, 51, 51, 0.3)",
            }}
          >
            {tiShiMsg}
          </motion.div>
        )}
      </AnimatePresence>

      {/* 5. 底部导航栏（敕令tab激活） */}
      <DiBuDaoHang />
    </div>
  );
}
