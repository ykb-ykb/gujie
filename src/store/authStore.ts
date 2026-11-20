"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { XiuShi } from "@/types/xiuShi";
import { useXiuShiStore } from "./useXiuShiStore";
import {
  readAllUsers,
  writeAllUsers,
  readCurrentDaoHao,
  writeCurrentDaoHao,
  updateXiuShiData,
  type XianWangYongHu,
} from "@/lib/userStorage";

/**
 * 仙网认证状态管理
 *
 * 双模式：
 *   server —— 配置了 DATABASE_URL，注册/登录/存档都走后端（多端同步、多人可见）
 *   local  —— 未配置数据库时（接口返回 503 / 请求失败），回落到浏览器本地存档，
 *             保证没数据库也能把站跑起来
 *
 * 两种模式对页面的接口完全一致，调用方不必关心走的是哪条路。
 */

/** 简单密码哈希（仅本地回退模式使用，非安全加密） */
function simpleHash(str: string): string {
  const base = btoa(unescape(encodeURIComponent(str)));
  let hash = 0;
  for (let i = 0; i < base.length; i++) {
    const char = base.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash;
  }
  return `hash_${Math.abs(hash).toString(16)}_${base.length}`;
}

/** 登录模式 */
export type DengLuMoShi = "server" | "local" | null;

export interface AuthState {
  isLoggedIn: boolean;
  currentDaoHao: string | null;
  /** 当前走的是服务端还是本地存档 */
  moShi: DengLuMoShi;

  zhuCe: (
    daoHao: string,
    miYao: string,
    xiuShiData: XiuShi
  ) => Promise<{ ok: boolean; msg: string }>;

  dengLu: (
    daoHao: string,
    miYao: string
  ) => Promise<{ ok: boolean; msg: string }>;

  dengChu: () => Promise<void>;

  daoHaoYiZhanYong: (daoHao: string) => boolean;

  initFromStorage: () => void;

  /** 把当前修士存档推到服务端（仅 server 模式生效） */
  shangChuanCunDang: (cunDang: XiuShi, gongXun?: { zhi: number; dengJi: string }) => Promise<void>;
}

/** 服务端接口是否可用（503 / 网络异常都视为不可用） */
async function qingQiuJieKou(
  url: string,
  init?: RequestInit
): Promise<{ keYong: boolean; jieGuo?: Record<string, unknown>; cuoWu?: string }> {
  try {
    const r = await fetch(url, {
      ...init,
      headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
    });
    const shuJu = (await r.json().catch(() => ({}))) as Record<string, unknown>;
    if (r.status === 503) return { keYong: false };
    if (!r.ok) {
      const cuoWu = typeof shuJu.error === "string" ? shuJu.error : "仙网紊乱。";
      return { keYong: true, cuoWu };
    }
    return { keYong: true, jieGuo: shuJu };
  } catch {
    return { keYong: false };
  }
}

