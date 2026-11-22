/**
 * 站点根地址
 *
 * sitemap / robots / canonical / OpenGraph 都必须给出绝对 URL。
 * 线上目前是 IP 直连，正式域名确定后只需在环境变量里设置
 * `NEXT_PUBLIC_SITE_URL`（如 https://gujie.example.com），无需改代码。
 */
const MO_REN_ZHAN_DIAN = "http://124.220.68.222";

function guiFanHuaGenDiZhi(): string {
  const yuanShi =
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.SITE_URL ||
    MO_REN_ZHAN_DIAN;

  try {
    return new URL(yuanShi).origin;
  } catch {
    return MO_REN_ZHAN_DIAN;
  }
}

/** 不带末尾斜杠的站点根地址，如 http://124.220.68.222 */
export const ZHAN_DIAN_GEN = guiFanHuaGenDiZhi();

/** 把站内路径拼成绝对 URL；已经是绝对 URL 的原样返回 */
export function jueDuiUrl(luJing: string): string {
  if (/^https?:\/\//i.test(luJing)) return luJing;
  return `${ZHAN_DIAN_GEN}${luJing.startsWith("/") ? luJing : `/${luJing}`}`;
}
