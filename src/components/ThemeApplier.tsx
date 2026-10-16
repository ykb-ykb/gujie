"use client";

import { useEffect } from "react";
import { useThemeStore, isDarkActive } from "@/store/themeStore";

/**
 * 主题注入器（色彩作用域隔离·第三条）
 *
 * 监听 themeStore.effectivePalette，将 theme-light / theme-dark 类写入 <html>，
 * 同时根据 regionVariant 写入 region-soul / region-void 类。
 * 全站 CSS 变量随之切换。
 */
export default function ThemeApplier() {
  const effectivePalette = useThemeStore((s) => s.effectivePalette);
  const regionVariant = useThemeStore((s) => s.regionVariant);
  const activeTheme = useThemeStore((s) => s.activeTheme);

  useEffect(() => {
    const root = document.documentElement;
    const dark = isDarkActive(activeTheme);
    root.classList.toggle("theme-dark", dark);
    root.classList.toggle("theme-light", !dark);

    // 区域色系变体
    root.classList.toggle("region-soul", regionVariant === "SOUL");
    root.classList.toggle("region-void", regionVariant === "VOID");
  }, [effectivePalette, regionVariant, activeTheme]);

  return null;
}
