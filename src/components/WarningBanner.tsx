"use client";

import { useState, useEffect } from "react";

/**
 * 顶部警告横幅组件
 * 所有页面（登录页除外）顶部滚动警告横幅
 * 内容从警告池中随机选取
 */

const JING_GAO_CHI = [
  "南疆瘴气界壁出现裂痕，太古荒兽即将冲出。",
  "北原王庭第三波灾劫降临，长生天已启动镇运天宫。",
  "天庭发布通缉令：方源（六转）现身北原，击杀可得仙蛊奖励。",
  "影宗分魂最近一次出现在西漠狂炎界壁附近，请各域蛊仙提高警惕。",
  "东海苍水界壁因近期地潮而脆弱，跨域蛊仙请注意仙元消耗。",
  "中洲圣贤界壁检测到未知空间波动，疑似上古战阵复苏。",
  "南疆十万大山深处传出异动，疑似有仙蛊出世。",
  "北原长生天运道异动，巨阳仙尊仙僵似乎有所感应。",
];

interface WarningBannerProps {
  variant?: "blood" | "gold" | "green";
}

export default function WarningBanner({ variant = "blood" }: WarningBannerProps) {
  // 使用首条作为 SSR 预渲染默认值，客户端挂载后再随机选取
  const [message, setMessage] = useState(JING_GAO_CHI[0]);

  useEffect(() => {
    setMessage(JING_GAO_CHI[Math.floor(Math.random() * JING_GAO_CHI.length)]);
  }, []);

  const bgColor = {
    blood: "bg-[var(--xian-danger)]/20 border-[var(--xian-danger)]",
    gold: "bg-[var(--xian-gold)]/20 border-[var(--xian-gold)]",
    green: "bg-[var(--xian-primary)]/20 border-[var(--xian-primary)]",
  }[variant];

  const textColor = {
    blood: "text-[var(--xian-danger)]",
    gold: "text-[var(--xian-gold)]",
    green: "text-[var(--xian-primary)]",
  }[variant];

  return (
    <div
      className={`w-full h-8 border-b ${bgColor} overflow-hidden flex items-center`}
    >
      <div className="flex whitespace-nowrap animate-scroll-left">
        <span className={`px-4 text-xs ${textColor} font-mono`}>
          ⚠ 仙网情报播报 ⚠ {message}
        </span>
        <span className={`px-4 text-xs ${textColor} font-mono`}>
          ⚠ 仙网情报播报 ⚠ {message}
        </span>
        <span className={`px-4 text-xs ${textColor} font-mono`}>
          ⚠ 仙网情报播报 ⚠ {message}
        </span>
      </div>
    </div>
  );
}
