"use client";
// 注：本页虽无 hooks，但 framer-motion 动效组件无法被 RSC 直接渲染（其入口未标 'use client'），
// 故保持客户端组件。渲染优化已由选择器订阅 + 动态导入承担。
import { motion } from "framer-motion";
import Link from "next/link";
import WarningBanner from "@/components/WarningBanner";
import GuCard from "@/components/GuCard";
import DiBuDaoHang from "@/components/DiBuDaoHang";
import { zunZheList } from "@/data/mock";
import type { ZunZhe } from "@/types";
import { CHENG_ZUN_SI_TIAO_JIAN, WU_SHANG_DA_ZONG_SHI_DING_YI } from "@/types/zunZhe";
import { zunZheLuJing } from "@/constants/gongKaiLuJing";

/**
 * 九转尊者名录页
 * 十位尊者，两道争锋
 * 严格遵循《蛊真人》原著设定
 */

// ========== 尊者卡片组件 ==========
function ZunZheCard({ zunZhe, index }: { zunZhe: ZunZhe; index: number }) {
  const isXianZun = zunZhe.leiXing === "仙尊";
  const themeColor = isXianZun ? "var(--xian-gold)" : "var(--xian-danger)";
  const themeFaint = isXianZun ? "rgba(197, 160, 89, 0.1)" : "rgba(255, 51, 51, 0.1)";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.3 + index * 0.08 }}
    >
      <GuCard
        variant={isXianZun ? "gold" : "blood"}
        glow={true}
        className="p-5 relative overflow-hidden"
      >
        {/* 背景微光 */}
        <div
          className="absolute inset-0 pointer-events-none opacity-40"
          style={{
            background: `radial-gradient(ellipse at top right, ${themeFaint} 0%, transparent 60%)`,
          }}
        />

        {/* 顶部：名号 + 类型徽章 + 流派寿命 */}
        <div className="relative flex flex-col sm:flex-row sm:items-start sm:justify-between mb-4">
          <div className="mb-3 sm:mb-0">
            {/* 尊者名号 */}
            <h2
              className="title-serif text-2xl sm:text-3xl tracking-widest mb-2"
              style={{
                color: themeColor,
                textShadow: `0 0 12px ${themeColor}40`,
              }}
            >
              {zunZhe.mingHao}
            </h2>
            {/* 类型徽章 */}
            <div
              className="inline-flex items-center px-2.5 py-0.5 border font-mono text-[10px] tracking-widest"
              style={{
                color: themeColor,
                borderColor: themeColor,
                backgroundColor: themeFaint,
              }}
            >
              {zunZhe.leiXing}
            </div>
          </div>

          {/* 右上：流派 + 寿命 + 时代 */}
          <div className="text-right space-y-1">
            <div className="font-mono text-xs text-[var(--xian-primary)] tracking-wider">
              {zunZhe.zhuXiuLiuPai}
            </div>
            <div className="font-mono text-[11px] text-[var(--xian-muted)] tracking-wider">
              寿 {zunZhe.shouMing.toLocaleString()} 岁余
            </div>
            <div className="font-mono text-[10px] text-[var(--xian-muted)]/60 tracking-wider">
              {zunZhe.shiDai}
            </div>
          </div>
        </div>

        {/* 分隔线 */}
        <div
          className="relative h-px mb-4"
          style={{
            background: `linear-gradient(to right, transparent, ${themeColor}40, transparent)`,
          }}
        />

        {/* 中部：九转仙蛊 + 开创流派 */}
        <div className="relative grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
          {/* 九转仙蛊 */}
          <div>
            <h4
              className="font-mono text-[10px] tracking-[0.2em] mb-2"
              style={{ color: themeColor }}
            >
              ◇ 九转仙蛊
            </h4>
            <div className="flex flex-wrap gap-1.5">
              {zunZhe.jiuZhuanXianGu.map((gu, i) => (
                <span
                  key={i}
                  className="px-2 py-0.5 border font-mono text-[10px]"
                  style={{
                    color: "var(--xian-gold)",
                    borderColor: "rgba(197, 160, 89, 0.4)",
                    backgroundColor: "rgba(197, 160, 89, 0.08)",
                  }}
                >
                  {gu}
                </span>
              ))}
            </div>
          </div>

          {/* 开创流派 */}
          <div>
            <h4
              className="font-mono text-[10px] tracking-[0.2em] mb-2"
              style={{ color: themeColor }}
            >
              ◇ 开创流派
            </h4>
            <div className="flex flex-wrap gap-1.5">
              {zunZhe.kaiChuangLiuPai.length > 0 ? (
                zunZhe.kaiChuangLiuPai.map((lp, i) => (
                  <span
                    key={i}
                    className="px-2 py-0.5 border border-[var(--xian-line)] font-mono text-[10px] text-[var(--xian-primary)]"
                  >
                    {lp}
                  </span>
                ))
              ) : (
                <span className="font-mono text-[10px] text-[var(--xian-muted)]/60">
                  无
                </span>
              )}
            </div>
          </div>
        </div>

        {/* 下部：主要事迹 */}
        <div className="relative mb-4">
          <h4
            className="font-mono text-[10px] tracking-[0.2em] mb-2"
            style={{ color: themeColor }}
          >
            ◇ 主要事迹
          </h4>
          <ul className="space-y-1.5">
            {zunZhe.zhuYaoShiJi.map((shiJi, i) => (
              <li
                key={i}
                className="flex items-start gap-2 font-mono text-[11px] text-[var(--xian-primary)] leading-relaxed"
              >
                <span
                  className="flex-shrink-0 mt-0.5 text-[8px]"
                  style={{ color: themeColor }}
                >
                  ▸
                </span>
                <span>{shiJi}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* 底部：遗留传承 */}
        <div className="relative pt-3 border-t border-[var(--xian-line)]/60">
          <h4
            className="font-mono text-[10px] tracking-[0.2em] mb-2"
            style={{ color: themeColor }}
          >
            ◇ 遗留传承
          </h4>
          <div className="flex flex-wrap gap-1.5">
            {zunZhe.yiLiu.map((yl, i) => (
              <span
                key={i}
                className="px-2 py-0.5 font-mono text-[10px] text-[var(--xian-muted)] bg-[var(--xian-base)]/60 border border-[var(--xian-line)]"
              >
                {yl}
              </span>
            ))}
          </div>
        </div>
      </GuCard>
    </motion.div>
  );
}

