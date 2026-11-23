import { NextResponse } from "next/server";
import { fengKongJiaoYan } from "@/lib/riskControl";
import { cunChuDingDan } from "@/lib/paymentStore";
import { quPrisma, shuJuKuJiuXu } from "@/lib/db";
import { duHuiHua } from "@/lib/huiHua";
import { duZhiFuPeiZhi } from "@/lib/zhiFuPeiZhi";
import {
  shengChengYiZhiFuQianMing,
  shengChengDingDanHao,
} from "@/lib/yiZhiFuSign";
import {
  jieDuanJinE,
  jiSuanYuanLi,
  piPeiChengHao,
  jiSuanShouXuFei,
  jiSuanShiJiDaoZhang,
} from "@/types";
import type { RealWorldPayment } from "@/types";

/**
 * 天意香火供奉 · 创建订单接口（易支付版）
 *
 * 请求方式：POST
 * 请求体：{ userId, amount, fuYan?, isAnonymous? }
 * 响应：{ paymentUrl, orderId, ... }
 *
 * 易支付标准参数：pid, out_trade_no, notify_url, return_url, name, money, sign, sign_type=MD5
 */

export async function POST(request: Request) {
  // 0. 站内支付总开关：默认关闭，需显式设置 PAYMENT_ENABLED=true 才允许建单
  //    即使支付参数齐全，也不会在未授权时产生订单
  if (process.env.PAYMENT_ENABLED !== "true") {
    return NextResponse.json(
      { error: "站内支付暂未开放，请通过站外施舍通道支持开发者。" },
      { status: 503 }
    );
  }

  // 1. 解析请求体
  let tiWen: unknown;
  try {
    tiWen = await request.json();
  } catch {
    return NextResponse.json(
      { error: "请求体非合法 JSON。" },
      { status: 400 }
    );
  }

  const { userId, amount, fuYan, isAnonymous } = (tiWen ?? {}) as {
    userId?: unknown;
    amount?: unknown;
    fuYan?: unknown;
    isAnonymous?: unknown;
  };

  // 1.5 仙籍编号不能为空
  if (typeof userId !== "string" || !userId.trim()) {
    return NextResponse.json(
      { error: "仙籍编号无效。" },
      { status: 400 }
    );
  }

  // 2. 风控校验（金额、附言、仙籍编号、频率）
  const fengKong = fengKongJiaoYan({
    xianJiBianHao: userId,
    jinE: amount,
    fuYan,
    dangQian: Date.now(),
  });
  if (!fengKong.tongGuo) {
    return NextResponse.json(
      { error: fengKong.cuoWu },
      { status: 400 }
    );
  }

  // 3. 读取易支付配置（环境变量，禁止硬编码；兼容新旧两套变量名）
  const peiZhi = duZhiFuPeiZhi();
  if (!peiZhi) {
    return NextResponse.json(
      { error: "支付网关未配置，请联系天意。" },
      { status: 503 }
    );
  }
  const { apiUrl, pid, md5Key } = peiZhi;

  const heFaJinE = jieDuanJinE(amount as number);
  const dingDanHao = shengChengDingDanHao();
  const chuangJianShiJian = new Date().toISOString();

  // 4. 构建订单并存储（用于回调验证）
  //    已登录用户额外捕获道号：回调结算时据此把愿力加进其存档
  const huiHua = await duHuiHua();
  const daoHao = huiHua?.daoHao ?? null;
  const dingDan: RealWorldPayment = {
    dingDanHao,
    xianJiBianHao: userId as string,
    jinE: heFaJinE,
    shouXuFei: jiSuanShouXuFei(heFaJinE),
    shiJiDaoZhang: jiSuanShiJiDaoZhang(heFaJinE),
    zhuangTai: "待支付",
    chuangJianShiJian,
  };

  // 数据库就绪 → 落库（NO_DB 模式回落进程内存订单簿）
  if (shuJuKuJiuXu()) {
    try {
      await quPrisma().realWorldPayment.create({
        data: {
          id: dingDanHao,
          dingDanHao,
          xianJiBianHao: userId as string,
          daoHao,
          jinE: heFaJinE,
          shouXuFei: dingDan.shouXuFei,
          shiJiDaoZhang: dingDan.shiJiDaoZhang,
          zhuangTai: "待支付",
          chuangJianShiJian,
        },
      });
    } catch (e) {
      console.error("[payment create] 订单落库失败：", e);
      return NextResponse.json(
        { error: "天机紊乱：订单创建失败，请稍后再试。" },
        { status: 500 }
      );
    }
  } else {
    cunChuDingDan(dingDan);
  }

  // 5. 构建通知地址和回跳地址
  const benDiYuan = new URL(request.url).origin;
  const notifyUrl =
    peiZhi.notifyUrl ?? `${benDiYuan}/api/payment/notify`;
  const returnUrl =
    peiZhi.returnUrl ?? `${benDiYuan}/payment/success`;

  // 6. 构建易支付标准参数
  const canShu: Record<string, string> = {
    pid,
    out_trade_no: dingDanHao,
    notify_url: notifyUrl,
    return_url: returnUrl,
    name: "天意香火供奉",
    money: String(heFaJinE),
    sign_type: "MD5",
  };

  // 附言和匿名标记通过参数透传（易支付会原样返回）
  if (typeof fuYan === "string" && fuYan.trim()) {
    canShu["fuYan"] = fuYan.trim();
  }
  canShu["niMing"] = isAnonymous === true ? "1" : "0";
  canShu["xianJiBianHao"] = userId as string;

  // 7. 生成 MD5 签名
  const qianMing = shengChengYiZhiFuQianMing(canShu, md5Key);
  canShu["sign"] = qianMing;

  // 8. 拼接支付链接
  const zhiFuUrl = new URL(apiUrl);
  for (const [key, val] of Object.entries(canShu)) {
    zhiFuUrl.searchParams.set(key, val);
  }

  // 9. 返回结果
  return NextResponse.json({
    paymentUrl: zhiFuUrl.toString(),
    orderId: dingDanHao,
    jinE: heFaJinE,
    yuanLi: jiSuanYuanLi(heFaJinE),
    chengHao: piPeiChengHao(heFaJinE),
    shouXuFei: dingDan.shouXuFei,
    shiJiDaoZhang: dingDan.shiJiDaoZhang,
  });
}
