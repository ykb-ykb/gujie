import type { Metadata } from "next";
import { jueDuiUrl } from "@/lib/siteUrl";

/** 天地秘境是公开资料页，单独给标题与摘要，避免所有页面共用首页标题 */
export const metadata: Metadata = {
  title: "天地秘境 — 《蛊真人》十九处秘境图鉴 | 蛊界online",
  description:
    "《蛊真人》天地秘境资料：荡魂山、落魄谷、迷魂湖、光阴长河、逆流河、生死门、血海等十九处秘境，含进入条件、风险与产出说明。",
  keywords: ["蛊真人", "天地秘境", "荡魂山", "光阴长河", "血海", "秘境"],
  alternates: { canonical: "/tian-di-mi-jing" },
  openGraph: {
    title: "天地秘境 — 《蛊真人》十九处秘境图鉴",
    description:
      "荡魂山、落魄谷、迷魂湖、光阴长河、逆流河、生死门、血海等十九处秘境。",
    url: jueDuiUrl("/tian-di-mi-jing"),
    type: "website",
  },
};

export default function TianDiMiJingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
