import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { zunZheList } from "@/data/mock";
import { zunZheLuJing } from "@/constants/gongKaiLuJing";
import {
  chaiFenLiuPai,
  guChongLianJie,
  liuPaiLianJie,
} from "@/lib/gongKaiNeiLian";
import { jueDuiUrl } from "@/lib/siteUrl";

/**
 * 九转尊者详情页（纯服务端渲染）
 *
 * 尊者条目按时代排序，列表页已展示全部信息；详情页的价值在于
 * 独立网址、可分享的摘要，以及与图录蛊虫/流派分类的横向内链。
 */

interface ZunZhePageProps {
  params: Promise<{ id: string }>;
}

export function generateStaticParams() {
  return zunZheList.map((zunZhe) => ({ id: zunZhe.id }));
}

export async function generateMetadata({
  params,
}: ZunZhePageProps): Promise<Metadata> {
  const { id } = await params;
  const zunZhe = zunZheList.find((item) => item.id === id);

  if (!zunZhe) {
    return {
      title: "尊者不存在 · 尊者录 | 蛊界online",
      description: "此尊者不见于九转尊者名录。",
      robots: { index: false, follow: false },
    };
  }

  const title = `${zunZhe.mingHao}（${zunZhe.leiXing}·${zunZhe.zhuXiuLiuPai}）— 尊者录 | 蛊界`;
  const description = `${zunZhe.mingHao}，《蛊真人》${zunZhe.leiXing}，主修${zunZhe.zhuXiuLiuPai}，${zunZhe.shiDai}人物。${zunZhe.miaoShu}`.slice(
    0,
    150
  );

  return {
    title,
    description,
    keywords: [
      zunZhe.mingHao,
      "蛊真人",
      "九转尊者",
      zunZhe.leiXing,
      zunZhe.zhuXiuLiuPai,
    ].filter(Boolean),
    alternates: { canonical: zunZheLuJing(zunZhe.id) },
    openGraph: {
      title,
      description,
      url: jueDuiUrl(zunZheLuJing(zunZhe.id)),
      type: "article",
    },
  };
}

