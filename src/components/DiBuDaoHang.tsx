"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useXiuShiStore } from "@/store/useXiuShiStore";
import { useAuthStore } from "@/store/authStore";
import { getChengHu } from "@/constants/chengHu";

/**
 * 底部导航栏组件
 * 六个Tab：洞天 / 敕令 / 图鉴 / 空窍 / 传讯 / 仙籍
 */

const NAV_ITEMS = [
  {
    key: "dong-tian",
    name: "洞天",
    path: "/shen-shi-zhong-shu",
    icon: "◎",
  },
  {
    key: "xian-ling",
    name: "敕令",
    path: "/tian-dao-chi-ling",
    icon: "⚑",
  },
  {
    key: "tu-jian",
    name: "图鉴",
    path: "/wan-gu-tu-lu",
    icon: "◈",
  },
  {
    key: "kong-qiao",
    name: "空窍",
    path: "/kong-qiao",
    icon: "◉",
  },
  {
    key: "chuan-xun",
    name: "传讯",
    path: "/chuan-xun",
    icon: "✉",
  },
  {
    key: "xian-ji",
    name: "仙籍",
    path: "/xian-ji",
    icon: "卍",
  },
];

export default function DiBuDaoHang() {
  const pathname = usePathname();
  // 选择器精准订阅：仅订阅导航所需字段，避免全店重渲染
  const zhuanShu = useXiuShiStore((s) => s.xiuShi.zhuanShu);
  const chuShengQuYu = useXiuShiStore((s) => s.chuShengQuYu);
  const fuDiYiMin = useXiuShiStore((s) => s.fuDiYiMin);
  const fuDiMingCheng = useXiuShiStore((s) => s.fuDiMingCheng);
  const chengHu = getChengHu(zhuanShu);
  // 天意（管理员）额外多一个入口
  const shiGuanLiYuan = useAuthStore((s) => s.shiGuanLiYuan);
  const navItems = shiGuanLiYuan
    ? [
        ...NAV_ITEMS,
        { key: "tian-yi", name: "天意", path: "/tian-yi", icon: "☯" },
      ]
    : NAV_ITEMS;

  // 首个 Tab 动态读取出生地；福地遗民则显示福地名
  const shouGeTabMing = fuDiYiMin ? fuDiMingCheng : chuShengQuYu;

  const isActive = (path: string) => {
    if (path === "/shen-shi-zhong-shu") {
      return pathname === "/shen-shi-zhong-shu";
    }
    return pathname?.startsWith(path);
  };

  // 凡境显示元石，仙境显示仙元石
  const shiXianJing = zhuanShu >= 6;
  const huoBiMingCheng = shiXianJing ? "仙元石" : "元石";
  const xianYuanShi = useXiuShiStore((s) => s.xiuShi.xianYuanShi);
  const yuanShi = useXiuShiStore((s) => s.xiuShi.yuanShi);
  const huoBiShuLiang = shiXianJing ? xianYuanShi : yuanShi;

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-[var(--xian-base)] border-t border-[var(--xian-gold)]">
      <div className="max-w-md mx-auto">
        {/* 全局称谓 + 货币余额 */}
        <div className="flex items-center justify-between px-4 pt-1">
          <div className="font-mono text-[9px] leading-none text-[var(--xian-muted)] tracking-[0.3em]">
            {chengHu} · 蛊界online
          </div>
          <div className="font-mono text-[9px] leading-none text-[var(--xian-gold)] tracking-[0.2em]">
            {huoBiMingCheng} · {huoBiShuLiang.toLocaleString()}
          </div>
        </div>
        <div className="flex items-center justify-around h-16">
          {navItems.map((item) => {
            const active = isActive(item.path);
            const biaoShi = item.key === "dong-tian" ? shouGeTabMing : item.name;
            return (
              <Link
                key={item.key}
                href={item.path}
                className={`
                  flex flex-col items-center justify-center flex-1 h-full
                  transition-colors duration-200
                  ${active ? "text-[var(--xian-gold)]" : "text-[var(--xian-muted)]"}
                `}
              >
                <span
                  className={`text-lg ${active ? "animate-breathe" : ""}`}
                >
                  {item.icon}
                </span>
                <span className="text-xs mt-0.5 font-mono">
                  {biaoShi}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
