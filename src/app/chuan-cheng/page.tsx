"use client";

import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import WarningBanner from "@/components/WarningBanner";
import GuCard from "@/components/GuCard";
import DiBuDaoHang from "@/components/DiBuDaoHang";
import { chuanChengList } from "@/data/mock";
import type { LiLiangChuanCheng, ChuanChengZhenYing } from "@/types";

/**
 * 传承秘境列表页
 * 力量传承与遗藏探索系统
 * 严格遵循《蛊真人》原著设定与仙网中枢视觉规范
 */

// ========== 筛选选项 ==========
const ZHEN_YING_OPTIONS = [
  { key: "all", label: "全部" },
  { key: "正道", label: "正道传承" },
  { key: "魔道", label: "魔道传承" },
];

const LAI_YUAN_OPTIONS = [
  { key: "all", label: "全部" },
  { key: "主动设立", label: "主动设立" },
  { key: "死后遗留", label: "死后遗留" },
];

const JING_JIE_OPTIONS = [
  { key: "all", label: "全部" },
  { key: "fan", label: "凡境传承" },
  { key: "xian", label: "仙境传承" },
];

// ========== 境界判断：凡境 / 仙境 ==========
function getJingJieLevel(xiuWei: string): "fan" | "xian" {
  // 六转及以上为仙境，五转及以下为凡境
  if (xiuWei.includes("六转") || xiuWei.includes("七转") ||
      xiuWei.includes("八转") || xiuWei.includes("九转")) {
    return "xian";
  }
  return "fan";
}

// ========== 传承卡片组件 ==========
function ChuanChengCard({ chuanCheng, index }: { chuanCheng: LiLiangChuanCheng; index: number }) {
  const router = useRouter();
  const isZhengDao = chuanCheng.zhenYing === "正道";
  const zhenYingColor = isZhengDao ? "var(--xian-gold)" : "var(--xian-danger)";
  const cardVariant = isZhengDao ? "gold" : "blood";

  // 破解状态（模拟：花酒行者传承已破解）
  const isPoJie = chuanCheng.id === "hua-jiu-xing-zhe";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
    >
      <GuCard
        variant={cardVariant}
        glow={true}
        className="p-4 h-full cursor-pointer hover:scale-[1.02] transition-transform"
        onClick={() => router.push(`/chuan-cheng/${chuanCheng.id}`)}
      >
        {/* 顶部：阵营标签 */}
        <div className="flex items-start justify-between mb-3">
          <span
            className="px-2 py-0.5 border font-mono text-[10px] tracking-wider"
            style={{
              color: zhenYingColor,
              borderColor: zhenYingColor,
              backgroundColor: `${zhenYingColor}15`,
            }}
          >
            {chuanCheng.zhenYing}
          </span>
          <span
            className={`font-mono text-[10px] ${isPoJie ? "text-[var(--xian-muted)]" : "text-[var(--xian-primary)]"}`}
          >
            {isPoJie ? "已破解" : "未破解"}
          </span>
        </div>

        {/* 传承名称 */}
        <h3
          className="title-serif text-xl mb-3 leading-snug tracking-wide"
          style={{ color: zhenYingColor }}
        >
          {chuanCheng.mingCheng}
        </h3>

        {chuanCheng.xianZhiShenFen && (
          <div className="mb-3 inline-block px-2 py-0.5 border border-[var(--xian-danger)]/50 bg-[var(--xian-danger)]/10">
            <span className="font-mono text-[10px] text-[var(--xian-danger)] tracking-wider">
              限 · {chuanCheng.xianZhiShenFen}
            </span>
          </div>
        )}

        {/* 信息列表 */}
        <div className="space-y-1.5 mb-3">
          <div className="flex items-center gap-2">
            <span className="font-mono text-[10px] text-[var(--xian-muted)] w-12 flex-shrink-0">
              设立者
            </span>
            <span className="font-mono text-[11px] text-[var(--xian-primary)]/80">
              {chuanCheng.sheLiZhe}
              <span className="text-[var(--xian-gold)] ml-1">·{chuanCheng.xiuWei}</span>
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-[10px] text-[var(--xian-muted)] w-12 flex-shrink-0">
              关卡数
            </span>
            <span className="font-mono text-[11px] text-[var(--xian-primary)]/80">
              {chuanCheng.guanKaShu} 关
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-[10px] text-[var(--xian-muted)] w-12 flex-shrink-0">
              位置
            </span>
            <span className="font-mono text-[11px] text-[var(--xian-primary)]/80">
              {chuanCheng.weiZhi}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-[10px] text-[var(--xian-muted)] w-12 flex-shrink-0">
              来源
            </span>
            <span className="font-mono text-[11px] text-[var(--xian-primary)]/80">
              {chuanCheng.laiYuan}
            </span>
          </div>
        </div>

        {/* 底部：道途 */}
        <div className="pt-2 border-t border-[var(--xian-line)]/60">
          <span className="font-mono text-[10px] text-[var(--xian-muted)]">
            道途：<span style={{ color: zhenYingColor }}>{chuanCheng.daoTu}</span>
          </span>
        </div>
      </GuCard>
    </motion.div>
  );
}

