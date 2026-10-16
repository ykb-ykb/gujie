import { createHmac } from "node:crypto";
import { fengKongJiaoYan } from "@/lib/riskControl";
import { cunChuDingDan } from "@/lib/paymentStore";
import {
  jieDuanJinE,
  jiSuanYuanLi,
  piPeiChengHao,
  jiSuanShouXuFei,
  jiSuanShiJiDaoZhang,
} from "@/types";
import type { RealWorldPayment } from "@/types";

/**
 * 天意香火供奉 · 支付网关对接接口
 * 严格遵循《仙网中枢》扩展包四·第三十七章 37.6 节
 *
 * 请求参数：
 *   userId      用户仙籍编号
 *   amount      供奉金额（1-200 整数，人民币元）
 *   fuYan       供奉附言（可选，≤30字）
 *   isAnonymous 是否匿名
 *
 * 返回：
 *   paymentUrl  跳转到支付网关的 URL
 *   orderId     订单号（用于回调验证）
 *
 * 回调成功后（见 ./callback/route.ts）：
 *   1. 计算愿力：amount × 3
 *   2. 匹配称号
 *   3. 写入供奉记录
 *   4. 触发全服广播（按金额区间）
 *   5. 若金额=200，额外触发「天意法旨」级别的全服公告
 *
 * 注意：收款账号与网关地址须在环境变量中配置，禁止硬编码。
 */

/** 订单号生成：XH + 时间戳 + 随机串 */
function shengChengDingDanHao(): string {
  const shiJian = Date.now();
  const suiJi = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `XH-${shiJian}-${suiJi}`;
}

/** HMAC-SHA256 签名 */
function shengChengQianMing(canShu: string, miYao: string): string {
  return createHmac("sha256", miYao).update(canShu).digest("hex");
}

export async function POST(request: Request) {
  // 1. 解析请求体
  let tiWen: unknown;
  try {
    tiWen = await request.json();
  } catch {
    return Response.json({ error: "请求体非合法 JSON。" }, { status: 400 });
  }

  const { userId, amount, fuYan, isAnonymous } = (tiWen ?? {}) as {
    userId?: unknown;
    amount?: unknown;
    fuYan?: unknown;
    isAnonymous?: unknown;
  };

  // 2. 风控校验（金额、附言、仙籍编号、频率）
  const fengKong = fengKongJiaoYan({
    xianJiBianHao: userId,
    jinE: amount,
    fuYan,
    dangQian: Date.now(),
  });
  if (!fengKong.tongGuo) {
    return Response.json({ error: fengKong.cuoWu }, { status: 400 });
  }

  const heFaJinE = jieDuanJinE(amount as number);
  const dingDanHao = shengChengDingDanHao();
  const chuangJianShiJian = new Date().toISOString();

  // 3. 构建订单
  const dingDan: RealWorldPayment = {
    dingDanHao,
    xianJiBianHao: userId as string,
    jinE: heFaJinE,
    shouXuFei: jiSuanShouXuFei(heFaJinE),
    shiJiDaoZhang: jiSuanShiJiDaoZhang(heFaJinE),
    zhuangTai: "待支付",
    chuangJianShiJian,
  };
  cunChuDingDan(dingDan);

  // 4. 读取网关配置（环境变量，禁止硬编码）
  const wangGuanDiZhi = process.env.PAYMENT_GATEWAY_URL;
  const shangHuHao = process.env.PAYMENT_MERCHANT_ID;
  const miYao = process.env.PAYMENT_SECRET;
  if (!wangGuanDiZhi || !shangHuHao || !miYao) {
    return Response.json(
      { error: "支付网关未配置，请联系天意。" },
      { status: 503 }
    );
  }

  // 5. 构建跳转 URL
  const huiTiaoDiZhi =
    process.env.PAYMENT_CALLBACK_URL ??
    `${new URL(request.url).origin}/api/payment/callback`;

  const qianMingYuanWen = `${dingDanHao}${heFaJinE}${huiTiaoDiZhi}`;
  const qianMing = shengChengQianMing(qianMingYuanWen, miYao);

  const zhiFuUrl = new URL(wangGuanDiZhi);
  zhiFuUrl.searchParams.set("merchant", shangHuHao);
  zhiFuUrl.searchParams.set("order", dingDanHao);
  zhiFuUrl.searchParams.set("amount", String(heFaJinE));
  zhiFuUrl.searchParams.set("subject", "天意香火供奉");
  zhiFuUrl.searchParams.set("callback", huiTiaoDiZhi);
  zhiFuUrl.searchParams.set("sign", qianMing);
  // 匿名意图随跳转传给网关，回跳时由回调接口带回
  zhiFuUrl.searchParams.set("anonymous", isAnonymous === true ? "1" : "0");

  return Response.json({
    paymentUrl: zhiFuUrl.toString(),
    orderId: dingDanHao,
    jinE: heFaJinE,
    yuanLi: jiSuanYuanLi(heFaJinE),
    chengHao: piPeiChengHao(heFaJinE),
    shouXuFei: dingDan.shouXuFei,
    shiJiDaoZhang: dingDan.shiJiDaoZhang,
  });
}
