"use client";

import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import GuCard from "@/components/GuCard";
import DiBuDaoHang from "@/components/DiBuDaoHang";
import WarningBanner from "@/components/WarningBanner";
import { wuYuList } from "@/data/mock";
import type { WuYu } from "@/types";
import { useXiuShiStore } from "@/store/useXiuShiStore";
import { fuDiList } from "@/data/mock/fuDiData";

/**
 * 五域总览页
 * 显示五域两天的大地图（中洲、南疆、北原、西漠、东海、白天、黑天）
 * 每个区域用不同的主题色标示
 * 福地遗民开局时只显示福地内部
 */

// ========== 区域卡片 ==========
function QuYuKaPian({
  yuShuJu,
  index,
}: {
  yuShuJu: WuYu;
  index: number;
}) {
  const router = useRouter();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.1 + index * 0.08 }}
    >
      <GuCard
        className="p-4 cursor-pointer hover:scale-[1.02] transition-transform"
        variant={yuShuJu.cardVariant}
        onClick={() => router.push(`/wu-yu/${yuShuJu.mingCheng}`)}
      >
        {/* 区域名称 */}
        <div className="flex items-center justify-between mb-2">
          <h3
            className="title-serif text-xl tracking-widest"
            style={{ color: yuShuJu.zhuTiSe }}
          >
            {yuShuJu.mingCheng}
          </h3>
          <span
            className="font-mono text-[10px] px-1.5 py-0.5 border"
            style={{
              color: yuShuJu.zhuTiSe,
              borderColor: yuShuJu.zhuTiSe + "60",
            }}
          >
            {yuShuJu.daLei}
          </span>
        </div>

        {/* 界壁名称 */}
        <div className="mb-2">
          <span className="font-mono text-[10px] text-[var(--xian-muted)] tracking-wider">
            {yuShuJu.jieBiMingCheng}
          </span>
        </div>

        {/* 界壁特性 */}
        <p className="font-mono text-[11px] text-[var(--xian-muted)] leading-relaxed mb-3">
          {yuShuJu.jieBiTeXing}
        </p>

        {/* 主要势力 */}
        <div className="flex flex-wrap gap-1">
          {yuShuJu.zhuYaoShiLi.map((shiLi, i) => (
            <span
              key={i}
              className="font-mono text-[9px] px-1.5 py-0.5 border border-[var(--xian-line)] text-[var(--xian-muted)]"
            >
              {shiLi}
            </span>
          ))}
        </div>

        {/* 进入箭头 */}
        <div className="mt-3 flex justify-end">
          <span
            className="font-mono text-[10px]"
            style={{ color: yuShuJu.zhuTiSe }}
          >
            进入探索 →
          </span>
        </div>
      </GuCard>
    </motion.div>
  );
}

