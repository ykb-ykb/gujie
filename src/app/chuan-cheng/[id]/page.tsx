"use client";

import { useParams, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useMemo, Suspense } from "react";
import WarningBanner from "@/components/WarningBanner";
import GuCard from "@/components/GuCard";
import GuButton from "@/components/GuButton";
import DiBuDaoHang from "@/components/DiBuDaoHang";
import { chuanChengList, diLingTianLingList, shaZhaoList } from "@/data/mock";
import { useXiuShiStore } from "@/store/useXiuShiStore";
import { LU_XIAN_BY_ID } from "@/lib/lianGuFanCha";
import { diLingHuiFu } from "@/lib/diLingAI";
import {
  chuanChengXianZhiTiShi,
  keJinRuChuanCheng,
} from "@/lib/chuanChengXianZhi";
import type { LiLiangChuanCheng, KaoYanGuanQia, DiLingTianLing } from "@/types";
import { ZHENG_DAO_CHUAN_CHENG_TI_SHI, MO_DAO_CHUAN_CHENG_TI_SHI, DI_LING_AI_YUE_SHU } from "@/types";

/**
 * 传承详情页 + 探索流程
 * 展示单处传承的完整信息，支持进入传承 / 关卡探索 / 破解传承
 * 严格遵循《蛊真人》原著设定与仙网中枢视觉规范
 */

// ========== 主题色获取 ==========
function getThemeColor(zhenYing: "正道" | "魔道"): string {
  return zhenYing === "正道" ? "var(--xian-gold)" : "var(--xian-danger)";
}

