import { NextResponse } from "next/server";
import {
  huoQuDingDan,
  gengXinDingDanZhuangTai,
  tianJiaGongFengJiLu,
  tianJiaBoBao,
  tianJiaTianYiGongGao,
} from "@/lib/paymentStore";
import { jiaoYanYiZhiFuQianMing } from "@/lib/yiZhiFuSign";
import { duZhiFuYanQianPeiZhi } from "@/lib/zhiFuPeiZhi";
import {
  jiSuanYuanLi,
  piPeiChengHao,
  shengChengGongFengBoBao,
  XIANG_HUO_JIN_E_MAX,
} from "@/types";
import type { XiangHuoGongFeng, TianYiGongGao } from "@/types";

/**
 * 天意香火供奉 · 易支付异步回调接口
 *
 * 易支付服务器 POST 通知，必须校验签名和 trade_status
 * 响应要求：必须返回纯文本 "success"，否则易支付会重复通知
 */

export async function POST(request: Request) {
  // 1. 解析回调体（易支付为 form-urlencoded）
  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    // 兼容 JSON 格式
    try {
      const json = await request.json();
      formData = new FormData();
      for (const [k, v] of Object.entries(json)) {
        formData.append(k, String(v));
      }
    } catch {
      return new NextResponse("error: invalid request", { status: 400 });
    }
  }

  // 2. 转换为纯字符串对象
  const canShu: Record<string, string> = {};
  for (const [key, val] of formData.entries()) {
    canShu[key] = String(val);
  }

  const { out_trade_no, trade_status, sign } = canShu;

  if (!out_trade_no || !sign) {
    return new NextResponse("error: missing params", { status: 400 });
  }

  // 3. 读取密钥并验签
  const md5Key = duZhiFuYanQianPeiZhi().md5Key;
  if (!md5Key) {
    return new NextResponse("error: payment not configured", { status: 503 });
  }

  const qianMingZhengQue = jiaoYanYiZhiFuQianMing(canShu, md5Key);
  if (!qianMingZhengQue) {
    return new NextResponse("error: invalid sign", { status: 401 });
  }

  // 4. 校验支付状态
  if (trade_status !== "TRADE_SUCCESS") {
    // 非成功状态直接返回 success（不处理也不报错）
    return new NextResponse("success", {
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }

  // 5. 订单校验
  const dingDan = huoQuDingDan(out_trade_no);
  if (!dingDan) {
    return new NextResponse("error: order not found", { status: 404 });
  }

  // 5.1 校验回调 pid 与商户号一致（防止跨商户订单回调）
  const huiDiaoPid = canShu["pid"];
  const qiWangPid = duZhiFuYanQianPeiZhi().pid;
  if (qiWangPid && huiDiaoPid && huiDiaoPid !== qiWangPid) {
    return new NextResponse("error: pid mismatch", { status: 400 });
  }

  // 5.2 校验回调金额与订单金额一致（防止篡改金额）
  const huiDiaoMoney = Number(canShu["money"]);
  if (!Number.isFinite(huiDiaoMoney) || huiDiaoMoney !== dingDan.jinE) {
    return new NextResponse("error: money mismatch", { status: 400 });
  }

  // 6. 幂等：已支付订单直接返回 success
  if (dingDan.zhuangTai === "已支付") {
    return new NextResponse("success", {
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }

  // 7. 计算愿力与称号
  const jinE = dingDan.jinE;
  const yuanLi = jiSuanYuanLi(jinE);
  const chengHao = piPeiChengHao(jinE);
  const shiJian = new Date().toISOString();

  // 8. 提取回调中的附言和匿名标记
  const fuYan = canShu["fuYan"];
  const niMing = canShu["niMing"] === "1";

  // 9. 写入供奉记录
  const jiLu: XiangHuoGongFeng = {
    id: `xh-${out_trade_no}`,
    xianJiBianHao: dingDan.xianJiBianHao,
    jinE,
    yuanLi,
    chengHao,
    fuYan: fuYan && fuYan.length > 0 ? fuYan : undefined,
    niMing,
    shiJian,
    dingDanHao: out_trade_no,
  };
  tianJiaGongFengJiLu(jiLu);
  gengXinDingDanZhuangTai(out_trade_no, "已支付", shiJian);

  // 10. 触发全服广播
  const boBao = shengChengGongFengBoBao(jinE, dingDan.xianJiBianHao, niMing);
  tianJiaBoBao(boBao);

  // 11. 金额=200，额外触发「天意法旨」级别的全服公告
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

  // 12. 必须返回纯文本 success，否则易支付会重复通知
  return new NextResponse("success", {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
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

  const { out_trade_no, trade_status, sign } = canShu;

  if (!out_trade_no || !sign) {
    return new NextResponse("error: missing params", { status: 400 });
  }

  const md5Key = duZhiFuYanQianPeiZhi().md5Key;
  if (!md5Key) {
    return new NextResponse("error: payment not configured", { status: 503 });
  }

  const qianMingZhengQue = jiaoYanYiZhiFuQianMing(canShu, md5Key);
  if (!qianMingZhengQue) {
    return new NextResponse("error: invalid sign", { status: 401 });
  }

  if (trade_status !== "TRADE_SUCCESS") {
    return new NextResponse("success", {
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }

  const dingDan = huoQuDingDan(out_trade_no);
  if (!dingDan) {
    return new NextResponse("error: order not found", { status: 404 });
  }

  // 校验 pid 与金额一致性
  const huiDiaoPid = canShu["pid"];
  const qiWangPid = duZhiFuYanQianPeiZhi().pid;
  if (qiWangPid && huiDiaoPid && huiDiaoPid !== qiWangPid) {
    return new NextResponse("error: pid mismatch", { status: 400 });
  }
  const huiDiaoMoney = Number(canShu["money"]);
  if (!Number.isFinite(huiDiaoMoney) || huiDiaoMoney !== dingDan.jinE) {
    return new NextResponse("error: money mismatch", { status: 400 });
  }

  if (dingDan.zhuangTai === "已支付") {
    return new NextResponse("success", {
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }

  const jinE = dingDan.jinE;
  const yuanLi = jiSuanYuanLi(jinE);
  const chengHao = piPeiChengHao(jinE);
  const shiJian = new Date().toISOString();
  const fuYan = canShu["fuYan"];
  const niMing = canShu["niMing"] === "1";

  const jiLu: XiangHuoGongFeng = {
    id: `xh-${out_trade_no}`,
    xianJiBianHao: dingDan.xianJiBianHao,
    jinE,
    yuanLi,
    chengHao,
    fuYan: fuYan && fuYan.length > 0 ? fuYan : undefined,
    niMing,
    shiJian,
    dingDanHao: out_trade_no,
  };
  tianJiaGongFengJiLu(jiLu);
  gengXinDingDanZhuangTai(out_trade_no, "已支付", shiJian);

  const boBao = shengChengGongFengBoBao(jinE, dingDan.xianJiBianHao, niMing);
  tianJiaBoBao(boBao);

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

  return new NextResponse("success", {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
