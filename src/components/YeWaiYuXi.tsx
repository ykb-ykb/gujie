"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import GuCard from "@/components/GuCard";
import type { YeWaiYuXiShiJian, YuXiXuanZe, YuXiJieGuo } from "@/types";
import { YU_XI_XUAN_XIANG, TOU_XIANG_TI_SHI } from "@/types";
import {
  jieSuanYuXi,
  jiSuanYingZhanShengLv,
  jiSuanTaoPaoShengLv,
} from "@/lib/yeWaiYuXi";
import { useXiuShiStore } from "@/store/useXiuShiStore";

/**
 * 野外遇袭弹窗
 * 扩展包六·第五十四章 54.4
 * 遭遇太古荒兽 / 上古荒兽 / 魔道蛊师 / 正道修士 / 散修 / 秘境守卫
 * 可选「迎战」「逃跑」「投降」
 */

interface YeWaiYuXiProps {
  shiJian: YeWaiYuXiShiJian;
  dangQianZhuanShu: number;
  onClose: () => void;
}

const XUAN_XIANG_MIAO_SHU: Record<YuXiXuanZe, string> = {
  迎战: "正面交锋，胜则得利，败则受创。收获丰厚，风险最高。",
  逃跑: "借地势遁走，成则脱身，败则被追。损失中等，成功率较高。",
  投降: TOU_XIANG_TI_SHI,
};

/** 遇袭类型对应颜色 */
const LEI_XING_YAN_SE: Record<string, { border: string; bg: string; text: string }> = {
  太古荒兽: {
    border: "border-[var(--xian-danger)]",
    bg: "bg-[var(--xian-danger)]/10",
    text: "text-[var(--xian-danger)]",
  },
  上古荒兽: {
    border: "border-[#F59E0B]",
    bg: "bg-[#F59E0B]/10",
    text: "text-[#F59E0B]",
  },
  魔道蛊师: {
    border: "border-[var(--xian-danger)]",
    bg: "bg-[var(--xian-danger)]/10",
    text: "text-[var(--xian-danger)]",
  },
  正道修士: {
    border: "border-[var(--xian-gold)]",
    bg: "bg-[var(--xian-gold)]/10",
    text: "text-[var(--xian-gold)]",
  },
  散修: {
    border: "border-[var(--xian-muted)]",
    bg: "bg-[var(--xian-muted)]/10",
    text: "text-[var(--xian-muted)]",
  },
  秘境守卫: {
    border: "border-[#A855F7]",
    bg: "bg-[#A855F7]/10",
    text: "text-[#A855F7]",
  },
};

