"use client";

/**
 * 切角按钮组件
 * 符合仙网中枢视觉规范，无圆角，切角矩形
 * 颜色完全基于 CSS 变量，亮色/深色主题自动适配
 */

interface GuButtonProps {
  children: React.ReactNode;
  variant?: "primary" | "gold" | "blood" | "ghost";
  size?: "sm" | "md" | "lg";
  disabled?: boolean;
  onClick?: () => void;
  type?: "button" | "submit";
  className?: string;
}

export default function GuButton({
  children,
  variant = "primary",
  size = "md",
  disabled = false,
  onClick,
  type = "button",
  className = "",
}: GuButtonProps) {
  const variantClasses = {
    primary:
      "bg-[var(--xian-primary)] text-[var(--xian-base)] hover:brightness-115 active:brightness-90 shadow-md hover:shadow-lg",
    gold:
      "bg-[var(--xian-gold)] text-[var(--xian-ink)] hover:brightness-110 active:brightness-90 shadow-md hover:shadow-lg",
    blood:
      "bg-[var(--xian-danger)] text-white hover:brightness-110 active:brightness-90 shadow-md hover:shadow-lg",
    ghost:
      "bg-transparent border border-[var(--xian-line)] text-[var(--xian-primary)] hover:bg-[var(--xian-paper)] hover:border-[var(--xian-primary)]",
  }[variant];

  const sizeClasses = {
    sm: "px-3 py-1.5 text-xs",
    md: "px-5 py-2.5 text-sm",
    lg: "px-8 py-3.5 text-base",
  }[size];

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`
        font-mono font-semibold
        transition-all duration-200 ease-out
        active:scale-[0.97]
        ${variantClasses}
        ${sizeClasses}
        ${disabled ? "opacity-40 cursor-not-allowed pointer-events-none" : "cursor-pointer"}
        ${className}
      `}
    >
      {children}
    </button>
  );
}
