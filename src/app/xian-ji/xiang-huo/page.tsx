"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import WarningBanner from "@/components/WarningBanner";
import GuCard from "@/components/GuCard";
import DiBuDaoHang from "@/components/DiBuDaoHang";
import { useXiuShiStore } from "@/store/useXiuShiStore";
import { xiangHuoDangWeiList } from "@/data/mock";
import {
  AI_FA_DIAN_KAI_QI,
  AI_FA_DIAN_URL,
  SHI_SHE_ZHI_FU_KAI_QI,
  XIANG_HUO_MING_LU_KAI_QI,
} from "@/constants/shiShe";
import {
  XIANG_HUO_JIN_E_MIN,
  XIANG_HUO_JIN_E_MAX,
  XIANG_HUO_CHAO_XIAN_TI_SHI,
  XIANG_HUO_FU_YAN_MAX_LEN,
  XIANG_HUO_CHENG_HAO_BIAO,
  jiSuanYuanLi,
  piPeiChengHao,
  jieDuanJinE,
  shengChengGongFengBoBao,
} from "@/types";
import type { XiangHuoDangWei } from "@/types";

/**
 * 天意香火供奉页
 * 燃香供奉，助仙网运转
 * 严格遵循《仙网中枢》扩展包四·第三十七章
 *
 * 约束：
 * - 金额 1-200 整数，无小数
 * - 愿力 = 金额 × 3
 * - 称号按金额区间自动匹配
 */

// ========== 当前香火状态卡片 ==========
function XiangHuoZhuangTai() {
  const xiuShi = useXiuShiStore((s) => s.xiuShi);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.1 }}
    >
      <GuCard variant="gold" className="p-4">
        <div className="flex items-center justify-between mb-3 pb-2 border-b border-[var(--xian-line)]">
          <h3 className="title-serif text-sm text-[var(--xian-gold)] tracking-wider flex items-center gap-2">
            <span className="w-1.5 h-1.5 bg-[var(--xian-gold)] animate-breathe" />
            香火状态
          </h3>
          <span className="font-mono text-[10px] text-[var(--xian-muted)]">
            {xiuShi.xianJiBianHao}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-3 text-center">
          <div>
            <div className="font-mono text-[10px] text-[var(--xian-muted)] tracking-wider mb-1">
              香火愿力
            </div>
            <div className="title-serif text-xl text-[var(--xian-gold)]">
              {xiuShi.xiangHuoYuanLi}
            </div>
          </div>
          <div>
            <div className="font-mono text-[10px] text-[var(--xian-muted)] tracking-wider mb-1">
              供奉称号
            </div>
            <div className="title-serif text-base text-[var(--xian-primary)]">
              {xiuShi.xiangHuoChengHao}
            </div>
          </div>
          <div>
            <div className="font-mono text-[10px] text-[var(--xian-muted)] tracking-wider mb-1">
              累计供奉
            </div>
            <div className="title-serif text-base text-[var(--xian-muted)]">
              ¥{xiuShi.leiJiGongFengJinE}
            </div>
          </div>
        </div>

        <p className="font-mono text-[10px] text-[var(--xian-muted)]/70 mt-3 pt-3 border-t border-[var(--xian-line)] leading-relaxed">
          香火愿力与现实货币、仙元石、元石完全隔离，仅可用于愿力兑换之场景。
        </p>
      </GuCard>
    </motion.div>
  );
}

// ========== 快捷档位区 ==========
function KuaiJieDangWei({
  dangQianJinE,
  onXuanZe,
}: {
  dangQianJinE: number;
  onXuanZe: (dangWei: XiangHuoDangWei) => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.2 }}
    >
      <GuCard className="p-4">
        <h3 className="title-serif text-sm text-[var(--xian-gold)] tracking-wider mb-3 pb-2 border-b border-[var(--xian-line)] flex items-center gap-2">
          <span className="w-1.5 h-1.5 bg-[var(--xian-gold)]" />
          供奉档位
        </h3>

        <div className="grid grid-cols-5 gap-1.5">
          {xiangHuoDangWeiList.map((dangWei) => {
            const beiXuanZhong = dangQianJinE === dangWei.jinE;
            return (
              <button
                key={dangWei.key}
                onClick={() => onXuanZe(dangWei)}
                className={`xianghuo-dangwei p-2 flex flex-col items-center gap-1 ${
                  beiXuanZhong ? "xianghuo-dangwei-active" : ""
                }`}
              >
                <span
                  className={`font-mono text-[9px] leading-tight text-center ${
                    beiXuanZhong ? "text-[var(--xian-gold)]" : "text-[var(--xian-muted)]"
                  }`}
                >
                  {dangWei.mingCheng}
                </span>
                <span
                  className={`font-mono text-xs font-bold ${
                    beiXuanZhong ? "text-[var(--xian-gold)]" : "text-[var(--xian-primary)]"
                  }`}
                >
                  ¥{dangWei.jinE}
                </span>
                <span className="font-mono text-[9px] text-[var(--xian-muted)]/70">
                  {dangWei.yuanLi}愿力
                </span>
              </button>
            );
          })}
        </div>
      </GuCard>
    </motion.div>
  );
}

