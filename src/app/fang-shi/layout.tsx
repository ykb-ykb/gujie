import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "凡境坊市 | 蛊界online",
  description: "凡境坊市明码交易凡蛊，为力道修士提供确定性的底蛊来源。",
  robots: { index: false, follow: false },
};

export default function FangShiLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
