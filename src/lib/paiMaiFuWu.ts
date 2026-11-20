import { randomUUID } from "node:crypto";
import type { PrismaClient } from "../../generated/prisma/client";
import { cunDangShuRu } from "@/lib/db";

/**
 * 宝黄天拍卖服务层（服务端状态机核心）
 *
 * 铁律：
 * 1. 出价即冻结——FROZEN 出价占用用户货币，一份钱不能押两个拍品
 * 2. 结拍唯一依据 jieShuShiJian，任何人（含买家自己）触发结算，结果幂等
 * 3. 所有资金变动必须在事务内，且先 FOR UPDATE 行锁用户存档，杜绝 TOCTOU
 * 4. 货币存于 YongHu.cunDang JSON 的 yuanShi / xianYuanShi 字段
 */

type Tx = Parameters<Parameters<PrismaClient["$transaction"]>[0]>[0];

/** 结算一笔过期的 FROZEN 出价，把冻结金额退回出价者存档 */
async function tuiHuanChuJia(tx: Tx, chuJiaId: string): Promise<void> {
  const chuJia = await tx.baoHuangTianChuJia.findUnique({ where: { id: chuJiaId } });
  if (!chuJia || chuJia.zhuangTai !== "FROZEN") return;
  const zhi = chuJia.huoBiLeiXing === "仙元石" ? "xianYuanShi" : "yuanShi";
  const yongHu = await tx.$queryRaw<{ cun_dang: unknown }[]>`
    SELECT "cunDang" AS cun_dang FROM "yong_hu" WHERE "daoHao" = ${chuJia.chuJiaZheBianHao} FOR UPDATE`;
  const hang = yongHu[0];
  if (!hang) return;
  const cunDang = hang.cun_dang as Record<string, unknown>;
  const dangQian = Number(cunDang[zhi]) || 0;
  cunDang[zhi] = dangQian + chuJia.jinE;
  await tx.yongHu.update({
    where: { daoHao: chuJia.chuJiaZheBianHao },
    data: { cunDang: cunDangShuRu(cunDang) },
  });
  await tx.baoHuangTianChuJia.update({
    where: { id: chuJiaId },
    data: { zhuangTai: "REFUNDED" },
  });
}

/**
 * 结算单个拍品（幂等）。
 * - 有 FROZEN 出价：最高者 SETTLED 交付，其余 REFUNDED，拍品置 SOLD
 * - 无 FROZEN 出价：拍品置 LIU_PAI
 * 返回结算结果描述；若拍品不是 OPEN 则返回 null（已被他人结算）
 */
export async function jieSuanDanGePaiPin(
  tx: Tx,
  shangPinId: string
): Promise<{ zhuangTai: string; maiJiaBianHao?: string } | null> {
  // 条件更新做状态闸门：只有第一个把 OPEN 改掉的事务才能结算（幂等保证）
  const qiangZhan = await tx.baoHuangTianShangPin.updateMany({
    where: { id: shangPinId, zhuangTai: "OPEN" },
    data: { zhuangTai: "SOLD" }, // 先占位，无出价时下面会改回 LIU_PAI
  });
  if (qiangZhan.count === 0) return null;

  const paiPin = await tx.baoHuangTianShangPin.findUnique({
    where: { id: shangPinId },
    include: {
      chuJiaJiLu: {
        where: { zhuangTai: "FROZEN" },
        orderBy: { jinE: "desc" },
      },
    },
  });
  if (!paiPin) return null;

  const zuiGao = paiPin.chuJiaJiLu[0];

  if (!zuiGao) {
    // 流拍：改状态即可，无资金流动
    await tx.baoHuangTianShangPin.update({
      where: { id: shangPinId },
      data: { zhuangTai: "LIU_PAI" },
    });
    return { zhuangTai: "LIU_PAI" };
  }

  // 交付：买家存档 beiBao 追加商品条目
  const zhi = zuiGao.huoBiLeiXing === "仙元石" ? "xianYuanShi" : "yuanShi";
  const maiJia = await tx.$queryRaw<{ cun_dang: unknown }[]>`
    SELECT "cunDang" AS cun_dang FROM "yong_hu" WHERE "daoHao" = ${zuiGao.chuJiaZheBianHao} FOR UPDATE`;
  const hang = maiJia[0];
  if (hang) {
    const cunDang = hang.cun_dang as Record<string, unknown>;
    const beiBao = Array.isArray(cunDang.beiBao) ? (cunDang.beiBao as object[]) : [];
    beiBao.push({
      id: `bh-${shangPinId}`,
      name: paiPin.mingCheng,
      type: zuiGao.huoBiLeiXing === "仙元石" ? "仙材" : "凡材",
      rank: zuiGao.huoBiLeiXing === "仙元石" ? 6 : 1,
      description: paiPin.miaoShu ?? "宝黄天拍得之物。",
      usage: ["其他"],
      shuLiang: 1,
    });
    cunDang.beiBao = beiBao;
    await tx.yongHu.update({
      where: { daoHao: zuiGao.chuJiaZheBianHao },
      data: { cunDang: cunDangShuRu(cunDang) },
    });
  }

  await tx.baoHuangTianChuJia.update({
    where: { id: zuiGao.id },
    data: { zhuangTai: "SETTLED" },
  });
  await tx.baoHuangTianShangPin.update({
    where: { id: shangPinId },
    data: { maiJiaBianHao: zuiGao.chuJiaZheBianHao, dangQianZuiGaoChuJia: zuiGao.jinE },
  });

  // 其余 FROZEN 出价全额退还
  for (const qiTa of paiPin.chuJiaJiLu.slice(1)) {
    await tuiHuanChuJia(tx, qiTa.id);
  }

  return { zhuangTai: "SOLD", maiJiaBianHao: zuiGao.chuJiaZheBianHao };
}

/** 扫描并结算全部过期拍品（列表拉取 / 手动结拍前调用） */
export async function jieSuanGuoQiPaiPin(prisma: PrismaClient): Promise<number> {
  const guoQi = await prisma.baoHuangTianShangPin.findMany({
    where: { zhuangTai: "OPEN", jieShuShiJian: { lte: new Date() } },
    select: { id: true },
  });
  let shu = 0;
  for (const p of guoQi) {
    await prisma.$transaction(async (tx) => {
      const jieGuo = await jieSuanDanGePaiPin(tx, p.id);
      if (jieGuo) shu += 1;
    });
  }
  return shu;
}

/** 生成出价者匿名代号（与前端 generateChuJiaZheDaiHao 风格一致） */
export function shengChengDaiHao(zhuanShu: number): string {
  const jing = zhuanShu >= 6 ? "仙" : "凡";
  return `${jing}-甲-${randomUUID().slice(0, 4).toUpperCase()}`;
}
