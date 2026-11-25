"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { XiuShi } from "@/types/xiuShi";
import { useXiuShiStore } from "./useXiuShiStore";
import {
  readAllUsers,
  readCurrentDaoHao,
  writeCurrentDaoHao,
  updateXiuShiData,
  updateShangYunZiDuan,
} from "@/lib/userStorage";
import { guiFanHuaCunDang, tiQuGongXunZhi } from "@/lib/cunDang";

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

/** 会话 / 存档恢复阶段，守卫据此决定是否放行 */
export type HuiFuZhuangTai = "idle" | "huiFuZhong" | "yiJiuXu";

/** 云端存档冲突快照：另一台设备写入了更新版本，等待玩家抉择 */
export interface CunDangChongTu {
  cunDang: unknown;
  gongXun: unknown;
  banBen: number;
}

export interface AuthState {
  isLoggedIn: boolean;
  currentDaoHao: string | null;
  /** 当前走的是服务端还是本地存档 */
  moShi: DengLuMoShi;
  /** 会话恢复阶段：水合后先恢复，再允许守卫放行 */
  huiFuZhuangTai: HuiFuZhuangTai;
  /** 当前存档版本号（server 模式乐观并发控制） */
  cunDangBanBen: number;
  /** 非空时说明存在未决冲突，自动同步暂停并弹框 */
  cunDangChongTu: CunDangChongTu | null;
  /** 是否天意（管理员）；由服务端下发，前端仅用于入口展示，真正鉴权在接口层 */
  shiGuanLiYuan: boolean;
  /** 天意权限清单（只读） */
  quanXian: string[];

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

  /** 把当前修士存档推到服务端（仅 server 模式生效）；keepalive 用于页面卸载时保活 */
  shangChuanCunDang: (
    cunDang: XiuShi,
    gongXun?: { zhi: number; dengJi: string },
    keepalive?: boolean
  ) => Promise<void>;
  /** 水合后恢复会话与云端存档（503/网络回落本地，401 才登出） */
  huiFuHuiHua: () => Promise<void>;
  /** 采用云端冲突存档，丢弃本机未同步改动 */
  caiYongYunDuanCunDang: () => void;
  /** 以本机进度覆盖云端（显式 last-write-wins） */
  fuGaiYunDuanCunDang: () => Promise<void>;
  /** 关闭冲突弹框，稍后再处理 */
  qingKongChongTu: () => void;
}

/** 服务端接口是否可用（503 / 网络异常都视为不可用） */
async function qingQiuJieKou(
  url: string,
  init?: RequestInit
): Promise<{
  keYong: boolean;
  jieGuo?: Record<string, unknown>;
  cuoWu?: string;
  daiMa?: string;
  zhuangTai?: number;
}> {
  try {
    const r = await fetch(url, {
      ...init,
      headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
    });
    const shuJu = (await r.json().catch(() => ({}))) as Record<string, unknown>;
    if (r.status === 503) return { keYong: false, zhuangTai: r.status };
    if (!r.ok) {
      const cuoWu = typeof shuJu.error === "string" ? shuJu.error : "仙网紊乱。";
      const daiMa = typeof shuJu.code === "string" ? shuJu.code : undefined;
      return { keYong: true, cuoWu, daiMa, zhuangTai: r.status };
    }
    return { keYong: true, jieGuo: shuJu, zhuangTai: r.status };
  } catch {
    return { keYong: false };
  }
}

