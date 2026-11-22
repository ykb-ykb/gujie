import type { Metadata } from "next";
import { jueDuiUrl } from "@/lib/siteUrl";

export const metadata: Metadata = {
  title: "关于蛊界online — 天意与仙网 | 蛊界online",
  description:
    "蛊界online 是由天意维护的《蛊真人》同人世界：公开蛊虫图鉴、万蛊图录、杀招谱与五域地理志，并提供蛊修角色扮演与云存档。",
  keywords: ["蛊界online", "蛊真人", "关于", "天意", "仙网"],
  alternates: { canonical: "/guan-yu" },
  openGraph: {
    title: "关于蛊界online — 天意与仙网",
    description:
      "公开蛊虫图鉴、万蛊图录、杀招谱与五域地理志，并提供蛊修角色扮演与云存档。",
    url: jueDuiUrl("/guan-yu"),
    type: "website",
  },
};

export default function GuanYuLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
