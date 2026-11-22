/**
 * 站点根地址
 *
 * sitemap / robots / canonical / OpenGraph 都必须给出绝对 URL。
 * 默认使用正式域名；本地或临时环境可用 `NEXT_PUBLIC_SITE_URL` 覆盖。
 */
const MO_REN_ZHAN_DIAN = "https://gujie.online";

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
