import type { Metadata } from "next";
import { Suspense } from "react";
import { getZhangJieById, zhangJieAnXu } from "@/data/mock";
import { jueDuiUrl } from "@/lib/siteUrl";
import ZhangJieXiangQing from "./ZhangJieXiangQing";

/**
 * 章节志详情页（服务端外壳）
 * 负责每章独立的标题、摘要与结构化数据；正文交给客户端组件渲染动画。
 */

interface ZhangJiePageProps {
  params: Promise<{ id: string }>;
}

export function generateStaticParams() {
  return zhangJieAnXu.map((z) => ({ id: z.id }));
}

export async function generateMetadata({
  params,
}: ZhangJiePageProps): Promise<Metadata> {
  const { id } = await params;
  const zhangJie = getZhangJieById(id);

  if (!zhangJie) {
    return {
      title: "章节不存在 · 原著章节志 | 蛊界",
      description: "此章尚未录入原著章节志。",
      robots: { index: false, follow: false },
    };
  }

  const title = `第${zhangJie.zhangHao}章 ${zhangJie.tiYao} — 原著章节志 | 蛊界`;
  const description = zhangJie.gaiYao.join("").slice(0, 150);

  return {
    title,
    description,
    keywords: [
      "蛊真人",
      "原著章节",
      zhangJie.tiYao,
      ...zhangJie.renWu.slice(0, 4),
      ...zhangJie.guChong.map((g) => g.mingCheng),
    ],
    alternates: { canonical: `/yuan-zhu-zhang-jie/${zhangJie.id}` },
    openGraph: {
      title,
      description,
      url: jueDuiUrl(`/yuan-zhu-zhang-jie/${zhangJie.id}`),
      type: "article",
    },
  };
}

async function ZhangJieNeiRong({ params }: ZhangJiePageProps) {
  const { id } = await params;
  const zhangJie = getZhangJieById(id);

  const jsonLd = zhangJie
    ? {
        "@context": "https://schema.org",
        "@type": "Article",
        headline: `第${zhangJie.zhangHao}章 ${zhangJie.tiYao}`,
        description: zhangJie.gaiYao.join("").slice(0, 200),
        url: jueDuiUrl(`/yuan-zhu-zhang-jie/${zhangJie.id}`),
        isPartOf: {
          "@type": "Book",
          name: "蛊真人",
          author: { "@type": "Person", name: "蛊真人" },
        },
        keywords: [
          "蛊真人",
          "原著章节志",
          ...zhangJie.guanJianCi,
        ].join(","),
      }
    : null;

  return (
    <>
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      )}
      <ZhangJieXiangQing key={id} zhangJieId={id} />
    </>
  );
}

export default function ZhangJiePage({ params }: ZhangJiePageProps) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[var(--xian-base)] flex items-center justify-center">
          <span className="font-mono text-[var(--xian-muted)]">展卷中…</span>
        </div>
      }
    >
      <ZhangJieNeiRong params={params} />
    </Suspense>
  );
}
