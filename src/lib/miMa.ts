import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

/**
 * 仙元密钥（密码）哈希
 *
 * 用 Node 自带的 scrypt，不引第三方加密库：
 *   存储格式 scrypt$N$saltHex$hashHex
 * 校验用 timingSafeEqual，避免比较时间侧信道。
 */

const N = 16384;
const KEY_LEN = 64;

/** 生成哈希串 */
export function haXiMiYao(miYao: string): string {
  const salt = randomBytes(16);
  const hash = scryptSync(miYao, salt, KEY_LEN, { N });
  return `scrypt$${N}$${salt.toString("hex")}$${hash.toString("hex")}`;
}

/** 校验密钥是否匹配存储的哈希 */
export function jiaoYanMiYao(miYao: string, cunChu: string): boolean {
  if (typeof cunChu !== "string") return false;
  const [suanFa, nStr, saltHex, hashHex] = cunChu.split("$");
  if (suanFa !== "scrypt" || !saltHex || !hashHex) return false;
  const n = Number(nStr);
  if (!Number.isFinite(n) || n <= 0) return false;
  try {
    const salt = Buffer.from(saltHex, "hex");
    const qiWang = Buffer.from(hashHex, "hex");
    const jiSuan = scryptSync(miYao, salt, qiWang.length, { N: n });
    return jiSuan.length === qiWang.length && timingSafeEqual(jiSuan, qiWang);
  } catch {
    return false;
  }
}
