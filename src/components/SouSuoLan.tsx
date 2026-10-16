"use client";

/**
 * 通用页面搜索栏
 * 严格遵循《仙网中枢》扩展包六·第五十七章
 * 各页面顶部独立搜索栏，使用放大镜图标，实时过滤（页面侧自行防抖）
 */

/** 全页面搜索无结果文案（第五十七章） */
export const TIAN_DAO_MANG_MANG_WU_JIE_GUO = "天道茫茫，未寻得此物。";

interface SouSuoLanProps {
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
}

export default function SouSuoLan({
  value,
  onChange,
  placeholder,
}: SouSuoLanProps) {
  return (
    <div className="relative">
      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--xian-muted)] text-sm pointer-events-none">
        🔍
      </span>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full bg-transparent border border-[var(--xian-line)] pl-9 pr-3 py-2 font-mono text-xs text-[var(--xian-primary)] placeholder:text-[var(--xian-muted)]/50 focus:border-[var(--xian-primary)] outline-none"
      />
    </div>
  );
}
