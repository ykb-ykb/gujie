import { PrismaClient, Prisma } from "../../generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

/**
 * Prisma 客户端（PostgreSQL）
 *
 * Prisma 7 起 PrismaClient 必须显式传入 driver adapter，
 * 连接串从 DATABASE_URL 读；没有配置时返回 null，
 * 上层据此回落到「本地存档模式」，保证没有数据库也能跑站。
 *
 * 开发环境挂到 globalThis，避免热更新反复建连接池。
 */

const quanJu = globalThis as unknown as {
  __guJiePrisma?: PrismaClient | null;
};

function chuangJian(): PrismaClient | null {
  const url = process.env.DATABASE_URL;
  if (!url || !url.trim()) return null;
  try {
    const adapter = new PrismaPg({ connectionString: url });
    return new PrismaClient({ adapter });
  } catch (e) {
    console.error("[db] Prisma 初始化失败：", e);
    return null;
  }
}

/** 全局单例；未配置 DATABASE_URL 时为 null */
export const prisma: PrismaClient | null =
  quanJu.__guJiePrisma !== undefined ? quanJu.__guJiePrisma : chuangJian();

if (process.env.NODE_ENV !== "production") {
  quanJu.__guJiePrisma = prisma;
}

/** 数据库是否就绪（注册/登录是否走后端） */
export function shuJuKuJiuXu(): boolean {
  return prisma !== null;
}

/**
 * 取客户端，未配置时抛出带业务文案的错误
 * 路由层统一捕获后返回 503，前端据此回落本地模式。
 */
export function quPrisma(): PrismaClient {
  if (!prisma) {
    throw new ShuJuKuWeiPeiZhiError();
  }
  return prisma;
}

export class ShuJuKuWeiPeiZhiError extends Error {
  constructor() {
    super("天机未通：数据库尚未配置（DATABASE_URL 为空）。");
    this.name = "ShuJuKuWeiPeiZhiError";
  }
}

/**
 * 把读改写后的存档对象转成 Prisma JSON 输入类型
 * raw SQL 读出的 JsonNode 是 Record<string, unknown>，
 * 与 Prisma.InputJsonValue 结构不兼容，这里统一收口转换。
 */
export function cunDangShuRu(x: Record<string, unknown>): Prisma.InputJsonValue {
  return x as unknown as Prisma.InputJsonValue;
}