// ========== 站外施舍入口（站内支付关闭时展示） ==========
function AiFaDianShiShe() {
  // 暂不启用：需要时把 AI_FA_DIAN_KAI_QI 改为 true 并配置主页地址
  if (!AI_FA_DIAN_KAI_QI) return null;
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.3 }}
    >
      <GuCard variant="gold" className="p-4">
        <h3 className="title-serif text-sm text-[var(--xian-gold)] tracking-wider mb-3 pb-2 border-b border-[var(--xian-line)] flex items-center gap-2">
          <span className="w-1.5 h-1.5 bg-[var(--xian-gold)]" />
          施舍通道
        </h3>
        <p className="font-mono text-[11px] text-[var(--xian-muted)] leading-relaxed mb-3">
          站内支付已暂停。若愿施舍开发者，可前往站外爱发电主页；
          这是自愿打赏，不是购买游戏内容、道具或官方服务，也不提供战力或数值优势。
        </p>
        {AI_FA_DIAN_URL ? (
          <a
            href={AI_FA_DIAN_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="xianghuo-btn h-12 text-sm glow-xianghuo flex items-center justify-center"
          >
            前往爱发电 ›
          </a>
        ) : (
          <div className="py-3 px-3 border border-[var(--xian-line)] text-center">
            <span className="font-mono text-[11px] text-[var(--xian-muted)]">
              爱发电主页尚未配置，施舍通道暂未开放
            </span>
          </div>
        )}
        <p className="font-mono text-[10px] text-[var(--xian-muted)]/70 mt-3 leading-relaxed">
          站外施舍不会自动增加愿力或称号；愿力兑换与战力均与施舍金额无关。
        </p>
      </GuCard>
    </motion.div>
  );
}

