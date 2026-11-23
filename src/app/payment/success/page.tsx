"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import WarningBanner from "@/components/WarningBanner";
import GuCard from "@/components/GuCard";
import { jieDuanJinE, jiSuanYuanLi } from "@/types";

/**
 * 供奉成功页（易支付同步跳转）
 * 支付完成后，易支付会跳转到此处
 * 从 URL 参数中提取订单号和金额，展示「香火已燃」
 */

function ChengGongNeiRong() {
  const souSuoCanShu = useSearchParams();

  // 易支付返回参数：out_trade_no, money, trade_status, ...
  const outTradeNo = souSuoCanShu.get("out_trade_no") ?? "";
  const moneyStr = souSuoCanShu.get("money") ?? "1";
  const tradeStatus = souSuoCanShu.get("trade_status") ?? "";
  const jinE = jieDuanJinE(parseFloat(moneyStr) || 1);
  const yuanLi = jiSuanYuanLi(jinE);

  const zhiFuChengGong = tradeStatus === "TRADE_SUCCESS" || tradeStatus === "";

  // 注意：本页只做展示，绝不依据 URL 参数发放愿力。
  // 愿力只由服务端异步回调（校验签名、商户号、金额后）结算。

  return (
    <div className="min-h-screen flex flex-col bg-[var(--xian-base)]">
      <WarningBanner variant="gold" />

      <div className="flex-1 flex items-center justify-center px-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-sm"
        >
          <GuCard variant="gold" className="p-6" glow={zhiFuChengGong}>
            {/* 标题区 */}
            <div className="text-center mb-5 pb-4 border-b border-[var(--xian-line)]">
              <div className="text-4xl text-[var(--xian-gold)] mb-3 animate-breathe">
                {zhiFuChengGong ? "◎" : "✕"}
              </div>
              <h1 className="title-serif text-2xl text-[var(--xian-gold)] tracking-[0.3em] mb-1">
                {zhiFuChengGong ? "香火已燃" : "供奉未成"}
              </h1>
              <p className="font-mono text-[10px] text-[var(--xian-muted)] tracking-wider">
                {zhiFuChengGong ? "天意垂听 · 因果自承" : "支付未完成 · 请稍后再试"}
              </p>
            </div>

            {/* 内容 */}
            <div className="text-center mb-5">
              {zhiFuChengGong ? (
                <>
                  <p className="font-mono text-xs text-[var(--xian-gold)] leading-relaxed mb-3">
                    一缕香火自汝处升起。若支付已完成，愿力将由服务端结算到账（约{" "}
                    {yuanLi}），以实际到账为准。
                  </p>
                  <p className="font-mono text-[11px] text-[var(--xian-muted)] leading-relaxed">
                    天道无亲，因果自承。
                  </p>
                </>
              ) : (
                <p className="font-mono text-xs text-[var(--xian-danger)] leading-relaxed">
                  支付尚未成功。若已扣款，愿力将于片刻后到账。
                </p>
              )}
            </div>

            {/* 订单信息 */}
            {outTradeNo && (
              <div className="mb-5 p-3 bg-[var(--xian-base)] border border-[var(--xian-line)]">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] text-[var(--xian-muted)]">
                    供奉金额
                  </span>
                  <span className="font-mono text-[11px] text-[var(--xian-gold)]">
                    ¥{jinE}
                  </span>
                </div>
                <div className="flex items-center justify-between mt-1.5">
                  <span className="font-mono text-[10px] text-[var(--xian-muted)]">
                    可得愿力
                  </span>
                  <span className="font-mono text-[11px] text-[var(--xian-primary)]">
                    +{yuanLi}
                  </span>
                </div>
                <div className="flex items-center justify-between mt-1.5">
                  <span className="font-mono text-[10px] text-[var(--xian-muted)]">
                    订单号
                  </span>
                  <span className="font-mono text-[10px] text-[var(--xian-muted)]/70">
                    {outTradeNo}
                  </span>
                </div>
              </div>
            )}

            {/* 按钮 */}
            <Link href="/xian-ji/xiang-huo">
              <button className="xianghuo-btn h-12 text-sm">
                {zhiFuChengGong ? "谢天意" : "返回重燃"}
              </button>
            </Link>
          </GuCard>
        </motion.div>
      </div>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[var(--xian-base)]">
          <span className="font-mono text-xs text-[var(--xian-muted)]">仙网通信中…</span>
        </div>
      }
    >
      <ChengGongNeiRong />
    </Suspense>
  );
}
