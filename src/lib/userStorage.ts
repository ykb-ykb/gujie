/**
 * 仙网用户本地存储模块
 *
 * 唯一的 localStorage 读写入口，供 authStore 与 useXiuShiStore 共享，
 * 避免两个 store 之间的循环依赖。
 *
 * localStorage key: "xian-wang-yong-hu"
 * 存储结构：JSON 数组，每项 { daoHao, miYaoHash, xiuShiData }
 */

import type { XiuShi } from "@/types/xiuShi";

/** 仙网用户存储条目 */
export interface XianWangYongHu {
  /** 仙网道号 */
  daoHao: string;
  /** 仙元密钥哈希 */
  miYaoHash: string;
  /** 修士完整数据 */
  xiuShiData: XiuShi;
  /** 天庭功勋（不在 xiuShi 里，需单独持久化） */
  gongXun?: { zhi: number; dengJi: string };
  /** 上云幂等键（一次性生成后复用） */
  qianYiId?: string;
  /** 是否已自动上云 */
  yiShangYun?: boolean;
  /** 上云时间（ISO 字符串） */
  shangYunShiJian?: string;
  /** 上云时的云端存档版本号 */
  yunDuanBanBen?: number;
}

const STORAGE_KEY = "xian-wang-yong-hu";
const CURRENT_USER_KEY = "xian-wang-dang-qian-yong-hu";

/** 从 localStorage 读取所有用户 */
export function readAllUsers(): XianWangYongHu[] {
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
export function writeAllUsers(users: XianWangYongHu[]): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(users));
}

/** 读取当前登录道号 */
export function readCurrentDaoHao(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(CURRENT_USER_KEY);
}

/** 写入当前登录道号 */
export function writeCurrentDaoHao(daoHao: string | null): void {
  if (typeof window === "undefined") return;
  if (daoHao) {
    window.localStorage.setItem(CURRENT_USER_KEY, daoHao);
  } else {
    window.localStorage.removeItem(CURRENT_USER_KEY);
  }
}

/**
 * 更新指定道号用户的修士数据（回写存档）
 * 若用户不存在则不操作
 */
export function updateXiuShiData(daoHao: string, xiuShi: XiuShi): void {
  if (!daoHao) return;
  const users = readAllUsers();
  const idx = users.findIndex((u) => u.daoHao === daoHao);
  if (idx < 0) return;
  users[idx] = { ...users[idx], xiuShiData: xiuShi };
  writeAllUsers(users);
}

/** 上云相关可选字段 */
export type ShangYunZiDuan = Pick<
  XianWangYongHu,
  "qianYiId" | "yiShangYun" | "shangYunShiJian" | "yunDuanBanBen"
>;

/**
 * 只更新指定道号记录的上云可选字段。
 * 不改动 xiuShiData / miYaoHash / gongXun，也不删除记录；
 * 用户不存在时静默返回。
 */
export function updateShangYunZiDuan(daoHao: string, ziDuan: ShangYunZiDuan): void {
  if (!daoHao) return;
  const users = readAllUsers();
  const idx = users.findIndex((u) => u.daoHao === daoHao);
  if (idx < 0) return;
  users[idx] = { ...users[idx], ...ziDuan };
  writeAllUsers(users);
}

/** 读取指定道号的天庭功勋 */
export function readGongXunData(
  daoHao: string
): { zhi: number; dengJi: string } | null {
  if (!daoHao) return null;
  const users = readAllUsers();
  const user = users.find((u) => u.daoHao === daoHao);
  if (!user?.gongXun) return null;
  const zhi = Number(user.gongXun.zhi);
  return {
    zhi: Number.isFinite(zhi) ? Math.max(0, Math.floor(zhi)) : 0,
    dengJi: user.gongXun.dengJi ?? "新晋",
  };
}

/** 回写指定道号的天庭功勋 */
export function updateGongXunData(
  daoHao: string,
  zhi: number,
  dengJi: string
): void {
  if (!daoHao) return;
  const users = readAllUsers();
  const idx = users.findIndex((u) => u.daoHao === daoHao);
  if (idx < 0) return;
  users[idx] = { ...users[idx], gongXun: { zhi, dengJi } };
  writeAllUsers(users);
}
