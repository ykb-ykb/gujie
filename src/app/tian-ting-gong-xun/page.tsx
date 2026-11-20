"use client";

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import WarningBanner from "@/components/WarningBanner";
import GuCard from "@/components/GuCard";
import GuButton from "@/components/GuButton";
import DiBuDaoHang from "@/components/DiBuDaoHang";
import { useXiuShiStore } from "@/store/useXiuShiStore";
import {
  GONG_XUN_DENG_JI_YU_ZHI,
  TianTingGongXun,
  DuiHuanWuPin,
} from "@/types";

/**
 * 天庭功勋页
 * 为天效力，功不唐捐
 * 仅天庭势力成员可见
 * 严格遵循《蛊真人》原著设定
 */

// ========== 可兑换物品列表 ==========
const DUI_HUAN_LIE_BIAO: DuiHuanWuPin[] = [
  {
    mingCheng: "仙元石 × 1",
    suoXuGongXun: 10,
    leiXing: "修炼资源",
    miaoShu: "天庭制式仙元石，蕴含纯净仙元，六转蛊仙通用。",
  },
  {
    mingCheng: "仙蛊碎片",
    suoXuGongXun: 500,
    leiXing: "仙蛊材料",
    miaoShu: "上古仙蛊碎裂后残存的碎片，可用于合炼或修复仙蛊。",
  },
  {
    mingCheng: "天庭洞天内部资源采集权",
    suoXuGongXun: 2000,
    leiXing: "权限",
    miaoShu: "有效期一个月，可进入天庭洞天内部采集稀有仙材。",
  },
  {
    mingCheng: "九转仙蛊屋使用权",
    suoXuGongXun: 5000,
    leiXing: "战力支援",
    miaoShu: "可申请动用一座九转仙蛊屋一次，仅限天庭管辖范围内。",
  },
  {
    mingCheng: "洞天沉眠资格",
    suoXuGongXun: 10000,
    leiXing: "特殊权限",
    miaoShu: "进入天庭洞天沉眠，延缓寿元消耗，等待下次苏醒之时。",
  },
];

// ========== 功勋获取记录模拟数据 ==========
const GONG_XUN_JI_LU = [
  {
    id: "gx-001",
    shiJian: "三日前",
    yuanYin: "完成仙道敕令：清剿魔道据点",
    gongXunBianHua: 50,
    leiXing: "增加",
  },
  {
    id: "gx-002",
    shiJian: "七日前",
    yuanYin: "上报影宗分魂踪迹",
    gongXunBianHua: 30,
    leiXing: "增加",
  },
  {
    id: "gx-003",
    shiJian: "半月前",
    yuanYin: "兑换仙元石 × 2",
    gongXunBianHua: 20,
    leiXing: "减少",
  },
  {
    id: "gx-004",
    shiJian: "一月前",
    yuanYin: "完成凡道杂役：修补界壁阵纹",
    gongXunBianHua: 10,
    leiXing: "增加",
  },
  {
    id: "gx-005",
    shiJian: "两月前",
    yuanYin: "参与南疆瘴气界壁加固",
    gongXunBianHua: 100,
    leiXing: "增加",
  },
];

// ========== 获取当前功勋等级 ==========
function getDangQianDengJi(gongXunZhi: number): keyof typeof GONG_XUN_DENG_JI_YU_ZHI {
  const dengJiList = Object.entries(GONG_XUN_DENG_JI_YU_ZHI) as [
    keyof typeof GONG_XUN_DENG_JI_YU_ZHI,
    number
  ][];
  let current: keyof typeof GONG_XUN_DENG_JI_YU_ZHI = "新晋";
  for (const [dengJi, yuZhi] of dengJiList) {
    if (gongXunZhi >= yuZhi) {
      current = dengJi;
    }
  }
  return current;
}

// ========== 获取下一等级及所需功勋 ==========
function getXiaYiDengJi(gongXunZhi: number): {
  dengJi: keyof typeof GONG_XUN_DENG_JI_YU_ZHI | null;
  suoXu: number;
} {
  const dengJiList = Object.entries(GONG_XUN_DENG_JI_YU_ZHI) as [
    keyof typeof GONG_XUN_DENG_JI_YU_ZHI,
    number
  ][];
  for (const [dengJi, yuZhi] of dengJiList) {
    if (gongXunZhi < yuZhi) {
      return { dengJi, suoXu: yuZhi - gongXunZhi };
    }
  }
  return { dengJi: null, suoXu: 0 };
}

