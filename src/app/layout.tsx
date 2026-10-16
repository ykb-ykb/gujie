import type { Metadata } from "next";
import "./globals.css";
import { ThemeProvider } from "@/context/ThemeContext";
import ThemeApplier from "@/components/ThemeApplier";

export const metadata: Metadata = {
  title: "天庭·仙网中枢 | G.H.Q. GU PROTOCOL",
  description: "基于《蛊真人》世界观的修士终端系统",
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
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
