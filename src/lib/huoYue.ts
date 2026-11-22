import { quPrisma } from "@/lib/db";

/**
 * 日活统计
 *
 * 每人每天最多写一行日志（huo_yue_ri_zhi，唯一键 daoHao+riQi）。
 * 日期统一按 Asia/Shanghai 计算，避免服务器 UTC 在凌晨跨日错位。
 * 只在跨天后的首次活跃写库，避免每次 /api/auth/me 都产生写入。
 */

type Prisma = ReturnType<typeof quPrisma>;

const SHANG_HAI_PIAN_YI = 8 * 60 * 60 * 1000;

/** 上海时区的今天，YYYY-MM-DD */
export function dangRiShangHai(shiJian: number = Date.now()): string {
  return new Date(shiJian + SHANG_HAI_PIAN_YI).toISOString().slice(0, 10);
}

/** 最近 n 天（含今天）的日期列表，由旧到新 */
export function zuiJinRiQi(n: number): string[] {
  const jin = Date.now();
  const lieBiao: string[] = [];
  for (let i = n - 1; i >= 0; i -= 1) {
    lieBiao.push(dangRiShangHai(jin - i * 24 * 60 * 60 * 1000));
  }
  return lieBiao;
}

/** 记录一次活跃：跨天时更新最近活跃时间并补一行日活日志 */
export async function jiLuHuoYue(
  prisma: Prisma,
  yongHu: { daoHao: string; zuiHouHuoYue: Date | null }
): Promise<void> {
  const riQi = dangRiShangHai();
  if (yongHu.zuiHouHuoYue) {
    const yiJiRiQi = dangRiShangHai(yongHu.zuiHouHuoYue.getTime());
    if (yiJiRiQi === riQi) return;
  }

  try {
    await prisma.$transaction([
      prisma.yongHu.update({
        where: { daoHao: yongHu.daoHao },
        data: { zuiHouHuoYue: new Date() },
      }),
      prisma.huoYueRiZhi.upsert({
        where: { daoHao_riQi: { daoHao: yongHu.daoHao, riQi } },
        create: { id: `hy-${yongHu.daoHao}-${riQi}`, daoHao: yongHu.daoHao, riQi },
        update: {},
      }),
    ]);
  } catch (e) {
    // 统计失败不能影响正常登录与游戏
    console.error("[huoYue] 活跃记录失败", e);
  }
}
