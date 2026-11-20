"use client";

import dynamic from "next/dynamic";
import LuJiaGuJia from "@/components/LuJiaGuJia";

/**
 * 宝黄天交易行（路由壳）
 *
 * 交易行主体（拍卖 / 上架 / 求购 / 悬赏）为重量级组件，
 * 通过 next/dynamic 拆分为独立 chunk：首屏仅渲染骨架屏，
 * 主组件按需加载，降低路由首包体积，加快秒开速度。
 */
const BaoHuangTianClient = dynamic(() => import("./BaoHuangTianClient"), {
  ssr: false,
  loading: () => <LuJiaGuJia />,
});

export default function BaoHuangTianPage() {
  return <BaoHuangTianClient />;
}