export default async function ZunZheXiangQingPage({ params }: ZunZhePageProps) {
  const { id } = await params;
  const zunZhe = zunZheList.find((item) => item.id === id);

  if (!zunZhe) notFound();

  const liuPaiMen = chaiFenLiuPai(zunZhe.zhuXiuLiuPai).map((mingCheng) => ({
    mingCheng,
    lianJie: liuPaiLianJie(mingCheng),
  }));
  const xianGu = zunZhe.jiuZhuanXianGu.map((mingCheng) => ({
    mingCheng,
    // 只链同名的九转仙蛊，避免「春秋蝉在图录是六转」这类转数冲突
    lianJie: guChongLianJie(mingCheng, { zhiXianGu: true, zhuanShu: 9 }),
  }));
  const qiTaZunZhe = zunZheList
    .filter((item) => item.id !== zunZhe.id && item.leiXing === zunZhe.leiXing)
    .slice(0, 6);

  const mianBao = [
    { name: "九转尊者", item: jueDuiUrl("/zun-zhe-lu") },
    { name: zunZhe.mingHao, item: jueDuiUrl(zunZheLuJing(zunZhe.id)) },
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        name: zunZhe.mingHao,
        description: zunZhe.miaoShu,
        url: jueDuiUrl(zunZheLuJing(zunZhe.id)),
        jobTitle: zunZhe.leiXing,
        knowsAbout: chaiFenLiuPai(zunZhe.zhuXiuLiuPai),
        additionalProperty: [
          { "@type": "PropertyValue", name: "寿元", value: `${zunZhe.shouMing} 岁余` },
          { "@type": "PropertyValue", name: "时代", value: zunZhe.shiDai },
        ],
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
          <Link href="/zun-zhe-lu" className="hover:text-[var(--xian-gold)]">
            九转尊者
          </Link>
          <span>/</span>
          <span className="text-[var(--xian-gold)]">{zunZhe.mingHao}</span>
        </nav>
      </header>

      <main className="mx-auto w-full max-w-3xl px-4 py-5">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="title-serif text-2xl tracking-widest text-[var(--xian-gold)]">
              {zunZhe.mingHao}
            </h1>
            <p className="mt-1 font-mono text-[11px] text-[var(--xian-muted)]">
              {zunZhe.leiXing} · {zunZhe.shiDai} · 寿 {zunZhe.shouMing.toLocaleString()} 岁余
            </p>
          </div>
          <Link
            href="/zun-zhe-lu"
            className="border border-[var(--xian-line)] px-3 py-1.5 font-mono text-[11px] text-[var(--xian-muted)] transition-colors hover:border-[var(--xian-gold)] hover:text-[var(--xian-gold)]"
          >
            返回尊者录
          </Link>
        </div>

        <section className="mb-5 border border-[var(--xian-line)] p-4">
          <h2 className="mb-2 font-mono text-[11px] tracking-[0.2em] text-[var(--xian-gold)]">
            ◇ 尊者简介
          </h2>
          <p className="font-mono text-[12px] leading-relaxed text-[var(--xian-primary)]/85">
            {zunZhe.miaoShu}
          </p>
        </section>

        <section className="mb-5 border border-[var(--xian-line)] p-4">
          <h2 className="mb-3 font-mono text-[11px] tracking-[0.2em] text-[var(--xian-gold)]">
            ◇ 主修流派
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
          <h2 className="mb-3 font-mono text-[11px] tracking-[0.2em] text-[var(--xian-gold)]">
            ◇ 九转仙蛊
          </h2>
          <div className="flex flex-wrap gap-1.5">
            {xianGu.length > 0 ? (
              xianGu.map(({ mingCheng, lianJie }) =>
                lianJie ? (
                  <Link
                    key={mingCheng}
                    href={lianJie.href}
                    className="border border-[var(--xian-gold)]/40 px-2 py-0.5 font-mono text-[10px] text-[var(--xian-gold)] transition-colors hover:border-[var(--xian-gold)]"
                  >
                    {mingCheng}
                  </Link>
                ) : (
                  <span
                    key={mingCheng}
                    className="border border-[var(--xian-gold)]/40 px-2 py-0.5 font-mono text-[10px] text-[var(--xian-gold)]"
                  >
                    {mingCheng}
                  </span>
                )
              )
            ) : (
              <span className="font-mono text-[10px] text-[var(--xian-muted)]/60">
                未详
              </span>
            )}
          </div>
          <p className="mt-2 font-mono text-[10px] leading-relaxed text-[var(--xian-muted)]/70">
            此处为尊者成道所凭的九转仙蛊；能精确匹配图录九转条目的名称可点击查看，其余仅列出名目。
          </p>
        </section>

        <section className="mb-5 border border-[var(--xian-line)] p-4">
          <h2 className="mb-3 font-mono text-[11px] tracking-[0.2em] text-[var(--xian-gold)]">
            ◇ 主要事迹
          </h2>
          <ul className="space-y-1.5">
            {zunZhe.zhuYaoShiJi.map((shiJi) => (
              <li
                key={shiJi}
                className="flex items-start gap-2 font-mono text-[11px] leading-relaxed text-[var(--xian-primary)]/85"
              >
                <span className="mt-0.5 flex-shrink-0 text-[8px] text-[var(--xian-gold)]">
                  ▸
                </span>
                <span>{shiJi}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="mb-5 border border-[var(--xian-line)] p-4">
          <h2 className="mb-3 font-mono text-[11px] tracking-[0.2em] text-[var(--xian-gold)]">
            ◇ 遗留传承
          </h2>
          <div className="flex flex-wrap gap-1.5">
            {zunZhe.yiLiu.length > 0 ? (
              zunZhe.yiLiu.map((yiLiu) => (
                <span
                  key={yiLiu}
                  className="border border-[var(--xian-line)] px-2.5 py-1 font-mono text-[10px] text-[var(--xian-primary)]"
                >
                  {yiLiu}
                </span>
              ))
            ) : (
              <span className="font-mono text-[10px] text-[var(--xian-muted)]/60">
                无
              </span>
            )}
          </div>
        </section>

        {qiTaZunZhe.length > 0 && (
          <section className="mb-5 border border-[var(--xian-line)] p-4">
            <h2 className="mb-3 font-mono text-[11px] tracking-[0.2em] text-[var(--xian-gold)]">
              ◇ 同为{zunZhe.leiXing}
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {qiTaZunZhe.map((item) => (
                <Link
                  key={item.id}
                  href={zunZheLuJing(item.id)}
                  className="border border-[var(--xian-line)] px-2.5 py-1 font-mono text-[10px] text-[var(--xian-muted)] transition-colors hover:border-[var(--xian-gold)] hover:text-[var(--xian-gold)]"
                >
                  {item.mingHao}
                </Link>
              ))}
            </div>
          </section>
        )}

        <p className="border-t border-[var(--xian-line)]/60 pt-3 font-mono text-[10px] leading-relaxed text-[var(--xian-muted)]/60">
          尊者名号、流派、九转仙蛊、事迹与传承取自《蛊真人》原著；本页不新增数值或虚构事迹。
        </p>
      </main>
    </div>
  );
}
