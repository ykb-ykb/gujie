"use client";

import { geShiGongGao } from "@/types";
import type { TianYiGongGao } from "@/types";

/**
 * 天意全服公告滚动横幅
 * 暗金色滚动横幅，内容格式为「【天意法旨】[公告内容]」
 * 严格遵循《仙网中枢》扩展包四·第三十八章 38.3 节
 */

interface TianYiGongGaoBannerProps {
  /** 公告列表（仅展示已发布的公告） */
  gongGaoList: TianYiGongGao[];
}

export default function TianYiGongGaoBanner({
  gongGaoList,
}: TianYiGongGaoBannerProps) {
  // 仅展示已发布的公告
  const yiFaBu = gongGaoList.filter((item) => item.yiFaBu);
  if (yiFaBu.length === 0) return null;

  return (
    <div className="tianyi-gonggao-bar w-full h-8 overflow-hidden flex items-center">
      <div className="flex whitespace-nowrap animate-tianyi-marquee">
        {yiFaBu.map((item) => (
          <span
            key={`a-${item.id}`}
            className="px-6 text-xs font-mono text-[var(--xian-gold)]"
          >
            {geShiGongGao(item.neiRong)}
          </span>
        ))}
        {/* 重复一轮，保证滚动无缝衔接 */}
        {yiFaBu.map((item) => (
          <span
            key={`b-${item.id}`}
            className="px-6 text-xs font-mono text-[var(--xian-gold)]"
          >
            {geShiGongGao(item.neiRong)}
          </span>
        ))}
      </div>
    </div>
  );
}
