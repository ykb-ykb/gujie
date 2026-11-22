import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import GuChongLianJieKa from "@/components/GuChongLianJieKa";
import {
  ZHUAN_SHU_FEN_LEI,
  guChongLuJing,
  quGuChongByZhuanShu,
  quZhuanShuFenLei,
  zhuanShuLuJing,
} from "@/constants/wanGuFenLei";
import { jueDuiUrl } from "@/lib/siteUrl";

/**
 * 转数分类页（服务端渲染）
 *
 * 192 只蛊虫如果只有详情页，搜索引擎缺少「爬行入口」。
 * 按一转至九转各建一个聚合页，既给出清晰的收录路径，
 * 也让「六转仙蛊有哪些」这类长尾查询有独立落地页。
 */

interface ZhuanShuPageProps {
  params: Promise<{ zhuanShu: string }>;
}

export function generateStaticParams() {
  return ZHUAN_SHU_FEN_LEI.map((fenLei) => ({
    zhuanShu: String(fenLei.zhuanShu),
  }));
}

export async function generateMetadata({
  params,
}: ZhuanShuPageProps): Promise<Metadata> {
  const { zhuanShu } = await params;
  const fenLei = quZhuanShuFenLei(zhuanShu);

  if (!fenLei) {
    return {
      title: "分类不存在 · 万蛊图录 | 蛊界online",
      description: "此转数分类不见于万蛊图录。",
      robots: { index: false, follow: false },
    };
  }

  const items = quGuChongByZhuanShu(fenLei.zhuanShu);
  const title = `${fenLei.wenZi}转蛊虫图鉴（${fenLei.shuLiang}只）— 万蛊图录 | 蛊界`;
  const description = `《蛊真人》${fenLei.wenZi}转蛊虫共 ${fenLei.shuLiang} 只，含蛊虫名称、流派、类型与合炼路线。${items
    .slice(0, 8)
    .map((gu) => gu.mingCheng)
    .join("、")}……`;

  return {
    title,
    description,
    keywords: [
      `${fenLei.wenZi}转蛊虫`,
      "蛊真人",
      "万蛊图录",
      `${fenLei.wenZi}转仙蛊`,
      "蛊虫图鉴",
    ],
    alternates: { canonical: zhuanShuLuJing(fenLei.zhuanShu) },
    openGraph: {
      title,
      description,
      url: jueDuiUrl(zhuanShuLuJing(fenLei.zhuanShu)),
      type: "website",
    },
  };
}

export default async function ZhuanShuFenLeiPage({ params }: ZhuanShuPageProps) {
  const { zhuanShu } = await params;
  const fenLei = quZhuanShuFenLei(zhuanShu);

  if (!fenLei) notFound();

  const items = quGuChongByZhuanShu(fenLei.zhuanShu);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `${fenLei.wenZi}转蛊虫图鉴`,
    description: `《蛊真人》${fenLei.wenZi}转蛊虫共 ${fenLei.shuLiang} 只。`,
    url: jueDuiUrl(zhuanShuLuJing(fenLei.zhuanShu)),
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
          <span className="text-[var(--xian-gold)]">{fenLei.wenZi}转</span>
        </nav>
      </header>

      <main className="mx-auto w-full max-w-5xl px-4 py-5">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="title-serif text-2xl tracking-widest text-[var(--xian-gold)]">
              {fenLei.wenZi}转蛊虫图鉴
            </h1>
            <p className="mt-1 font-mono text-[11px] text-[var(--xian-muted)]">
              共 {fenLei.shuLiang} 只 · 名称 / 流派 / 类型 / 合炼路线
            </p>
          </div>
          <Link
            href="/wan-gu-tu-lu"
            className="border border-[var(--xian-line)] px-3 py-1.5 font-mono text-[11px] text-[var(--xian-muted)] transition-colors hover:border-[var(--xian-gold)] hover:text-[var(--xian-gold)]"
          >
            返回图录
          </Link>
        </div>

        {/* 其他转数 */}
        <div className="mb-5 flex flex-wrap gap-1.5">
          {ZHUAN_SHU_FEN_LEI.map((item) => {
            const active = item.zhuanShu === fenLei.zhuanShu;
            return (
              <Link
                key={item.zhuanShu}
                href={zhuanShuLuJing(item.zhuanShu)}
                className="border px-2.5 py-1 font-mono text-[10px] transition-colors"
                style={{
                  borderColor: active ? "var(--xian-gold)" : "var(--xian-line)",
                  color: active ? "var(--xian-gold)" : "var(--xian-muted)",
                  backgroundColor: active ? "rgba(197, 160, 89, 0.1)" : "transparent",
                }}
              >
                {item.wenZi}转 · {item.shuLiang}
              </Link>
            );
          })}
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {items.map((gu) => (
            <GuChongLianJieKa key={gu.id} gu={gu} />
          ))}
        </div>

        <p className="mt-6 border-t border-[var(--xian-line)]/60 pt-3 font-mono text-[10px] leading-relaxed text-[var(--xian-muted)]/60">
          转数、流派与蛊虫名称取自《蛊真人》原著；合炼路线仅收录可考条目，未考据处标注「暂无已知合炼路线」，不作虚构补全。
        </p>
      </main>
    </div>
  );
}
