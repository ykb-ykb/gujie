/**
 * 天意香火供奉 · 服务端结算（扩展包四）
 *
 * 职责：把支付回调落成事务化的幂等结算——
 *   1. 条件更新抢占闸门：仅「待支付」→「已支付」，重复回调天然幂等；
 *   2. 写入供奉记录（唯一订单号约束兜底）；
 *   3. 给供奉者存档加香火愿力（FOR UPDATE 行锁 + 读改写）；
 *   4. 金额到达上限时追加「天意法旨」公告。
 *
 * 全部在一个事务内完成，任一步失败整体回滚，易支付会收到 error 并重试通知。
 */

import type { PrismaClient } from "../../generated/prisma/client";
import { cunDangShuRu } from "@/lib/db";
import { jiSuanYuanLi, piPeiChengHao, XIANG_HUO_JIN_E_MAX } from "@/types";

type Tx = Parameters<Parameters<PrismaClient["$transaction"]>[0]>[0];

export interface JieSuanCanShu {
  dingDanHao: string;
  xianJiBianHao: string;
  /** 供奉者仙网道号（登录用户才有；游客供奉只记档不加愿力） */
  daoHao?: string | null;
  jinE: number;
  fuYan?: string;
  niMing: boolean;
}

export interface JieSuanJieGuo {
  /** 是否首次结算；false 表示重复回调被幂等闸门拦下 */
  shouCi: boolean;
  yuanLi: number;
  chengHao: string;
  shiJian: string;
}

/**
 * 幂等结算单笔供奉
 *
 * 前置：调用方已完成验签、订单存在性、金额一致性校验。
 * 状态机唯一依据：订单行的 zhuangTai 条件更新（updateMany 抢占计数）。
 */
export async function jieSuanGongFengShiWu(
  prisma: PrismaClient,
  can: JieSuanCanShu
): Promise<JieSuanJieGuo> {
  const shiJian = new Date().toISOString();
  const yuanLi = jiSuanYuanLi(can.jinE);
  const chengHao = piPeiChengHao(can.jinE);

  return prisma.$transaction(async (tx: Tx) => {
    // 1. 幂等闸门：仅「待支付」可被置为「已支付」，抢不到说明已结算过
    const qiangZhan = await tx.realWorldPayment.updateMany({
      where: { dingDanHao: can.dingDanHao, zhuangTai: "待支付" },
      data: { zhuangTai: "已支付", zhiFuShiJian: shiJian },
    });
    if (qiangZhan.count === 0) {
      return { shouCi: false, yuanLi, chengHao, shiJian };
    }

    // 2. 供奉记录（dingDanHao 唯一约束兜底，重复插入会抛错回滚）
    await tx.xiangHuoGongFeng.create({
      data: {
        id: `xh-${can.dingDanHao}`,
        xianJiBianHao: can.xianJiBianHao,
        jinE: can.jinE,
        yuanLi,
        chengHao,
        fuYan: can.fuYan && can.fuYan.length > 0 ? can.fuYan : null,
        niMing: can.niMing,
        shiJian,
        dingDanHao: can.dingDanHao,
      },
    });

    // 3. 供奉者存档加愿力：行锁读改写，防止并发丢单
    if (can.daoHao) {
      const suoDing = await tx.$queryRaw<{ cunDang: unknown }[]>`
        SELECT "cunDang" FROM "yong_hu" WHERE "daoHao" = ${can.daoHao} FOR UPDATE`;
      const cunDang = suoDing[0]?.cunDang;
      if (cunDang && typeof cunDang === "object" && !Array.isArray(cunDang)) {
        const xinCunDang = { ...(cunDang as Record<string, unknown>) };
        const dangQian =
          typeof xinCunDang.xiangHuoYuanLi === "number"
            ? xinCunDang.xiangHuoYuanLi
            : 0;
        xinCunDang.xiangHuoYuanLi = dangQian + yuanLi;
        await tx.yongHu.update({
          where: { daoHao: can.daoHao },
          data: { cunDang: cunDangShuRu(xinCunDang) },
        });
      }
    }

    // 4. 金额到达上限：追加「天意法旨」公告
    if (can.jinE >= XIANG_HUO_JIN_E_MAX) {
      await tx.tianYiGongGao.create({
        data: {
          id: `gg-xh-${can.dingDanHao}`,
          tianYiId: "tian-yi",
          tianYiGongGao: `${can.xianJiBianHao}重塑殿堂，赐号「殿堂护法」。`,
          faBuShiJian: shiJian,
          yiFaBu: true,
          yiErCiQueRen: true,
        },
      });
    }

    return { shouCi: true, yuanLi, chengHao, shiJian };
  });
}

/**
 * 按订单号取订单（DB 优先，失败回落调用方的内存读取器）
 * 返回 null 表示两边都没有——调用方据此回 404。
 */
export async function huoQuDingDanShuangLu(
  prisma: PrismaClient | null,
  dingDanHao: string,
  neiCunHuoQu: () => { zhuangTai: string; jinE: number; xianJiBianHao: string } | undefined
): Promise<
  | { laiYuan: "db"; jinE: number; xianJiBianHao: string; daoHao: string | null }
  | { laiYuan: "neiCun"; jinE: number; xianJiBianHao: string; zhuangTai: string }
  | null
> {
  if (prisma) {
    try {
      const dingDan = await prisma.realWorldPayment.findUnique({
        where: { dingDanHao },
        select: { jinE: true, xianJiBianHao: true, daoHao: true, zhuangTai: true },
      });
      if (dingDan) {
        return {
          laiYuan: "db",
          jinE: dingDan.jinE,
          xianJiBianHao: dingDan.xianJiBianHao,
          daoHao: dingDan.daoHao,
        };
      }
    } catch (e) {
      console.error("[gong-feng] 订单查询失败，回落内存：", e);
    }
  }
  const neiCun = neiCunHuoQu();
  if (neiCun) {
    return {
      laiYuan: "neiCun",
      jinE: neiCun.jinE,
      xianJiBianHao: neiCun.xianJiBianHao,
      zhuangTai: neiCun.zhuangTai,
    };
  }
  return null;
}
