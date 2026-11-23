"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import WarningBanner from "@/components/WarningBanner";
import GuCard from "@/components/GuCard";
import DiBuDaoHang from "@/components/DiBuDaoHang";
import { xiangHuoMingLuList } from "@/data/mock";
import { fenYeMingLu, XIANG_HUO_MING_LU_MEI_YE } from "@/types";
import { XIANG_HUO_MING_LU_KAI_QI } from "@/constants/shiShe";

/**
 * 香火名录页
 * 展示所有公开供奉者的仙籍编号、供奉金额、供奉时间
 * 严格遵循《仙网中枢》扩展包四·第三十八章 38.4 节
 *
 * 约束：
 * - 匿名供奉不显示于名录
 * - 按时间倒序排列，每页 20 条
 */

// ========== 时间格式化 ==========
function geShiShiJian(iso: string): string {
  const riQi = new Date(iso);
  if (Number.isNaN(riQi.getTime())) return iso;
  const nian = riQi.getFullYear();
  const yue = String(riQi.getMonth() + 1).padStart(2, "0");
  const ri = String(riQi.getDate()).padStart(2, "0");
  const shi = String(riQi.getHours()).padStart(2, "0");
  const fen = String(riQi.getMinutes()).padStart(2, "0");
  return `${nian}-${yue}-${ri} ${shi}:${fen}`;
}

export default function XiangHuoMingLuPage() {
  const [yeMa, setYeMa] = useState<number>(1);

  // 名录已按公开供奉过滤（匿名供奉不入名录），按时间倒序分页
  const { shuJu, zongYeShu } = useMemo(
    () => fenYeMingLu(xiangHuoMingLuList, yeMa),
    [yeMa]
  );

  // 香火名录暂未开放：整页停用，仅保留返回入口
  if (!XIANG_HUO_MING_LU_KAI_QI) {
    return (
      <div className="min-h-screen flex flex-col bg-[var(--xian-base)] pb-20">
        <WarningBanner variant="gold" />
        <div className="flex-1 flex items-center justify-center px-4">
          <GuCard variant="gold" className="p-6 max-w-sm w-full text-center">
            <h1 className="title-serif text-xl text-[var(--xian-gold)] tracking-widest mb-3">
              香火名录
            </h1>
            <p className="font-mono text-xs text-[var(--xian-muted)] leading-relaxed mb-5">
              此录暂封，待天意重开。
            </p>
            <Link
              href="/xian-ji/xiang-huo"
              className="font-mono text-[11px] text-[var(--xian-gold)] hover:text-[var(--xian-bright-gold)] transition-colors"
            >
              ‹ 返回天意香火
            </Link>
          </GuCard>
        </div>
        <DiBuDaoHang />
      </div>
    );
  }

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
              香火名录
            </h1>
            <p className="font-mono text-xs text-[var(--xian-muted)] tracking-[0.2em]">
              燃香留名 · 仙网共鉴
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
      <div className="flex-1 px-4 py-4 space-y-3 max-w-md mx-auto w-full">
        {/* 表头 */}
        <div className="flex items-center justify-between px-3 pb-2 border-b border-[var(--xian-line)]">
          <span className="font-mono text-[10px] text-[var(--xian-muted)] tracking-wider">
            仙籍编号
          </span>
          <span className="font-mono text-[10px] text-[var(--xian-muted)] tracking-wider">
            供奉 / 时间
          </span>
        </div>

        {/* 名录列表 */}
        {shuJu.length === 0 ? (
          <GuCard className="p-8 text-center">
            <p className="font-mono text-xs text-[var(--xian-muted)]">
              名录尚无记载，静待第一位燃香者。
            </p>
          </GuCard>
        ) : (
          shuJu.map((tiaoMu, index) => (
            <motion.div
              key={tiaoMu.id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3, delay: index * 0.04 }}
            >
              <GuCard className="p-3">
                <div className="flex items-center justify-between">
                  {/* 仙籍编号 + 称号 */}
                  <div className="flex flex-col gap-1 min-w-0">
                    <span className="font-mono text-[11px] text-[var(--xian-primary)] truncate">
                      {tiaoMu.xianJiBianHao}
                    </span>
                    <span className="font-mono text-[10px] text-[var(--xian-gold)]">
                      {tiaoMu.chengHao}
                    </span>
                  </div>

                  {/* 金额 + 时间 */}
                  <div className="flex flex-col items-end gap-1 flex-shrink-0">
                    <span className="font-mono text-sm text-[var(--xian-gold)] font-bold">
                      ¥{tiaoMu.jinE}
                    </span>
                    <span className="font-mono text-[10px] text-[var(--xian-muted)]/70">
                      {geShiShiJian(tiaoMu.shiJian)}
                    </span>
                  </div>
                </div>
              </GuCard>
            </motion.div>
          ))
        )}

        {/* 分页 */}
        {zongYeShu > 1 && (
          <div className="flex items-center justify-center gap-4 pt-3">
            <button
              onClick={() => setYeMa((y) => Math.max(1, y - 1))}
              disabled={yeMa <= 1}
              className="font-mono text-[11px] text-[var(--xian-gold)] disabled:text-[var(--xian-muted)]/40 transition-colors"
            >
              ‹ 前一页
            </button>
            <span className="font-mono text-[11px] text-[var(--xian-muted)]">
              {yeMa} / {zongYeShu}
            </span>
            <button
              onClick={() => setYeMa((y) => Math.min(zongYeShu, y + 1))}
              disabled={yeMa >= zongYeShu}
              className="font-mono text-[11px] text-[var(--xian-gold)] disabled:text-[var(--xian-muted)]/40 transition-colors"
            >
              后一页 ›
            </button>
          </div>
        )}

        {/* 说明 */}
        <p className="font-mono text-[10px] text-[var(--xian-muted)]/60 text-center pt-2 leading-relaxed">
          名录仅载公开供奉，匿名供奉不入此录。每页 {XIANG_HUO_MING_LU_MEI_YE} 条。
        </p>
      </div>

      {/* 底部导航栏 */}
      <DiBuDaoHang />
    </div>
  );
}