// ========== 传承探索模式组件 ==========
function TanSuoMoShi({
  chuanCheng,
  onExit,
  onComplete,
}: {
  chuanCheng: LiLiangChuanCheng;
  onExit: () => void;
  onComplete: () => void;
}) {
  const [dangQianGuan, setDangQianGuan] = useState(0); // 当前关卡索引
  const [tongGuoList, setTongGuoList] = useState<number[]>([]); // 已通过的关卡索引
  const [showResult, setShowResult] = useState<"success" | "fail" | null>(null);
  const [showFinalReward, setShowFinalReward] = useState(false);

  const isZhengDao = chuanCheng.zhenYing === "正道";
  const themeColor = getThemeColor(chuanCheng.zhenYing);
  const currentGuanKa = chuanCheng.guanKaList[dangQianGuan];
  const isZuiZhongGuan = dangQianGuan === chuanCheng.guanKaShu - 1;

  // 接受考验
  const handleJieShouKaoYan = () => {
    // 模拟考验结果（简化处理：直接通过）
    setShowResult("success");

    setTimeout(() => {
      setShowResult(null);

      if (isZuiZhongGuan) {
        // 最终关通过，显示最终奖励
        setShowFinalReward(true);
      } else {
        // 进入下一关
        setTongGuoList((prev) => [...prev, dangQianGuan]);
        setDangQianGuan((prev) => prev + 1);
      }
    }, 1500);
  };

  // 退出传承
  const handleTuiChu = () => {
    onExit();
  };

  // 领取最终奖励并退出
  const handleLingQuJiangLi = () => {
    onComplete();
  };

  // 最终奖励弹窗
  if (showFinalReward) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="fixed inset-0 z-[100] bg-[var(--xian-base)] flex flex-col items-center justify-center px-6"
      >
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="w-full max-w-sm"
        >
          <GuCard variant={isZhengDao ? "gold" : "blood"} glow={true} className="p-6 text-center">
            <motion.div
              initial={{ y: -10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="text-4xl mb-4"
              style={{ color: themeColor }}
            >
              ◈
            </motion.div>

            <motion.h2
              initial={{ y: 10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="title-serif text-xl mb-2 tracking-widest"
              style={{ color: themeColor }}
            >
              传承破解
            </motion.h2>

            <motion.p
              initial={{ y: 10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.6 }}
              className="font-mono text-xs text-[var(--xian-muted)] mb-5"
            >
              恭喜通过全部考验
            </motion.p>

            <motion.div
              initial={{ y: 10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.7 }}
              className="pt-4 pb-4 border-t border-b border-[var(--xian-line)] mb-5"
            >
              <p className="font-mono text-[10px] text-[var(--xian-muted)] mb-2 tracking-wider">
                最终奖励
              </p>
              <p
                className="title-serif text-base leading-relaxed"
                style={{ color: themeColor }}
              >
                {chuanCheng.zuiZhongJiangLi}
              </p>
            </motion.div>

            <motion.div
              initial={{ y: 10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.9 }}
            >
              <GuButton
                variant={isZhengDao ? "gold" : "blood"}
                size="lg"
                onClick={handleLingQuJiangLi}
                className="w-full"
              >
                接受传承
              </GuButton>
            </motion.div>
          </GuCard>
        </motion.div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] bg-[var(--xian-base)] flex flex-col"
    >
      {/* 顶部：当前关卡信息 */}
      <motion.div
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.1 }}
        className="px-4 py-3 border-b"
        style={{ borderColor: `${themeColor}40` }}
      >
        <div className="max-w-md mx-auto flex items-center justify-between">
          <div>
            <span
              className="font-mono text-[10px] tracking-wider"
              style={{ color: themeColor }}
            >
              第 {currentGuanKa.xuHao} 关 / 共 {chuanCheng.guanKaShu} 关
            </span>
            <h2 className="title-serif text-lg mt-0.5" style={{ color: themeColor }}>
              {currentGuanKa.mingCheng}
            </h2>
          </div>
          <button
            onClick={handleTuiChu}
            className="font-mono text-xs text-[var(--xian-muted)] hover:text-[var(--xian-danger)] transition-colors"
          >
            退出
          </button>
        </div>
      </motion.div>

      {/* 主体区域 */}
      <div className="flex-1 flex overflow-hidden max-w-md mx-auto w-full">
        {/* 左侧：关卡列表 */}
        <motion.div
          initial={{ x: -20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="w-24 flex-shrink-0 border-r border-[var(--xian-line)] py-4 px-2 overflow-y-auto"
        >
          <div className="space-y-2">
            {chuanCheng.guanKaList.map((guanKa, index) => {
              const isPassed = tongGuoList.includes(index);
              const isCurrent = index === dangQianGuan;
              const isLocked = !isPassed && !isCurrent;

              return (
                <div
                  key={guanKa.xuHao}
                  className={`
                    p-2 border font-mono text-[10px] text-center
                    transition-all duration-200
                  `}
                  style={{
                    borderColor: isCurrent
                      ? themeColor
                      : isPassed
                      ? "var(--xian-primary)"
                      : "var(--xian-line)",
                    backgroundColor: isCurrent
                      ? `${themeColor}15`
                      : "transparent",
                    color: isCurrent
                      ? themeColor
                      : isPassed
                      ? "var(--xian-primary)"
                      : "var(--xian-muted)",
                    opacity: isLocked ? 0.4 : 1,
                  }}
                >
                  <div className="text-base mb-0.5">
                    {isPassed ? "✓" : isLocked ? "◯" : "◈"}
                  </div>
                  <div className="leading-tight">{guanKa.mingCheng}</div>
                </div>
              );
            })}
          </div>
        </motion.div>

        {/* 中间：关卡内容 */}
        <motion.div
          initial={{ x: 20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.25 }}
          className="flex-1 p-4 overflow-y-auto"
          key={dangQianGuan}
        >
          {/* 关卡标题 */}
          <div className="mb-4">
            <h3 className="title-serif text-base mb-1" style={{ color: themeColor }}>
              {currentGuanKa.mingCheng}
            </h3>
            <div className="font-mono text-[10px] text-[var(--xian-muted)]">
              {isZuiZhongGuan ? (
                <span style={{ color: themeColor }}>—— 最终关 ——</span>
              ) : (
                `第 ${currentGuanKa.xuHao} 关`
              )}
            </div>
          </div>

          {/* 关卡内容描述 */}
          <div className="mb-5">
            <h4 className="font-mono text-[10px] text-[var(--xian-muted)] mb-2 tracking-wider">
              考验内容
            </h4>
            <p className="font-mono text-xs text-[var(--xian-primary)]/80 leading-relaxed">
              {currentGuanKa.neiRong}
            </p>
          </div>

          {/* 失败后果 */}
          <div className="mb-5">
            <h4 className="font-mono text-[10px] text-[var(--xian-muted)] mb-2 tracking-wider">
              失败后果
            </h4>
            <p
              className={`font-mono text-xs leading-relaxed ${
                isZhengDao ? "text-[var(--xian-gold)]/80" : "text-[var(--xian-danger)]/80"
              }`}
            >
              {currentGuanKa.shiBaiHouGuo}
            </p>
          </div>

          {/* 通过所得 */}
          {currentGuanKa.tongGuoJiangLi && (
            <div className="mb-5">
              <h4 className="font-mono text-[10px] text-[var(--xian-muted)] mb-2 tracking-wider">
                通过所得
              </h4>
              <p className="font-mono text-xs text-[var(--xian-gold)] leading-relaxed">
                {currentGuanKa.tongGuoJiangLi}
              </p>
            </div>
          )}

          {/* 魔道传承额外警告 */}
          {!isZhengDao && (
            <div className="mb-5 p-3 border border-[var(--xian-danger)]/30 bg-[var(--xian-danger)]/5">
              <p className="font-mono text-[10px] text-[var(--xian-danger)]/70 leading-relaxed">
                ⚠ 魔道传承凶险异常，失败常意味着死亡。
                <br />
                请谨慎行事，量力而行。
              </p>
            </div>
          )}

          {/* 正道传承提示 */}
          {isZhengDao && (
            <div className="mb-5 p-3 border border-[var(--xian-gold)]/30 bg-[var(--xian-gold)]/5">
              <p className="font-mono text-[10px] text-[var(--xian-gold)]/70 leading-relaxed">
                ◈ 正道传承考验心性与智慧，
                <br />
                失败通常无性命之忧，但有损根基。
              </p>
            </div>
          )}
        </motion.div>
      </div>

      {/* 底部：操作按钮 */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="px-4 py-4 border-t border-[var(--xian-line)]"
      >
        <div className="max-w-md mx-auto flex gap-3">
          <GuButton variant="ghost" size="lg" onClick={handleTuiChu} className="flex-1">
            退出传承
          </GuButton>
          <GuButton
            variant={isZhengDao ? "gold" : "blood"}
            size="lg"
            onClick={handleJieShouKaoYan}
            className="flex-1"
            disabled={showResult !== null}
          >
            {isZuiZhongGuan ? "接受传承" : "接受考验"}
          </GuButton>
        </div>
      </motion.div>

      {/* 考验结果提示 */}
      <AnimatePresence>
        {showResult && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[110] flex items-center justify-center bg-black/50"
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              <GuCard
                variant={showResult === "success" ? (isZhengDao ? "gold" : "blood") : "blood"}
                glow={true}
                className="px-8 py-6 text-center"
              >
                <div
                  className="text-3xl mb-2"
                  style={{ color: showResult === "success" ? themeColor : "var(--xian-danger)" }}
                >
                  {showResult === "success" ? "✓" : "✗"}
                </div>
                <p
                  className="title-serif text-base tracking-wider"
                  style={{ color: showResult === "success" ? themeColor : "var(--xian-danger)" }}
                >
                  {showResult === "success" ? "考验通过" : "考验失败"}
                </p>
              </GuCard>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// ========== 地灵/天灵对话（第五十章 50.2 受限AI） ==========
function DiLingDuiHua({ diLing }: { diLing: DiLingTianLing }) {
  const [wenTi, setWenTi] = useState("");
  const [liaoJi, setLiaoJi] = useState<
    { wen: string; da: string; zhengChang: boolean }[]
  >([]);

  const tiWen = () => {
    const t = wenTi.trim();
    if (!t) return;
    const hui = diLingHuiFu(diLing, t);
    setLiaoJi((prev) => [...prev, { wen: t, da: hui.wenAn, zhengChang: hui.zhengChang }]);
    setWenTi("");
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.38 }}
    >
      <GuCard variant="gold" className="p-4">
        <div className="flex items-center gap-2 mb-3 pb-2 border-b border-[var(--xian-line)]/50">
          <span className="text-base text-[var(--xian-gold)]">❖</span>
          <h3 className="title-serif text-sm text-[var(--xian-gold)] tracking-wider">
            {diLing.leiXing} · {diLing.mingCheng}
          </h3>
          <span className="ml-auto font-mono text-[10px] text-[var(--xian-muted)]">
            神智 {diLing.shenZhi} · {diLing.baoDiZhanLi}
          </span>
        </div>

        {/* 执念与认知边界 */}
        <div className="space-y-2 mb-3">
          <p className="font-mono text-[11px] text-[var(--xian-gold)] leading-relaxed">
            执念：{diLing.zhiNianZhuTi}
          </p>
          <p className="font-mono text-[10px] text-[var(--xian-muted)] leading-relaxed">
            {diLing.zhiNianMiaoShu}
          </p>
          <p className="font-mono text-[10px] text-[var(--xian-muted)] tracking-wider">
            认知流派：{diLing.keZhiLiuPai.join("、")} ｜ 认知地域：
            {diLing.keZhiQuYu.join("、")}
          </p>
        </div>

        {/* 对话记录 */}
        {liaoJi.length > 0 && (
          <div className="space-y-2 mb-3 max-h-56 overflow-y-auto">
            {liaoJi.map((j, i) => (
              <div key={i} className="space-y-1">
                <div className="flex justify-end">
                  <span className="font-mono text-[11px] text-[var(--xian-primary)] bg-[var(--xian-line)]/30 px-2 py-1 max-w-[80%]">
                    {j.wen}
                  </span>
                </div>
                <div className="flex justify-start">
                  <span
                    className={`font-mono text-[11px] px-2 py-1 max-w-[85%] leading-relaxed ${
                      j.zhengChang
                        ? "text-[var(--xian-gold)] bg-[var(--xian-gold)]/10"
                        : "text-[var(--xian-danger)] bg-[var(--xian-danger)]/10"
                    }`}
                  >
                    {j.da}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* 提问输入 */}
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={wenTi}
            onChange={(e) => setWenTi(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && tiWen()}
            placeholder="向地灵问询…"
            className="flex-1 px-3 py-2 bg-transparent border border-[var(--xian-line)] text-[var(--xian-primary)] font-mono text-xs tracking-wider outline-none focus:border-[var(--xian-gold)]"
          />
          <GuButton variant="gold" onClick={tiWen}>
            问 询
          </GuButton>
        </div>

        {/* 受限约束说明 */}
        <div className="mt-3 pt-3 border-t border-[var(--xian-line)]/50">
          <p className="font-mono text-[10px] text-[var(--xian-muted)] tracking-wider mb-1.5">
            地灵受限约束（知识边界）
          </p>
          <ul className="space-y-1">
            {DI_LING_AI_YUE_SHU.map((yue) => (
              <li
                key={yue}
                className="font-mono text-[10px] text-[var(--xian-muted)]/80 leading-relaxed"
              >
                · {yue}
              </li>
            ))}
          </ul>
        </div>
      </GuCard>
    </motion.div>
  );
}

// ========== 主页面 ==========
export default function ChuanChengDetailPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[var(--xian-base)] flex items-center justify-center">
        <span className="font-mono text-[var(--xian-muted)]">加载中…</span>
      </div>
    }>
      <ChuanChengDetailPageContent />
    </Suspense>
  );
}

function ChuanChengDetailPageContent() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [showConfirm, setShowConfirm] = useState(false); // 进入确认弹窗
  const [isTanSuo, setIsTanSuo] = useState(false); // 是否在探索模式
  const [isPoJieBenDi, setIsPoJieBenDi] = useState(id === "hua-jiu-xing-zhe"); // 本地破解标记

  const xiuShi = useXiuShiStore((s) => s.xiuShi);
  const yiPoJieCunDang = useXiuShiStore((s) => s.yiPoJieChuanCheng);
  const lingQuChuanChengJiangLi = useXiuShiStore(
    (s) => s.lingQuChuanChengJiangLi,
  );
  // 存档里破解过，或本次刚通关
  const isPoJie =
    isPoJieBenDi || (yiPoJieCunDang ?? []).includes(id);

  const chuanCheng = useMemo(
    () => chuanChengList.find((c) => c.id === id),
    [id]
  );

  const isZhengDao = chuanCheng?.zhenYing === "正道";
  const themeColor = chuanCheng ? getThemeColor(chuanCheng.zhenYing) : "var(--xian-gold)";
  const keJinRu = chuanCheng ? keJinRuChuanCheng(chuanCheng, xiuShi) : false;

  // 该传承关联的地灵/天灵（守卫者）
  const guanLianDiLing = useMemo(
    () => diLingTianLingList.filter((l) => l.guanLianChuanChengId === id),
    [id]
  );

  // 进入传承
  const handleJinRu = () => {
    if (!keJinRu) return;
    setShowConfirm(true);
  };

  // 确认进入
  const handleQueRenJinRu = () => {
    setShowConfirm(false);
    setIsTanSuo(true);
  };

  // 探索完成（传承破解）：真传中的炼蛊方与杀招一并入掌
  const handleTanSuoWanCheng = () => {
    lingQuChuanChengJiangLi(id);
    setIsTanSuo(false);
    setIsPoJieBenDi(true);
  };

  // 退出探索
  const handleTuiChuTanSuo = () => {
    setIsTanSuo(false);
  };

  // 传承不存在
  if (!chuanCheng) {
    return (
      <div className="min-h-screen flex flex-col bg-[var(--xian-base)] pb-20">
        <WarningBanner variant="blood" />
        <div className="flex-1 flex flex-col items-center justify-center px-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3 }}
            className="text-center"
          >
            <div className="text-4xl text-[var(--xian-danger)] mb-4">⚠</div>
            <p className="font-mono text-sm text-[var(--xian-danger)] mb-4">
              传承不存在或已湮灭
            </p>
            <GuButton variant="ghost" onClick={() => router.back()}>
              返回传承列表
            </GuButton>
          </motion.div>
        </div>
        <DiBuDaoHang />
      </div>
    );
  }

  const cardVariant = isZhengDao ? "gold" : "blood";
  const tiShiYu = isZhengDao ? ZHENG_DAO_CHUAN_CHENG_TI_SHI : MO_DAO_CHUAN_CHENG_TI_SHI;

  return (
    <div className="min-h-screen flex flex-col bg-[var(--xian-base)] pb-20">
      {/* 1. 顶部滚动警告横幅 */}
      <WarningBanner variant={cardVariant} />

      {/* 2. 返回按钮 + 传承名称 */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.1 }}
        className="flex items-center gap-3 px-4 py-3 border-b border-[var(--xian-line)]"
      >
        <button
          onClick={() => router.back()}
          className="hover:opacity-80 transition-opacity font-mono text-sm"
          style={{ color: themeColor }}
        >
          ← 返回
        </button>
        <h1 className="title-serif text-base tracking-wider" style={{ color: themeColor }}>
          传承详情
        </h1>
      </motion.div>

      {/* 主内容区 */}
      <div className="flex-1 px-4 py-4 space-y-4 max-w-md mx-auto w-full">
        {/* 3. 传承头部信息卡片 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.15 }}
        >
          <GuCard variant={cardVariant} glow={true} className="p-5">
            {/* 阵营标签 + 破解状态 */}
            <div className="flex items-start justify-between mb-4">
              <span
                className="px-2 py-0.5 border font-mono text-[10px] tracking-wider"
                style={{
                  borderColor: themeColor,
                  color: themeColor,
                  backgroundColor: `${themeColor}15`,
                }}
              >
                {chuanCheng.zhenYing}
              </span>
              <span
                className={`font-mono text-[10px] ${
                  isPoJie ? "text-[var(--xian-muted)]" : "text-[var(--xian-primary)]"
                }`}
              >
                {isPoJie ? "已破解" : "未破解"}
              </span>
            </div>

            {/* 传承名称 */}
            <h2
              className="title-serif text-2xl tracking-wider mb-4 leading-tight"
              style={{ color: themeColor }}
            >
              {chuanCheng.mingCheng}
            </h2>

            {/* 设立者 + 境界 */}
            <div className="flex items-center gap-2 pt-3 border-t border-[var(--xian-line)]">
              <span className="font-mono text-[10px] text-[var(--xian-muted)] tracking-wider">
                设立者
              </span>
              <span className="font-mono text-sm text-[var(--xian-primary)]">
                {chuanCheng.sheLiZhe}
              </span>
              <span className="font-mono text-xs" style={{ color: themeColor }}>
                · {chuanCheng.xiuWei}
              </span>
            </div>
          </GuCard>
        </motion.div>

        {/* 4. 基本信息区 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.25 }}
        >
          <GuCard className="p-4">
            <div className="space-y-3">
              {/* 阵营 + 道途 */}
              <div className="flex justify-between items-center">
                <span className="font-mono text-[11px] text-[var(--xian-muted)] tracking-wider">
                  阵营
                </span>
                <span
                  className="font-mono text-xs"
                  style={{ color: themeColor }}
                >
                  {chuanCheng.zhenYing} · {chuanCheng.daoTu}
                </span>
              </div>

              {/* 关卡数量 */}
              <div className="flex justify-between items-center pt-2 border-t border-[var(--xian-line)]/50">
                <span className="font-mono text-[11px] text-[var(--xian-muted)] tracking-wider">
                  关卡数量
                </span>
                <span className="font-mono text-xs text-[var(--xian-primary)]">
                  {chuanCheng.guanKaShu} 关
                </span>
              </div>

              {/* 来源 */}
              <div className="flex justify-between items-center pt-2 border-t border-[var(--xian-line)]/50">
                <span className="font-mono text-[11px] text-[var(--xian-muted)] tracking-wider">
                  来源
                </span>
                <span className="font-mono text-xs text-[var(--xian-primary)]">
                  {chuanCheng.laiYuan}
                </span>
              </div>

              {/* 位置 */}
              <div className="flex justify-between items-center pt-2 border-t border-[var(--xian-line)]/50">
                <span className="font-mono text-[11px] text-[var(--xian-muted)] tracking-wider">
                  位置
                </span>
                <span className="font-mono text-xs text-[var(--xian-primary)] text-right">
                  {chuanCheng.weiZhi}
                </span>
              </div>

              {/* 进入须知 */}
              {chuanCheng.jinRuXuZhi && (
                <div className="pt-2 border-t border-[var(--xian-line)]/50">
                  <span className="font-mono text-[11px] text-[var(--xian-muted)] tracking-wider block mb-1.5">
                    进入须知
                  </span>
                  <p className="font-mono text-[11px] text-[var(--xian-primary)]/80 leading-relaxed">
                    {chuanCheng.jinRuXuZhi}
                  </p>
                </div>
              )}
            </div>
          </GuCard>
        </motion.div>

        {/* 5. 传承描述 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.35 }}
        >
          <GuCard className="p-4">
            <h3 className="title-serif text-sm text-[var(--xian-primary)] mb-3 tracking-wider">
              传承简述
            </h3>
            <p className="font-mono text-xs text-[var(--xian-primary)]/70 leading-relaxed">
              {chuanCheng.jianJie ??
                (chuanCheng.zhenYing === "正道"
                  ? `${chuanCheng.sheLiZhe}于陨落之前，感念天地造化，不忍一身道行湮灭，故设下${chuanCheng.guanKaShu}重考验，择有缘者传之。考验以心性、智慧、毅力为主，虽有波折，但不至取人性命。`
                  : `${chuanCheng.sheLiZhe}纵横一生，杀伐无数，临终将毕生修为凝为传承，设下${chuanCheng.guanKaShu}重死关。能闯过者得我全部，闯不过者，便是我传承之养料。`)}
            </p>
            {chuanCheng.kaoJuShuoMing && (
              <p className="font-mono text-[10px] text-[var(--xian-muted)] leading-relaxed mt-3 pt-3 border-t border-[var(--xian-line)]/50">
                设定依据：{chuanCheng.kaoJuShuoMing}
              </p>
            )}
          </GuCard>
        </motion.div>

        {/* 5.5 地灵/天灵对话（若该传承由地灵/天灵守卫） */}
        {guanLianDiLing.map((ling) => (
          <DiLingDuiHua key={ling.id} diLing={ling} />
        ))}

        {/* 6. 关卡列表预览 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.4 }}
        >
          <GuCard variant={cardVariant} className="p-4">
            <div className="flex items-center gap-2 mb-3 pb-2 border-b border-[var(--xian-line)]/50">
              <span className="text-base" style={{ color: themeColor }}>
                ◈
              </span>
              <h3
                className="title-serif text-sm tracking-wider"
                style={{ color: themeColor }}
              >
                关卡预览
              </h3>
            </div>

            <div className="space-y-2">
              {chuanCheng.guanKaList.map((guanKa, index) => (
                <div
                  key={guanKa.xuHao}
                  className="flex items-center gap-3 p-2 border border-[var(--xian-line)]/60"
                >
                  <span
                    className="font-mono text-[10px] w-6 flex-shrink-0 text-center"
                    style={{ color: themeColor }}
                  >
                    {index === chuanCheng.guanKaShu - 1 ? "★" : guanKa.xuHao}
                  </span>
                  <span className="font-mono text-xs text-[var(--xian-primary)]/80">
                    {guanKa.mingCheng}
                  </span>
                  {index === chuanCheng.guanKaShu - 1 && (
                    <span
                      className="ml-auto font-mono text-[10px]"
                      style={{ color: themeColor }}
                    >
                      最终关
                    </span>
                  )}
                </div>
              ))}
            </div>

            <p className="font-mono text-[10px] text-[var(--xian-muted)] mt-3 text-center">
              * 具体内容需进入传承后方可知晓
            </p>
          </GuCard>
        </motion.div>

        {/* 6.5 最终奖励明细 */}
        {chuanCheng.jiangLiMingXi && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.45 }}
          >
            <GuCard className="p-4">
              <h3
                className="title-serif text-sm tracking-wider mb-3 pb-2 border-b border-[var(--xian-line)]/50"
                style={{ color: themeColor }}
              >
                传承奖励明细
              </h3>
              <ul className="space-y-2">
                {chuanCheng.jiangLiMingXi.map((jiangLi) => (
                  <li
                    key={jiangLi}
                    className="flex gap-2 font-mono text-[11px] text-[var(--xian-primary)]/80 leading-relaxed"
                  >
                    <span style={{ color: themeColor }}>◆</span>
                    <span>{jiangLi}</span>
                  </li>
                ))}
              </ul>
            </GuCard>
          </motion.div>
        )}

        {/* 7. 进入传承按钮 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.5 }}
          className="pt-2"
        >
          {isPoJie ? (
            <GuCard variant={cardVariant} className="p-4 text-center">
              <p className="title-serif text-sm mb-1" style={{ color: themeColor }}>
                传承已破解
              </p>
              <p className="font-mono text-[10px] text-[var(--xian-muted)]">
                最终奖励：{chuanCheng.zuiZhongJiangLi}
              </p>
              {(chuanCheng.jiangLiLianGuFang?.length ||
                chuanCheng.jiangLiShaZhao?.length) && (
                <p className="mt-1 font-mono text-[10px] text-[var(--xian-gold)]/80">
                  已得真传：
                  {[
                    ...(chuanCheng.jiangLiLianGuFang ?? []).map(
                      (luId) =>
                        `炼蛊方·${LU_XIAN_BY_ID.get(luId)?.muBiaoMing ?? luId}`,
                    ),
                    ...(chuanCheng.jiangLiShaZhao ?? []).map(
                      (szId) =>
                        `杀招·${shaZhaoList.find((s) => s.id === szId)?.mingCheng ?? szId}`,
                    ),
                  ].join("、")}
                </p>
              )}
            </GuCard>
          ) : !keJinRu ? (
            <GuCard variant="blood" className="p-4 text-center">
              <p
                className="title-serif text-sm mb-1"
                style={{ color: themeColor }}
              >
                身份不符 · 此门不开
              </p>
              <p className="font-mono text-[10px] text-[var(--xian-muted)] leading-relaxed">
                {chuanChengXianZhiTiShi(chuanCheng)}
              </p>
            </GuCard>
          ) : (
            <>
              <GuButton
                variant={cardVariant}
                size="lg"
                onClick={handleJinRu}
                className="w-full"
              >
                {isZhengDao ? "进入传承" : "踏入传承"}
              </GuButton>
              {!isZhengDao && (
                <p className="font-mono text-[10px] text-[var(--xian-danger)]/70 mt-2 text-center leading-relaxed">
                  ⚠ 魔道传承凶险异常，失败常意味着死亡
                </p>
              )}
            </>
          )}
        </motion.div>
      </div>

      {/* 8. 底部导航栏 */}
      <DiBuDaoHang />

      {/* 进入确认弹窗 */}
      <AnimatePresence>
        {showConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex items-center justify-center px-6 bg-black/60"
            onClick={() => setShowConfirm(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm"
            >
              <GuCard variant={cardVariant} className="p-5">
                {/* 传承者话语 */}
                <div className="text-center mb-4">
                  <p className="font-mono text-[10px] text-[var(--xian-muted)] mb-2 tracking-wider">
                    传承者留下的话语
                  </p>
                  <p
                    className="title-serif text-base leading-relaxed"
                    style={{ color: themeColor }}
                  >
                    「{tiShiYu}」
                  </p>
                </div>

                {/* 警告说明 */}
                <div
                  className={`p-3 mb-5 border ${
                    isZhengDao
                      ? "border-[var(--xian-gold)]/30 bg-[var(--xian-gold)]/5"
                      : "border-[var(--xian-danger)]/30 bg-[var(--xian-danger)]/5"
                  }`}
                >
                  <p
                    className={`font-mono text-[10px] leading-relaxed ${
                      isZhengDao ? "text-[var(--xian-gold)]/80" : "text-[var(--xian-danger)]/80"
                    }`}
                  >
                    {isZhengDao
                      ? `此传承共${chuanCheng.guanKaShu}关，考验心性智慧。\n失败无损性命，唯耗真元而已。`
                      : `此传承共${chuanCheng.guanKaShu}关，步步杀机。\n踏入者，生死有命，富贵在天。`}
                  </p>
                </div>

                {/* 传承真传 */}
                {(chuanCheng.jiangLiLianGuFang?.length ||
                  chuanCheng.jiangLiShaZhao?.length) && (
                  <div className="p-3 mb-5 border border-[var(--xian-line)]">
                    <p className="font-mono text-[10px] text-[var(--xian-muted)] tracking-wider mb-1.5">
                      传承真传
                    </p>
                    <p className="font-mono text-[10px] text-[var(--xian-primary)]/80 leading-relaxed">
                      {[
                        ...(chuanCheng.jiangLiLianGuFang ?? []).map(
                          (luId) =>
                            `炼蛊方·${LU_XIAN_BY_ID.get(luId)?.muBiaoMing ?? luId}`,
                        ),
                        ...(chuanCheng.jiangLiShaZhao ?? []).map(
                          (szId) =>
                            `杀招·${shaZhaoList.find((s) => s.id === szId)?.mingCheng ?? szId}`,
                        ),
                      ].join("、")}
                    </p>
                    <p className="font-mono text-[9px] text-[var(--xian-muted)]/60 mt-1">
                      通关后免推演，直接记入掌中
                    </p>
                  </div>
                )}

                {/* 按钮 */}
                <div className="flex gap-3">
                  <GuButton
                    variant="ghost"
                    size="md"
                    onClick={() => setShowConfirm(false)}
                    className="flex-1"
                  >
                    再想想
                  </GuButton>
                  <GuButton
                    variant={cardVariant}
                    size="md"
                    onClick={handleQueRenJinRu}
                    className="flex-1"
                  >
                    {isZhengDao ? "确定进入" : "甘愿冒险"}
                  </GuButton>
                </div>
              </GuCard>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 探索模式（全屏） */}
      <AnimatePresence>
        {isTanSuo && (
          <TanSuoMoShi
            chuanCheng={chuanCheng}
            onExit={handleTuiChuTanSuo}
            onComplete={handleTanSuoWanCheng}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
