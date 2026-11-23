"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import WarningBanner from "@/components/WarningBanner";
import GuCard from "@/components/GuCard";
import DiBuDaoHang from "@/components/DiBuDaoHang";
import { getZhangJieFenJuan, zhangJieAnXu } from "@/data/mock";
import { ZHANG_JIE_YUE_DU_TI_SHI } from "@/types";
import type { YuanZhuZhangJie } from "@/types";

/**
 * 原著章节志
 * 以原著章节为骨，逐章重走蛊修世界
 */

function ZhangJieKa({
  zhangJie,
  index,
}: {
  zhangJie: YuanZhuZhangJie;
  index: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -12 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.4, delay: Math.min(index, 5) * 0.06 }}
      className="relative pl-10 sm:pl-14"
    >
      {/* 时间轴节点 */}
      <span
        className="absolute left-[13px] sm:left-[21px] top-7 w-2.5 h-2.5 rotate-45 border"
        style={{
          backgroundColor: "var(--xian-base)",
          borderColor: "var(--xian-gold)",
          boxShadow: "0 0 8px rgba(197, 160, 89, 0.45)",
        }}
      />

      <Link href={`/yuan-zhu-zhang-jie/${zhangJie.id}`} className="block group">
        <GuCard
          variant="default"
          className="p-3 sm:p-4 hover:border-[var(--xian-gold)] transition-colors"
        >
          <div className="flex gap-3 sm:gap-4">
            <div className="relative w-24 h-20 sm:w-32 sm:h-24 flex-shrink-0 overflow-hidden border border-[var(--xian-line)]">
              <Image
                src={zhangJie.chaTu.src}
                alt={zhangJie.chaTu.alt}
                fill
                sizes="(max-width: 640px) 96px, 128px"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/35 to-transparent" />
            </div>

            <div className="flex-1 min-w-0 flex flex-col">
              <div className="flex items-center gap-2 mb-1">
                <span className="font-mono text-[10px] tracking-[0.2em] text-[var(--xian-gold)]">
                  第 {zhangJie.zhangHao} 章
                </span>
                {zhangJie.yuanZhuHuiMu && (
                  <span className="font-mono text-[10px] text-[var(--xian-muted)]/70 truncate">
                    · {zhangJie.yuanZhuHuiMu}
                  </span>
                )}
              </div>
              <h3 className="title-serif text-base sm:text-lg text-[var(--xian-primary)] tracking-wider leading-snug mb-1">
                {zhangJie.tiYao}
              </h3>
              <p className="font-mono text-[11px] leading-relaxed text-[var(--xian-muted)] line-clamp-2">
                {zhangJie.gaiYao[0]}
              </p>
              <div className="mt-auto pt-2 flex items-center gap-3 font-mono text-[10px] text-[var(--xian-muted)]/60">
                <span>人 {zhangJie.renWu.length}</span>
                <span>地 {zhangJie.diDian.length}</span>
                <span>蛊 {zhangJie.guChong.length}</span>
                <span className="ml-auto text-[var(--xian-gold)]/70 group-hover:text-[var(--xian-gold)] transition-colors">
                  展卷 →
                </span>
              </div>
            </div>
          </div>
        </GuCard>
      </Link>
    </motion.div>
  );
}

export default function YuanZhuZhangJiePage() {
  const fenJuan = getZhangJieFenJuan();

  return (
    <div className="min-h-screen flex flex-col bg-[var(--xian-base)] pb-20">
      <WarningBanner variant="green" />

      {/* 标题区 */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.1 }}
        className="px-4 pt-5 pb-5 border-b border-[var(--xian-line)]"
      >
        <div className="max-w-3xl mx-auto">
          <h1 className="title-serif text-2xl sm:text-3xl text-[var(--xian-gold)] tracking-[0.28em] mb-2">
            原著章节志
          </h1>
          <p className="font-mono text-xs text-[var(--xian-muted)] tracking-[0.2em]">
            一章一章，重走蛊修世界
          </p>
          <p className="font-mono text-[11px] leading-relaxed text-[var(--xian-muted)]/80 mt-3 max-w-2xl">
            {ZHANG_JIE_YUE_DU_TI_SHI}
          </p>

          <Link
            href="/yuan-zhu-zhang-jie/tan-suo"
            className="inline-flex items-center gap-2 mt-4 px-3.5 py-2 border border-[var(--xian-gold)]/50 bg-[var(--xian-gold)]/5 transition-colors duration-200 hover:border-[var(--xian-gold)] group"
          >
            <span className="text-sm text-[var(--xian-gold)]">❖</span>
            <span className="font-mono text-[11px] text-[var(--xian-gold)] tracking-wider">
              进入青茅山 · 自由行
            </span>
            <span className="font-mono text-[10px] text-[var(--xian-muted)]">
              第 1—{zhangJieAnXu[zhangJieAnXu.length - 1]?.zhangHao ?? 12} 章
            </span>
            <span className="font-mono text-[11px] text-[var(--xian-gold)]/70 group-hover:text-[var(--xian-gold)] transition-colors">
              →
            </span>
          </Link>
        </div>
      </motion.div>

      {/* 进度条 */}
      <div className="px-4 py-3 border-b border-[var(--xian-line)]/60">
        <div className="max-w-3xl mx-auto flex items-center justify-between font-mono text-[10px] tracking-wider">
          <span className="text-[var(--xian-gold)]">
            已录 {zhangJieAnXu.length} 章
          </span>
          <span className="text-[var(--xian-muted)]/70">
            青茅山篇 · 逐章续写中
          </span>
        </div>
      </div>

      {/* 章节时间轴 */}
      <div className="flex-1 px-4 py-5">
        <div className="max-w-3xl mx-auto">
          {fenJuan.map(({ juan, zhangJie }) => (
            <section key={juan} className="mb-8">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.4 }}
                className="flex items-center gap-3 mb-4 pl-2"
              >
                <span className="w-1.5 h-1.5 rotate-45 bg-[var(--xian-gold)]" />
                <h2 className="font-mono text-[11px] tracking-[0.22em] text-[var(--xian-muted)]">
                  {juan}
                </h2>
                <span className="flex-1 h-px bg-[var(--xian-line)]" />
              </motion.div>

              <div className="relative space-y-3">
                {/* 竖线 */}
                <span
                  className="absolute left-[18px] sm:left-[26px] top-2 bottom-2 w-px"
                  style={{
                    background:
                      "linear-gradient(to bottom, transparent, var(--xian-line) 8%, var(--xian-line) 92%, transparent)",
                  }}
                />
                {zhangJie.map((z, i) => (
                  <ZhangJieKa key={z.id} zhangJie={z} index={i} />
                ))}
              </div>
            </section>
          ))}

          <div className="text-center py-6">
            <p className="font-mono text-[11px] text-[var(--xian-muted)]/60 tracking-wider">
              后章待续 · 人物与蛊虫随章节逐步补入
            </p>
          </div>
        </div>
      </div>

      <DiBuDaoHang />
    </div>
  );
}