/** 恢复修士存档到 store */
function huiFuCunDang(cunDang: unknown, daoHao: string, gongXunZhi: number) {
  const xiuShiStore = useXiuShiStore.getState();
  if (cunDang && typeof cunDang === "object" && "zhuanShu" in (cunDang as object)) {
    const x = cunDang as XiuShi;
    xiuShiStore.setXiuShi({ ...x, mingCheng: x.mingCheng || daoHao });
  }
  xiuShiStore.setGongXun(gongXunZhi);
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      isLoggedIn: false,
      currentDaoHao: null,
      moShi: null,

      daoHaoYiZhanYong: (daoHao: string): boolean => {
        const users = readAllUsers();
        return users.some((u) => u.daoHao === daoHao);
      },

      zhuCe: async (daoHao, miYao, xiuShiData) => {
        if (!daoHao || !daoHao.trim()) {
          return { ok: false, msg: "仙网道号不能为空" };
        }
        if (!miYao || miYao.length < 8) {
          return { ok: false, msg: "仙元密钥至少 8 位" };
        }
        const ming = daoHao.trim();

        // ---- 1. 先试服务端 ----
        const fu = await qingQiuJieKou("/api/auth/register", {
          method: "POST",
          body: JSON.stringify({ daoHao: ming, miYao, cunDang: xiuShiData }),
        });

        if (fu.keYong) {
          if (fu.cuoWu) return { ok: false, msg: fu.cuoWu };
          set({ isLoggedIn: true, currentDaoHao: ming, moShi: "server" });
          writeCurrentDaoHao(ming);
          useXiuShiStore.getState().setXiuShi(xiuShiData);
          useXiuShiStore.getState().setGongXun(0);
          return { ok: true, msg: "仙籍录入成功，已接入仙网" };
        }

        // ---- 2. 服务端不可用：本地存档兜底 ----
        const users = readAllUsers();
        if (users.some((u) => u.daoHao === ming)) {
          return { ok: false, msg: "此仙网道号已被占用" };
        }

        const newUser: XianWangYongHu = {
          daoHao: ming,
          miYaoHash: simpleHash(miYao),
          xiuShiData,
        };
        users.push(newUser);
        writeAllUsers(users);

        set({ isLoggedIn: true, currentDaoHao: ming, moShi: "local" });
        writeCurrentDaoHao(ming);
        useXiuShiStore.getState().setXiuShi(xiuShiData);
        useXiuShiStore.getState().setGongXun(0);

        return { ok: true, msg: "仙籍录入成功，已接入仙网（本地存档）" };
      },

      dengLu: async (daoHao, miYao) => {
        if (!daoHao || !daoHao.trim()) {
          return { ok: false, msg: "请输入仙网道号" };
        }
        if (!miYao) {
          return { ok: false, msg: "请输入仙元密钥" };
        }
        const ming = daoHao.trim();

        // ---- 1. 先试服务端 ----
        const fu = await qingQiuJieKou("/api/auth/login", {
          method: "POST",
          body: JSON.stringify({ daoHao: ming, miYao }),
        });

        if (fu.keYong) {
          if (fu.cuoWu) return { ok: false, msg: fu.cuoWu };
          const jieGuo = fu.jieGuo ?? {};
          const gongXun = jieGuo.gongXun as { zhi?: number } | undefined;
          set({ isLoggedIn: true, currentDaoHao: ming, moShi: "server" });
          writeCurrentDaoHao(ming);
          huiFuCunDang(jieGuo.cunDang, ming, Number(gongXun?.zhi ?? 0));
          return { ok: true, msg: "接入仙网成功" };
        }

        // ---- 2. 本地存档兜底 ----
        const users = readAllUsers();
        const user = users.find((u) => u.daoHao === ming);
        if (!user) return { ok: false, msg: "仙网无此道号" };
        if (user.miYaoHash !== simpleHash(miYao)) {
          return { ok: false, msg: "仙元密钥错误" };
        }

        set({ isLoggedIn: true, currentDaoHao: ming, moShi: "local" });
        writeCurrentDaoHao(ming);
        const xiuShiStore = useXiuShiStore.getState();
        xiuShiStore.setXiuShi(user.xiuShiData);
        xiuShiStore.setGongXun(user.gongXun?.zhi ?? 0);
        return { ok: true, msg: "接入仙网成功（本地存档）" };
      },

      dengChu: async () => {
        if (get().moShi === "server") {
          await qingQiuJieKou("/api/auth/logout", { method: "POST" });
        }
        set({ isLoggedIn: false, currentDaoHao: null, moShi: null });
        writeCurrentDaoHao(null);
      },

      shangChuanCunDang: async (cunDang, gongXun) => {
        if (get().moShi !== "server") {
          // 本地模式：写回 users 表（沿用原有存档机制）
          const daoHao = get().currentDaoHao;
          if (daoHao) updateXiuShiData(daoHao, cunDang);
          return;
        }
        await qingQiuJieKou("/api/cun-dang", {
          method: "PUT",
          body: JSON.stringify({ cunDang, gongXun }),
        });
      },

      initFromStorage: () => {
        const daoHao = readCurrentDaoHao();
        if (!daoHao) return;

        const users = readAllUsers();
        const user = users.find((u) => u.daoHao === daoHao);
        if (!user) {
          set({ isLoggedIn: false, currentDaoHao: null, moShi: null });
          writeCurrentDaoHao(null);
          return;
        }

        set({ isLoggedIn: true, currentDaoHao: user.daoHao, moShi: get().moShi ?? "local" });

        const xiuShiStore = useXiuShiStore.getState();
        xiuShiStore.setXiuShi(user.xiuShiData);
        xiuShiStore.setGongXun(user.gongXun?.zhi ?? 0);
      },
    }),
    {
      name: "xian-wang-auth",
      partialize: (state) => ({
        isLoggedIn: state.isLoggedIn,
        currentDaoHao: state.currentDaoHao,
        moShi: state.moShi,
      }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          setTimeout(() => {
            state.initFromStorage();
          }, 0);
        }
      },
    }
  )
);
