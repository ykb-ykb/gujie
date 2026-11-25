"use client";

import dynamic from "next/dynamic";
import LuJiaGuJia from "@/components/LuJiaGuJia";

/**
 * 空窍 / 仙窍管理（路由壳）
 * 主体为客户端组件，按需加载，首屏仅渲染骨架屏。
 */
const KongQiaoClient = dynamic(() => import("./KongQiaoClient"), {
  ssr: false,
  loading: () => <LuJiaGuJia />,
});

export default function KongQiaoPage() {
  return <KongQiaoClient />;
}
