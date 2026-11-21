"use client";

import { useEffect, useState } from "react";
import { useThemeStore } from "@/store/themeStore";
import { useTheme } from "@/context/ThemeContext";
import { getQuYuZhuTi, SHEN_SE_QU_YU_TI_SHI } from "@/constants/regionTheme";
import type { RegionPalette } from "@/store/themeStore";

/**
 * 区域主题管理器（色彩作用域隔离·第二条）
 *
 * 进入深色区域（幽天/魂道/暗道等）时：
 *   1. 忽略用户偏好，强制覆盖为深色；
 *   2. 屏幕中央弹出半透明阵纹提示；
 *   3. 离开时自动清除覆盖，恢复用户偏好。
 *
 * 魂道秘境（荡魂山/落魄谷/迷魂湖/幽天）：SOUL 变体（幽绿）
 * 暗道秘境（影宗/黑天/血海）：VOID 变体（暗红）
 *
 * 用法：<QuYuZhuTiGuanLi key={quYuMing} quYuMing={quYuMing} />
 */
export default function QuYuZhuTiGuanLi({ quYuMing }: { quYuMing: string }) {
  const setRegionOverride = useThemeStore((s) => s.setRegionOverride);
  const clearRegionOverride = useThemeStore((s) => s.clearRegionOverride);
  const { setThemeByRegion } = useTheme();
  const peiZhi = getQuYuZhuTi(quYuMing);
  const [tishiOpen, setTishiOpen] = useState(peiZhi.isDark);

  useEffect(() => {
    const variant: RegionPalette =
      peiZhi.seXi === "SOUL" || peiZhi.seXi === "VOID" ? peiZhi.seXi : null;

    // 所处地域决定强调色：五域各有其色，秘境自有其调
    setThemeByRegion(quYuMing);

    if (peiZhi.isDark) {
      setRegionOverride(true, variant);
      const timer = setTimeout(() => setTishiOpen(false), 3000);
      return () => {
        clearTimeout(timer);
        clearRegionOverride();
      };
    }

    clearRegionOverride();
    return () => {
      clearRegionOverride();
    };
  }, [quYuMing, peiZhi.isDark, peiZhi.seXi, setRegionOverride, clearRegionOverride, setThemeByRegion]);

  if (!tishiOpen) return null;

  return (
    <div
      className="shen-se-tishi-overlay"
      onClick={() => setTishiOpen(false)}
      role="presentation"
    >
      <div className="shen-se-tishi-panel text-center">
        <div
          className="title-serif text-xl tracking-[0.3em] mb-3"
          style={{ color: "var(--xian-gold)" }}
        >
          {quYuMing}
        </div>
        <p className="font-mono text-sm tracking-wider">
          {SHEN_SE_QU_YU_TI_SHI}
        </p>
      </div>
    </div>
  );
}
