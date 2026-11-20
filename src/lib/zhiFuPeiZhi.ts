/**
 * 支付配置读取
 *
 * 历史上项目里出现过两套环境变量命名：
 *   新（.env.example / 代码）：PAYMENT_API_URL / PAYMENT_PID / PAYMENT_MD5_KEY
 *   旧（早期 DEPLOYMENT_READY 文档）：PAYMENT_GATEWAY / PAYMENT_MERCHANT_ID / PAYMENT_API_KEY
 * 两套都认，避免上线时因为照旧文档配置而 503。
 */

/** 依次取第一个非空环境变量 */
function quHuanJingBianLiang(...mingCheng: string[]): string | undefined {
  for (const ming of mingCheng) {
    const zhi = process.env[ming];
    if (typeof zhi === "string" && zhi.trim()) return zhi.trim();
  }
  return undefined;
}

export interface ZhiFuPeiZhi {
  /** 易支付网关地址 */
  apiUrl: string;
  /** 商户 PID */
  pid: string;
  /** MD5 密钥 */
  md5Key: string;
  /** 异步通知地址（可缺省，缺省时按请求来源推导） */
  notifyUrl?: string;
  /** 同步回跳地址（可缺省） */
  returnUrl?: string;
}

/** 读取支付配置；缺少必填项时返回 null */
export function duZhiFuPeiZhi(): ZhiFuPeiZhi | null {
  const apiUrl = quHuanJingBianLiang("PAYMENT_API_URL", "PAYMENT_GATEWAY");
  const pid = quHuanJingBianLiang("PAYMENT_PID", "PAYMENT_MERCHANT_ID");
  const md5Key = quHuanJingBianLiang("PAYMENT_MD5_KEY", "PAYMENT_API_KEY");
  if (!apiUrl || !pid || !md5Key) return null;
  return {
    apiUrl,
    pid,
    md5Key,
    notifyUrl: quHuanJingBianLiang("PAYMENT_NOTIFY_URL"),
    returnUrl: quHuanJingBianLiang("PAYMENT_RETURN_URL"),
  };
}

/** 只读取验签用的 MD5 密钥与商户号（回调场景） */
export function duZhiFuYanQianPeiZhi(): { pid?: string; md5Key?: string } {
  return {
    pid: quHuanJingBianLiang("PAYMENT_PID", "PAYMENT_MERCHANT_ID"),
    md5Key: quHuanJingBianLiang("PAYMENT_MD5_KEY", "PAYMENT_API_KEY"),
  };
}
