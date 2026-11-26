import type { Metadata } from "next";
import { Suspense } from "react";
import "./globals.css";
import { ThemeProvider } from "@/context/ThemeContext";
import ThemeApplier from "@/components/ThemeApplier";
import ShiJieShiJianZhuShou from "@/components/ShiJieShiJianZhuShou";
import DengLuShouWei from "@/components/DengLuShouWei";
import CunDangTongBu from "@/components/CunDangTongBu";
import CunDangChongTuTanChuang from "@/components/CunDangChongTuTanChuang";
import { ZHAN_DIAN_GEN } from "@/lib/siteUrl";
import { guChongList } from "@/data/mock";

// 图鉴收录数随数据变动，避免描述写死后过期（原著并无官方蛊虫总数）
const GU_CHONG_SHOU_LU_SHU = guChongList.length;

export const metadata: Metadata = {
  metadataBase: new URL(ZHAN_DIAN_GEN),
  title: "蛊界online | 《蛊真人》蛊虫图鉴与蛊修世界",
  description: `《蛊真人》世界观的全栈蛊修世界：${GU_CHONG_SHOU_LU_SHU} 只蛊虫图鉴（游戏精选，非原著全部登场）、按转数与流派分类、合炼路线、天地秘境、杀招谱与五域地图。`,
  applicationName: "蛊界online",
  keywords: [
    "蛊真人",
    "蛊界",
    "蛊虫图鉴",
    "万蛊图录",
    "蛊修",
    "仙蛊",
    "合炼路线",
  ],
  openGraph: {
    type: "website",
    locale: "zh_CN",
    siteName: "蛊界online",
    title: "蛊界online | 《蛊真人》蛊虫图鉴与蛊修世界",
    description: `${GU_CHONG_SHOU_LU_SHU} 只蛊虫图鉴、按转数与流派分类、合炼路线、天地秘境、杀招谱与五域地图。`,
  },
  twitter: {
    card: "summary",
    title: "蛊界online | 《蛊真人》蛊虫图鉴与蛊修世界",
    description: `${GU_CHONG_SHOU_LU_SHU} 只蛊虫图鉴、按转数与流派分类、合炼路线、天地秘境、杀招谱与五域地图。`,
  },
  verification: {
    other: {
      "baidu-site-verification": "codeva-bS3L3t6SUn",
    },
  },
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
          <CunDangChongTuTanChuang />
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
