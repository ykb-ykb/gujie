import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies, headers } from "next/headers";

/**
 * 会话（登录态）凭据
 *
 * 无状态方案：把道号与过期时间放进 payload，用 HMAC-SHA256 签名，
 * 整体塞进 httpOnly cookie。服务端不存 session 表，验签即认人。
 *
 * 密钥取 SESSION_SECRET；未配置时用开发默认值并在控制台告警，
 * 生产环境必须配置，否则换机器后旧 cookie 会全部失效。
 */

const COOKIE_MING = "gu-jie-hui-hua";
const YOU_XIAO_MIAO = 60 * 60 * 24 * 30; // 30 天

function miYao(): string {
  const s = process.env.SESSION_SECRET;
  if (s && s.trim()) return s;
  if (process.env.NODE_ENV === "production") {
    console.warn("[session] 未配置 SESSION_SECRET，正在使用不安全的默认值。");
  }
  return "gu-jie-dev-secret-please-change-me";
}

interface HuiHuaZaiHe {
  daoHao: string;
  exp: number;
}

/** 签名，产出 `payload.signature` */
export function qianFaHuiHua(daoHao: string): string {
  const zaiHe: HuiHuaZaiHe = {
    daoHao,
    exp: Date.now() + YOU_XIAO_MIAO * 1000,
  };
  const ti = Buffer.from(JSON.stringify(zaiHe), "utf8").toString("base64url");
  const qian = createHmac("sha256", miYao()).update(ti).digest("base64url");
  return `${ti}.${qian}`;
}

/** 验签并检查过期 */
export function yanZhengHuiHua(huihua: string | undefined | null): HuiHuaZaiHe | null {
  if (!huihua) return null;
  const [ti, qian] = huihua.split(".");
  if (!ti || !qian) return null;
  const qiWang = createHmac("sha256", miYao()).update(ti).digest("base64url");
  const a = Buffer.from(qian);
  const b = Buffer.from(qiWang);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const zaiHe = JSON.parse(Buffer.from(ti, "base64url").toString("utf8")) as HuiHuaZaiHe;
    if (!zaiHe?.daoHao || typeof zaiHe.exp !== "number") return null;
    if (Date.now() > zaiHe.exp) return null;
    return zaiHe;
  } catch {
    return null;
  }
}

/**
 * 是否为 https 请求
 *
 * 不能只看 NODE_ENV：云服务器用 http 裸奔时若给 cookie 打 Secure，
 * 浏览器会直接丢弃，登录态永远写不进去。以实际协议为准，
 * 反向代理（EdgeOne / nginx）会带 x-forwarded-proto。
 */
async function shiHttps(): Promise<boolean> {
  const h = await headers();
  const proto = (h.get("x-forwarded-proto") ?? "").split(",")[0].trim();
  return proto === "https";
}

/** 写入登录 cookie */
export async function sheZhiHuiHua(daoHao: string): Promise<void> {
  const c = await cookies();
  c.set(COOKIE_MING, qianFaHuiHua(daoHao), {
    httpOnly: true,
    sameSite: "lax",
    secure: await shiHttps(),
    path: "/",
    maxAge: YOU_XIAO_MIAO,
  });
}

/** 清除登录 cookie */
export async function qingChuHuiHua(): Promise<void> {
  const c = await cookies();
  c.delete(COOKIE_MING);
}

/** 读取并验签当前会话 */
export async function duHuiHua(): Promise<HuiHuaZaiHe | null> {
  const c = await cookies();
  return yanZhengHuiHua(c.get(COOKIE_MING)?.value);
}