// ========== 成尊四条件卡片 ==========
function TiaoJianCard({
  tiaoJian,
  index,
}: {
  tiaoJian: (typeof CHENG_ZUN_SI_TIAO_JIAN)[number];
  index: number;
}) {
  const chineseNums = ["一", "二", "三", "四"];

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.25 + index * 0.1 }}
    >
      <GuCard variant="gold" className="p-4 h-full relative overflow-hidden">
        {/* 金色微光背景 */}
        <div className="absolute inset-0 radial-glow-gold opacity-60 pointer-events-none" />

        <div className="relative">
          {/* 序号 */}
          <div className="mb-3">
            <span
              className="title-serif text-4xl"
              style={{
                color: "var(--xian-gold)",
                textShadow: "0 0 8px rgba(197, 160, 89, 0.4)",
                lineHeight: 1,
              }}
            >
              {chineseNums[index]}
            </span>
          </div>

          {/* 标题 */}
          <h3
            className="title-serif text-lg tracking-wider mb-2"
            style={{ color: "var(--xian-gold)" }}
          >
            {tiaoJian.tiMu}
          </h3>

          {/* 内容描述 */}
          <p className="font-mono text-[11px] text-[var(--xian-primary)] leading-relaxed">
            {tiaoJian.neiRong}
          </p>
        </div>
      </GuCard>
    </motion.div>
  );
}

