import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { shaZhaoList } from "@/data/mock";
import { SHA_ZHAO_BEN_ZHI } from "@/types";
import { shaZhaoLuJing } from "@/constants/gongKaiLuJing";
import {
  chaiFenLiuPai,
  guChongLianJie,
  liuPaiLianJie,
} from "@/lib/gongKaiNeiLian";
import { jueDuiUrl } from "@/lib/siteUrl";

/**
 * 杀招详情页（纯服务端渲染）
 *
 * 蛊方在列表页按「已悟」折叠，但数据本身随列表页整包下发；
 * 公开详情页按资料库口径完整展示，避免「藏了等于没藏」的假门槛。
 */

interface ShaZhaoPageProps {
  params: Promise<{ id: string }>;
}

/** 蛊名：能精确匹配图录就出链接，否则纯文本 */
function GuMing({ mingCheng }: { mingCheng: string }) {
  const lianJie = guChongLianJie(mingCheng);
  if (!lianJie) {
    return (
      <span className="border border-[var(--xian-line)] px-2 py-0.5 font-mono text-[10px] text-[var(--xian-muted)]">
        {mingCheng}
      </span>
    );
  }
  return (
    <Link
      href={lianJie.href}
      className="border border-[var(--xian-gold)]/40 px-2 py-0.5 font-mono text-[10px] text-[var(--xian-gold)] transition-colors hover:border-[var(--xian-gold)]"
    >
      {mingCheng}
    </Link>
  );
}

export function generateStaticParams() {
  return shaZhaoList.map((shaZhao) => ({ id: shaZhao.id }));
}

export async function generateMetadata({
  params,
}: ShaZhaoPageProps): Promise<Metadata> {
  const { id } = await params;
  const shaZhao = shaZhaoList.find((item) => item.id === id);

  if (!shaZhao) {
    return {
      title: "杀招不存在 · 杀招谱 | 蛊界online",
      description: "此杀招不见于杀招谱。",
      robots: { index: false, follow: false },
    };
  }

  const xianFan = shaZhao.shiXianGuCanFang
    ? "仙蛊残方"
    : shaZhao.shiXianDaoShaZhao
    ? "仙道杀招"
    : "凡道杀招";
  const title = `${shaZhao.mingCheng}（${xianFan}·${shaZhao.leiXingFenLei}）— 杀招谱 | 蛊界`;
  const description = (
    shaZhao.miaoShu ??
    `${shaZhao.mingCheng}，《蛊真人》${shaZhao.liuPai}${xianFan}，效果为${shaZhao.xiaoGuoFenLei}。`
  ).slice(0, 150);

  return {
    title,
    description,
    keywords: [
      shaZhao.mingCheng,
      "蛊真人",
      "杀招",
      xianFan,
      shaZhao.liuPai,
      shaZhao.xiaoGuoFenLei,
    ].filter(Boolean),
    alternates: { canonical: shaZhaoLuJing(shaZhao.id) },
    openGraph: {
      title,
      description,
      url: jueDuiUrl(shaZhaoLuJing(shaZhao.id)),
      type: "article",
    },
  };
}

