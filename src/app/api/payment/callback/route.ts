import { createHmac, timingSafeEqual } from "node:crypto";
import {
  huoQuDingDan,
  gengXinDingDanZhuangTai,
  tianJiaGongFengJiLu,
  tianJiaBoBao,
  tianJiaTianYiGongGao,
} from "@/lib/paymentStore";
import {
  jiSuanYuanLi,
  piPeiChengHao,
  shengChengGongFengBoBao,
  XIANG_HUO_JIN_E_MAX,
} from "@/types";
import type { XiangHuoGongFeng, TianYiGongGao } from "@/types";

/**
 * 天意香火供奉 · 支付网关回调接口
 * 严格遵循《仙网中枢》扩展包四·第三十七章 37.6 节
 *
 * 回调成功后：
 *   1. 计算愿力：amount × 3
 *   2. 匹配称号
 *   3. 写入供奉记录
 *   4. 触发全服广播（按金额区间）
 *   5. 若金额=200，额外触发「天意法旨」级别的全服公告
 *
 * 安全：校验 HMAC-SHA256 签名，使用定时安全比较；按订单号幂等。
 */

/** HMAC-SHA256 签名 */
function shengChengQianMing(canShu: string, miYao: string): string {
  return createHmac("sha256", miYao).update(canShu).digest("hex");
}

/** 定时安全比较，防时序攻击 */
function anQuanBiJiao(a: string, b: string): boolean {
  const aBuf = Buffer.from(a);
  const bBuf = Buffer.from(b);
  if (aBuf.length !== bBuf.length) return false;
  return timingSafeEqual(aBuf, bBuf);
}

export async function POST(request: Request) {
  // 1. 解析回调体
  let tiWen: unknown;
  try {
    tiWen = await request.json();
  } catch {
    return Response.json({ error: "回调体非合法 JSON。" }, { status: 400 });
  }

  const { dingDanHao, niMing, fuYan, qianMing } = (tiWen ?? {}) as {
    dingDanHao?: unknown;
    niMing?: unknown;
    fuYan?: unknown;
    qianMing?: unknown;
  };

  if (typeof dingDanHao !== "string" || typeof qianMing !== "string") {
    return Response.json({ error: "回调参数缺失。" }, { status: 400 });
  }

  // 2. 读取密钥并验签
  const miYao = process.env.PAYMENT_SECRET;
  if (!miYao) {
    return Response.json({ error: "支付网关未配置。" }, { status: 503 });
  }

  const qiDaiQianMing = shengChengQianMing(`${dingDanHao}已支付`, miYao);
  if (!anQuanBiJiao(qianMing, qiDaiQianMing)) {
    return Response.json({ error: "签名校验未通过。" }, { status: 401 });
  }

  // 3. 订单校验
  const dingDan = huoQuDingDan(dingDanHao);
  if (!dingDan) {
    return Response.json({ error: "订单不存在。" }, { status: 404 });
  }

  // 4. 幂等：已支付订单直接返回既有结果
  if (dingDan.zhuangTai === "已支付") {
    return Response.json({
      ok: true,
      yiChuLi: true,
      dingDanHao,
      jinE: dingDan.jinE,
      yuanLi: jiSuanYuanLi(dingDan.jinE),
      chengHao: piPeiChengHao(dingDan.jinE),
    });
  }

  // 5. 计算愿力与称号
  const jinE = dingDan.jinE;
  const yuanLi = jiSuanYuanLi(jinE);
  const chengHao = piPeiChengHao(jinE);
  const shiJian = new Date().toISOString();

  // 6. 写入供奉记录
  const jiLu: XiangHuoGongFeng = {
    id: `xh-${dingDanHao}`,
    xianJiBianHao: dingDan.xianJiBianHao,
    jinE,
    yuanLi,
    chengHao,
    fuYan: typeof fuYan === "string" && fuYan ? fuYan : undefined,
    niMing: niMing === true,
    shiJian,
    dingDanHao,
  };
  tianJiaGongFengJiLu(jiLu);
  gengXinDingDanZhuangTai(dingDanHao, "已支付", shiJian);

  // 7. 触发全服广播（按金额区间）
  const boBao = shengChengGongFengBoBao(jinE, dingDan.xianJiBianHao, jiLu.niMing);
  tianJiaBoBao(boBao);

  // 8. 金额=200，额外触发「天意法旨」级别的全服公告
  if (jinE >= XIANG_HUO_JIN_E_MAX) {
    const gongGao: TianYiGongGao = {
      id: `gg-xh-${dingDanHao}`,
      neiRong: `${dingDan.xianJiBianHao}重塑殿堂，赐号「殿堂护法」。`,
      faBuShiJian: shiJian,
      yiFaBu: true,
      yiErCiQueRen: true,
    };
    tianJiaTianYiGongGao(gongGao);
  }

  return Response.json({
    ok: true,
    yiChuLi: false,
    dingDanHao,
    jinE,
    yuanLi,
    chengHao,
    boBao,
  });
}
