"use client";
// 注：本页虽无 hooks，但 framer-motion 动效组件无法被 RSC 直接渲染（其入口未标 'use client'），
// 故保持客户端组件。渲染优化已由选择器订阅 + 动态导入承担。
import Link from "next/link";
import { motion } from "framer-motion";
import WarningBanner from "@/components/WarningBanner";
import GuCard from "@/components/GuCard";
import DiBuDaoHang from "@/components/DiBuDaoHang";
import { TIAN_YI_DING_YI } from "@/constants/terminology";
import {
  TIAN_YI_QUAN_XIAN_QING_DAN,
  TIAN_YI_JIN_ZHI_CAO_ZUO,
  XIANG_HUO_SHOU_XU_FEI_LV,
  jiSuanShouXuFei,
  jiSuanShiJiDaoZhang,
} from "@/types";
import { xiangHuoDangWeiList } from "@/data/mock";

/**
 * 关于页（天意身份）
 * 严格遵循《仙网中枢》扩展包四·第三十八章 38.1、38.2 节
 */

export default function GuanYuPage() {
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
              关于
            </h1>
            <p className="font-mono text-xs text-[var(--xian-muted)] tracking-[0.2em]">
              天意 · 蛊界online
            </p>
          </div>
          <Link
            href="/xian-ji"
            className="font-mono text-[10px] text-[var(--xian-gold)] hover:text-[var(--xian-bright-gold)] transition-colors pt-1"
          >
            ‹ 仙籍
          </Link>
        </div>
      </motion.div>

      {/* 主内容区 */}
      <div className="flex-1 px-4 py-4 space-y-4 max-w-md mx-auto w-full">
        {/* 天意身份 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
        >
          <GuCard variant="gold" className="p-5">
            <h3 className="title-serif text-sm text-[var(--xian-gold)] tracking-wider mb-3 pb-2 border-b border-[var(--xian-line)] flex items-center gap-2">
              <span className="w-1.5 h-1.5 bg-[var(--xian-gold)] animate-breathe" />
              天意
            </h3>
            <p className="font-mono text-[11px] text-[var(--xian-gold)]/90 leading-loose">
              {TIAN_YI_DING_YI}
            </p>
          </GuCard>
        </motion.div>

        {/* 天意权限 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
        >
          <GuCard className="p-4">
            <h3 className="title-serif text-sm text-[var(--xian-gold)] tracking-wider mb-3 pb-2 border-b border-[var(--xian-line)]">
              天意权限（只读）
            </h3>
            <div className="space-y-2 mb-3">
              {TIAN_YI_QUAN_XIAN_QING_DAN.map((quanXian) => (
                <div
                  key={quanXian.key}
                  className="flex items-center justify-between"
                >
                  <span className="font-mono text-[11px] text-[var(--xian-muted)]">
                    {quanXian.mingCheng}
                  </span>
                  <span className="font-mono text-[10px] text-[var(--xian-primary)]">
                    可查看
                  </span>
                </div>
              ))}
            </div>
            <div className="pt-3 border-t border-[var(--xian-line)]">
              <div className="font-mono text-[10px] text-[var(--xian-muted)] mb-2">
                天意不可执行：
              </div>
              <div className="flex flex-wrap gap-1.5">
                {TIAN_YI_JIN_ZHI_CAO_ZUO.map((caoZuo) => (
                  <span
                    key={caoZuo}
                    className="px-2 py-0.5 border border-[var(--xian-danger)]/40 font-mono text-[10px] text-[var(--xian-danger)]/80"
                  >
                    {caoZuo}
                  </span>
                ))}
              </div>
            </div>
          </GuCard>
        </motion.div>

        {/* 术语边界 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.3 }}
        >
          <GuCard className="p-4">
            <h3 className="title-serif text-sm text-[var(--xian-gold)] tracking-wider mb-3 pb-2 border-b border-[var(--xian-line)]">
              天意 · 天道
            </h3>
            <div className="space-y-3">
              <div>
                <div className="font-mono text-[11px] text-[var(--xian-gold)] mb-1">
                  天意
                </div>
                <p className="font-mono text-[10px] text-[var(--xian-muted)] leading-relaxed">
                  指仙网的创建者，不具形体，不涉五域纷争。凡仙网所及，皆为天意目光所及。
                </p>
              </div>
              <div className="pt-2 border-t border-[var(--xian-line)]">
                <div className="font-mono text-[11px] text-[var(--xian-primary)] mb-1">
                  天道
                </div>
                <p className="font-mono text-[10px] text-[var(--xian-muted)] leading-relaxed">
                  指《蛊真人》世界的客观法则与任务体系：天道封锁、天道敕令、天道法则、
                  天道裂痕、天道昭昭、天道不容二主、天道愿力。此七者皆为原著术语，不可改易。
                </p>
              </div>
            </div>
          </GuCard>
        </motion.div>

        {/* 供奉档位与收入映射 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.4 }}
        >
          <GuCard className="p-4">
            <h3 className="title-serif text-sm text-[var(--xian-gold)] tracking-wider mb-3 pb-2 border-b border-[var(--xian-line)]">
              供奉档位与收入
            </h3>
            <div className="flex items-center justify-between px-1 pb-2 mb-2 border-b border-[var(--xian-line)]/60">
              <span className="font-mono text-[10px] text-[var(--xian-muted)]">
                金额
              </span>
              <span className="font-mono text-[10px] text-[var(--xian-muted)]">
                手续费 / 实际到账
              </span>
            </div>
            <div className="space-y-1.5">
              {xiangHuoDangWeiList.map((dangWei) => (
                <div
                  key={dangWei.key}
                  className="flex items-center justify-between"
                >
                  <span className="font-mono text-[11px] text-[var(--xian-gold)]">
                    ¥{dangWei.jinE}
                  </span>
                  <span className="font-mono text-[10px] text-[var(--xian-muted)]">
                    ¥{jiSuanShouXuFei(dangWei.jinE).toFixed(2)} / ¥
                    {jiSuanShiJiDaoZhang(dangWei.jinE).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
            <p className="font-mono text-[10px] text-[var(--xian-muted)]/60 mt-3 pt-3 border-t border-[var(--xian-line)] leading-relaxed">
              支付网关手续费率 {(XIANG_HUO_SHOU_XU_FEI_LV * 100).toFixed(1)}%。
              前端显示价格均为整数人民币。
            </p>
          </GuCard>
        </motion.div>
      </div>

      {/* 底部导航栏 */}
      <DiBuDaoHang />
    </div>
  );
}
