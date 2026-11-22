import type { Metadata } from "next";
import { jueDuiUrl } from "@/lib/siteUrl";

/** 五域地图是公开资料页，给独立标题与摘要 */
export const metadata: Metadata = {
  title: "五域两天 — 《蛊真人》中洲/南疆/北原/西漠/东海地图 | 蛊界online",
  description:
    "《蛊真人》五域两天地理志：中洲、南疆、北原、西漠、东海、白天、黑天，含青茅山、商家城、王庭、龙鱼海域等地标。",
  keywords: ["蛊真人", "五域两天", "蛊真人地图", "南疆", "北原", "西漠", "东海"],
  // 注意：本布局同时覆盖 /wu-yu/[yuMing] 与地点详情，
  // 不在此设置 canonical，避免所有子页都被指回五域总览。
  openGraph: {
    title: "五域两天 — 《蛊真人》地理志",
    description:
      "中洲、南疆、北原、西漠、东海、白天、黑天，含青茅山、商家城、王庭、龙鱼海域等地标。",
    url: jueDuiUrl("/wu-yu"),
    type: "website",
  },
};

export default function WuYuLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
