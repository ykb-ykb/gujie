"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

/**
 * 三级主题优先级体系（色彩作用域隔离·最高优先级）
 *
 * 优先级从高到低：
 *   1. pageForcedLight —— 页面级强制亮色（登录/注册等公共页，无视一切）
 *   2. regionForced    —— 区域强制覆盖（魂道秘境/暗道/幽天/黑天 强制深色）
 *   3. userPreference  —— 用户手动偏好（默认亮色，可切换）
 *
 * 深色区域期间：忽略用户偏好，强制深色，并触发"天道法则压制"提示。
 * 离开深色区域：清除 regionForced，恢复用户偏好。
 * 登录/注册页：强制亮色，无论用户偏好与区域。
 */

export type ThemeMode = "LIGHT" | "DARK" | "REGION_FORCED" | "PAGE_FORCED_LIGHT";
export type RegionPalette = "SOUL" | "VOID" | null;

export interface ThemeState {
  /** 用户手动偏好：亮色 或 深色（持久化） */
  userPreference: "LIGHT" | "DARK";
  /** 当前生效的主题模式 */
  activeTheme: ThemeMode;
  /** 当前生效的色系（LIGHT / DARK）——供 CSS class 切换使用 */
  effectivePalette: "LIGHT" | "DARK";
  /** 区域色系变体（魂道绿 / 暗道红） */
  regionVariant: RegionPalette;
  /** 页面级强制亮色计数（支持多层嵌套） */
  pageForceLightCount: number;

  /** 切换用户偏好（深色区域压制期间切换亮色无效） */
  setUserPreference: (pref: "LIGHT" | "DARK") => void;
  /** 进入深色区域时，强制覆盖 */
  setRegionOverride: (isDark: boolean, variant: RegionPalette) => void;
  /** 离开深色区域时，恢复用户偏好 */
  clearRegionOverride: () => void;
  /** 页面级强制亮色开启（登录/注册页挂载时调用） */
  forceLightOn: () => void;
  /** 页面级强制亮色关闭（登录/注册页卸载时调用） */
  forceLightOff: () => void;
}

const STORAGE_KEY = "gu-zhen-ren-theme-mode";

/** 内部工具：根据三层状态计算最终生效主题 */
function computeEffective(
  userPreference: "LIGHT" | "DARK",
  regionForced: boolean,
  pageForceLightCount: number,
): { activeTheme: ThemeMode; effectivePalette: "LIGHT" | "DARK" } {
  if (pageForceLightCount > 0) {
    return { activeTheme: "PAGE_FORCED_LIGHT", effectivePalette: "LIGHT" };
  }
  if (regionForced) {
    return { activeTheme: "REGION_FORCED", effectivePalette: "DARK" };
  }
  return { activeTheme: userPreference, effectivePalette: userPreference };
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set, get) => ({
      userPreference: "LIGHT",
      activeTheme: "LIGHT",
      effectivePalette: "LIGHT",
      regionVariant: null,
      pageForceLightCount: 0,

      setUserPreference: (pref) => {
        const state = get();
        // 深色区域压制期间，用户不可切换为亮色（强制覆盖包五·第三条·3）
        if (state.activeTheme === "REGION_FORCED" && pref === "LIGHT") {
          return;
        }
        // 页面强制亮色期间，用户偏好可记录但不立即生效
        const { activeTheme, effectivePalette } = computeEffective(
          pref,
          state.activeTheme === "REGION_FORCED",
          state.pageForceLightCount,
        );
        set({ userPreference: pref, activeTheme, effectivePalette });
      },

      setRegionOverride: (isDark, variant) => {
        const state = get();
        // 页面强制亮色优先级最高，区域覆盖不生效（但记录变体）
        if (state.pageForceLightCount > 0) {
          set({ regionVariant: variant });
          return;
        }
        const { activeTheme, effectivePalette } = computeEffective(
          state.userPreference,
          isDark,
          state.pageForceLightCount,
        );
        set({ activeTheme, effectivePalette, regionVariant: variant });
      },

      clearRegionOverride: () => {
        const state = get();
        const { activeTheme, effectivePalette } = computeEffective(
          state.userPreference,
          false,
          state.pageForceLightCount,
        );
        set({ activeTheme, effectivePalette, regionVariant: null });
      },

      forceLightOn: () => {
        const state = get();
        const newCount = state.pageForceLightCount + 1;
        const { activeTheme, effectivePalette } = computeEffective(
          state.userPreference,
          state.activeTheme === "REGION_FORCED",
          newCount,
        );
        set({ pageForceLightCount: newCount, activeTheme, effectivePalette });
      },

      forceLightOff: () => {
        const state = get();
        const newCount = Math.max(0, state.pageForceLightCount - 1);
        const { activeTheme, effectivePalette } = computeEffective(
          state.userPreference,
          state.activeTheme === "REGION_FORCED",
          newCount,
        );
        set({ pageForceLightCount: newCount, activeTheme, effectivePalette });
      },
    }),
    {
      name: STORAGE_KEY,
      // 仅持久化用户手动偏好，运行态全部不落盘
      partialize: (state) => ({ userPreference: state.userPreference }),
      onRehydrateStorage: () => (state) => {
        if (!state) return;
        // 重新计算：刚加载时无区域覆盖、无页面强制
        const { activeTheme, effectivePalette } = computeEffective(
          state.userPreference,
          false,
          0,
        );
        state.activeTheme = activeTheme;
        state.effectivePalette = effectivePalette;
        state.regionVariant = null;
        state.pageForceLightCount = 0;
      },
    },
  ),
);

/** 当前是否处于深色渲染（含区域强制覆盖） */
export function isDarkActive(activeTheme: ThemeMode): boolean {
  return activeTheme === "DARK" || activeTheme === "REGION_FORCED";
}
