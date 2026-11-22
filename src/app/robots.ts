import type { MetadataRoute } from "next";
import { ZHAN_DIAN_GEN, jueDuiUrl } from "@/lib/siteUrl";
/**
 * robots.txt
 *
 * 公开资料库全部放行；游戏内页与接口不需要被收录。
 * sitemap 里只放公开页，两边保持一致，避免「收录了但打不开」。
 */
const BU_KE_SUO_YIN = [
  "/api/",
  "/tian-yi",
  "/payment/",
  "/xian-ji",
  "/shen-shi-zhong-shu",
  "/bao-huang-tian",
  "/lun-dao",
  "/chuan-xun",
  "/tian-dao-chi-ling",
  "/jing-jie-tu-po",
  "/chu-sheng-dian",
  "/xiang-huo-dui-huan",
  "/xiang-huo-ming-lu",
  "/en-yuan-lu",
  "/chuan-cheng",
  "/zi-chuang-liu-pai",
  "/xian-gu-wu",
  "/fa-bu-ren-wu",
  "/tian-ting-gong-xun",
  "/du-jie",
  "/sheng-lian",
  "/qian-dao",
  "/du-shi-fang",
  "/fang-shi",
  "/gu-dou",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: BU_KE_SUO_YIN,
      },
    ],
    sitemap: jueDuiUrl("/sitemap.xml"),
    host: new URL(ZHAN_DIAN_GEN).host,
  };
}
