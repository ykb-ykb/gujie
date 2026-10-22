"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import WarningBanner from "@/components/WarningBanner";
import GuCard from "@/components/GuCard";
import { useXiuShiStore } from "@/store/useXiuShiStore";
import { jieDuanJinE, jiSuanYuanLi, piPeiChengHao } from "@/types";

/**
 * 供奉成功页（易支付同步跳转）
 * 支付完成后，易支付会跳转到此处
 * 从 URL 参数中提取订单号和金额，展示「香火已燃」
 */

function ChengGongNeiRong() {
  const xiuShi = useXiuShiStore((s) => s.xiuShi);
  const xiangHuoGongFengJiLu = useXiuShiStore((s) => s.xiangHuoGongFengJiLu);
  const addXiangHuoGongFeng = useXiuShiStore((s) => s.addXiangHuoGongFeng);
  const souSuoCanShu = useSearchParams();
  const [yiChuLi, setYiChuLi] = useState(false);

  // 易支付返回参数：out_trade_no, money, trade_status, ...
  const outTradeNo = souSuoCanShu.get("out_trade_no") ?? "";
  const moneyStr = souSuoCanShu.get("money") ?? "1";
  const tradeStatus = souSuoCanShu.get("trade_status") ?? "";
  const fuYan = souSuoCanShu.get("fuYan") ?? undefined;
  const niMing = souSuoCanShu.get("niMing") === "1";

  const jinE = jieDuanJinE(parseFloat(moneyStr) || 1);
  const yuanLi = jiSuanYuanLi(jinE);
  const chengHao = piPeiChengHao(jinE);

  const zhiFuChengGong = tradeStatus === "TRADE_SUCCESS" || tradeStatus === "";

  // 支付成功时，同步更新本地状态（异步回调也会处理一次，两者幂等）
  useEffect(() => {
    if (yiChuLi) return;
    if (!outTradeNo) return;
    if (!zhiFuChengGong) return;
    if (xiangHuoGongFengJiLu.some((r) => r.dingDanHao === outTradeNo)) {
      setYiChuLi(true);
      return;
    }
    // 本地写入供奉记录（addXiangHuoGongFeng 已包含愿力增加和称号更新）
    addXiangHuoGongFeng({
      id: `xh-${outTradeNo}`,
      xianJiBianHao: xiuShi.xianJiBianHao,
      jinE,
      yuanLi,
      chengHao,
      fuYan,
      niMing,
      shiJian: new Date().toISOString(),
      dingDanHao: outTradeNo,
    });
    setYiChuLi(true);
  }, [
    outTradeNo,
    jinE,
    yuanLi,
    chengHao,
    fuYan,
    niMing,
    xiuShi.xianJiBianHao,
    xiangHuoGongFengJiLu,
    addXiangHuoGongFeng,
    yiChuLi,
    zhiFuChengGong,
  ]);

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
                    一缕香火自汝处升起，天意已收到汝的供奉。愿力+{yuanLi}。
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
