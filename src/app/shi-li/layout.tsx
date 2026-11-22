import type { Metadata } from "next";
import { jueDuiUrl } from "@/lib/siteUrl";

/** 势力名录是公开资料页，给独立标题与摘要 */
export const metadata: Metadata = {
  title: "势力名录 — 《蛊真人》天庭/影宗/十大古派 | 蛊界online",
  description:
    "《蛊真人》势力资料：天庭、影宗、十大古派、南疆家族、北原王庭、西漠商会与东海散修联盟，含结缘条件与专属外务。",
  keywords: ["蛊真人", "势力", "天庭", "影宗", "十大古派", "南疆家族"],
  // 注意：本布局同时覆盖 /shi-li/[id] 势力详情，
  // 不在此设置 canonical，避免详情页都被指回势力总览。
  openGraph: {
    title: "势力名录 — 《蛊真人》天庭/影宗/十大古派",
    description:
      "天庭、影宗、十大古派、南疆家族、北原王庭、西漠商会与东海散修联盟。",
    url: jueDuiUrl("/shi-li"),
    type: "website",
  },
};

export default function ShiLiLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
