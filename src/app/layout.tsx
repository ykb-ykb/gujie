import type { Metadata } from "next";
import { Suspense } from "react";
import "./globals.css";
import { ThemeProvider } from "@/context/ThemeContext";
import ThemeApplier from "@/components/ThemeApplier";
import ShiJieShiJianZhuShou from "@/components/ShiJieShiJianZhuShou";
import DengLuShouWei from "@/components/DengLuShouWei";
import CunDangTongBu from "@/components/CunDangTongBu";

export const metadata: Metadata = {
  title: "蛊界online | GU PROTOCOL",
  description: "基于《蛊真人》世界观构筑的蛊修世界",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN" className="h-full theme-light">
      <body className="min-h-full bg-xianBase text-xianInk font-mono">
        <ThemeProvider>
          <ThemeApplier />
          <ShiJieShiJianZhuShou />
          <CunDangTongBu />
          {/*
            登录守读取 usePathname()，属于只在运行时才有的 URL 数据。
            根布局里直接调用会阻塞预渲染，因此按 Next 16 的要求包一层 Suspense，
            让守卫在预渲染之后流式挂载。
          */}
          <Suspense fallback={null}>
            <DengLuShouWei />
          </Suspense>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
