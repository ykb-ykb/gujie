"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { XiuShi } from "@/types/xiuShi";
import { useXiuShiStore } from "./useXiuShiStore";

/**
 * 仙网认证状态管理
 *
 * 功能：
 * - 注册（zhuCe）：写入 localStorage，检查重名
 * - 登录（dengLu）：校验 localStorage，成功后恢复修士数据
 * - 登出（dengChu）：清除状态
 *
 * localStorage key: "xian-wang-yong-hu"
 * 存储结构：JSON 数组，每项 { daoHao, miYaoHash, xiuShiData }
 */

/** 仙网用户存储条目 */
interface XianWangYongHu {
  /** 仙网道号 */
  daoHao: string;
  /** 仙元密钥哈希 */
  miYaoHash: string;
  /** 修士完整数据 */
  xiuShiData: XiuShi;
}

const STORAGE_KEY = "xian-wang-yong-hu";
const CURRENT_USER_KEY = "xian-wang-dang-qian-yong-hu";

/** 简单密码哈希（前端 mock，非安全加密） */
function simpleHash(str: string): string {
  // 使用 btoa + 自定义置换作为简单哈希
  const base = btoa(unescape(encodeURIComponent(str)));
  let hash = 0;
  for (let i = 0; i < base.length; i++) {
    const char = base.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // 转换为32位整数
  }
  return `hash_${Math.abs(hash).toString(16)}_${base.length}`;
}

/** 从 localStorage 读取所有用户 */
function readAllUsers(): XianWangYongHu[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

/** 写入所有用户到 localStorage */
function writeAllUsers(users: XianWangYongHu[]): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(users));
}

/** 读取当前登录道号 */
function readCurrentDaoHao(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(CURRENT_USER_KEY);
}

/** 写入当前登录道号 */
function writeCurrentDaoHao(daoHao: string | null): void {
  if (typeof window === "undefined") return;
  if (daoHao) {
    window.localStorage.setItem(CURRENT_USER_KEY, daoHao);
  } else {
    window.localStorage.removeItem(CURRENT_USER_KEY);
  }
}

export interface AuthState {
  /** 是否已登录 */
  isLoggedIn: boolean;
  /** 当前登录道号 */
  currentDaoHao: string | null;

  /**
   * 注册
   * @param daoHao 仙网道号
   * @param miYao 仙元密钥
   * @param xiuShiData 修士完整数据
   * @returns 注册结果
   */
  zhuCe: (
    daoHao: string,
    miYao: string,
    xiuShiData: XiuShi
  ) => { ok: boolean; msg: string };

  /**
   * 登录
   * @param daoHao 仙网道号
   * @param miYao 仙元密钥
   * @returns 登录结果
   */
  dengLu: (daoHao: string, miYao: string) => { ok: boolean; msg: string };

  /**
   * 登出
   */
  dengChu: () => void;

  /**
   * 检查道号是否已被注册
   * @param daoHao 仙网道号
   * @returns 是否已占用
   */
  daoHaoYiZhanYong: (daoHao: string) => boolean;

  /**
   * 从 localStorage 初始化登录状态（hydration 后调用）
   */
  initFromStorage: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      isLoggedIn: false,
      currentDaoHao: null,

      daoHaoYiZhanYong: (daoHao: string): boolean => {
        const users = readAllUsers();
        return users.some((u) => u.daoHao === daoHao);
      },

      zhuCe: (
        daoHao: string,
        miYao: string,
        xiuShiData: XiuShi
      ): { ok: boolean; msg: string } => {
        if (!daoHao || !daoHao.trim()) {
          return { ok: false, msg: "仙网道号不能为空" };
        }
        if (!miYao || miYao.length < 8) {
          return { ok: false, msg: "仙元密钥至少 8 位" };
        }

        const users = readAllUsers();

        // 检查重名
        if (users.some((u) => u.daoHao === daoHao.trim())) {
          return { ok: false, msg: "此仙网道号已被占用" };
        }

        const miYaoHash = simpleHash(miYao);
        const newUser: XianWangYongHu = {
          daoHao: daoHao.trim(),
          miYaoHash,
          xiuShiData,
        };

        users.push(newUser);
        writeAllUsers(users);

        // 注册成功：自动登录
        set({
          isLoggedIn: true,
          currentDaoHao: daoHao.trim(),
        });
        writeCurrentDaoHao(daoHao.trim());

        // 将修士数据写入 useXiuShiStore
        const xiuShiStore = useXiuShiStore.getState();
        xiuShiStore.setXiuShi(xiuShiData);

        return { ok: true, msg: "仙籍录入成功，已接入仙网" };
      },

      dengLu: (daoHao: string, miYao: string): { ok: boolean; msg: string } => {
        if (!daoHao || !daoHao.trim()) {
          return { ok: false, msg: "请输入仙网道号" };
        }
        if (!miYao) {
          return { ok: false, msg: "请输入仙元密钥" };
        }

        const users = readAllUsers();
        const user = users.find((u) => u.daoHao === daoHao.trim());

        if (!user) {
          return { ok: false, msg: "仙网无此道号" };
        }

        const miYaoHash = simpleHash(miYao);
        if (user.miYaoHash !== miYaoHash) {
          return { ok: false, msg: "仙元密钥错误" };
        }

        // 登录成功
        set({
          isLoggedIn: true,
          currentDaoHao: user.daoHao,
        });
        writeCurrentDaoHao(user.daoHao);

        // 恢复修士数据到 useXiuShiStore
        const xiuShiStore = useXiuShiStore.getState();
        xiuShiStore.setXiuShi(user.xiuShiData);

        return { ok: true, msg: "接入仙网成功" };
      },

      dengChu: (): void => {
        set({
          isLoggedIn: false,
          currentDaoHao: null,
        });
        writeCurrentDaoHao(null);
      },

      initFromStorage: (): void => {
        const daoHao = readCurrentDaoHao();
        if (!daoHao) return;

        const users = readAllUsers();
        const user = users.find((u) => u.daoHao === daoHao);
        if (!user) {
          // 当前登录的用户在存储中不存在，清除登录态
          set({ isLoggedIn: false, currentDaoHao: null });
          writeCurrentDaoHao(null);
          return;
        }

        set({
          isLoggedIn: true,
          currentDaoHao: user.daoHao,
        });

        // 恢复修士数据
        const xiuShiStore = useXiuShiStore.getState();
        xiuShiStore.setXiuShi(user.xiuShiData);
      },
    }),
    {
      name: "xian-wang-auth",
      // 仅持久化登录态标记，实际数据从 xian-wang-yong-hu 读取
      partialize: (state) => ({
        isLoggedIn: state.isLoggedIn,
        currentDaoHao: state.currentDaoHao,
      }),
      onRehydrateStorage: () => (state) => {
        // hydration 后从 localStorage 初始化
        if (state) {
          // 延迟到下一个 tick 执行，确保 useXiuShiStore 已就绪
          setTimeout(() => {
            state.initFromStorage();
          }, 0);
        }
      },
    }
  )
);