/** 恢复修士存档到 store */
function huiFuCunDang(cunDang: unknown, daoHao: string, gongXunZhi: number) {
  const xiuShiStore = useXiuShiStore.getState();
  const x = guiFanHuaCunDang(cunDang);
  if (x) {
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
      huiFuZhuangTai: "idle",
      cunDangBanBen: 0,
      cunDangChongTu: null,
      shiGuanLiYuan: false,
      quanXian: [],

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

        // ---- 注册只走云端，服务端不可用直接失败，绝不写本地 ----
        const fu = await qingQiuJieKou("/api/auth/register", {
          method: "POST",
          body: JSON.stringify({ daoHao: ming, miYao, cunDang: xiuShiData }),
        });

        if (!fu.keYong) {
          return { ok: false, msg: "天机未通，暂不能注册" };
        }
        if (fu.cuoWu) return { ok: false, msg: fu.cuoWu };

        const jieGuo = fu.jieGuo ?? {};
        set({
          isLoggedIn: true,
          currentDaoHao: ming,
          moShi: "server",
          huiFuZhuangTai: "yiJiuXu",
          cunDangBanBen: Number(jieGuo.banBen) || 0,
          shiGuanLiYuan: jieGuo.shiGuanLiYuan === true,
          quanXian: Array.isArray(jieGuo.quanXian) ? (jieGuo.quanXian as string[]) : [],
        });
        writeCurrentDaoHao(ming);
        useXiuShiStore.getState().setXiuShi(xiuShiData);
        useXiuShiStore.getState().setGongXun(0);
        return { ok: true, msg: "仙籍录入成功，已接入仙网" };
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
          if (fu.cuoWu) {
            // 云端查无此号时，允许回落本机离线存档（早年未配库时建的号）；
            // 密钥错误、封禁等其余错误仍直接提示，不掩盖真实问题。
            if (!fu.cuoWu.startsWith("仙网无此道号")) {
              return { ok: false, msg: fu.cuoWu };
            }
          } else {
            const jieGuo = fu.jieGuo ?? {};
            const gongXun = jieGuo.gongXun as { zhi?: number } | undefined;
            set({
              isLoggedIn: true,
              currentDaoHao: ming,
              moShi: "server",
              huiFuZhuangTai: "yiJiuXu",
              cunDangBanBen: Number(jieGuo.banBen) || 0,
              shiGuanLiYuan: jieGuo.shiGuanLiYuan === true,
              quanXian: Array.isArray(jieGuo.quanXian) ? (jieGuo.quanXian as string[]) : [],
            });
            writeCurrentDaoHao(ming);
            huiFuCunDang(jieGuo.cunDang, ming, Number(gongXun?.zhi ?? 0));
            return { ok: true, msg: "接入仙网成功" };
          }
        }

        // ---- 2. 本地存档兜底（云端无此道号 / 天机未通） ----
        const users = readAllUsers();
        const user = users.find((u) => u.daoHao === ming);
        if (!user) return { ok: false, msg: "仙网无此道号" };
        if (user.miYaoHash !== simpleHash(miYao)) {
          return { ok: false, msg: "仙元密钥错误" };
        }

        // 本机密钥通过后，先在回落点自动上云：只新建，绝不覆盖云端
        const qianYiId = user.qianYiId || crypto.randomUUID();
        if (!user.qianYiId) {
          // 只补可选字段，其余本机记录原样保留
          updateShangYunZiDuan(ming, { qianYiId });
        }

        const shangYun = await qingQiuJieKou("/api/auth/qian-yi/auto", {
          method: "POST",
          body: JSON.stringify({
            daoHao: ming,
            miYao,
            cunDang: user.xiuShiData,
            gongXun: user.gongXun,
            qianYiId,
          }),
        });

        if (shangYun.keYong && !shangYun.cuoWu) {
          const jieGuo = shangYun.jieGuo ?? {};
          const yunDuanBanBen = Number(jieGuo.banBen) || 0;
          set({
            isLoggedIn: true,
            currentDaoHao: ming,
            moShi: "server",
            huiFuZhuangTai: "yiJiuXu",
            cunDangBanBen: yunDuanBanBen,
            shiGuanLiYuan: jieGuo.shiGuanLiYuan === true,
            quanXian: Array.isArray(jieGuo.quanXian) ? (jieGuo.quanXian as string[]) : [],
          });
          writeCurrentDaoHao(ming);
          huiFuCunDang(jieGuo.cunDang, ming, tiQuGongXunZhi(jieGuo.gongXun));
          updateShangYunZiDuan(ming, {
            yiShangYun: true,
            shangYunShiJian: new Date().toISOString(),
            yunDuanBanBen,
          });
          return { ok: true, msg: "本机旧档已自动上云" };
        }

        // 上云失败：保留原行为，仍以本机旧档进入
        const shiChongTu =
          shangYun.keYong &&
          (shangYun.daiMa === "DAO_HAO_CONFLICT" || shangYun.zhuangTai === 409);

        set({
          isLoggedIn: true,
          currentDaoHao: ming,
          moShi: "local",
          shiGuanLiYuan: false,
          quanXian: [],
        });
        writeCurrentDaoHao(ming);
        const xiuShiStore = useXiuShiStore.getState();
        const guiFan = guiFanHuaCunDang(user.xiuShiData);
        xiuShiStore.setXiuShi(guiFan ?? user.xiuShiData);
        xiuShiStore.setGongXun(user.gongXun?.zhi ?? 0);
        return {
          ok: true,
          msg: shiChongTu
            ? "云端道号已被占用，暂以本机旧档继续，请联系天意"
            : "天机未通，暂用本机旧档",
        };
      },

      dengChu: async () => {
        if (get().moShi === "server") {
          await qingQiuJieKou("/api/auth/logout", { method: "POST" });
        }
        set({
          isLoggedIn: false,
          currentDaoHao: null,
          moShi: null,
          shiGuanLiYuan: false,
          quanXian: [],
        });
        writeCurrentDaoHao(null);
      },

      shangChuanCunDang: async (cunDang, gongXun, keepalive = false) => {
        if (get().moShi !== "server") {
          // 本地模式：写回 users 表（沿用原有存档机制）
          const daoHao = get().currentDaoHao;
          if (daoHao) updateXiuShiData(daoHao, cunDang);
          return;
        }
        if (get().huiFuZhuangTai !== "yiJiuXu") return;
        if (get().cunDangChongTu) return; // 存在未决冲突时停止自动同步，避免静默覆盖
        const banBen = get().cunDangBanBen;
        try {
          const r = await fetch("/api/cun-dang", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            keepalive,
            body: JSON.stringify({ cunDang, gongXun, banBen }),
          });
          if (r.status === 503) return;
          const tiWen = (await r.json().catch(() => ({}))) as Record<string, unknown>;
          if (r.status === 409) {
            if (tiWen.code === "CUN_DANG_CONFLICT") {
              set({
                cunDangChongTu: {
                  cunDang: tiWen.cunDang,
                  gongXun: tiWen.gongXun,
                  banBen: Number(tiWen.banBen) || 0,
                },
              });
            }
            return;
          }
          if (!r.ok) return;
          const xinBanBen = Number(tiWen.banBen);
          if (Number.isFinite(xinBanBen)) set({ cunDangBanBen: xinBanBen });
        } catch {
          // 网络异常静默，下次变更再试
        }
      },

      /**
       * 水合后恢复会话与云端存档：
       * - 503 / 网络异常 → 回落本地存档（initFromStorage），不清会话
       * - 401 → 会话失效，登出
       * - 200 → 载入云端存档与功勋
       * 守卫必须等 huiFuZhuangTai === "yiJiuXu" 才放行，避免刷新先闪默认假数据。
       */
      huiFuHuiHua: async () => {
        if (get().huiFuZhuangTai === "huiFuZhong") return;
        set({ huiFuZhuangTai: "huiFuZhong" });
        try {
          const r = await fetch("/api/auth/me", { cache: "no-store" });
          if (r.status === 503) {
            get().initFromStorage();
            return;
          }
          if (r.status === 401 || r.status === 403) {
            set({
              isLoggedIn: false,
              currentDaoHao: null,
              moShi: null,
              cunDangBanBen: 0,
              shiGuanLiYuan: false,
              quanXian: [],
            });
            writeCurrentDaoHao(null);
            return;
          }
          if (!r.ok) throw new Error(`me HTTP ${r.status}`);
          const tiWen = (await r.json().catch(() => ({}))) as Record<string, unknown>;
          const daoHao = typeof tiWen.daoHao === "string" ? tiWen.daoHao : null;
          if (!daoHao) {
            get().initFromStorage();
            return;
          }
          set({
            isLoggedIn: true,
            currentDaoHao: daoHao,
            moShi: "server",
            cunDangBanBen: Number(tiWen.banBen) || 0,
            shiGuanLiYuan: tiWen.shiGuanLiYuan === true,
            quanXian: Array.isArray(tiWen.quanXian) ? (tiWen.quanXian as string[]) : [],
          });
          writeCurrentDaoHao(daoHao);
          const x = guiFanHuaCunDang(tiWen.cunDang);
          if (x) {
            useXiuShiStore.getState().setXiuShi({ ...x, mingCheng: x.mingCheng || daoHao });
          } else {
            get().initFromStorage();
          }
          useXiuShiStore.getState().setGongXun(tiQuGongXunZhi(tiWen.gongXun));
        } catch {
          get().initFromStorage();
        } finally {
          set({ huiFuZhuangTai: "yiJiuXu" });
        }
      },

      qingKongChongTu: () => set({ cunDangChongTu: null }),

      caiYongYunDuanCunDang: () => {
        const chongTu = get().cunDangChongTu;
        if (!chongTu) return;
        const x = guiFanHuaCunDang(chongTu.cunDang);
        const daoHao = get().currentDaoHao;
        if (x) {
          useXiuShiStore.getState().setXiuShi({
            ...x,
            mingCheng: x.mingCheng || daoHao || "无名修士",
          });
        }
        useXiuShiStore.getState().setGongXun(tiQuGongXunZhi(chongTu.gongXun));
        set({ cunDangBanBen: chongTu.banBen, cunDangChongTu: null });
      },

      fuGaiYunDuanCunDang: async () => {
        const chongTu = get().cunDangChongTu;
        if (!chongTu) return;
        // 以云端最新版本号为基底，把本机进度强制推上去（显式覆盖）
        set({ cunDangBanBen: chongTu.banBen, cunDangChongTu: null });
        const s = useXiuShiStore.getState();
        await get().shangChuanCunDang(s.xiuShi, { zhi: s.gongXunZhi, dengJi: s.gongXunDengJi });
      },

      initFromStorage: () => {
        const daoHao = readCurrentDaoHao();
        if (!daoHao) return;

        const users = readAllUsers();
        const user = users.find((u) => u.daoHao === daoHao);
        if (!user) {
          set({
            isLoggedIn: false,
            currentDaoHao: null,
            moShi: null,
            shiGuanLiYuan: false,
            quanXian: [],
          });
          writeCurrentDaoHao(null);
          return;
        }

        set({
          isLoggedIn: true,
          currentDaoHao: user.daoHao,
          moShi: get().moShi ?? "local",
          shiGuanLiYuan: false,
          quanXian: [],
        });

        const xiuShiStore = useXiuShiStore.getState();
        const guiFan = guiFanHuaCunDang(user.xiuShiData);
        xiuShiStore.setXiuShi(guiFan ?? user.xiuShiData);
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
      onRehydrateStorage: () => () => {
        // 水合完成后统一走 huiFuHuiHua：server 模式调 /api/auth/me 恢复，
        // 无库（503）或网络异常再回落本地 initFromStorage。
        void useAuthStore.getState().huiFuHuiHua();
      },
    }
  )
);
