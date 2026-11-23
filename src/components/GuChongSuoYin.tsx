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
 * 位于标题之后、搜索之前：先给出两个主入口，再按转数与流派细分。
 * 图录列表本身已经用 `<Link>` 输出全部蛊虫卡片，
 * 这里不再重复 210 条链接，只补一层聚合入口，
 * 让详情页、分类页、列表页形成可爬行的三角内链。
 */
export default function GuChongSuoYin() {
  return (
    <section
      id="tu-lu-suo-yin"
      className="mx-auto w-full max-w-6xl border-b border-[var(--xian-line)] px-4 py-5"
    >
      <div className="mb-4">
        <h2 className="title-serif text-xl tracking-widest text-[var(--xian-primary)]">
          分类索引
        </h2>
        <p className="mt-1 font-mono text-[11px] text-[var(--xian-muted)]">
          共 {guChongList.length} 只 · 按转数与流派归档
        </p>
      </div>

      <div className="mb-5 grid grid-cols-1 gap-2 sm:grid-cols-2">
        <Link
          href="/wan-gu-tu-lu/fen-lei"
          className="flex min-h-[52px] items-center justify-between border border-[var(--xian-gold)] bg-[var(--xian-paper)] px-4 py-3 text-[var(--xian-gold)] transition-colors hover:bg-[var(--xian-gold)]/10"
        >
          <span className="title-serif text-sm tracking-widest">全部分类</span>
          <span className="font-mono text-[10px] opacity-70">转数 · 流派 · 类型</span>
        </Link>
        <Link
          href="/lian-gu-pu"
          className="flex min-h-[52px] items-center justify-between border border-[var(--xian-line)] bg-[var(--xian-paper)] px-4 py-3 text-[var(--xian-primary)] transition-colors hover:border-[var(--xian-gold)] hover:text-[var(--xian-gold)]"
        >
          <span className="title-serif text-sm tracking-widest">
            炼蛊谱 · 反查合炼与喂养
          </span>
          <span className="font-mono text-[10px] opacity-70">›</span>
        </Link>
      </div>

      <div className="mb-5">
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

      <div>
        <h3 className="mb-2 font-mono text-xs tracking-[0.2em] text-[var(--xian-gold)]">
          按流派
        </h3>
        <div className="flex flex-wrap gap-1.5">
          {LIU_PAI_FEN_LEI.map((fenLei) => (
            <Link
              key={fenLei.slug}
              href={liuPaiLuJing(fenLei.slug)}
              className="border border-[var(--xian-line)] px-2 py-1 font-mono text-[10px] text-[var(--xian-muted)] transition-colors hover:border-[var(--xian-gold)] hover:text-[var(--xian-gold)]"
            >
              {fenLei.mingCheng} · {fenLei.shuLiang}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