export default async function ShaZhaoXiangQingPage({ params }: ShaZhaoPageProps) {
  const { id } = await params;
  const shaZhao = shaZhaoList.find((item) => item.id === id);

  if (!shaZhao) notFound();

  const xianFan = shaZhao.shiXianGuCanFang
    ? "仙蛊残方"
    : shaZhao.shiXianDaoShaZhao
    ? "仙道杀招"
    : "凡道杀招";
  const liuPaiMen = chaiFenLiuPai(shaZhao.liuPai).map((mingCheng) => ({
    mingCheng,
    lianJie: liuPaiLianJie(mingCheng),
  }));
  const tongLei = shaZhaoList
    .filter(
      (item) =>
        item.id !== shaZhao.id && item.xiaoGuoFenLei === shaZhao.xiaoGuoFenLei
    )
    .slice(0, 6);

  const mianBao = [
    { name: "杀招谱", item: jueDuiUrl("/sha-zhao") },
    { name: shaZhao.mingCheng, item: jueDuiUrl(shaZhaoLuJing(shaZhao.id)) },
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        headline: `${shaZhao.mingCheng}（${xianFan}）`,
        description: shaZhao.miaoShu ?? "",
        keywords: [
          shaZhao.mingCheng,
          "蛊真人",
          "杀招",
          shaZhao.liuPai,
          shaZhao.xiaoGuoFenLei,
        ].join(","),
        url: jueDuiUrl(shaZhaoLuJing(shaZhao.id)),
        mainEntityOfPage: jueDuiUrl(shaZhaoLuJing(shaZhao.id)),
        about: {
          "@type": "Thing",
          name: shaZhao.mingCheng,
          description: [shaZhao.liuPai, shaZhao.xiaoGuoFenLei]
            .filter(Boolean)
            .join("·"),
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: mianBao.map((xiang, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: xiang.name,
          item: xiang.item,
        })),
      },
    ],
  };

  return (
    <div className="min-h-screen bg-[var(--xian-base)] pb-20">
      <script
        type="application/ld+json"
        // 由本地静态数据生成，不含用户输入
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <header className="border-b border-[var(--xian-line)] px-4 py-3">
        <nav className="mx-auto flex max-w-3xl flex-wrap items-center gap-1.5 font-mono text-[10px] text-[var(--xian-muted)]">
          <Link href="/sha-zhao" className="hover:text-[var(--xian-gold)]">
            杀招谱
          </Link>
          <span>/</span>
          <span className="text-[var(--xian-gold)]">{shaZhao.mingCheng}</span>
        </nav>
      </header>

      <main className="mx-auto w-full max-w-3xl px-4 py-5">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="title-serif text-2xl tracking-widest text-[var(--xian-gold)]">
              {shaZhao.mingCheng}
            </h1>
            <p className="mt-1 font-mono text-[11px] text-[var(--xian-muted)]">
              {xianFan} · {shaZhao.leiXingFenLei} · {shaZhao.xiaoGuoFenLei}
            </p>
          </div>
          <Link
            href="/sha-zhao"
            className="border border-[var(--xian-line)] px-3 py-1.5 font-mono text-[11px] text-[var(--xian-muted)] transition-colors hover:border-[var(--xian-gold)] hover:text-[var(--xian-gold)]"
          >
            返回杀招谱
          </Link>
        </div>

        {shaZhao.miaoShu && (
          <section className="mb-5 border border-[var(--xian-line)] p-4">
            <h2 className="mb-2 font-mono text-[11px] tracking-[0.2em] text-[var(--xian-gold)]">
              ◇ 杀招简述
            </h2>
            <p className="font-mono text-[12px] leading-relaxed text-[var(--xian-primary)]/85">
              {shaZhao.miaoShu}
            </p>
          </section>
        )}

        <section className="mb-5 border border-[var(--xian-line)] p-4">
          <h2 className="mb-3 font-mono text-[11px] tracking-[0.2em] text-[var(--xian-gold)]">
            ◇ 蛊方
          </h2>
          <div className="space-y-3">
            <div>
              <div className="mb-1.5 font-mono text-[10px] text-[var(--xian-muted)]">
                核心蛊（缺一不可）
              </div>
              <div className="flex flex-wrap gap-1.5">
                {shaZhao.heXinGuChong.length > 0 ? (
                  shaZhao.heXinGuChong.map((mingCheng) => (
                    <GuMing key={mingCheng} mingCheng={mingCheng} />
                  ))
                ) : (
                  <span className="font-mono text-[10px] text-[var(--xian-muted)]/60">
                    蛊方未详
                  </span>
                )}
              </div>
            </div>
            <div>
              <div className="mb-1.5 font-mono text-[10px] text-[var(--xian-muted)]">
                辅助蛊（缺之威力下降）
              </div>
              <div className="flex flex-wrap gap-1.5">
                {shaZhao.fuZhuGuChong.length > 0 ? (
                  shaZhao.fuZhuGuChong.map((mingCheng) => (
                    <GuMing key={mingCheng} mingCheng={mingCheng} />
                  ))
                ) : (
                  <span className="font-mono text-[10px] text-[var(--xian-muted)]/60">
                    无
                  </span>
                )}
              </div>
            </div>
            <div>
              <div className="mb-1.5 font-mono text-[10px] text-[var(--xian-muted)]">
                完整所需（{shaZhao.suoXuGuChong.length} 只）
              </div>
              <p className="font-mono text-[11px] leading-relaxed text-[var(--xian-primary)]/70">
                {shaZhao.suoXuGuChong.join("、")}
              </p>
            </div>
          </div>
        </section>

        <section className="mb-5 border border-[var(--xian-line)] p-4">
          <h2 className="mb-3 font-mono text-[11px] tracking-[0.2em] text-[var(--xian-gold)]">
            ◇ 流派
          </h2>
          <div className="flex flex-wrap gap-1.5">
            {liuPaiMen.map(({ mingCheng, lianJie }) =>
              lianJie ? (
                <Link
                  key={mingCheng}
                  href={lianJie.href}
                  className="border border-[var(--xian-line)] px-2.5 py-1 font-mono text-[10px] text-[var(--xian-muted)] transition-colors hover:border-[var(--xian-gold)] hover:text-[var(--xian-gold)]"
                >
                  {mingCheng} ›
                </Link>
              ) : (
                <span
                  key={mingCheng}
                  className="border border-[var(--xian-line)] px-2.5 py-1 font-mono text-[10px] text-[var(--xian-muted)]"
                >
                  {mingCheng}
                </span>
              )
            )}
          </div>
        </section>

        <section className="mb-5 border border-[var(--xian-line)] p-4">
          <h2 className="mb-2 font-mono text-[11px] tracking-[0.2em] text-[var(--xian-gold)]">
            ◇ 杀招本质
          </h2>
          <p className="font-mono text-[11px] leading-relaxed text-[var(--xian-primary)]/80">
            {SHA_ZHAO_BEN_ZHI}
          </p>
        </section>

        {tongLei.length > 0 && (
          <section className="mb-5 border border-[var(--xian-line)] p-4">
            <h2 className="mb-3 font-mono text-[11px] tracking-[0.2em] text-[var(--xian-gold)]">
              ◇ 同为{shaZhao.xiaoGuoFenLei}的杀招
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {tongLei.map((item) => (
                <Link
                  key={item.id}
                  href={shaZhaoLuJing(item.id)}
                  className="border border-[var(--xian-line)] px-2.5 py-1 font-mono text-[10px] text-[var(--xian-muted)] transition-colors hover:border-[var(--xian-gold)] hover:text-[var(--xian-gold)]"
                >
                  {item.mingCheng}
                </Link>
              ))}
            </div>
          </section>
        )}

        <p className="border-t border-[var(--xian-line)]/60 pt-3 font-mono text-[10px] leading-relaxed text-[var(--xian-muted)]/60">
          杀招名称、类型与蛊方取自《蛊真人》原著可考条目；未考据处已由数据层标注，本页不新增数值补全。
        </p>
      </main>
    </div>
  );
}
