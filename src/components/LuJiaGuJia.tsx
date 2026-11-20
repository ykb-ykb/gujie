/**
 * 路由级加载骨架屏
 * 用于 next/dynamic 动态导入重量级页面组件时的加载占位。
 * 使用主题 CSS 变量，自动适配当前区域明暗色板。
 */
export default function LuJiaGuJia() {
  return (
    <div className="min-h-screen bg-[var(--xian-base)] flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="w-10 h-10 rounded-full border-2 border-[var(--xian-gold)] border-t-transparent animate-spin" />
        <p className="font-mono text-[11px] tracking-[0.35em] text-[var(--xian-muted)]">
          神识调取中……
        </p>
      </div>
    </div>
  );
}