// ========== 主页面 ==========
export default function ZunZheLuPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--xian-base)] pb-20">
      {/* 1. 顶部金色警告横幅 */}
      <WarningBanner variant="gold" />

      {/* 2. 页面标题区 */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
        className="px-4 pt-5 pb-4 border-b border-[var(--xian-line)] text-center"
      >
        <div className="max-w-4xl mx-auto">
          <h1
            className="title-serif text-3xl sm:text-4xl tracking-[0.3em] mb-2"
            style={{
              color: "var(--xian-gold)",
              textShadow: "0 0 16px rgba(197, 160, 89, 0.4)",
            }}
          >
            九转尊者名录
          </h1>
          <p className="font-mono text-xs text-[var(--xian-muted)] tracking-[0.3em]">
            十位尊者，两道争锋
          </p>
        </div>
      </motion.div>

      {/* 3. 成尊四条件展示区 */}
      <motion.section
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.15 }}
        className="px-4 py-8 relative overflow-hidden"
      >
        {/* 金色渐变微光背景 */}
        <div className="absolute inset-0 radial-glow-gold pointer-events-none" />

        <div className="relative max-w-4xl mx-auto">
          {/* 区域标题 */}
          <motion.div
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
            className="text-center mb-6"
          >
            <h2
              className="title-serif text-2xl sm:text-3xl tracking-[0.25em] mb-2"
              style={{
                color: "var(--xian-gold)",
                textShadow: "0 0 12px rgba(197, 160, 89, 0.35)",
              }}
            >
              成尊四条件
            </h2>
            <div className="flex items-center justify-center gap-3">
              <div
                className="h-px w-12"
                style={{
                  background:
                    "linear-gradient(to right, transparent, var(--xian-gold))",
                }}
              />
              <span className="font-mono text-[10px] text-[var(--xian-gold)]/60 tracking-[0.2em]">
                缺一不可
              </span>
              <div
                className="h-px w-12"
                style={{
                  background:
                    "linear-gradient(to left, transparent, var(--xian-gold))",
                }}
              />
            </div>
          </motion.div>

          {/* 四个条件卡片 */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
            {CHENG_ZUN_SI_TIAO_JIAN.map((tiaoJian, index) => (
              <TiaoJianCard key={tiaoJian.tiMu} tiaoJian={tiaoJian} index={index} />
            ))}
          </div>

          {/* 无上大宗师定义说明 */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4, delay: 0.7 }}
            className="text-center"
          >
            <p className="font-mono text-[10px] text-[var(--xian-muted)] leading-relaxed max-w-2xl mx-auto px-2">
              {WU_SHANG_DA_ZONG_SHI_DING_YI}
            </p>
          </motion.div>
        </div>
      </motion.section>

      {/* 4. 尊者列表 */}
      <section className="px-4 py-6 flex-1">
        <div className="max-w-4xl mx-auto">
          {/* 列表标题 */}
          <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3, delay: 0.25 }}
            className="flex items-center gap-3 mb-5"
          >
            <span
              className="title-serif text-lg tracking-widest"
              style={{ color: "var(--xian-gold)" }}
            >
              尊者列传
            </span>
            <div className="flex-1 h-px bg-gradient-to-r from-[var(--xian-gold)]/30 to-transparent" />
            <span className="font-mono text-[10px] text-[var(--xian-muted)] tracking-wider">
              共 {zunZheList.length} 位
            </span>
          </motion.div>

          {/* 尊者卡片列表 */}
          <div className="space-y-4">
            {zunZheList.map((zunZhe, index) => (
              <Link
                key={zunZhe.id}
                href={zunZheLuJing(zunZhe.id)}
                className="block"
                aria-label={`查看${zunZhe.mingHao}尊者详情`}
              >
                <ZunZheCard zunZhe={zunZhe} index={index} />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 5. 底部导航栏 */}
      <DiBuDaoHang />
    </div>
  );
}
