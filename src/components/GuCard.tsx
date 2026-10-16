"use client";

import { motion } from "framer-motion";

/**
 * 切角卡片组件（阵纹边缘）
 * 左上和右下各8px切角，1px实线边框，无圆角
 */

interface GuCardProps {
  children: React.ReactNode;
  className?: string;
  variant?: "default" | "gold" | "blood" | "green";
  glow?: boolean;
  onClick?: () => void;
}

export default function GuCard({
  children,
  className = "",
  variant = "default",
  glow = false,
  onClick,
}: GuCardProps) {
  const borderColor = {
    default: "border-[var(--xian-line)]",
    gold: "border-[var(--xian-gold)]",
    blood: "border-[var(--xian-danger)]",
    green: "border-[var(--xian-primary)]",
  }[variant];

  const glowClass = {
    default: "",
    gold: glow ? "glow-gold" : "",
    blood: glow ? "glow-blood" : "",
    green: glow ? "glow-green" : "",
  }[variant];

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3 }}
      className={`
        relative bg-[var(--xian-paper)] border ${borderColor} ${glowClass}
        clip-card
        ${onClick ? "cursor-pointer hover:bg-[var(--xian-primary)]/10 transition-colors" : ""}
        ${className}
      `}
      onClick={onClick}
    >
      {children}
    </motion.div>
  );
}
