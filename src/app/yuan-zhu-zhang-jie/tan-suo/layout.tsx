import type { Metadata } from "next";
import { jueDuiUrl } from "@/lib/siteUrl";

export const metadata: Metadata = {
  title: "青茅山 · 自由行 — 原著章节志 | 蛊界",
  description:
    "按《蛊真人》原著第 1—23 章开放的青茅山自由探索：山寨、家主阁、地下溶洞、学堂、蛊室、居所、酒肆、客栈、族堂、漠家、赤家、演武场、寨外山道、竹林与山腹石室，任选去处与举动，所得见闻均标注原著出处。",
  keywords: [
    "蛊真人",
    "青茅山",
    "古月山寨",
    "自由探索",
    "原著章节志",
    "蛊修世界",
  ],
  alternates: { canonical: "/yuan-zhu-zhang-jie/tan-suo" },
  openGraph: {
    title: "青茅山 · 自由行 — 原著章节志 | 蛊界",
    description:
      "在原著第 1—23 章写到的青茅山各处自由行走，选择举动，录入见闻。",
    url: jueDuiUrl("/yuan-zhu-zhang-jie/tan-suo"),
    type: "website",
  },
};

export default function TanSuoLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
