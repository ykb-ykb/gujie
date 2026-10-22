"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import WarningBanner from "@/components/WarningBanner";
import GuCard from "@/components/GuCard";
import DiBuDaoHang from "@/components/DiBuDaoHang";
import { useXiuShiStore } from "@/store/useXiuShiStore";
import { xiangHuoXiaoHaoChangJingList } from "@/data/mock";

/**
 * 香火愿力兑换页
 * 愿力仅可用于既定场景，不可兑换仙元石、元石、蛊虫、杀招传承、境界突破材料
 * 严格遵循《仙网中枢》扩展包四·第三十七、三十九章
 */

export default function XiangHuoDuiHuanPage() {
  const xiuShi = useXiuShiStore((s) => s.xiuShi);
  const xiaoHaoYuanLi = useXiuShiStore((s) => s.xiaoHaoYuanLi);
  const [tiShi, setTiShi] = useState<string>("");
  const [chengGong, setChengGong] = useState<string>("");

  // 兑换：消耗愿力
  const handleDuiHuan = (key: string, mingCheng: string, haoFei: number) => {
    setTiShi("");
    setChengGong("");
    const chengGongBiaoZhi = xiaoHaoYuanLi(haoFei);
    if (!chengGongBiaoZhi) {
      setTiShi(`愿力不足，尚缺 ${haoFei - xiuShi.xiangHuoYuanLi} 愿力。`);
      return;
    }
    setChengGong(`已消耗 ${haoFei} 愿力，${mingCheng}已成。`);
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
              愿力兑换 · 有尽之用
            </p>
          </div>
          <Link
            href="/xian-ji/xiang-huo"
            className="font-mono text-[10px] text-[var(--xian-gold)] hover:text-[var(--xian-bright-gold)] transition-colors pt-1"
          >
            ‹ 燃香供奉
          </Link>
        </div>
      </motion.div>

      {/* 主内容区 */}
      <div className="flex-1 px-4 py-4 space-y-4 max-w-md mx-auto w-full">
        {/* 当前愿力 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
        >
          <GuCard variant="gold" className="p-4" glow={true}>
            <div className="text-center">
              <div className="font-mono text-[10px] text-[var(--xian-muted)] tracking-wider mb-1">
                当前香火愿力
              </div>
              <div className="title-serif text-4xl text-[var(--xian-gold)] tracking-widest">
                {xiuShi.xiangHuoYuanLi}
              </div>
              <div className="font-mono text-[10px] text-[var(--xian-muted)] mt-1">
                称号 · {xiuShi.xiangHuoChengHao}
              </div>
            </div>
          </GuCard>
        </motion.div>

        {/* 提示 */}
        <AnimatePresence>
          {tiShi && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="px-3 py-2 border border-[var(--xian-danger)] bg-[var(--xian-danger)]/10"
            >
              <p className="font-mono text-[10px] text-[var(--xian-danger)]">{tiShi}</p>
            </motion.div>
          )}
          {chengGong && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="px-3 py-2 border border-[var(--xian-primary)] bg-[var(--xian-primary)]/10"
            >
              <p className="font-mono text-[10px] text-[var(--xian-primary)]">{chengGong}</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* 兑换场景 */}
        {xiangHuoXiaoHaoChangJingList.map((changJing, index) => (
          <motion.div
            key={changJing.key}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.2 + index * 0.06 }}
          >
            <GuCard className="p-4">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 flex items-center justify-center border border-[var(--xian-line)]">
                    <span className="text-lg text-[var(--xian-gold)]">
                      {changJing.tuBiao}
                    </span>
                  </div>
                  <div>
                    <h3 className="title-serif text-sm text-[var(--xian-gold)] tracking-wider mb-0.5">
                      {changJing.mingCheng}
                    </h3>
                    <p className="font-mono text-[10px] text-[var(--xian-muted)] leading-relaxed">
                      {changJing.shuoMing}
                    </p>
                  </div>
                </div>
                <span className="font-mono text-xs text-[var(--xian-gold)] flex-shrink-0 ml-2">
                  {changJing.haoFei}愿力
                </span>
              </div>

              <button
                onClick={() =>
                  handleDuiHuan(changJing.key, changJing.mingCheng, changJing.haoFei)
                }
                disabled={xiuShi.xiangHuoYuanLi < changJing.haoFei}
                className={`w-full h-9 font-mono text-[11px] tracking-wider border transition-colors ${
                  xiuShi.xiangHuoYuanLi < changJing.haoFei
                    ? "border-[var(--xian-line)] text-[var(--xian-muted)]/40 cursor-not-allowed"
                    : "border-[var(--xian-gold)] text-[var(--xian-gold)] hover:bg-[var(--xian-gold)]/10"
                }`}
                style={{
                  clipPath:
                    "polygon(5px 0, 100% 0, 100% calc(100% - 5px), calc(100% - 5px) 100%, 0 100%, 0 5px)",
                }}
              >
                {xiuShi.xiangHuoYuanLi < changJing.haoFei ? "愿力不足" : "兑 换"}
              </button>
            </GuCard>
          </motion.div>
        ))}

        {/* 隔离说明 */}
        <GuCard className="p-4">
          <p className="font-mono text-[10px] text-[var(--xian-muted)]/70 leading-relaxed">
            香火愿力，于兑换场景中亦名「天道愿力」——此「天道」指世界法则之回馈，
            非天意所赐。香火愿力与现实货币、仙元石、元石完全隔离，仅可用于上述场景；
            不可兑换仙元石、元石、蛊虫、杀招传承、境界突破材料。
          </p>
        </GuCard>
      </div>

      {/* 底部导航栏 */}
      <DiBuDaoHang />
    </div>
  );
}
