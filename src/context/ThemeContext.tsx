"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from "react";
import {
  getQuYuZhuTi,
  DEFAULT_REGION,
  type QuYuZhuTiPeiZhi,
} from "@/constants/regionTheme";
import { useXiuShiStore } from "@/store/useXiuShiStore";

/**
 * 区域主题上下文（色彩作用域隔离补充·区域强调色层）
 *
 * 负责动态切换「区域主色 / 辅色 / 底色」等 CSS 变量，
 * 用于边框、按钮、选中态、标签、图标、进度条等局部点缀。
 *
 * 注意：此上下文只控制区域强调色（--theme-primary / --theme-secondary），
 * 亮/深色模式由 themeStore（PAGE_FORCED_LIGHT / REGION_FORCED / userPreference）控制。
 * 两套体系完全解耦。
 */
interface ThemeContextType {
  /** 当前区域主题配置 */
  regionTheme: QuYuZhuTiPeiZhi;
  /** 当前出生区域名称 */
  chuShengQuYu: string;
  /** 是否为两天区域 */
  isTwoDays: boolean;
  /** 认知状态（通晓外界/模糊认知/完全隔绝） */
  renZhiZhuangTai: string;
  /** 根据区域名切换主题 */
  setThemeByRegion: (regionName: string) => void;
}

const STORAGE_KEY = "gu-zhen-ren-theme-region";

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

interface ThemeProviderProps {
  children: ReactNode;
}

/**
 * 主题 Provider 组件
 * 包裹整个应用，提供主题色动态切换能力
 * - 初始主题从 localStorage 读取，默认中洲主题
 * - 通过 CSS 变量 --theme-primary / --theme-secondary / --theme-bg 控制全局区域色调
 */
export function ThemeProvider({ children }: ThemeProviderProps) {
  const defaultTheme = getQuYuZhuTi(DEFAULT_REGION);
  const [regionTheme, setRegionTheme] = useState<QuYuZhuTiPeiZhi>(defaultTheme);
  const [chuShengQuYu, setChuShengQuYu] = useState(DEFAULT_REGION);

  /** 将颜色值写入 CSS 变量（document.documentElement.style） */
  const applyCssVariables = useCallback((theme: QuYuZhuTiPeiZhi) => {
    if (typeof document === "undefined") return;
    const root = document.documentElement;
    root.style.setProperty("--theme-primary", theme.primaryColor);
    root.style.setProperty("--theme-secondary", theme.secondaryColor);
    root.style.setProperty("--theme-bg", theme.backgroundColor);
    // 亮色五域：区域主色联动全局强调色，出生地一经确定，仙网处处见其色
    if (!theme.isDark) {
      root.style.setProperty("--xian-primary", theme.primaryColor);
      root.style.setProperty("--xian-gold", theme.primaryColor);
    } else {
      // 深色区域交回 globals.css 的深色色板，避免深底深字
      root.style.removeProperty("--xian-primary");
      root.style.removeProperty("--xian-gold");
    }
  }, []);

  /** 根据区域名切换主题 */
  const setThemeByRegion = useCallback(
    (regionName: string) => {
      const theme = getQuYuZhuTi(regionName);
      setRegionTheme(theme);
      setChuShengQuYu(regionName);
      applyCssVariables(theme);

      // 持久化到 localStorage
      if (typeof window !== "undefined") {
        try {
          localStorage.setItem(STORAGE_KEY, regionName);
        } catch (e) {
          // localStorage 不可用时静默失败
        }
      }
    },
    [applyCssVariables],
  );

  // 初始化：优先从 localStorage 读取区域，其次取存档出生地
  useEffect(() => {
    let savedRegion = DEFAULT_REGION;
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        savedRegion = stored;
      } else {
        const cunDangQuYu = useXiuShiStore.getState().chuShengQuYu;
        if (cunDangQuYu) savedRegion = cunDangQuYu;
      }
    } catch (e) {
      // localStorage 不可用时使用默认值
    }
    // 延迟一帧应用，避免 SSR 水合闪烁
    const t = requestAnimationFrame(() => setThemeByRegion(savedRegion));
    return () => cancelAnimationFrame(t);
  }, [setThemeByRegion]);

  const value: ThemeContextType = {
    regionTheme,
    chuShengQuYu,
    isTwoDays: regionTheme.fenLei === "两天",
    renZhiZhuangTai: regionTheme.renZhiZhuangTai,
    setThemeByRegion,
  };

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

/**
 * useTheme Hook
 * 方便组件内部使用主题上下文
 * 必须在 ThemeProvider 内部使用
 */
export function useTheme(): ThemeContextType {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
}
