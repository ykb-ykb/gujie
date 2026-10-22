"use client";

import { Suspense, useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import WarningBanner from "@/components/WarningBanner";
import GuCard from "@/components/GuCard";
import { useXiuShiStore } from "@/store/useXiuShiStore";
import { jieDuanJinE, jiSuanYuanLi, piPeiChengHao } from "@/types";

/**
 * 供奉成功页
 * 支付网关回调后跳转至此，展示「香火已燃」弹窗
 * 严格遵循《仙网中枢》扩展包四·第三十七章 37.5 节
 */

function ChengGongNeiRong() {
  const xiuShi = useXiuShiStore((s) => s.xiuShi);
  const xiangHuoGongFengJiLu = useXiuShiStore((s) => s.xiangHuoGongFengJiLu);
  const addXiangHuoGongFeng = useXiuShiStore((s) => s.addXiangHuoGongFeng);
  const souSuoCanShu = useSearchParams();

  // 从回跳参数派生展示数据（渲染期计算，无 setState）
  const jinE = jieDuanJinE(parseInt(souSuoCanShu.get("jinE") ?? "1", 10));
  const dingDanHao = souSuoCanShu.get("dingDanHao") ?? "";
  const fuYan = souSuoCanShu.get("fuYan") ?? undefined;
  const niMing = souSuoCanShu.get("niMing") === "1";
  const yuanLi = jiSuanYuanLi(jinE);

  // 写入供奉记录（按订单号幂等，仅同步外部 store）
  useEffect(() => {
    if (!dingDanHao) return;
    if (xiangHuoGongFengJiLu.some((r) => r.dingDanHao === dingDanHao)) return;
    addXiangHuoGongFeng({
      id: `xh-${dingDanHao}`,
      xianJiBianHao: xiuShi.xianJiBianHao,
      jinE,
      yuanLi: jiSuanYuanLi(jinE),
      chengHao: piPeiChengHao(jinE),
      fuYan,
      niMing,
      shiJian: new Date().toISOString(),
      dingDanHao,
    });
  }, [
    dingDanHao,
    jinE,
    fuYan,
    niMing,
    xiuShi.xianJiBianHao,
    xiangHuoGongFengJiLu,
    addXiangHuoGongFeng,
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
          <GuCard variant="gold" className="p-6" glow={true}>
            {/* 标题区 */}
            <div className="text-center mb-5 pb-4 border-b border-[var(--xian-line)]">
              <div className="text-4xl text-[var(--xian-gold)] mb-3 animate-breathe">
                ◎
              </div>
              <h1 className="title-serif text-2xl text-[var(--xian-gold)] tracking-[0.3em] mb-1">
                香火已燃
              </h1>
              <p className="font-mono text-[10px] text-[var(--xian-muted)] tracking-wider">
                天意垂听 · 因果自承
              </p>
            </div>

            {/* 内容 */}
            <div className="text-center mb-5">
              <p className="font-mono text-xs text-[var(--xian-gold)] leading-relaxed mb-3">
                一缕香火自汝处升起，天意已收到汝的供奉。愿力+{yuanLi}。
              </p>
              <p className="font-mono text-[11px] text-[var(--xian-muted)] leading-relaxed">
                天道无亲，因果自承。
              </p>
            </div>

            {/* 订单信息 */}
            {dingDanHao && (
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
                    订单号
                  </span>
                  <span className="font-mono text-[10px] text-[var(--xian-muted)]/70">
                    {dingDanHao}
                  </span>
                </div>
              </div>
            )}

            {/* 按钮 */}
            <Link href="/xian-ji/xiang-huo">
              <button className="xianghuo-btn h-12 text-sm">谢天意</button>
            </Link>
          </GuCard>
        </motion.div>
      </div>
    </div>
  );
}

export default function XiangHuoChengGongPage() {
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