// ========== 福地遗民认知隔绝提示 ==========
function RenZhiGeJueTiShi({
  fuDiMingCheng,
}: {
  fuDiMingCheng: string;
}) {
  const router = useRouter();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="mb-4"
    >
      <GuCard variant="blood" glow className="p-5">
        {/* 标题 */}
        <div className="flex items-center gap-2 mb-3">
          <span className="text-lg text-[var(--xian-danger)] animate-breathe">
            ◈
          </span>
          <h2 className="title-serif text-lg text-[var(--xian-danger)] tracking-widest">
            认 知 隔 绝
          </h2>
        </div>

        <p className="font-mono text-xs text-[var(--xian-primary)]/80 leading-relaxed mb-4">
          汝乃 {fuDiMingCheng} 遗民，生于福地、长于福地。
          外界五域两天的广阔天地，对汝而言只是虚无缥缈的传说。
        </p>

        {/* 解锁条件 */}
        <div className="space-y-2 mb-4">
          <div className="flex items-start gap-2">
            <span className="text-[var(--xian-gold)] text-xs mt-0.5">◇</span>
            <p className="font-mono text-[11px] text-[var(--xian-muted)] leading-relaxed">
              <span className="text-[var(--xian-gold)]">界壁裂缝</span>
              ：福地界壁出现裂隙，可窥见外界一角。
            </p>
          </div>
          <div className="flex items-start gap-2">
            <span className="text-[var(--xian-gold)] text-xs mt-0.5">◇</span>
            <p className="font-mono text-[11px] text-[var(--xian-muted)] leading-relaxed">
              <span className="text-[var(--xian-gold)]">外敌入侵</span>
              ：外界蛊仙闯入福地，带来外界的消息。
            </p>
          </div>
          <div className="flex items-start gap-2">
            <span className="text-[var(--xian-gold)] text-xs mt-0.5">◇</span>
            <p className="font-mono text-[11px] text-[var(--xian-muted)] leading-relaxed">
              <span className="text-[var(--xian-gold)]">传承印记</span>
              ：获得先祖传承，其中记载着外界的秘密。
            </p>
          </div>
        </div>

        <div className="border-t border-[var(--xian-line)]/50 pt-3">
          <p className="font-mono text-[10px] text-[var(--xian-muted)] tracking-wider mb-2">
            当 前 认 知 范 围
          </p>
          <button
            onClick={() => router.push(`/fu-di/${fuDiMingCheng}`)}
            className="w-full py-2 text-center border border-[var(--xian-primary)] text-[var(--xian-primary)] font-mono text-xs tracking-wider hover:bg-[var(--xian-primary)]/10 transition-colors"
          >
            {fuDiMingCheng} · 福地内部
          </button>
        </div>
      </GuCard>
    </motion.div>
  );
}

// ========== 福地内部地图（福地遗民开局） ==========
function FuDiNeiBuDiTu({ fuDiMingCheng }: { fuDiMingCheng: string }) {
  const router = useRouter();
  const fuDi = fuDiList.find((f) => f.mingCheng === fuDiMingCheng);

  if (!fuDi) {
    return (
      <div className="text-center py-8">
        <p className="font-mono text-xs text-[var(--xian-muted)]">
          福地数据缺失
        </p>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.2 }}
    >
      <GuCard variant="green" className="p-4">
        <h3 className="title-serif text-lg text-[var(--xian-primary)] tracking-widest mb-3 flex items-center gap-2">
          <span className="w-1.5 h-1.5 bg-[var(--xian-primary)] animate-breathe" />
          {fuDi.mingCheng}
        </h3>

        <div className="space-y-2 mb-4">
          <div className="flex justify-between">
            <span className="font-mono text-[11px] text-[var(--xian-muted)]">
              等级
            </span>
            <span className="font-mono text-[11px] text-[var(--xian-gold)]">
              {fuDi.dengJi}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="font-mono text-[11px] text-[var(--xian-muted)]">
              面积
            </span>
            <span className="font-mono text-[11px] text-[var(--xian-primary)]">
              {fuDi.mianJi} 亩
            </span>
          </div>
          <div className="flex justify-between">
            <span className="font-mono text-[11px] text-[var(--xian-muted)]">
              时间流速
            </span>
            <span className="font-mono text-[11px] text-[var(--xian-primary)]">
              {fuDi.shiJianLiuSuBi}
            </span>
          </div>
        </div>

        <p className="font-mono text-[11px] text-[var(--xian-muted)] leading-relaxed mb-3">
          {fuDi.miaoShu}
        </p>

        {/* 特产资源 */}
        <div className="mb-4">
          <p className="font-mono text-[10px] text-[var(--xian-gold)] tracking-wider mb-2">
            ◇ 特 产 资 源
          </p>
          <div className="flex flex-wrap gap-1">
            {fuDi.teChanZiYuan.map((ziYuan, i) => (
              <span
                key={i}
                className="font-mono text-[10px] px-1.5 py-0.5 border border-[var(--xian-gold)]/40 text-[var(--xian-gold)]/80"
              >
                {ziYuan}
              </span>
            ))}
          </div>
        </div>

        <button
          onClick={() => router.push(`/fu-di/${fuDi.mingCheng}`)}
          className="w-full py-2 border border-[var(--xian-primary)] text-[var(--xian-primary)] font-mono text-xs tracking-wider hover:bg-[var(--xian-primary)]/10 transition-colors"
        >
          进入福地 →
        </button>
      </GuCard>
    </motion.div>
  );
}

