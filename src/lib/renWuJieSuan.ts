import type { PrismaClient } from "../../generated/prisma/client";
import { cunDangShuRu } from "@/lib/db";
import { jieXiHuoBiBaoChou } from "@/lib/renWuGuiZe";

/**
 * 天道敕令结算服务（服务端状态机核心）
 *
 * 铁律：
 * 1. 付款与标记完成必须同一事务，接取者仙籍缺失则整笔回滚，绝不「只标完成不付钱」
 * 2. 结算前先 FOR UPDATE 锁任务行并复验状态，重复调用/并发调用不得重复付款
 * 3. 金额与币种只从服务端保存的 baoChou 文本解析，不信任客户端传参
 * 4. 货币存于 YongHu.cunDang JSON 的 yuanShi / xianYuanShi 字段
 */

type Tx = Parameters<Parameters<PrismaClient["$transaction"]>[0]>[0];

export type RenWuJieSuanJieGuo =
  | { zhuangTai: "yi-jie-suan"; jieQuZhe: string; jinE: number; huoBi: string }
  | { zhuangTai: "yi-chu-li" } // 状态已非「待确认」，视为已被处理
  | { zhuangTai: "wei-dao-qi" } // 尚未到确认截止时间
  | { zhuangTai: "cuo-wu"; msg: string };

/**
 * 结算单条敕令（幂等）。
 * - yaoQiuDaoQi=true 仅用于 7 天自动结算：要求 shenHeJieZhi 已到期
 * - yaoQiuDaoQi=false 用于颁布者手动确认
 */
export async function jieSuanDanGeRenWu(
  tx: Tx,
  renWuId: string,
  yaoQiuDaoQi: boolean
): Promise<RenWuJieSuanJieGuo> {
  // 1. 锁任务行：同一时刻只有一个事务能进入结算
  const renWuHang = await tx.$queryRaw<
    {
      zhuangTai: string;
      jieQuZhe: string[] | null;
      baoChou: string;
      shenHeJieZhi: Date | null;
    }[]
  >`
    SELECT "zhuangTai", "jieQuZhe", "baoChou", "shenHeJieZhi"
    FROM "fa_bu_ren_wu" WHERE "id" = ${renWuId} FOR UPDATE`;
  const renWu = renWuHang[0];
  if (!renWu) return { zhuangTai: "yi-chu-li" };
  if (renWu.zhuangTai !== "待确认") return { zhuangTai: "yi-chu-li" };

  if (yaoQiuDaoQi) {
    if (!renWu.shenHeJieZhi) return { zhuangTai: "wei-dao-qi" };
    if (new Date(renWu.shenHeJieZhi).getTime() > Date.now()) {
      return { zhuangTai: "wei-dao-qi" };
    }
  }

  // 2. 解析报酬（币种与金额以服务端任务文本为准）
  const jieQuZhe = Array.isArray(renWu.jieQuZhe) ? renWu.jieQuZhe : [];
  const jieQuZheDaoHao = jieQuZhe[jieQuZhe.length - 1];
  if (!jieQuZheDaoHao) {
    return { zhuangTai: "cuo-wu", msg: "敕令无接取者，无法结算。" };
  }
  const baoChou = jieXiHuoBiBaoChou(renWu.baoChou);
  if (!baoChou) {
    return { zhuangTai: "cuo-wu", msg: "报酬不是可结算的货币，无法结算。" };
  }

  // 3. 锁接取者存档行，复验存在后加钱
  const yongHuHang = await tx.$queryRaw<{ cun_dang: unknown }[]>`
    SELECT "cunDang" AS cun_dang FROM "yong_hu" WHERE "daoHao" = ${jieQuZheDaoHao} FOR UPDATE`;
  const hang = yongHuHang[0];
  if (!hang) {
    return {
      zhuangTai: "cuo-wu",
      msg: "接取者仙籍已注销，报酬无法发放。",
    };
  }
  const cunDang = hang.cun_dang as Record<string, unknown> | null;
  if (!cunDang || typeof cunDang !== "object") {
    return {
      zhuangTai: "cuo-wu",
      msg: "接取者存档缺失，报酬无法发放。",
    };
  }
  const zhi = baoChou.huoBi === "仙元石" ? "xianYuanShi" : "yuanShi";
  cunDang[zhi] = (Number(cunDang[zhi]) || 0) + baoChou.shuLiang;
  await tx.yongHu.update({
    where: { daoHao: jieQuZheDaoHao },
    data: { cunDang: cunDangShuRu(cunDang) },
  });

  // 4. 标记完成
  const xianZai = new Date();
  await tx.faBuRenWu.update({
    where: { id: renWuId },
    data: {
      zhuangTai: "已完成",
      wanChengShiJian: xianZai,
    },
  });

  return {
    zhuangTai: "yi-jie-suan",
    jieQuZhe: jieQuZheDaoHao,
    jinE: baoChou.shuLiang,
    huoBi: baoChou.huoBi,
  };
}

/**
 * 扫描并结算已过确认截止时间的敕令（列表/详情读取前调用）。
 * 每次最多处理 20 条，逐条独立事务；状态复验保证并发与重复调用不会重复付款。
 * 返回本次真正结算的条数。
 */
export async function jieSuanGuoQiRenWu(prisma: PrismaClient): Promise<number> {
  const guoQi = await prisma.faBuRenWu.findMany({
    where: { zhuangTai: "待确认", shenHeJieZhi: { lte: new Date() } },
    select: { id: true },
    orderBy: { shenHeJieZhi: "asc" },
    take: 20,
  });

  let shu = 0;
  for (const renWu of guoQi) {
    try {
      const jieGuo = await prisma.$transaction((tx) =>
        jieSuanDanGeRenWu(tx, renWu.id, true)
      );
      if (jieGuo.zhuangTai === "yi-jie-suan") shu += 1;
    } catch (e) {
      // 单条失败不阻塞其余敕令的下次结算
      console.error("[renWuJieSuan] 结算失败", renWu.id, e);
    }
  }
  return shu;
}
