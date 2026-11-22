import type { Metadata } from "next";
import { jueDuiUrl } from "@/lib/siteUrl";

/** 尊者录是公开资料页，给独立标题与摘要 */
export const metadata: Metadata = {
  title: "尊者录 — 《蛊真人》九转尊者谱系 | 蛊界online",
  description:
    "《蛊真人》九转尊者资料：历代尊者的道号、流派、成尊条件与原著事迹，含红莲魔尊、星宿仙尊、元始仙尊等。",
  keywords: ["蛊真人", "尊者录", "九转尊者", "红莲魔尊", "星宿仙尊", "成尊"],
  alternates: { canonical: "/zun-zhe-lu" },
  openGraph: {
    title: "尊者录 — 《蛊真人》九转尊者谱系",
    description: "历代九转尊者的道号、流派、成尊条件与原著事迹。",
    url: jueDuiUrl("/zun-zhe-lu"),
    type: "website",
  },
};

export default function ZunZheLuLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