// ========== 筛选栏组件 ==========
function ShaiXuanLan({
  zhenYing,
  setZhenYing,
  laiYuan,
  setLaiYuan,
  jingJie,
  setJingJie,
}: {
  zhenYing: string;
  setZhenYing: (v: string) => void;
  laiYuan: string;
  setLaiYuan: (v: string) => void;
  jingJie: string;
  setJingJie: (v: string) => void;
}) {
  const renderFilterTabs = (
    options: { key: string; label: string }[],
    value: string,
    onChange: (v: string) => void,
    activeColor: string
  ) => (
    <div className="flex gap-1 overflow-x-auto pb-1 scrollbar-hide">
      {options.map((opt) => {
        const active = value === opt.key;
        return (
          <button
            key={opt.key}
            onClick={() => onChange(opt.key)}
            className={`
              flex-shrink-0 px-2.5 py-1 font-mono text-[10px] tracking-wider
              transition-all duration-200
              border
            `}
            style={{
              borderColor: active ? activeColor : "var(--xian-line)",
              color: active ? activeColor : "var(--xian-muted)",
              backgroundColor: active ? `${activeColor}15` : "transparent",
            }}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.2 }}
      className="space-y-2"
    >
      {/* 阵营筛选 */}
      <div>
        <span className="font-mono text-[10px] text-[var(--xian-muted)] mb-1 block tracking-wider">
          阵营
        </span>
        {renderFilterTabs(ZHEN_YING_OPTIONS, zhenYing, setZhenYing, "var(--xian-gold)")}
      </div>

      {/* 来源筛选 */}
      <div>
        <span className="font-mono text-[10px] text-[var(--xian-muted)] mb-1 block tracking-wider">
          来源
        </span>
        {renderFilterTabs(LAI_YUAN_OPTIONS, laiYuan, setLaiYuan, "var(--xian-primary)")}
      </div>

      {/* 境界筛选 */}
      <div>
        <span className="font-mono text-[10px] text-[var(--xian-muted)] mb-1 block tracking-wider">
          境界
        </span>
        {renderFilterTabs(JING_JIE_OPTIONS, jingJie, setJingJie, "var(--xian-gold)")}
      </div>
    </motion.div>
  );
}

// ========== 主页面 ==========
export default function ChuanChengListPage() {
  const [zhenYing, setZhenYing] = useState<string>("all");
  const [laiYuan, setLaiYuan] = useState<string>("all");
  const [jingJie, setJingJie] = useState<string>("all");

  // 筛选逻辑
  const filteredList = useMemo(() => {
    return chuanChengList.filter((item) => {
      // 阵营筛选
      if (zhenYing !== "all" && item.zhenYing !== zhenYing) return false;
      // 来源筛选
      if (laiYuan !== "all" && item.laiYuan !== laiYuan) return false;
      // 境界筛选
      if (jingJie !== "all" && getJingJieLevel(item.xiuWei) !== jingJie) return false;
      return true;
    });
  }, [zhenYing, laiYuan, jingJie]);

  return (
    <div className="min-h-screen flex flex-col bg-[var(--xian-base)] pb-20">
      {/* 1. 顶部金色警告横幅 */}
      <WarningBanner variant="gold" />

      {/* 2. 页面标题区 */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
        className="px-4 pt-4 pb-3 border-b border-[var(--xian-line)]"
      >
        <h1 className="title-serif text-2xl text-[var(--xian-gold)] tracking-widest mb-1">
          传承秘境
        </h1>
        <p className="font-mono text-xs text-[var(--xian-muted)] tracking-[0.2em]">
          前人遗泽，后世寻踪
        </p>
      </motion.div>

      {/* 主内容区 */}
      <div className="flex-1 px-4 py-4 space-y-4 max-w-md mx-auto w-full">
        {/* 3. 说明区：力量传承 vs 遗藏 */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.15 }}
          className="grid grid-cols-2 gap-3"
        >
          {/* 力量传承卡片 */}
          <GuCard variant="gold" className="p-3">
            <h3 className="title-serif text-sm text-[var(--xian-gold)] mb-2 tracking-wider text-center">
              力量传承
            </h3>
            <p className="font-mono text-[10px] text-[var(--xian-muted)] leading-relaxed">
              蛊师将死之前，主动设下关卡，考验后来之人。通过考验者获得好处，通过最终考验者获得完整传承。
              <span className="text-[var(--xian-gold)]/80">这是一个动态的选拔过程。</span>
            </p>
          </GuCard>

          {/* 遗藏卡片 */}
          <GuCard variant="blood" className="p-3">
            <h3 className="title-serif text-sm text-[var(--xian-danger)] mb-2 tracking-wider text-center">
              遗&nbsp;&nbsp;藏
            </h3>
            <p className="font-mono text-[10px] text-[var(--xian-muted)] leading-relaxed">
              蛊师死后遗留之物的直接继承。发现遗藏者，往往一下子就得到了尸体上所有的东西。
              <span className="text-[var(--xian-danger)]/80">这是一个静态的发现过程。</span>
            </p>
          </GuCard>
        </motion.div>

        {/* 4. 筛选栏 */}
        <ShaiXuanLan
          zhenYing={zhenYing}
          setZhenYing={setZhenYing}
          laiYuan={laiYuan}
          setLaiYuan={setLaiYuan}
          jingJie={jingJie}
          setJingJie={setJingJie}
        />

        {/* 结果统计 */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3, delay: 0.25 }}
          className="flex items-center justify-between"
        >
          <span className="font-mono text-[11px] text-[var(--xian-muted)]">
            共 <span className="text-[var(--xian-gold)]">{filteredList.length}</span> 处传承
          </span>
          <span className="font-mono text-[10px] text-[var(--xian-muted)]/60">
            按风险等级排序
          </span>
        </motion.div>

        {/* 5. 传承卡片网格（2列） */}
        <div className="grid grid-cols-2 gap-3">
          {filteredList.length > 0 ? (
            filteredList.map((chuanCheng, index) => (
              <ChuanChengCard
                key={chuanCheng.id}
                chuanCheng={chuanCheng}
                index={index}
              />
            ))
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3, delay: 0.3 }}
              className="col-span-2 py-16 text-center"
            >
              <div className="text-3xl text-[var(--xian-line)] mb-3">◈</div>
              <p className="font-mono text-sm text-[var(--xian-muted)] tracking-wider">
                暂无符合条件的传承
              </p>
            </motion.div>
          )}
        </div>
      </div>

      {/* 6. 底部导航栏 */}
      <DiBuDaoHang />
    </div>
  );
}
