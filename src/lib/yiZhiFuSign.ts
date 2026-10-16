/**
 * 易支付接口签名工具
 * 严格遵循易支付 MD5 签名规范
 *
 * 签名算法：
 * 1. 将所有参数（除 sign 和 sign_type）按参数名 ASCII 码从小到大排序
 * 2. 拼接成 key=value&key=value 格式
 * 3. 末尾直接拼接 MD5 密钥
 * 4. 进行 MD5 加密，转为小写
 */

import { createHash } from "node:crypto";

/**
 * 易支付标准参数（创建订单用）
 */
export interface YiZhiFuCreateParams {
  /** 商户号 */
  pid: string;
  /** 支付方式（空=跳转收银台选择） */
  type?: string;
  /** 商户订单号 */
  out_trade_no: string;
  /** 异步通知地址 */
  notify_url: string;
  /** 同步跳转地址 */
  return_url: string;
  /** 商品名称 */
  name: string;
  /** 商品金额（元） */
  money: string;
  /** 站点名称（可选） */
  sitename?: string;
}

/**
 * 易支付回调参数
 */
export interface YiZhiFuNotifyParams {
  /** 商户号 */
  pid: string;
  /** 易支付订单号 */
  trade_no: string;
  /** 商户订单号 */
  out_trade_no: string;
  /** 支付方式 */
  type: string;
  /** 商品名称 */
  name: string;
  /** 商品金额 */
  money: string;
  /** 支付状态：TRADE_SUCCESS 成功 */
  trade_status: string;
  /** MD5 签名 */
  sign: string;
  /** 签名类型 */
  sign_type: string;
  /** 附加参数（自定义透传） */
  [key: string]: string | undefined;
}

/**
 * 生成易支付 MD5 签名
 *
 * @param params 所有参数（含 sign 会自动剔除）
 * @param md5Key MD5 密钥
 * @returns 小写 MD5 签名
 */
export function shengChengYiZhiFuQianMing(
  params: Record<string, string>,
  md5Key: string
): string {
  // 1. 过滤掉 sign 和 sign_type，以及空值
  const youXiao: Record<string, string> = {};
  for (const key of Object.keys(params).sort()) {
    if (key === "sign" || key === "sign_type") continue;
    const val = params[key];
    if (val === undefined || val === null || val === "") continue;
    youXiao[key] = val;
  }

  // 2. 按 ASCII 排序后拼接成 key=value&key=value
  const paiXuHou = Object.keys(youXiao).sort();
  const pinJieChuan = paiXuHou
    .map((k) => `${k}=${youXiao[k]}`)
    .join("&");

  // 3. 末尾拼接密钥，MD5 加密，小写
  return createHash("md5")
    .update(pinJieChuan + md5Key)
    .digest("hex")
    .toLowerCase();
}

/**
 * 校验易支付回调签名
 *
 * @param params 回调参数
 * @param md5Key MD5 密钥
 * @returns 签名是否正确
 */
export function jiaoYanYiZhiFuQianMing(
  params: Record<string, string>,
  md5Key: string
): boolean {
  const sign = params["sign"];
  if (!sign) return false;
  const qiDai = shengChengYiZhiFuQianMing(params, md5Key);
  // 大小写不敏感比较
  return sign.toLowerCase() === qiDai.toLowerCase();
}

/**
 * 生成订单号：XH + 时间戳 + 6位随机数
 */
export function shengChengDingDanHao(): string {
  const shiJian = Date.now();
  const suiJi = Math.floor(100000 + Math.random() * 900000);
  return `XH${shiJian}${suiJi}`;
}
