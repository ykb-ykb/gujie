import { NextResponse } from "next/server";
import {
  huoQuDingDan,
  gengXinDingDanZhuangTai,
  tianJiaGongFengJiLu,
  tianJiaBoBao,
  tianJiaTianYiGongGao,
} from "@/lib/paymentStore";
import { jieSuanGongFengShiWu, huoQuDingDanShuangLu } from "@/lib/gongFengFuWu";
import { jiaoYanYiZhiFuQianMing } from "@/lib/yiZhiFuSign";
import { duZhiFuYanQianPeiZhi } from "@/lib/zhiFuPeiZhi";
import { quPrisma, shuJuKuJiuXu } from "@/lib/db";
import {
  shengChengGongFengBoBao,
  jiSuanYuanLi,
  piPeiChengHao,
  XIANG_HUO_JIN_E_MAX,
} from "@/types";
import type { XiangHuoGongFeng, TianYiGongGao } from "@/types";

/**
 * 天意香火供奉 · 易支付异步回调接口
 *
 * 易支付服务器 POST / GET 通知，必须校验签名和 trade_status。
 * 响应要求：必须返回纯文本 "success"，否则易支付会重复通知。
 *
 * 结算走双路：
 *   - 数据库就绪 → 事务化幂等结算（gongFengFuWu.jieSuanGongFengShiWu）；
 *   - NO_DB 模式 → 进程内存订单簿（paymentStore），保持本地可玩。
 */

function chengGong(): NextResponse {
  return new NextResponse("success", {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}

function shiBai(xinXi: string, zhuangTai: number): NextResponse {
  return new NextResponse(`error: ${xinXi}`, { status: zhuangTai });
}

/** 统一处理 POST / GET 回调 */
async function chuLiHuiDiao(canShu: Record<string, string>): Promise<NextResponse> {
  const { out_trade_no, trade_status, sign } = canShu;

  if (!out_trade_no || !sign) {
    return shiBai("missing params", 400);
  }

  // 1. 读取密钥并验签
  const md5Key = duZhiFuYanQianPeiZhi().md5Key;
  if (!md5Key) {
    return shiBai("payment not configured", 503);
  }
  if (!jiaoYanYiZhiFuQianMing(canShu, md5Key)) {
    return shiBai("invalid sign", 401);
  }

  // 2. 非成功状态直接返回 success（不处理也不报错）
  if (trade_status !== "TRADE_SUCCESS") {
    return chengGong();
  }

  // 3. 校验回调 pid 与商户号一致（防止跨商户订单回调）
  const huiDiaoPid = canShu["pid"];
  const qiWangPid = duZhiFuYanQianPeiZhi().pid;
  if (qiWangPid && huiDiaoPid && huiDiaoPid !== qiWangPid) {
    return shiBai("pid mismatch", 400);
  }

  // 4. 取订单（DB 优先，NO_DB 回落内存）
  let prisma: ReturnType<typeof quPrisma> | null = null;
  if (shuJuKuJiuXu()) {
    try {
      prisma = quPrisma();
    } catch {
      prisma = null;
    }
  }
  const dingDan = await huoQuDingDanShuangLu(prisma, out_trade_no, () =>
    huoQuDingDan(out_trade_no)
  );
  if (!dingDan) {
    return shiBai("order not found", 404);
  }

  // 5. 校验回调金额与订单金额一致（防止篡改金额）
  const huiDiaoMoney = Number(canShu["money"]);
  if (!Number.isFinite(huiDiaoMoney) || huiDiaoMoney !== dingDan.jinE) {
    return shiBai("money mismatch", 400);
  }

  // 6. 幂等：已支付订单直接返回 success
  if (dingDan.laiYuan === "db") {
    // DB 订单由结算事务的条件更新自身保证幂等，但前置快查省一次事务
    const yiZhiFu = await prisma!.realWorldPayment.findFirst({
      where: { dingDanHao: out_trade_no, zhuangTai: "已支付" },
      select: { dingDanHao: true },
    });
    if (yiZhiFu) return chengGong();
  } else if (dingDan.zhuangTai === "已支付") {
    return chengGong();
  }

  // 7. 提取回调中的附言和匿名标记
  const fuYan = canShu["fuYan"];
  const niMing = canShu["niMing"] === "1";

  // 8. 结算
  if (dingDan.laiYuan === "db") {
    try {
      const jieGuo = await jieSuanGongFengShiWu(prisma!, {
        dingDanHao: out_trade_no,
        xianJiBianHao: dingDan.xianJiBianHao,
        daoHao: dingDan.daoHao,
        jinE: dingDan.jinE,
        fuYan,
        niMing,
      });
      if (jieGuo.shouCi) {
        // 全服广播（内存队列，仅即时氛围用）
        tianJiaBoBao(
          shengChengGongFengBoBao(dingDan.jinE, dingDan.xianJiBianHao, niMing)
        );
      }
      return chengGong();
    } catch (e) {
      console.error("[payment notify] 结算事务失败：", e);
      // 返回 error 让易支付重试通知
      return shiBai("settle failed", 500);
    }
  }

  // ---- NO_DB 内存结算路径（保持本地可玩）----
  const jinE = dingDan.jinE;
  const shiJian = new Date().toISOString();
  const jiLu: XiangHuoGongFeng = {
    id: `xh-${out_trade_no}`,
    xianJiBianHao: dingDan.xianJiBianHao,
    jinE,
    yuanLi: jiSuanYuanLi(jinE),
    chengHao: piPeiChengHao(jinE),
    fuYan: fuYan && fuYan.length > 0 ? fuYan : undefined,
    niMing,
    shiJian,
    dingDanHao: out_trade_no,
  };

  tianJiaGongFengJiLu(jiLu);
  gengXinDingDanZhuangTai(out_trade_no, "已支付", shiJian);
  tianJiaBoBao(
    shengChengGongFengBoBao(jinE, dingDan.xianJiBianHao, niMing)
  );

  // 金额到达上限：天意法旨公告（内存队列）
  if (jinE >= XIANG_HUO_JIN_E_MAX) {
    const gongGao: TianYiGongGao = {
      id: `gg-xh-${out_trade_no}`,
      neiRong: `${dingDan.xianJiBianHao}重塑殿堂，赐号「殿堂护法」。`,
      faBuShiJian: shiJian,
      yiFaBu: true,
      yiErCiQueRen: true,
    };
    tianJiaTianYiGongGao(gongGao);
  }
  return chengGong();
}

/**
 * POST 方式回调（易支付标准：form-urlencoded）
 */
export async function POST(request: Request) {
  let canShu: Record<string, string>;
  try {
    const formData = await request.formData();
    canShu = {};
    for (const [key, val] of formData.entries()) {
      canShu[key] = String(val);
    }
  } catch {
    return shiBai("invalid request", 400);
  }
  return chuLiHuiDiao(canShu);
}

/**
 * GET 方式回调兼容（部分易支付接口用 GET 通知）
 */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const canShu: Record<string, string> = {};
  for (const [key, val] of url.searchParams.entries()) {
    canShu[key] = val;
  }
  return chuLiHuiDiao(canShu);
}
