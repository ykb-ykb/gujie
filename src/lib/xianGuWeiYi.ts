import type { PrismaClient } from "../../generated/prisma/client";
import { guChongList } from "@/data/mock/guChongData";
import type { GuChong } from "@/types/guChong";

/**
 * 仙蛊全服唯一性服务
 *
 * 原著铁律：仙蛊天生地养，同一时间全天下只有一只。
 * 数据库以 guChongId 作主键，一只仙蛊只能登记一名持有者；
 * 两人并发认领时由主键冲突裁决，先到先得。
 */

/** 仙蛊已被他人持有 */
export class XianGuYiBeiChiYouError extends Error {
  readonly chiYouZhe: string;

  constructor(chiYouZhe: string) {
    super(`仙蛊已被「${chiYouZhe}」持有。`);
    this.chiYouZhe = chiYouZhe;
  }
}

/** 转数不足，无法认领 */
export class XianGuZhuanShuBuZuError extends Error {
  readonly yaoQiu: number;

  constructor(yaoQiu: number) {
    super(`修为不足：认领此仙蛊至少需要 ${yaoQiu} 转。`);
    this.yaoQiu = yaoQiu;
  }
}

/** 取唯一仙蛊的图鉴数据；非仙蛊或非唯一仙蛊返回 null */
export function quWeiYiXianGu(guChongId: string): GuChong | null {
  const gu = guChongList.find((g) => g.id === guChongId);
  return gu && gu.shiXianGu && gu.weiYiXing ? gu : null;
}

/** 查询当前持有者，无人持有返回 null */
export async function chaXianGuChiYou(
  prisma: PrismaClient,
  guChongId: string
): Promise<{ daoHao: string; huoDeShiJian: string } | null> {
  const hang = await prisma.xianGuChiYou.findUnique({ where: { guChongId } });
  if (!hang) return null;
  return { daoHao: hang.daoHao, huoDeShiJian: hang.huoDeShiJian.toISOString() };
}

/** 认领仙蛊：先校验转数，再抢主键 */
export async function renLingXianGu(
  prisma: PrismaClient,
  daoHao: string,
  guChongId: string
): Promise<{ daoHao: string; huoDeShiJian: string }> {
  const gu = quWeiYiXianGu(guChongId);
  if (!gu) throw new Error("并非唯一仙蛊，无需登记。");

  const yongHu = await prisma.yongHu.findUnique({
    where: { daoHao },
    select: { cunDang: true },
  });
  if (!yongHu) throw new Error("仙籍存档不存在。");

  const cunDang = (yongHu.cunDang ?? {}) as Record<string, unknown>;
  const zhuanShu = Number(cunDang.zhuanShu) || 1;
  // 原著铁律：唯六转蛊仙辟得仙窍，方可豢养仙蛊；既存旧档仙蛊不删
  if (zhuanShu < 6 || !cunDang.xianQiaoLeiXing) {
    throw new XianGuZhuanShuBuZuError(6);
  }

  try {
    const hang = await prisma.xianGuChiYou.create({
      data: { guChongId, daoHao },
    });
    return { daoHao: hang.daoHao, huoDeShiJian: hang.huoDeShiJian.toISOString() };
  } catch (e) {
    if ((e as { code?: string }).code === "P2002") {
      const chiYou = await prisma.xianGuChiYou.findUnique({ where: { guChongId } });
      throw new XianGuYiBeiChiYouError(chiYou?.daoHao ?? "他人");
    }
    throw e;
  }
}

/** 释放仙蛊：仅当前持有者可释放 */
export async function shiFangXianGu(
  prisma: PrismaClient,
  daoHao: string,
  guChongId: string
): Promise<boolean> {
  const hang = await prisma.xianGuChiYou.findUnique({ where: { guChongId } });
  if (!hang) return false;
  if (hang.daoHao !== daoHao) throw new XianGuYiBeiChiYouError(hang.daoHao);
  await prisma.xianGuChiYou.delete({ where: { guChongId } });
  return true;
}
