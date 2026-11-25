import Link from "next/link";
import type { GuChong } from "@/types";
import { zhuanShuWenZi, guChongLuJing } from "@/constants/wanGuFenLei";

/**
 * 公开图录里的蛊虫链接卡
 *
 * 刻意做成服务端组件并用 `<Link>` 输出真实的 `<a href>`：
 * 图录卡片原先绑定的是 onClick，搜索引擎抓不到链接，
 * 213 只蛊虫等于互相孤岛。这里把「可点击」变成「可抓取」。
 */
export default function GuChongLianJieKa({ gu }: { gu: GuChong }) {
  const zhuanShu =
    gu.zhuanShu === 0 ? "转数未考" : `${zhuanShuWenZi(gu.zhuanShu)}转`;
  const yanSe = gu.shiXianGu ? "var(--xian-gold)" : "var(--xian-primary)";

  return (
    <Link
      href={guChongLuJing(gu.id)}
      className="
        group flex h-full flex-col border border-[var(--xian-line)]
        bg-[var(--xian-paper)] p-3
        transition-colors duration-200
        hover:border-[var(--xian-gold)]/60 hover:bg-[var(--xian-inset)]
      "
      style={{
        clipPath:
          "polygon(6px 0, 100% 0, 100% calc(100% - 6px), calc(100% - 6px) 100%, 0 100%, 0 6px)",
      }}
    >
      <div className="mb-2 flex items-start justify-between gap-2">
        <span
          className="border px-1.5 py-0.5 font-mono text-[9px] tracking-wider"
          style={{
            color: yanSe,
            borderColor: yanSe,
            backgroundColor: gu.shiXianGu
              ? "rgba(197, 160, 89, 0.12)"
              : "var(--xian-inset)",
          }}
        >
          {zhuanShu}{gu.shiXianGu ? "·仙" : ""}
        </span>
        <span className="truncate font-mono text-[9px] text-[var(--xian-muted)]/70">
          {gu.leiXing}
        </span>
      </div>

      <h3
        className="title-serif flex-1 py-1 text-base leading-snug tracking-wider"
        style={{ color: yanSe }}
      >
        {gu.mingCheng}
      </h3>

      <div className="mt-2 flex items-center justify-between border-t border-[var(--xian-line)]/60 pt-2">
        <span className="truncate font-mono text-[10px] text-[var(--xian-muted)]">
          {gu.liuPai}
        </span>
        <span className="ml-1 flex-shrink-0 font-mono text-[10px] text-[var(--xian-muted)]/60 transition-colors group-hover:text-[var(--xian-gold)]">
          ›
        </span>
      </div>
    </Link>
  );
}
