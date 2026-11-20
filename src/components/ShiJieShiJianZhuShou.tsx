"use client";

import { useEffect } from "react";
import { useXiuShiStore } from "@/store/useXiuShiStore";

/**
 * 蛊界时间主守
 *
 * 现实 1 天 = 蛊界 1 年。挂载时结算一次，此后每分钟再尝试结算，
 * 掠过的整年从寿元中扣除（不足一年的零头留到下次）。
 *
 * 之所以放在全局而非各页面：寿元是跨页面的共同状态，
 * 任何一个页面读到的都该是同一个「当下」。
 */
export default function ShiJieShiJianZhuShou() {
  const jieSuanShiJieNian = useXiuShiStore((s) => s.jieSuanShiJieNian);

  useEffect(() => {
    // 首帧先结算，避免显示上一次会话留下的旧值
    jieSuanShiJieNian();
    const dingShiQi = setInterval(() => {
      jieSuanShiJieNian();
    }, 60_000);
    return () => clearInterval(dingShiQi);
  }, [jieSuanShiJieNian]);

  return null;
}
