import type { Metadata } from "next";
import Link from "next/link";
import {
  LIU_PAI_FEN_LEI,
  ZHUAN_SHU_FEN_LEI,
  liuPaiLuJing,
  zhuanShuLuJing,
} from "@/constants/wanGuFenLei";
import { jueDuiUrl } from "@/lib/siteUrl";
import { guChongList } from "@/data/mock";

// 图鉴收录数随数据变动，避免描述写死后过期（原著并无官方蛊虫总数）
const GU_CHONG_SHOU_LU_SHU = guChongList.length;

/**
 * 分类总览页
 *
 * 转数 9 页 + 流派 37 页如果只靠图录页零散入口，爬虫很难一次发现。
 * 这里做一层扁平化的分类目录，把所有聚合页一次串起来。
 */

export const metadata: Metadata = {
  title: "万蛊图录分类总览 · 按转数与流派查蛊 | 蛊界online",
  description: `《蛊真人》蛊虫按一转至九转、三十七种流派分类索引，共 ${GU_CHONG_SHOU_LU_SHU} 只（游戏精选，非原著全部登场），含凡蛊与仙蛊的图鉴入口。`,
  keywords: ["蛊真人", "万蛊图录", "蛊虫分类", "转数", "流派", "蛊虫图鉴"],
  alternates: { canonical: "/wan-gu-tu-lu/fen-lei" },
  openGraph: {
    title: "万蛊图录分类总览 · 按转数与流派查蛊",
    description: `《蛊真人》蛊虫按一转至九转、三十七种流派分类索引，共 ${GU_CHONG_SHOU_LU_SHU} 只。`,
    url: jueDuiUrl("/wan-gu-tu-lu/fen-lei"),
    type: "website",
  },
};

export default function FenLeiZongLanPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "万蛊图录分类总览",
    url: jueDuiUrl("/wan-gu-tu-lu/fen-lei"),
    isPartOf: {
      "@type": "CollectionPage",
      name: "万蛊图录",
      url: jueDuiUrl("/wan-gu-tu-lu"),
    },
  };

  return (
    <div className="min-h-screen bg-[var(--xian-base)] pb-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <header className="border-b border-[var(--xian-line)] px-4 py-3">
        <nav className="mx-auto flex max-w-5xl items-center gap-1.5 font-mono text-[10px] text-[var(--xian-muted)]">
          <Link href="/wan-gu-tu-lu" className="hover:text-[var(--xian-gold)]">
            万蛊图录
          </Link>
          <span>/</span>
          <span className="text-[var(--xian-gold)]">分类总览</span>
        </nav>
      </header>

      <main className="mx-auto w-full max-w-5xl px-4 py-5">
        <h1 className="title-serif text-2xl tracking-widest text-[var(--xian-gold)]">
          分类总览
        </h1>
        <p className="mt-1 font-mono text-[11px] text-[var(--xian-muted)]">
          按转数与流派两条轴，检索《蛊真人》全部蛊虫
        </p>

        <section className="mt-6">
          <div className="mb-3 flex items-center gap-2">
            <h2 className="font-mono text-xs tracking-[0.2em] text-[var(--xian-gold)]">
              按转数
            </h2>
            <span className="h-px flex-1 bg-[var(--xian-line)]/60" />
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
            {ZHUAN_SHU_FEN_LEI.map((fenLei) => (
              <Link
                key={fenLei.zhuanShu}
                href={zhuanShuLuJing(fenLei.zhuanShu)}
                className="flex items-baseline justify-between border border-[var(--xian-line)] bg-[var(--xian-paper)] px-3 py-2 transition-colors hover:border-[var(--xian-gold)]"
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
        </section>

        <section className="mt-8">
          <div className="mb-3 flex items-center gap-2">
            <h2 className="font-mono text-xs tracking-[0.2em] text-[var(--xian-gold)]">
              按流派
            </h2>
            <span className="h-px flex-1 bg-[var(--xian-line)]/60" />
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
            {LIU_PAI_FEN_LEI.map((fenLei) => (
              <Link
                key={fenLei.slug}
                href={liuPaiLuJing(fenLei.slug)}
                className="flex items-baseline justify-between border border-[var(--xian-line)] bg-[var(--xian-paper)] px-3 py-2 transition-colors hover:border-[var(--xian-gold)]"
              >
                <span className="title-serif text-sm text-[var(--xian-primary)]">
                  {fenLei.mingCheng}
                </span>
                <span className="font-mono text-[10px] text-[var(--xian-muted)]">
                  {fenLei.shuLiang} 只
                </span>
              </Link>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
