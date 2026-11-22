import Link from "next/link";
import { guChongList } from "@/data/mock/guChongData";
import {
  LIU_PAI_FEN_LEI,
  ZHUAN_SHU_FEN_LEI,
  liuPaiLuJing,
  zhuanShuLuJing,
} from "@/constants/wanGuFenLei";

/**
 * 图录分类索引（服务端输出）
 *
 * 图录列表本身已经用 `<Link>` 输出全部蛊虫卡片，
 * 这里不再重复 192 条链接，只补一层「按转数 / 按流派」的聚合入口，
 * 让详情页、分类页、列表页形成可爬行的三角内链。
 *
 * 版式层级：分类索引 → 两个主入口大按钮 → 转数 / 流派小标签。
 * 所有链接保持服务端输出的真实 `<a href>`。
 */

const QIE_JIAO =
  "polygon(6px 0, 100% 0, 100% calc(100% - 6px), calc(100% - 6px) 100%, 0 100%, 0 6px)";

export default function GuChongSuoYin() {
  return (
    <section
      id="tu-lu-suo-yin"
      className="mx-auto w-full max-w-6xl border-b border-[var(--xian-line)] px-4 pb-4 pt-4"
    >
      <div className="mb-3">
        <h2 className="title-serif text-lg tracking-widest text-[var(--xian-primary)]">
          分类索引
        </h2>
        <p className="mt-1 font-mono text-[11px] text-[var(--xian-muted)]">
          共 {guChongList.length} 只 · 按转数与流派归档
        </p>
      </div>

      {/* 两个主入口大按钮 */}
      <div className="mb-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
        <Link
          href="/wan-gu-tu-lu/fen-lei"
          className="flex min-h-[52px] items-center justify-between gap-3 border border-[var(--xian-gold)] bg-[var(--xian-gold)]/10 px-4 py-2.5 transition-colors hover:bg-[var(--xian-gold)]/20"
          style={{ clipPath: QIE_JIAO }}
        >
          <span className="title-serif text-base tracking-wider text-[var(--xian-gold)]">
            全部分类 ›
          </span>
          <span className="shrink-0 font-mono text-[10px] text-[var(--xian-muted)]">
            {ZHUAN_SHU_FEN_LEI.length} 转 · {LIU_PAI_FEN_LEI.length} 流派
          </span>
        </Link>
        <Link
          href="/lian-gu-pu"
          className="flex min-h-[52px] items-center justify-between gap-3 border border-[var(--xian-gold)]/60 px-4 py-2.5 transition-colors hover:border-[var(--xian-gold)] hover:bg-[var(--xian-gold)]/10"
          style={{ clipPath: QIE_JIAO }}
        >
          <span className="min-w-0 leading-snug title-serif text-base tracking-wider text-[var(--xian-gold)]">
            炼蛊谱 · 反查合炼与喂养 →
          </span>
          <span className="hidden shrink-0 font-mono text-[10px] text-[var(--xian-muted)] sm:inline">
            合炼 · 喂养
          </span>
        </Link>
      </div>

      {/* 转数小按钮 */}
      <div className="mb-3">
        <h3 className="mb-2 font-mono text-xs tracking-[0.2em] text-[var(--xian-gold)]">
          按转数
        </h3>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
          {ZHUAN_SHU_FEN_LEI.map((fenLei) => (
            <Link
              key={fenLei.zhuanShu}
              href={zhuanShuLuJing(fenLei.zhuanShu)}
              className="flex min-h-[40px] items-center justify-between border border-[var(--xian-line)] bg-[var(--xian-paper)] px-3 py-2 transition-colors hover:border-[var(--xian-gold)]"
            >
              <span className="title-serif text-sm text-[var(--xian-primary)]">
                {fenLei.wenZi}转
              </span>
              <span className="font-mono text-[10px] text-[var(--xian-muted)]">
                {fenLei.shuLiang} 只
              </span>
            </Link>
          ))}
        </div>
      </div>

      {/* 流派细标签 */}
      <div>
        <h3 className="mb-2 font-mono text-xs tracking-[0.2em] text-[var(--xian-gold)]">
          按流派
        </h3>
        <div className="flex flex-wrap gap-1.5">
          {LIU_PAI_FEN_LEI.map((fenLei) => (
            <Link
              key={fenLei.slug}
              href={liuPaiLuJing(fenLei.slug)}
              className="inline-flex min-h-[40px] items-center border border-[var(--xian-line)] px-2.5 py-1.5 font-mono text-[11px] text-[var(--xian-muted)] transition-colors hover:border-[var(--xian-gold)] hover:text-[var(--xian-gold)]"
            >
              {fenLei.mingCheng} · {fenLei.shuLiang}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
