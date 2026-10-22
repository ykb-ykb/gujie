"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import WarningBanner from "@/components/WarningBanner";
import GuCard from "@/components/GuCard";
import DiBuDaoHang from "@/components/DiBuDaoHang";
import SouSuoLan, { TIAN_DAO_MANG_MANG_WU_JIE_GUO } from "@/components/SouSuoLan";
import { useXiuShiStore } from "@/store/useXiuShiStore";
import {
  SHENG_WANG_YU_ZHI,
  getShengWangZhuangTai,
  getShengWangYanSe,
} from "@/types";
import { getShiLiByMingCheng, getDiDuiShiLiId, shiLiList } from "@/data/mock";

/**
 * 恩怨录页
 * 江湖恩怨，一笔一账
 * 展示声望值、仇恨对象与友好对象
 */

// ========== 声望总览卡片 ==========
function ShengWangZongLan() {
  const xiuShi = useXiuShiStore((s) => s.xiuShi);
  const shengWangZhi = xiuShi.shengWangZhi;
  const zhuangTai = getShengWangZhuangTai(shengWangZhi);
  const yanSe = getShengWangYanSe(shengWangZhi);

  // 声望进度条百分比（-100 到 +100 映射到 0% 到 100%）
  const jinDuBaiFenBi = ((shengWangZhi + 100) / 200) * 100;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.1 }}
    >
      <GuCard className="p-5">
        {/* 标题 */}
        <div className="flex items-center justify-between mb-4">
          <h3 className="title-serif text-sm text-[var(--xian-primary)] tracking-wider flex items-center gap-2">
            <span className="w-1.5 h-1.5 bg-[var(--xian-primary)] animate-breathe" />
            声望总览
          </h3>
          <span className="font-mono text-[10px] text-[var(--xian-muted)]">
            天庭评级
          </span>
        </div>

        {/* 当前声望值（大数字） */}
        <div className="text-center mb-4">
          <div
            className="title-serif text-6xl font-bold tracking-wider"
            style={{ color: yanSe }}
          >
            {shengWangZhi > 0 ? `+${shengWangZhi}` : shengWangZhi}
          </div>
          <div
            className="font-mono text-xs mt-2"
            style={{ color: yanSe }}
          >
            {zhuangTai}
          </div>
        </div>

        {/* 声望进度条 */}
        <div className="mb-2">
          <div className="flex items-center justify-between mb-1.5">
            <span className="font-mono text-[10px] text-[var(--xian-danger)]">
              -100
            </span>
            <span className="font-mono text-[10px] text-[var(--xian-muted)]">
              声望值
            </span>
            <span className="font-mono text-[10px] text-[var(--xian-primary)]">
              +100
            </span>
          </div>
          <div className="relative w-full h-3 bg-[var(--xian-line)] skew-progress overflow-hidden">
            {/* 0 刻度线 */}
            <div
              className="absolute top-0 bottom-0 w-px bg-[var(--xian-muted)] z-10"
              style={{ left: "50%" }}
            />
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${jinDuBaiFenBi}%` }}
              transition={{ duration: 1, delay: 0.3, ease: "easeOut" }}
              className="h-full"
              style={{ backgroundColor: yanSe }}
            />
          </div>
        </div>
      </GuCard>
    </motion.div>
  );
}

// ========== 声望阈值说明 ==========
function ShengWangYuZhiShuoMing() {
  const xiuShi = useXiuShiStore((s) => s.xiuShi);
  const shengWangZhi = xiuShi.shengWangZhi;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.2 }}
    >
      <GuCard className="p-4">
        <h3 className="title-serif text-sm text-[var(--xian-primary)] tracking-wider flex items-center gap-2 mb-3 pb-2 border-b border-[var(--xian-line)]">
          <span className="w-1.5 h-1.5 bg-[var(--xian-primary)]" />
          声望阈值
        </h3>

        <div className="space-y-2">
          {SHENG_WANG_YU_ZHI.map((yuZhi, index) => {
            const isActive =
              shengWangZhi >= yuZhi.min && shengWangZhi <= yuZhi.max;
            return (
              <div
                key={index}
                className={`
                  flex items-center justify-between py-1.5 px-2
                  ${isActive ? "bg-[var(--xian-line)]/50" : ""}
                `}
              >
                <div className="flex items-center gap-2">
                  <div
                    className="w-2 h-2"
                    style={{ backgroundColor: yuZhi.yanSe }}
                  />
                  <span
                    className="font-mono text-[10px]"
                    style={{ color: isActive ? yuZhi.yanSe : "var(--xian-muted)" }}
                  >
                    {yuZhi.min > 0 ? `+${yuZhi.min}` : yuZhi.min}
                    {" ~ "}
                    {yuZhi.max > 0 ? `+${yuZhi.max}` : yuZhi.max}
                  </span>
                </div>
                <span
                  className="font-mono text-[10px]"
                  style={{ color: isActive ? yuZhi.yanSe : "var(--xian-muted)" }}
                >
                  {yuZhi.zhuangTai}
                  {isActive && " ◀ 当前"}
                </span>
              </div>
            );
          })}
        </div>
      </GuCard>
    </motion.div>
  );
}

// ========== 仇恨对象列表 ==========
function ChouHenLieBiao({ souSuoCi }: { souSuoCi: string }) {
  const xiuShi = useXiuShiStore((s) => s.xiuShi);
  const ci = souSuoCi.trim().toLowerCase();
  const chouHenList = xiuShi.chouHenLieBiao.filter(
    (item) =>
      item.chouHenZhi < 0 &&
      (!ci ||
        item.daiHao.toLowerCase().includes(ci) ||
        item.liuPai.toLowerCase().includes(ci))
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.3 }}
    >
      <GuCard className="p-4" variant="blood">
        <h3 className="title-serif text-sm text-[var(--xian-danger)] tracking-wider flex items-center gap-2 mb-3 pb-2 border-b border-[var(--xian-line)]">
          <span className="w-1.5 h-1.5 bg-[var(--xian-danger)] animate-breathe" />
          仇恨录
        </h3>

        {chouHenList.length === 0 ? (
          <div className="py-8 text-center">
            <div className="text-2xl text-[var(--xian-muted)] mb-2">∅</div>
            <p className="font-mono text-xs text-[var(--xian-muted)]">
              {souSuoCi.trim() ? TIAN_DAO_MANG_MANG_WU_JIE_GUO : "暂无仇恨对象"}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {chouHenList.map((duiXiang, index) => (
              <div
                key={index}
                className="p-3 border border-[var(--xian-danger)]/30 bg-[var(--xian-danger)]/5 clip-card"
              >
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <div className="title-serif text-sm text-[var(--xian-danger)]">
                      {duiXiang.daiHao}
                    </div>
                    <div className="font-mono text-[10px] text-[var(--xian-muted)] mt-0.5">
                      {duiXiang.jingJie} · {duiXiang.liuPai}
                    </div>
                  </div>
                  <div className="title-serif text-xl text-[var(--xian-danger)] font-bold">
                    {duiXiang.chouHenZhi}
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-[var(--xian-danger)] text-xs">◎</span>
                  <span className="font-mono text-[10px] text-[var(--xian-muted)]">
                    最后出现：{duiXiang.zuiHouChuXianDiDian}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </GuCard>
    </motion.div>
  );
}

// ========== 阵营敌对势力（势力结缘系统联动）==========
function ZhenYingDiDui() {
  const xiuShi = useXiuShiStore((s) => s.xiuShi);
  const dangQianShiLi = getShiLiByMingCheng(xiuShi.suoShuShiLi);

  // 散修无阵营敌对
  if (!dangQianShiLi?.jieYuan || dangQianShiLi.jieYuan.zhenYing === "中立") {
    return null;
  }

  const diDuiIds = getDiDuiShiLiId(dangQianShiLi.id);
  const diDuiShiLi = shiLiList.filter((s) => diDuiIds.includes(s.id) && s.jieYuan);

  if (diDuiShiLi.length === 0) return null;

  const shiZhengDao = dangQianShiLi.jieYuan.zhenYing === "正道";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.3 }}
    >
      <GuCard className="p-4" variant="blood">
        <h3 className="title-serif text-sm text-[var(--xian-danger)] tracking-wider mb-4 pb-2 border-b border-[var(--xian-danger)]/30 flex items-center gap-2">
          <span className="w-1.5 h-1.5 bg-[var(--xian-danger)]" />
          阵营敌对
          <span className="ml-auto font-mono text-[10px] text-[var(--xian-danger)]/70">
            {diDuiShiLi.length} 股势力
          </span>
        </h3>

        <p className="font-mono text-[11px] text-[var(--xian-muted)] leading-relaxed mb-3">
          汝乃
          <span className="text-[var(--xian-gold)] mx-1">
            {dangQianShiLi.mingCheng}
          </span>
          {shiZhengDao ? "正道" : "魔道"}中人，以下势力与汝阵营对立，见面即敌。
        </p>

        <div className="space-y-2 max-h-48 overflow-y-auto">
          {diDuiShiLi.slice(0, 8).map((shiLi) => (
            <div
              key={shiLi.id}
              className="flex items-center justify-between py-1.5 px-2 border border-[var(--xian-danger)]/20 bg-[var(--xian-paper)]"
            >
              <span className="font-mono text-xs text-[var(--xian-ink)]">
                {shiLi.mingCheng}
              </span>
              <span className="font-mono text-[10px] text-[var(--xian-danger)]">
                红名敌对
              </span>
            </div>
          ))}
          {diDuiShiLi.length > 8 && (
            <p className="font-mono text-[10px] text-[var(--xian-muted)] text-center pt-1">
              等 {diDuiShiLi.length} 股势力
            </p>
          )}
        </div>
      </GuCard>
    </motion.div>
  );
}

// ========== 友好对象列表（恩德录） ==========
function EnDeLu({ souSuoCi }: { souSuoCi: string }) {
  const xiuShi = useXiuShiStore((s) => s.xiuShi);
  const ci = souSuoCi.trim().toLowerCase();
  const youHaoList = xiuShi.chouHenLieBiao.filter(
    (item) =>
      item.chouHenZhi > 0 &&
      (!ci ||
        item.daiHao.toLowerCase().includes(ci) ||
        item.liuPai.toLowerCase().includes(ci))
  );

  // 仅在有友好对象或正声望时展示
  if (youHaoList.length === 0 && xiuShi.shengWangZhi <= 0) {
    return null;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.4 }}
    >
      <GuCard className="p-4" variant="green">
        <h3 className="title-serif text-sm text-[var(--xian-primary)] tracking-wider flex items-center gap-2 mb-3 pb-2 border-b border-[var(--xian-line)]">
          <span className="w-1.5 h-1.5 bg-[var(--xian-primary)] animate-breathe" />
          恩德录
        </h3>

        {youHaoList.length === 0 ? (
          <div className="py-6 text-center">
            <p className="font-mono text-xs text-[var(--xian-muted)]">
              {souSuoCi.trim() ? TIAN_DAO_MANG_MANG_WU_JIE_GUO : "暂无友好记录"}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {youHaoList.map((duiXiang, index) => (
              <div
                key={index}
                className="p-3 border border-[var(--xian-primary)]/30 bg-[var(--xian-primary)]/5 clip-card"
              >
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <div className="title-serif text-sm text-[var(--xian-primary)]">
                      {duiXiang.daiHao}
                    </div>
                    <div className="font-mono text-[10px] text-[var(--xian-muted)] mt-0.5">
                      {duiXiang.jingJie} · {duiXiang.liuPai}
                    </div>
                  </div>
                  <div className="title-serif text-xl text-[var(--xian-primary)] font-bold">
                    +{duiXiang.chouHenZhi}
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-[var(--xian-primary)] text-xs">◎</span>
                  <span className="font-mono text-[10px] text-[var(--xian-muted)]">
                    最后出现：{duiXiang.zuiHouChuXianDiDian}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </GuCard>
    </motion.div>
  );
}

// ========== 主页面 ==========
export default function EnYuanLuPage() {
  const [souSuoCi, setSouSuoCi] = useState("");

  return (
    <div className="min-h-screen flex flex-col bg-[var(--xian-base)] pb-20">
      {/* 1. 顶部滚动警告横幅 */}
      <WarningBanner variant="blood" />

      {/* 2. 页面标题 */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="px-4 py-5 text-center border-b border-[var(--xian-line)]"
      >
        <h1 className="title-serif text-3xl text-[var(--xian-danger)] tracking-[0.2em] mb-1">
          恩怨录
        </h1>
        <p className="font-mono text-xs text-[var(--xian-muted)] tracking-wider">
          江湖恩怨，一笔一账
        </p>
      </motion.div>

      {/* 主内容区 */}
      <div className="flex-1 px-4 py-4 space-y-4 max-w-md mx-auto w-full">
        {/* 搜索栏（第五十七章：势力名称 / 仇杀对象代号） */}
        <SouSuoLan
          value={souSuoCi}
          onChange={setSouSuoCi}
          placeholder="搜索势力名称、仇杀对象代号…"
        />

        {/* 3. 声望总览卡片 */}
        <ShengWangZongLan />

        {/* 4. 声望阈值说明 */}
        <ShengWangYuZhiShuoMing />

        {/* 5. 仇恨对象列表 */}
        <ChouHenLieBiao souSuoCi={souSuoCi} />

        {/* 阵营敌对势力（势力结缘系统联动） */}
        <ZhenYingDiDui />

        {/* 6. 友好对象列表（恩德录） */}
        <EnDeLu souSuoCi={souSuoCi} />
      </div>

      {/* 7. 底部导航栏 */}
      <DiBuDaoHang />
    </div>
  );
}