// ========== 主页面 ==========
export default function XiangHuoGongFengPage() {
  const xiuShi = useXiuShiStore((s) => s.xiuShi);

  const [jinE, setJinE] = useState<number>(XIANG_HUO_JIN_E_MIN);
  const [fuYan, setFuYan] = useState<string>("");
  const [niMing, setNiMing] = useState<boolean>(false);
  const [tiShi, setTiShi] = useState<string>("");
  const [cuoWu, setCuoWu] = useState<string>("");
  const [zhengZaiTiJiao, setZhengZaiTiJiao] = useState<boolean>(false);
  const [showQueRen, setShowQueRen] = useState<boolean>(false);
  const [yiZhiXi, setYiZhiXi] = useState<boolean>(false);

  // 实时计算愿力与称号（纯函数，无副作用）
  const yuanLi = useMemo(() => jiSuanYuanLi(jinE), [jinE]);
  const chengHao = useMemo(() => piPeiChengHao(jinE), [jinE]);
  const yuGuangBo = useMemo(
    () => shengChengGongFengBoBao(jinE, xiuShi.xianJiBianHao, niMing),
    [jinE, xiuShi.xianJiBianHao, niMing]
  );

  // 金额变更：截断 + 超限提示
  const handleJinEChange = (value: string) => {
    const shuZi = parseInt(value, 10);
    if (Number.isNaN(shuZi)) {
      setJinE(XIANG_HUO_JIN_E_MIN);
      return;
    }
    if (shuZi > XIANG_HUO_JIN_E_MAX) {
      setJinE(XIANG_HUO_JIN_E_MAX);
      setTiShi(XIANG_HUO_CHAO_XIAN_TI_SHI);
      return;
    }
    if (shuZi < XIANG_HUO_JIN_E_MIN) {
      setJinE(XIANG_HUO_JIN_E_MIN);
      setTiShi("");
      return;
    }
    setJinE(shuZi);
    setTiShi("");
  };

  // 选择快捷档位
  const handleXuanZeDangWei = (dangWei: XiangHuoDangWei) => {
    setJinE(dangWei.jinE);
    setTiShi("");
  };

  // 提交供奉：向支付网关申请订单
  const handleGongFeng = async () => {
    setZhengZaiTiJiao(true);
    setCuoWu("");
    try {
      const xiangYing = await fetch("/api/payment/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: xiuShi.xianJiBianHao,
          amount: jieDuanJinE(jinE),
          fuYan: fuYan.trim() || undefined,
          isAnonymous: niMing,
        }),
      });
      const shuJu = await xiangYing.json();
      if (!xiangYing.ok) {
        setCuoWu(shuJu?.error ?? "供奉未成，请稍后再试。");
        return;
      }
      if (shuJu?.paymentUrl) {
        window.location.href = shuJu.paymentUrl as string;
        return;
      }
      setCuoWu("支付网关未返回跳转地址。");
    } catch {
      setCuoWu("仙网连接中断，供奉未成。");
    } finally {
      setZhengZaiTiJiao(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--xian-base)] pb-20">
      {/* 1. 顶部警告横幅 */}
      <WarningBanner variant="gold" />

      {/* 2. 页面标题区 */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.05 }}
        className="px-4 pt-4 pb-3 border-b border-[var(--xian-line)]"
      >
        <div className="max-w-md mx-auto flex items-start justify-between">
          <div>
            <h1 className="title-serif text-2xl text-[var(--xian-gold)] tracking-widest mb-1">
              天意香火
            </h1>
            <p className="font-mono text-xs text-[var(--xian-muted)] tracking-[0.2em]">
              燃香供奉 · 助仙网运转
            </p>
          </div>
          <div className="flex flex-col items-end gap-1.5 pt-1">
            {XIANG_HUO_MING_LU_KAI_QI && (
              <Link
                href="/xiang-huo-ming-lu"
                className="font-mono text-[10px] text-[var(--xian-gold)] hover:text-[var(--xian-bright-gold)] transition-colors"
              >
                香火名录 ›
              </Link>
            )}
            <Link
              href="/xiang-huo-dui-huan"
              className="font-mono text-[10px] text-[var(--xian-gold)] hover:text-[var(--xian-bright-gold)] transition-colors"
            >
              愿力兑换 ›
            </Link>
          </div>
        </div>
      </motion.div>

      {/* 主内容区 */}
      <div className="flex-1 px-4 py-4 space-y-4 max-w-md mx-auto w-full">
        {/* 香火状态 */}
        <XiangHuoZhuangTai />

        {/* 施舍性质声明 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.15 }}
        >
          <GuCard className="p-4 border-[var(--xian-danger)]/40">
            <p className="font-mono text-[11px] text-[var(--xian-danger)] leading-relaxed tracking-wide">
              {SHI_SHE_ZHI_FU_KAI_QI ? (
                <>
                  ◇ 请知悉：此处供奉是向开发者个人的自愿施舍/打赏，
                  并非购买游戏内容、道具或任何官方收费服务。
                  愿力仅为纪念性数值，不兑换战力、不影响任何玩法强弱；
                  付款前会再次向你确认，可随时取消。
                </>
              ) : (
                <>
                  ◇ 请知悉：站内支付与施舍通道暂未开放。
                  香火愿力仅为纪念性数值，不涉及任何现实付款，也不影响战力与玩法强弱。
                </>
              )}
            </p>
          </GuCard>
        </motion.div>

        {/* 快捷档位 */}
        {SHI_SHE_ZHI_FU_KAI_QI ? (
          <>
        <KuaiJieDangWei dangQianJinE={jinE} onXuanZe={handleXuanZeDangWei} />

        {/* 自定义金额 + 附言 + 匿名 + 提交 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.3 }}
        >
          <GuCard variant="gold" className="p-4">
            {/* 自定供奉 */}
            <div className="mb-4">
              <label className="font-mono text-[11px] text-[var(--xian-gold)] mb-2 block tracking-wider">
                ◇ 自定供奉
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="text"
                  inputMode="numeric"
                  value={jinE}
                  placeholder={`${XIANG_HUO_JIN_E_MIN} - ${XIANG_HUO_JIN_E_MAX}`}
                  onChange={(e) => handleJinEChange(e.target.value)}
                  className="
                    flex-1 h-11 px-3 text-center font-mono text-lg
                    bg-[var(--xian-base)] border border-[var(--xian-line)]
                    text-[var(--xian-gold)] outline-none
                    transition-colors duration-200
                    focus:border-[var(--xian-gold)] placeholder-[var(--xian-muted)]/50
                  "
                  style={{
                    clipPath:
                      "polygon(6px 0, 100% 0, 100% calc(100% - 6px), calc(100% - 6px) 100%, 0 100%, 0 6px)",
                  }}
                />
                <span className="font-mono text-sm text-[var(--xian-gold)] w-8">元</span>
              </div>

              {/* 超限提示 */}
              <AnimatePresence>
                {tiShi && (
                  <motion.p
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="font-mono text-[10px] text-[var(--xian-danger)] mt-2"
                  >
                    {tiShi}
                  </motion.p>
                )}
              </AnimatePresence>

              {/* 实时愿力 + 称号 */}
              <div className="flex items-center justify-between mt-3 pt-3 border-t border-[var(--xian-line)]">
                <span className="font-mono text-[11px] text-[var(--xian-muted)]">
                  可得愿力：
                  <span className="text-[var(--xian-gold)] font-bold ml-1">{yuanLi}</span>
                </span>
                <span className="font-mono text-[11px] text-[var(--xian-muted)]">
                  对应称号：
                  <span className="text-[var(--xian-primary)] ml-1">{chengHao}</span>
                </span>
              </div>
            </div>

            {/* 附言 */}
            <div className="mb-4">
              <label className="font-mono text-[11px] text-[var(--xian-gold)] mb-2 block tracking-wider">
                ◇ 附言
              </label>
              <textarea
                value={fuYan}
                onChange={(e) =>
                  setFuYan(e.target.value.slice(0, XIANG_HUO_FU_YAN_MAX_LEN))
                }
                placeholder="附言（最多30字）"
                rows={2}
                maxLength={XIANG_HUO_FU_YAN_MAX_LEN}
                className="
                  w-full px-3 py-2 font-mono text-[11px]
                  bg-[var(--xian-base)] border border-[var(--xian-line)]
                  text-[var(--xian-gold)] placeholder-[var(--xian-muted)]/50
                  outline-none transition-colors duration-200
                  focus:border-[var(--xian-gold)] resize-none
                "
                style={{
                  clipPath:
                    "polygon(6px 0, 100% 0, 100% calc(100% - 6px), calc(100% - 6px) 100%, 0 100%, 0 6px)",
                }}
              />
              <div className="text-right mt-1">
                <span className="font-mono text-[10px] text-[var(--xian-muted)]">
                  {fuYan.length}/{XIANG_HUO_FU_YAN_MAX_LEN}
                </span>
              </div>
            </div>

            {/* 匿名选项 */}
            <button
              onClick={() => setNiMing(!niMing)}
              className="flex items-center gap-2.5 w-full py-2.5 border-y border-[var(--xian-line)] mb-4"
            >
              <span
                className={`w-4 h-4 flex items-center justify-center border transition-colors ${
                  niMing
                    ? "border-[var(--xian-gold)] bg-[var(--xian-gold)]"
                    : "border-[var(--xian-muted)]"
                }`}
              >
                {niMing && (
                  <span className="text-[var(--xian-base)] text-[10px] font-bold">✓</span>
                )}
              </span>
              <span className="font-mono text-[11px] text-[var(--xian-muted)]">
                匿名供奉（不显示于香火名录）
              </span>
            </button>

            {/* 广播预览 */}
            <div className="mb-4 p-3 bg-[var(--xian-base)] border border-[var(--xian-line)]">
              <div className="font-mono text-[10px] text-[var(--xian-muted)] mb-1.5">
                供奉广播预览
              </div>
              <p className="font-mono text-[10px] text-[var(--xian-gold)]/80 leading-relaxed">
                {yuGuangBo}
              </p>
            </div>

            {/* 错误提示 */}
            <AnimatePresence>
              {cuoWu && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mb-3 px-3 py-2 border border-[var(--xian-danger)] bg-[var(--xian-danger)]/10"
                >
                  <p className="font-mono text-[10px] text-[var(--xian-danger)]">{cuoWu}</p>
                </motion.div>
              )}
            </AnimatePresence>

            {/* 燃香供奉按钮 */}
            <button
              onClick={() => {
                setCuoWu("");
                setYiZhiXi(false);
                setShowQueRen(true);
              }}
              disabled={zhengZaiTiJiao || jinE < XIANG_HUO_JIN_E_MIN}
              className="xianghuo-btn h-12 text-sm glow-xianghuo"
            >
              {zhengZaiTiJiao ? "仙网通信中…" : `燃香供奉 · ¥${jinE}`}
            </button>
            <p className="font-mono text-[10px] text-[var(--xian-muted)]/70 mt-2 text-center leading-relaxed">
              点击后需二次确认：这是对开发者的自愿施舍，不是购买。
            </p>
          </GuCard>
        </motion.div>
          </>
        ) : (
          <AiFaDianShiShe />
        )}

        {/* 称号区间说明 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.4 }}
        >
          <GuCard className="p-4">
            <h3 className="title-serif text-sm text-[var(--xian-gold)] tracking-wider mb-3 pb-2 border-b border-[var(--xian-line)]">
              称号区间
            </h3>
            <div className="space-y-1.5">
              {XIANG_HUO_CHENG_HAO_BIAO.map((chengHaoXiang) => (
                <div
                  key={chengHaoXiang.key}
                  className="flex items-center justify-between"
                >
                  <span className="font-mono text-[11px] text-[var(--xian-muted)]">
                    ¥{chengHaoXiang.minJinE} - ¥{chengHaoXiang.maxJinE}
                  </span>
                  <span
                    className={`font-mono text-[11px] ${
                      chengHao === chengHaoXiang.mingCheng
                        ? "text-[var(--xian-primary)]"
                        : "text-[var(--xian-muted)]/70"
                    }`}
                  >
                    {chengHaoXiang.mingCheng}
                  </span>
                </div>
              ))}
            </div>
          </GuCard>
        </motion.div>
      </div>

      {/* 付款前二次确认 */}
      <AnimatePresence>
        {showQueRen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-6"
            onClick={() => {
              if (!zhengZaiTiJiao) setShowQueRen(false);
            }}
          >
            <motion.div
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm"
            >
              <GuCard variant="gold" glow className="p-5">
                <h3 className="title-serif text-base text-[var(--xian-gold)] tracking-wider mb-3">
                  确认施舍 ¥{jinE}？
                </h3>
                <div className="space-y-1.5 mb-4 font-mono text-[11px]">
                  <div className="flex justify-between">
                    <span className="text-[var(--xian-muted)]">供奉金额</span>
                    <span className="text-[var(--xian-gold)]">¥{jinE}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--xian-muted)]">纪念愿力</span>
                    <span className="text-[var(--xian-primary)]">{yuanLi}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--xian-muted)]">供奉称号</span>
                    <span className="text-[var(--xian-primary)]">{chengHao}</span>
                  </div>
                </div>
                <div className="p-3 border border-[var(--xian-danger)]/50 bg-[var(--xian-danger)]/5 mb-5">
                  <p className="font-mono text-[11px] text-[var(--xian-danger)] leading-relaxed">
                    这是向开发者个人的自愿施舍/打赏，
                    <span className="font-bold">不是购买</span>
                    游戏内容或官方服务，也不获得战力优势。
                    点击「确认施舍」后将跳转至支付页面，你仍可在支付前取消。
                  </p>
                </div>
                <label className="flex items-start gap-2 mb-4 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={yiZhiXi}
                    onChange={(e) => setYiZhiXi(e.target.checked)}
                    className="mt-0.5 accent-[var(--xian-gold)]"
                  />
                  <span className="font-mono text-[11px] text-[var(--xian-gold)] leading-relaxed">
                    我已知悉：这是施舍，不是购买。
                  </span>
                </label>
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setShowQueRen(false)}
                    disabled={zhengZaiTiJiao}
                    className="flex-1 py-2.5 font-mono text-sm tracking-wider border border-[var(--xian-line)] text-[var(--xian-muted)] hover:border-[var(--xian-primary)] hover:text-[var(--xian-primary)] transition-all disabled:opacity-60"
                  >
                    取消
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowQueRen(false);
                      void handleGongFeng();
                    }}
                    disabled={zhengZaiTiJiao || !yiZhiXi}
                    className="flex-1 py-2.5 font-mono text-sm tracking-wider border text-[var(--xian-paper)] hover:opacity-90 transition-all disabled:opacity-40"
                    style={{
                      borderColor: "var(--xian-gold)",
                      background: "linear-gradient(135deg, #D4AF37 0%, #C5A059 100%)",
                    }}
                  >
                    确认施舍
                  </button>
                </div>
              </GuCard>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 底部导航栏 */}
      <DiBuDaoHang />
    </div>
  );
}
