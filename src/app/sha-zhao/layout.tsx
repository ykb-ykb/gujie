import type { Metadata } from "next";
import { jueDuiUrl } from "@/lib/siteUrl";

/** 杀招谱是公开资料页，给独立标题与摘要 */
export const metadata: Metadata = {
  title: "杀招谱 — 《蛊真人》凡道与仙道杀招 | 蛊界online",
  description:
    "《蛊真人》杀招资料：凡道与仙道杀招的核心蛊、辅助蛊、效果与蛊方来源，含春秋必成、万我大手印、见面曾相识等。",
  keywords: ["蛊真人", "杀招", "杀招谱", "仙道杀招", "核心蛊", "蛊方"],
  alternates: { canonical: "/sha-zhao" },
  openGraph: {
    title: "杀招谱 — 《蛊真人》凡道与仙道杀招",
    description:
      "凡道与仙道杀招的核心蛊、辅助蛊、效果与蛊方来源。",
    url: jueDuiUrl("/sha-zhao"),
    type: "website",
  },
};

export default function ShaZhaoLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
