"use client";

import dynamic from "next/dynamic";
import LuJiaGuJia from "@/components/LuJiaGuJia";

/**
 * 万蛊图录（路由壳）
 *
 * 图录主体（八转蛊虫全量列表 + 筛选面板 + 悬浮详情）为重量级组件，
 * 通过 next/dynamic 拆分为独立 chunk，首屏仅渲染骨架屏，按需加载。
 */
const WanGuTuLuClient = dynamic(() => import("./WanGuTuLuClient"), {
  ssr: false,
  loading: () => <LuJiaGuJia />,
});

export default function WanGuTuLuPage() {
  return <WanGuTuLuClient />;
}
