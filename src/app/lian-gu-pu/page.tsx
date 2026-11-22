import type { Metadata } from "next";
import LianGuPuClient from "./LianGuPuClient";
import { jueDuiUrl } from "@/lib/siteUrl";

/**
 * 炼蛊谱（公开资料页）
 *
 * 与万蛊图录同为公开目录：给出蛊虫反查炼法，给出材料反查喂养，
 * 未登录也能看；登录后再额外叠加「空窍里缺哪几只」的核对。
 */

export const metadata: Metadata = {
  title: "炼蛊谱 · 蛊虫合炼反查器 — 《蛊真人》配方与蛊材用途 | 蛊界online",
  description:
    "《蛊真人》炼蛊反查器：输入蛊虫即可反查它的合炼、升炼路线与所需源蛊配比；输入蛊材可反查能喂养哪些蛊虫。只收录图鉴已录入的配方，未录入者不臆造。",
  keywords: [
    "蛊真人",
    "炼蛊谱",
    "炼蛊配方",
    "蛊虫合炼",
    "升炼路线",
    "蛊材",
    "万蛊图录",
  ],
  alternates: { canonical: "/lian-gu-pu" },
  openGraph: {
    title: "炼蛊谱 · 蛊虫合炼反查器",
    description:
      "输入蛊虫反查合炼与升炼路线，输入蛊材反查可喂养的蛊虫。只收录图鉴已录入的配方。",
    url: jueDuiUrl("/lian-gu-pu"),
    type: "website",
  },
};

export default function LianGuPuPage() {
  return <LianGuPuClient />;
}