// ========== 主页面 ==========
export default function WuYuZongLanPage() {
  const fuDiYiMin = useXiuShiStore((s) => s.fuDiYiMin);
  const fuDiMingCheng = useXiuShiStore((s) => s.fuDiMingCheng);

  // 按大类分组
  const wuYu = wuYuList.filter((y) => y.daLei === "五域");
  const liangTian = wuYuList.filter((y) => y.daLei === "两天");

  return (
    <div className="min-h-screen flex flex-col bg-[var(--xian-base)] pb-20">
      {/* 顶部滚动警告横幅 */}
      <WarningBanner variant="gold" />

      {/* 页面标题 */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="px-4 py-4 border-b border-[var(--xian-line)]"
      >
        <h1 className="title-serif text-3xl text-center tracking-[0.3em] text-[var(--xian-gold)]">
          五 域 两 天
        </h1>
        <p className="font-mono text-[11px] text-center text-[var(--xian-muted)] mt-2 tracking-wider">
          天圆地方，界壁相隔；七域分立，各有乾坤
        </p>
      </motion.div>

      {/* 主内容区 */}
      <div className="flex-1 px-4 py-4 space-y-4 max-w-md mx-auto w-full">
        {/* 福地遗民：认知隔绝提示 */}
        {fuDiYiMin && <RenZhiGeJueTiShi fuDiMingCheng={fuDiMingCheng} />}

        {/* 福地遗民只显示福地内部 */}
        {fuDiYiMin ? (
          <FuDiNeiBuDiTu fuDiMingCheng={fuDiMingCheng} />
        ) : (
          <>
            {/* 五域区块 */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3, delay: 0.1 }}
            >
              <div className="flex items-center gap-2 mb-3">
                <span className="w-1 h-4 bg-[var(--xian-gold)]" />
                <h2 className="title-serif text-base text-[var(--xian-gold)] tracking-widest">
                  五 域
                </h2>
                <div className="flex-1 h-px bg-[var(--xian-line)]" />
                <span className="font-mono text-[10px] text-[var(--xian-muted)]">
                  {wuYu.length} 域
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3">
                {wuYu.map((yu, index) => (
                  <QuYuKaPian key={yu.mingCheng} yuShuJu={yu} index={index} />
                ))}
              </div>
            </motion.div>

            {/* 两天区块 */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3, delay: 0.5 }}
            >
              <div className="flex items-center gap-2 mb-3">
                <span className="w-1 h-4 bg-[#A855F7]" />
                <h2 className="title-serif text-base tracking-widest" style={{ color: "#A855F7" }}>
                  两 天
                </h2>
                <div className="flex-1 h-px bg-[var(--xian-line)]" />
                <span className="font-mono text-[10px] text-[var(--xian-muted)]">
                  {liangTian.length} 天
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {liangTian.map((yu, index) => (
                  <QuYuKaPian
                    key={yu.mingCheng}
                    yuShuJu={yu}
                    index={index + wuYu.length}
                  />
                ))}
              </div>
            </motion.div>

            {/* 探索提示 */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.7 }}
            >
              <GuCard className="p-3">
                <div className="flex items-center gap-2">
                  <span className="text-[var(--xian-muted)] text-sm">◎</span>
                  <p className="font-mono text-[11px] text-[var(--xian-muted)] leading-relaxed">
                    界壁压制随修为递增，跨域而行需谨慎。六转以上蛊仙慎入他域。
                  </p>
                </div>
              </GuCard>
            </motion.div>
          </>
        )}
      </div>

      {/* 底部导航栏 */}
      <DiBuDaoHang />
    </div>
  );
}