// ========== 功勋进度百分比 ==========
function getJinDuBaiFenBi(gongXunZhi: number): number {
  const { dengJi: xiaYiDengJi } = getXiaYiDengJi(gongXunZhi);
  const dengJiList = Object.entries(GONG_XUN_DENG_JI_YU_ZHI) as [
    keyof typeof GONG_XUN_DENG_JI_YU_ZHI,
    number
  ][];

  if (!xiaYiDengJi) return 100;

  const dangQianDengJi = getDangQianDengJi(gongXunZhi);
  const dangQianYuZhi = GONG_XUN_DENG_JI_YU_ZHI[dangQianDengJi];
  const xiaYiYuZhi = GONG_XUN_DENG_JI_YU_ZHI[xiaYiDengJi];

  if (xiaYiYuZhi === dangQianYuZhi) return 0;

  return ((gongXunZhi - dangQianYuZhi) / (xiaYiYuZhi - dangQianYuZhi)) * 100;
}

// ========== 等级对应颜色 ==========
function getDengJiYanSe(dengJi: keyof typeof GONG_XUN_DENG_JI_YU_ZHI): string {
  const map: Record<keyof typeof GONG_XUN_DENG_JI_YU_ZHI, string> = {
    新晋: "var(--xian-muted)",
    合格: "var(--xian-primary)",
    优秀: "var(--xian-primary)",
    卓越: "var(--xian-gold)",
    传奇: "var(--xian-gold)",
  };
  return map[dengJi];
}

