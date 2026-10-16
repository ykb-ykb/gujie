"use client";

import Link from "next/link";
import { motion } from "framer-motion";

/**
 * 面包屑导航组件
 * 显示当前层级路径，如 "五域 → 南疆 → 青茅山 → 古月山寨"
 */

export interface MianBaoXieItem {
  /** 显示名称 */
  mingCheng: string;
  /** 跳转链接（为空则不可点击） */
  lianJie?: string;
}

interface MianBaoXieDaoHangProps {
  items: MianBaoXieItem[];
  /** 主题色 */
  zhuTiSe?: string;
}

export default function MianBaoXieDaoHang({
  items,
  zhuTiSe = "var(--xian-primary)",
}: MianBaoXieDaoHangProps) {
  if (items.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: -5 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="px-4 py-2 flex items-center gap-1 flex-wrap border-b border-[var(--xian-line)]/50 bg-[var(--xian-base)]/80 backdrop-blur-sm"
    >
      {items.map((item, index) => {
        const isLast = index === items.length - 1;
        return (
          <div key={index} className="flex items-center gap-1">
            {item.lianJie && !isLast ? (
              <Link
                href={item.lianJie}
                className="font-mono text-[11px] text-[var(--xian-muted)] hover:text-[var(--xian-primary)] transition-colors tracking-wider"
              >
                {item.mingCheng}
              </Link>
            ) : (
              <span
                className={`font-mono text-[11px] tracking-wider ${
                  isLast ? "font-bold" : "text-[var(--xian-muted)]"
                }`}
                style={{ color: isLast ? zhuTiSe : undefined }}
              >
                {item.mingCheng}
              </span>
            )}
            {!isLast && (
              <span className="text-[var(--xian-line)] text-[10px]">›</span>
            )}
          </div>
        );
      })}
    </motion.div>
  );
}
