import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import GuChongLianJieKa from "@/components/GuChongLianJieKa";
import {
  LIU_PAI_FEN_LEI,
  guChongLuJing,
  liuPaiLuJing,
  quGuChongByLiuPai,
  quLiuPaiFenLei,
  zhuanShuLuJing,
} from "@/constants/wanGuFenLei";
import { jueDuiUrl } from "@/lib/siteUrl";

/**
 * 流派分类页（服务端渲染）
 *
 * 「月道有哪些蛊」「宙道仙蛊怎么排」是典型的资料库长尾查询。
 * 每一条流派都给出独立网址，与转数分类形成交叉索引。
 */

interface LiuPaiPageProps {
  params: Promise<{ liuPai: string }>;
}

export function generateStaticParams() {
  return LIU_PAI_FEN_LEI.map((fenLei) => ({ liuPai: fenLei.slug }));
}

export async function generateMetadata({
  params,
}: LiuPaiPageProps): Promise<Metadata> {
  const { liuPai } = await params;
  const fenLei = quLiuPaiFenLei(liuPai);

  if (!fenLei) {
    return {
      title: "流派不存在 · 万蛊图录 | 蛊界online",
      description: "此流派不见于万蛊图录。",
      robots: { index: false, follow: false },
    };
  }

  const items = quGuChongByLiuPai(fenLei.mingCheng);
  const title = `${fenLei.mingCheng}蛊虫图鉴（${fenLei.shuLiang}只）— 万蛊图录 | 蛊界`;
  const description = `《蛊真人》${fenLei.mingCheng}蛊虫共 ${fenLei.shuLiang} 只，含转数、类型与合炼路线。${items
    .slice(0, 8)
    .map((gu) => gu.mingCheng)
    .join("、")}……`;

  return {
    title,
    description,
    keywords: [
      fenLei.mingCheng,
      `${fenLei.mingCheng}蛊虫`,
      "蛊真人",
      "万蛊图录",
      "蛊虫图鉴",
    ],
    alternates: { canonical: liuPaiLuJing(fenLei.slug) },
    openGraph: {
      title,
      description,
      url: jueDuiUrl(liuPaiLuJing(fenLei.slug)),
      type: "website",
    },
  };
}

export default async function LiuPaiFenLeiPage({ params }: LiuPaiPageProps) {
  const { liuPai } = await params;
  const fenLei = quLiuPaiFenLei(liuPai);

  if (!fenLei) notFound();

  const items = quGuChongByLiuPai(fenLei.mingCheng);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `${fenLei.mingCheng}蛊虫图鉴`,
    description: `《蛊真人》${fenLei.mingCheng}蛊虫共 ${fenLei.shuLiang} 只。`,
    url: jueDuiUrl(liuPaiLuJing(fenLei.slug)),
    isPartOf: {
      "@type": "CollectionPage",
      name: "万蛊图录",
      url: jueDuiUrl("/wan-gu-tu-lu"),
    },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: items.length,
      itemListElement: items.map((gu, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: gu.mingCheng,
        url: jueDuiUrl(guChongLuJing(gu.id)),
      })),
    },
  };

  return (
    <div className="min-h-screen bg-[var(--xian-base)] pb-20">
      <script
        type="application/ld+json"
        // 由本地静态数据生成，不含用户输入
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <header className="border-b border-[var(--xian-line)] px-4 py-3">
        <nav className="mx-auto flex max-w-5xl flex-wrap items-center gap-1.5 font-mono text-[10px] text-[var(--xian-muted)]">
          <Link href="/wan-gu-tu-lu" className="hover:text-[var(--xian-gold)]">
            万蛊图录
          </Link>
          <span>/</span>
          <Link href="/wan-gu-tu-lu/fen-lei" className="hover:text-[var(--xian-gold)]">
            分类总览
          </Link>
          <span>/</span>
          <span className="text-[var(--xian-gold)]">{fenLei.mingCheng}</span>
        </nav>
      </header>

      <main className="mx-auto w-full max-w-5xl px-4 py-5">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="title-serif text-2xl tracking-widest text-[var(--xian-gold)]">
              {fenLei.mingCheng}蛊虫图鉴
            </h1>
            <p className="mt-1 font-mono text-[11px] text-[var(--xian-muted)]">
              共 {fenLei.shuLiang} 只 · 名称 / 转数 / 类型 / 合炼路线
            </p>
          </div>
          <Link
            href="/wan-gu-tu-lu/fen-lei"
            className="border border-[var(--xian-line)] px-3 py-1.5 font-mono text-[11px] text-[var(--xian-muted)] transition-colors hover:border-[var(--xian-gold)] hover:text-[var(--xian-gold)]"
          >
            全部分类
          </Link>
        </div>

        {/* 转数快捷入口 */}
        <div className="mb-5 flex flex-wrap gap-1.5">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((zhuanShu) => (
            <Link
              key={zhuanShu}
              href={zhuanShuLuJing(zhuanShu)}
              className="border border-[var(--xian-line)] px-2.5 py-1 font-mono text-[10px] text-[var(--xian-muted)] transition-colors hover:border-[var(--xian-gold)] hover:text-[var(--xian-gold)]"
            >
              {["", "一", "二", "三", "四", "五", "六", "七", "八", "九"][zhuanShu]}转
            </Link>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {items.map((gu) => (
            <GuChongLianJieKa key={gu.id} gu={gu} />
          ))}
        </div>

        <div className="mt-6 border-t border-[var(--xian-line)]/60 pt-4">
          <h2 className="mb-2 font-mono text-xs tracking-[0.2em] text-[var(--xian-gold)]">
            其他流派
          </h2>
          <div className="flex flex-wrap gap-1.5">
            {LIU_PAI_FEN_LEI.filter((item) => item.slug !== fenLei.slug).map(
              (item) => (
                <Link
                  key={item.slug}
                  href={liuPaiLuJing(item.slug)}
                  className="border border-[var(--xian-line)] px-2 py-1 font-mono text-[10px] text-[var(--xian-muted)] transition-colors hover:border-[var(--xian-gold)] hover:text-[var(--xian-gold)]"
                >
                  {item.mingCheng} · {item.shuLiang}
                </Link>
              )
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