// ========== 功勋概览卡片 ==========
function GongXunGaiLan({ gongXunZhi }: { gongXunZhi: number }) {
  const dangQianDengJi = getDangQianDengJi(gongXunZhi);
  const xiaYi = getXiaYiDengJi(gongXunZhi);
  const jinDu = getJinDuBaiFenBi(gongXunZhi);
  const dengJiYanSe = getDengJiYanSe(dangQianDengJi);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.1 }}
    >
      <GuCard variant="gold" className="p-5">
        {/* 标题 */}
        <div className="flex items-center justify-between mb-4">
          <h3 className="title-serif text-sm text-[var(--xian-gold)] tracking-wider flex items-center gap-2">
            <span className="w-1.5 h-1.5 bg-[var(--xian-gold)] animate-breathe" />
            功勋概览
          </h3>
          <span className="font-mono text-[10px] text-[var(--xian-muted)]">
            天庭在册
          </span>
        </div>

        {/* 当前功勋值（大字） */}
        <div className="text-center mb-4">
          <div
            className="title-serif text-5xl font-bold tracking-wider"
            style={{ color: dengJiYanSe, textShadow: `0 0 12px ${dengJiYanSe}40` }}
          >
            {gongXunZhi}
          </div>
          <div
            className="font-mono text-xs mt-2 tracking-widest"
            style={{ color: dengJiYanSe }}
          >
            {dangQianDengJi}功勋
          </div>
        </div>

        {/* 下一等级提示 */}
        {xiaYi.dengJi && (
          <div className="text-center mb-3">
            <span className="font-mono text-[10px] text-[var(--xian-muted)]">
              距 <span style={{ color: dengJiYanSe }}>{xiaYi.dengJi}</span> 还需{" "}
              <span className="text-[var(--xian-gold)]">{xiaYi.suoXu}</span> 功勋
            </span>
          </div>
        )}

        {/* 功勋进度条 */}
        <div>
          <div className="relative w-full h-3 bg-[var(--xian-line)] overflow-hidden"
            style={{
              clipPath:
                "polygon(4px 0, 100% 0, 100% calc(100% - 4px), calc(100% - 4px) 100%, 0 100%, 0 4px)",
            }}
          >
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${jinDu}%` }}
              transition={{ duration: 1, delay: 0.3, ease: "easeOut" }}
              className="h-full"
              style={{ backgroundColor: dengJiYanSe }}
            />
          </div>
          {/* 等级刻度 */}
          <div className="flex items-center justify-between mt-1.5">
            {(Object.keys(GONG_XUN_DENG_JI_YU_ZHI) as (keyof typeof GONG_XUN_DENG_JI_YU_ZHI)[]).map(
              (dengJi) => (
                <span
                  key={dengJi}
                  className="font-mono text-[9px]"
                  style={{
                    color:
                      gongXunZhi >= GONG_XUN_DENG_JI_YU_ZHI[dengJi]
                        ? getDengJiYanSe(dengJi)
                        : "var(--xian-muted)",
                  }}
                >
                  {dengJi}
                </span>
              )
            )}
          </div>
        </div>
      </GuCard>
    </motion.div>
  );
}

// ========== 功勋等级说明 ==========
function GongXunDengJiShuoMing({ gongXunZhi }: { gongXunZhi: number }) {
  const dengJiList = Object.entries(GONG_XUN_DENG_JI_YU_ZHI) as [
    keyof typeof GONG_XUN_DENG_JI_YU_ZHI,
    number
  ][];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.2 }}
    >
      <GuCard className="p-4">
        <h3 className="title-serif text-sm text-[var(--xian-primary)] tracking-wider flex items-center gap-2 mb-3 pb-2 border-b border-[var(--xian-line)]">
          <span className="w-1.5 h-1.5 bg-[var(--xian-primary)]" />
          等级说明
        </h3>

        <div className="space-y-2">
          {dengJiList.map(([dengJi, yuZhi], index) => {
            const isActive = gongXunZhi >= yuZhi;
            const yanSe = getDengJiYanSe(dengJi);
            const isLast = index === dengJiList.length - 1;

            return (
              <div
                key={dengJi}
                className={`
                  flex items-center justify-between py-1.5 px-2
                  ${isActive ? "bg-[var(--xian-gold)]/5" : ""}
                `}
              >
                <div className="flex items-center gap-2">
                  <div
                    className="w-2 h-2"
                    style={{
                      backgroundColor: isActive ? yanSe : "var(--xian-muted)",
                      opacity: isActive ? 1 : 0.4,
                    }}
                  />
                  <span
                    className="font-mono text-[11px]"
                    style={{ color: isActive ? yanSe : "var(--xian-muted)" }}
                  >
                    {dengJi}
                  </span>
                </div>
                <div className="text-right">
                  <span
                    className="font-mono text-[11px]"
                    style={{ color: isActive ? yanSe : "var(--xian-muted)" }}
                  >
                    {yuZhi} 功勋
                  </span>
                  {isLast && (
                    <p className="font-mono text-[9px] text-[var(--xian-gold)]/70 mt-0.5">
                      传奇可入天庭沉眠
                    </p>
                  )}
                  {dengJi === "卓越" && (
                    <p className="font-mono text-[9px] text-[var(--xian-muted)]/70 mt-0.5">
                      可申请洞天沉眠
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </GuCard>
    </motion.div>
  );
}

// ========== 兑换确认弹窗 ==========
function DuiHuanQueRenModal({
  isOpen,
  onClose,
  onConfirm,
  wuPin,
}: {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  wuPin: DuiHuanWuPin | null;
}) {
  if (!wuPin) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-black/70 z-50"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ duration: 0.25 }}
            className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-[90%] max-w-sm"
          >
            <GuCard variant="gold" className="p-5">
              <h3 className="title-serif text-lg text-[var(--xian-gold)] tracking-widest text-center mb-2">
                确认兑换
              </h3>
              <p className="font-mono text-xs text-[var(--xian-muted)] text-center mb-4">
                确认消耗功勋兑换此物品？
              </p>

              <div className="py-3 border-y border-[var(--xian-line)] mb-4">
                <div className="text-center mb-2">
                  <div className="title-serif text-base text-[var(--xian-gold)]">
                    {wuPin.mingCheng}
                  </div>
                  <div className="font-mono text-[10px] text-[var(--xian-muted)] mt-1">
                    {wuPin.leiXing}
                  </div>
                </div>
                {wuPin.miaoShu && (
                  <p className="font-mono text-[10px] text-[var(--xian-muted)] leading-relaxed">
                    {wuPin.miaoShu}
                  </p>
                )}
                <div className="text-center mt-3">
                  <span className="font-mono text-xs text-[var(--xian-muted)]">
                    消耗{" "}
                    <span className="text-[var(--xian-danger)] text-base">
                      {wuPin.suoXuGongXun}
                    </span>{" "}
                    功勋
                  </span>
                </div>
              </div>

              <div className="flex gap-3">
                <GuButton variant="ghost" className="flex-1" onClick={onClose}>
                  再想想
                </GuButton>
                <GuButton
                  variant="gold"
                  className="flex-1"
                  onClick={onConfirm}
                >
                  确认兑换
                </GuButton>
              </div>
            </GuCard>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

// ========== 功勋兑换区 ==========
function GongXunDuiHuanQu({ gongXunZhi }: { gongXunZhi: number }) {
  const updateGongXun = useXiuShiStore((s) => s.updateGongXun);
  const [queRenWuPin, setQueRenWuPin] = useState<DuiHuanWuPin | null>(null);
  const [showQueRen, setShowQueRen] = useState(false);
  const [tiShi, setTiShi] = useState<string | null>(null);
  // 兑换记录（最近在前）
  const [jiLu, setJiLu] = useState<{ mingCheng: string; haoFei: number; shiJian: string }[]>([]);

  const handleDuiHuan = (wuPin: DuiHuanWuPin) => {
    if (gongXunZhi < wuPin.suoXuGongXun) return;
    setQueRenWuPin(wuPin);
    setShowQueRen(true);
  };

  const handleQueRenDuiHuan = () => {
    if (!queRenWuPin) return;
    // 二次校验：功勋可能在这期间被别的操作扣掉
    if (gongXunZhi < queRenWuPin.suoXuGongXun) {
      setShowQueRen(false);
      setTiShi("功勋不足，兑换未成。");
      return;
    }
    updateGongXun(-queRenWuPin.suoXuGongXun);
    setJiLu((prev) => [
      {
        mingCheng: queRenWuPin.mingCheng,
        haoFei: queRenWuPin.suoXuGongXun,
        shiJian: new Date().toLocaleString("zh-CN", { hour12: false }),
      },
      ...prev,
    ]);
    setTiShi(`已兑换「${queRenWuPin.mingCheng}」，天上功勋录已记。`);
    setShowQueRen(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.3 }}
    >
      <h3 className="title-serif text-sm text-[var(--xian-primary)] tracking-wider flex items-center gap-2 mb-3">
        <span className="w-1.5 h-1.5 bg-[var(--xian-primary)] animate-breathe" />
        功勋兑换
      </h3>

      <div className="space-y-3">
        {DUI_HUAN_LIE_BIAO.map((wuPin, index) => {
          const keDuiHuan = gongXunZhi >= wuPin.suoXuGongXun;
          const isTeShu = wuPin.leiXing === "特殊权限";

          return (
            <motion.div
              key={wuPin.mingCheng}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.35 + index * 0.08 }}
            >
              <GuCard
                variant={isTeShu ? "gold" : "default"}
                className="p-3"
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1 min-w-0">
                    <div
                      className="title-serif text-sm mb-0.5"
                      style={{ color: isTeShu ? "var(--xian-gold)" : "var(--xian-primary)" }}
                    >
                      {wuPin.mingCheng}
                    </div>
                    <div className="font-mono text-[10px] text-[var(--xian-muted)]">
                      {wuPin.leiXing}
                    </div>
                  </div>
                  <div className="text-right ml-3 flex-shrink-0">
                    <div
                      className={`title-serif text-base font-bold ${
                        keDuiHuan ? "text-[var(--xian-gold)]" : "text-[var(--xian-muted)]"
                      }`}
                    >
                      {wuPin.suoXuGongXun}
                    </div>
                    <div className="font-mono text-[9px] text-[var(--xian-muted)]">
                      功勋
                    </div>
                  </div>
                </div>

                {wuPin.miaoShu && (
                  <p className="font-mono text-[10px] text-[var(--xian-muted)]/80 leading-relaxed mb-3">
                    {wuPin.miaoShu}
                  </p>
                )}

                <GuButton
                  variant={isTeShu ? "gold" : "primary"}
                  size="sm"
                  className="w-full"
                  disabled={!keDuiHuan}
                  onClick={() => handleDuiHuan(wuPin)}
                >
                  {keDuiHuan ? "兑换" : "功勋不足"}
                </GuButton>
              </GuCard>
            </motion.div>
          );
        })}
      </div>

      {/* 兑换结果提示 */}
      <AnimatePresence>
        {tiShi && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="mt-3 px-3 py-2 border border-[var(--xian-gold)]/40 bg-[var(--xian-gold)]/10"
          >
            <p className="font-mono text-[11px] text-[var(--xian-gold)] leading-relaxed">
              {tiShi}
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 本次兑换记录 */}
      {jiLu.length > 0 && (
        <div className="mt-4">
          <h4 className="font-mono text-[10px] text-[var(--xian-muted)] tracking-wider mb-2">
            本次兑换
          </h4>
          <div className="space-y-1.5">
            {jiLu.map((j, index) => (
              <div
                key={`${j.mingCheng}-${index}`}
                className="flex items-center justify-between px-3 py-2 border border-[var(--xian-line)]"
              >
                <div className="flex-1 min-w-0">
                  <div className="font-mono text-[11px] text-[var(--xian-primary)] truncate">
                    {j.mingCheng}
                  </div>
                  <div className="font-mono text-[9px] text-[var(--xian-muted)] mt-0.5">
                    {j.shiJian}
                  </div>
                </div>
                <div className="font-mono text-xs text-[var(--xian-danger)] ml-3 flex-shrink-0">
                  -{j.haoFei}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 兑换确认弹窗 */}
      <DuiHuanQueRenModal
        isOpen={showQueRen}
        onClose={() => setShowQueRen(false)}
        onConfirm={handleQueRenDuiHuan}
        wuPin={queRenWuPin}
      />
    </motion.div>
  );
}

// ========== 功勋获取记录 ==========
function GongXunJiLu() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.4 }}
    >
      <h3 className="title-serif text-sm text-[var(--xian-primary)] tracking-wider flex items-center gap-2 mb-3">
        <span className="w-1.5 h-1.5 bg-[var(--xian-primary)] animate-breathe" />
        功勋记录
      </h3>

      <GuCard className="p-0 overflow-hidden">
        <div className="divide-y divide-[var(--xian-line)]">
          {GONG_XUN_JI_LU.map((jiLu, index) => (
            <motion.div
              key={jiLu.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3, delay: 0.45 + index * 0.06 }}
              className="flex items-center justify-between px-3 py-2.5"
            >
              <div className="flex-1 min-w-0">
                <div className="font-mono text-[11px] text-[var(--xian-primary)] truncate">
                  {jiLu.yuanYin}
                </div>
                <div className="font-mono text-[10px] text-[var(--xian-muted)] mt-0.5">
                  {jiLu.shiJian}
                </div>
              </div>
              <div
                className={`font-mono text-sm font-bold ml-3 flex-shrink-0 ${
                  jiLu.leiXing === "增加" ? "text-[var(--xian-primary)]" : "text-[var(--xian-danger)]"
                }`}
              >
                {jiLu.leiXing === "增加" ? "+" : "-"}
                {jiLu.gongXunBianHua}
              </div>
            </motion.div>
          ))}
        </div>
      </GuCard>
    </motion.div>
  );
}

// ========== 非天庭成员提示 ==========
function FeiTianTingChengYuan() {
  return (
    <div className="flex-1 flex items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center"
      >
        <div className="text-6xl text-[var(--xian-muted)]/30 mb-6">✕</div>
        <h2 className="title-serif text-2xl text-[var(--xian-muted)] tracking-[0.3em] mb-3">
          权限不足
        </h2>
        <p className="font-mono text-sm text-[var(--xian-muted)] tracking-wider">
          非天庭成员，不可查看
        </p>
        <p className="font-mono text-[11px] text-[var(--xian-muted)]/60 mt-4">
          功勋体系为天庭内部专属
        </p>
      </motion.div>
    </div>
  );
}

// ========== 主页面 ==========
export default function TianTingGongXunPage() {
  const xiuShi = useXiuShiStore((s) => s.xiuShi);
  // 天庭功勋：真实值来自 store（已随存档持久化），不再是写死的 680
  const gongXunZhi = useXiuShiStore((s) => s.gongXunZhi);

  // 判断是否为天庭成员
  const isTianTingChengYuan =
    xiuShi.suoShuShiLi === "天庭" || xiuShi.shengWangZhi >= 50;

  return (
    <div className="min-h-screen flex flex-col bg-[var(--xian-base)] pb-20">
      {/* 1. 顶部金色警告横幅 */}
      <WarningBanner variant="gold" />

      {/* 2. 页面标题 */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="px-4 py-5 text-center border-b border-[var(--xian-line)]"
      >
        <h1 className="title-serif text-3xl text-[var(--xian-gold)] tracking-[0.2em] mb-1">
          天庭功勋
        </h1>
        <p className="font-mono text-xs text-[var(--xian-muted)] tracking-wider">
          为天效力，功不唐捐
        </p>
      </motion.div>

      {/* 主内容区 */}
      {isTianTingChengYuan ? (
        <div className="flex-1 px-4 py-4 space-y-4 max-w-md mx-auto w-full">
          {/* 3. 功勋概览卡片 */}
          <GongXunGaiLan gongXunZhi={gongXunZhi} />

          {/* 4. 功勋等级说明 */}
          <GongXunDengJiShuoMing gongXunZhi={gongXunZhi} />

          {/* 5. 功勋兑换区 */}
          <GongXunDuiHuanQu gongXunZhi={gongXunZhi} />

          {/* 6. 功勋获取记录 */}
          <GongXunJiLu />
        </div>
      ) : (
        <FeiTianTingChengYuan />
      )}

      {/* 7. 底部导航栏 */}
      <DiBuDaoHang />
    </div>
  );
}
