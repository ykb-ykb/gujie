"use client";

import dynamic from "next/dynamic";
import LuJiaGuJia from "@/components/LuJiaGuJia";

/**
 * 境界突破（路由壳）
 *
 * 突破主体（凡境/仙境双路径 + 道痕检测 + 十绝体压力面板）为全站最重组件，
 * 通过 next/dynamic 拆分为独立 chunk，首屏仅渲染骨架屏，按需加载。
 */
const JingJieTuPoClient = dynamic(() => import("./JingJieTuPoClient"), {
  ssr: false,
  loading: () => <LuJiaGuJia />,
});

export default function JingJieTuPoPage() {
  return <JingJieTuPoClient />;
}