export default function YeWaiYuXi({
  shiJian,
  dangQianZhuanShu,
  onClose,
}: YeWaiYuXiProps) {
  const [jieGuo, setJieGuo] = useState<YuXiJieGuo | null>(null);
  const xiuShi = useXiuShiStore((s) => s.xiuShi);

  const yingZhanLv = Math.round(
    jiSuanYingZhanShengLv(dangQianZhuanShu, shiJian.weiXieZhuanShu, xiuShi) * 100
  );
  const taoPaoLv = Math.round(
    jiSuanTaoPaoShengLv(dangQianZhuanShu, shiJian.weiXieZhuanShu, xiuShi) * 100
  );

  const leiXingYanSe =
    LEI_XING_YAN_SE[shiJian.leiXing] || LEI_XING_YAN_SE["太古荒兽"];

  const chuShou = (xuanZe: YuXiXuanZe) => {
    setJieGuo(jieSuanYuXi({ shiJian, dangQianZhuanShu, xuanZe, xiuShi }));
  };

  return (
    <AnimatePresence>
      <>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 bg-black/80 z-[60]"
        />
        <motion.div
          initial={{ opacity: 0, scale: 0.92, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.92, y: 20 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          className="fixed inset-0 z-[60] flex items-center justify-center p-4"
        >
          <div className="w-full max-w-md">
            <GuCard variant="blood" glow className="p-5">
              {/* 顶部警示 */}
              <div className="flex items-center gap-2 mb-3">
                <span className="text-lg text-[var(--xian-danger)] animate-breathe">
                  ⚠
                </span>
                <span className="font-mono text-xs text-[var(--xian-danger)] tracking-[0.2em]">
                  荒 野 突 袭
                </span>
              </div>

              {!jieGuo ? (
                <>
                  {/* 来犯者标签 */}
                  <div className="mb-3">
                    <span
                      className={`px-2 py-0.5 border font-mono text-[10px] tracking-wider ${leiXingYanSe.border} ${leiXingYanSe.text} ${leiXingYanSe.bg}`}
                    >
                      {shiJian.leiXing}
                    </span>
                  </div>

                  {/* 名称 */}
                  <h2 className="title-serif text-2xl text-[var(--xian-danger)] tracking-widest mb-1">
                    {shiJian.mingCheng}
                  </h2>

                  {/* 威胁等级 */}
                  <div className="flex items-center gap-3 mb-3">
                    <span className="font-mono text-[11px] text-[var(--xian-muted)] tracking-wider">
                      威胁等级：{shiJian.weiXieZhuanShu} 转
                    </span>
                    <span className="font-mono text-[11px] text-[var(--xian-muted)]">
                      ·
                    </span>
                    <span className="font-mono text-[11px] text-[var(--xian-muted)] tracking-wider">
                      汝当前 {dangQianZhuanShu} 转
                    </span>
                  </div>

                  {/* 描述 */}
                  <div className="border-t border-[var(--xian-line)]/60 pt-3 mb-4">
                    <p className="font-mono text-xs text-[var(--xian-primary)]/80 leading-relaxed">
                      {shiJian.miaoShu}
                    </p>
                  </div>

                  {/* 战利品预览（仅显示类型） */}
                  {shiJian.zhanLiPin && shiJian.zhanLiPin.length > 0 && (
                    <div className="mb-4 p-2.5 border border-[var(--xian-gold)]/30 bg-[var(--xian-gold)]/5">
                      <p className="font-mono text-[10px] text-[var(--xian-gold)] tracking-wider mb-1">
                        ◇ 可 能 战 利 品
                      </p>
                      <p className="font-mono text-[10px] text-[var(--xian-gold)]/70">
                        {shiJian.zhanLiPin.join("、")}
                      </p>
                    </div>
                  )}

                  {/* 三选项 */}
                  <div className="space-y-2">
                    {YU_XI_XUAN_XIANG.map((xuanZe) => (
                      <button
                        key={xuanZe}
                        onClick={() => chuShou(xuanZe)}
                        className="w-full text-left px-3 py-2.5 border border-[var(--xian-line)] hover:border-[var(--xian-primary)] hover:bg-[var(--xian-primary)]/5 transition-colors"
                        style={{
                          clipPath:
                            "polygon(5px 0, 100% 0, 100% calc(100% - 5px), calc(100% - 5px) 100%, 0 100%, 0 5px)",
                        }}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-sm text-[var(--xian-primary)] tracking-wider">
                            {xuanZe}
                          </span>
                          {xuanZe === "迎战" && (
                            <span className="font-mono text-[10px] text-[var(--xian-gold)]">
                              胜率 {yingZhanLv}%
                            </span>
                          )}
                          {xuanZe === "逃跑" && (
                            <span className="font-mono text-[10px] text-[var(--xian-gold)]">
                              脱身 {taoPaoLv}%
                            </span>
                          )}
                          {xuanZe === "投降" && (
                            <span className="font-mono text-[10px] text-[var(--xian-muted)]">
                              必存性命
                            </span>
                          )}
                        </div>
                        <p className="font-mono text-[10px] text-[var(--xian-muted)] mt-1">
                          {XUAN_XIANG_MIAO_SHU[xuanZe]}
                        </p>
                      </button>
                    ))}
                  </div>
                </>
              ) : (
                <>
                  {/* 结算结果 */}
                  <h2
                    className="title-serif text-2xl tracking-widest mb-3"
                    style={{
                      color: jieGuo.chengGong
                        ? "var(--xian-primary)"
                        : "var(--xian-danger)",
                    }}
                  >
                    {jieGuo.chengGong ? "得 手" : "受 挫"}
                  </h2>

                  <div className="border-t border-[var(--xian-line)]/60 pt-3 space-y-3 mb-4">
                    <p className="font-mono text-xs text-[var(--xian-primary)]/80 leading-relaxed">
                      {jieGuo.wenAn}
                    </p>

                    {jieGuo.shouHuo && (
                      <div className="p-2.5 border border-[var(--xian-primary)]/40 bg-[var(--xian-primary)]/5">
                        <p className="font-mono text-[10px] text-[var(--xian-primary)] tracking-wider mb-1">
                          ◇ 所 得
                        </p>
                        <p className="font-mono text-[11px] text-[var(--xian-primary)]/80">
                          {jieGuo.shouHuo}
                        </p>
                      </div>
                    )}

                    {jieGuo.sunShi && (
                      <div className="p-2.5 border border-[var(--xian-danger)]/40 bg-[var(--xian-danger)]/5">
                        <p className="font-mono text-[10px] text-[var(--xian-danger)] tracking-wider mb-1">
                          ◇ 所 失
                        </p>
                        <p className="font-mono text-[11px] text-[var(--xian-danger)]/80">
                          {jieGuo.sunShi}
                        </p>
                      </div>
                    )}

                    {jieGuo.shengWangBianHua !== undefined &&
                      jieGuo.shengWangBianHua !== 0 && (
                        <div
                          className={`p-2.5 border ${
                            jieGuo.shengWangBianHua > 0
                              ? "border-[var(--xian-gold)]/40 bg-[var(--xian-gold)]/5"
                              : "border-[var(--xian-danger)]/40 bg-[var(--xian-danger)]/5"
                          }`}
                        >
                          <p
                            className={`font-mono text-[10px] tracking-wider mb-1 ${
                              jieGuo.shengWangBianHua > 0
                                ? "text-[var(--xian-gold)]"
                                : "text-[var(--xian-danger)]"
                            }`}
                          >
                            ◇ 声 望
                          </p>
                          <p
                            className={`font-mono text-[11px] ${
                              jieGuo.shengWangBianHua > 0
                                ? "text-[var(--xian-gold)]/80"
                                : "text-[var(--xian-danger)]/80"
                            }`}
                          >
                            {jieGuo.shengWangBianHua > 0
                              ? `+${jieGuo.shengWangBianHua}`
                              : jieGuo.shengWangBianHua}
                          </p>
                        </div>
                      )}
                  </div>

                  <button
                    onClick={onClose}
                    className="w-full py-2 font-mono text-xs tracking-wider border border-[var(--xian-primary)] text-[var(--xian-primary)] hover:bg-[var(--xian-primary)]/10 transition-colors"
                  >
                    离开此地
                  </button>
                </>
              )}
            </GuCard>
          </div>
        </motion.div>
      </>
    </AnimatePresence>
  );
}
