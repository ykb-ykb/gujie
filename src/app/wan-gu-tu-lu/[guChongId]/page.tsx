import type { Metadata } from "next";
import { Suspense } from "react";
import { guChongList } from "@/data/mock";
import GuChongDetailClient from "./GuChongDetailClient";
import { guChongLuJing, zhuanShuLuJing } from "@/constants/wanGuFenLei";
import { jueDuiUrl } from "@/lib/siteUrl";

/**
 * 蛊虫详情页（服务端外壳）
 *
 * 页面本体是客户端交互组件，外壳负责两件「只在服务端才能做」的事：
 *   1. 每只蛊虫独立的标题、摘要与关键词（generateMetadata）
 *   2. 结构化数据 JSON-LD，让搜索结果能直接显示名称 / 转数 / 流派
 *
 * 这是与「单机手机 App」的核心差别：App 里的图鉴搜索引擎看不见，
 * 而这里的每一只蛊虫都是一个可被检索、可被分享的独立网址。
 *
 * 两个取舍：
 *   - 没用 generateStaticParams 全量预渲染：213 个页面同时构建会把 Node 堆打满；
 *   - params 在 Suspense 内读取：Next 16 的 Cache Components 规则要求如此，
 *     否则整条路由退化为阻塞渲染。
 */

interface GuChongPageProps {
  params: Promise<{ guChongId: string }>;
}

const ZHUAN_SHU_CN = ["", "一", "二", "三", "四", "五", "六", "七", "八", "九"];

function ChaZhao(guChongId: string) {
  return guChongList.find((g) => g.id === guChongId);
}

export async function generateMetadata({
  params,
}: GuChongPageProps): Promise<Metadata> {
  const { guChongId } = await params;
  const gu = ChaZhao(guChongId);

  if (!gu) {
    return {
      title: "蛊虫不存在 · 万蛊图录 | 蛊界online",
      description: "此蛊不见于万蛊图录。",
      robots: { index: false, follow: false },
    };
  }

  const zhuan = gu.zhuanShu === 0 ? "未考" : ZHUAN_SHU_CN[gu.zhuanShu] ?? String(gu.zhuanShu);
  const zhuanBiao = gu.zhuanShu === 0 ? "转数未考" : `${zhuan}转`;
  const leiBie = gu.shiXianGu ? "仙蛊" : "凡蛊";
  const title = `${gu.mingCheng}（${zhuanBiao}${leiBie}${gu.liuPai ? `·${gu.liuPai}` : ""}）— 万蛊图录 | 蛊界`;
  const description = `${gu.mingCheng}，《蛊真人》${zhuanBiao}${leiBie}${gu.liuPai ? `，属${gu.liuPai}` : ""}。${gu.miaoShu}`.slice(
    0,
    150
  );

  return {
    title,
    description,
    keywords: [gu.mingCheng, "蛊真人", `${zhuanBiao}${leiBie}`, gu.liuPai, "万蛊图录"].filter(Boolean),
    alternates: { canonical: guChongLuJing(gu.id) },
    openGraph: {
      title,
      description,
      url: jueDuiUrl(guChongLuJing(gu.id)),
      type: "article",
    },
  };
}

/** 内容区：在 Suspense 内读取 params 与渲染 JSON-LD */
async function GuChongNeiRong({ params }: GuChongPageProps) {
  const { guChongId } = await params;
  const gu = ChaZhao(guChongId);
  const zhuanWen = gu
    ? gu.zhuanShu === 0
      ? "转数未考"
      : `${ZHUAN_SHU_CN[gu.zhuanShu] ?? gu.zhuanShu}转`
    : "";

  const mianBao = gu
    ? [
        { name: "万蛊图录", item: jueDuiUrl("/wan-gu-tu-lu") },
        ...(gu.zhuanShu > 0
          ? [{ name: zhuanWen, item: jueDuiUrl(zhuanShuLuJing(gu.zhuanShu)) }]
          : []),
        { name: gu.mingCheng, item: jueDuiUrl(guChongLuJing(gu.id)) },
      ]
    : [];

  const jsonLd = gu
    ? {
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "Article",
            headline: `${gu.mingCheng}（${zhuanWen}${gu.shiXianGu ? "仙蛊" : "凡蛊"}）`,
            description: gu.miaoShu,
            keywords: [gu.mingCheng, "蛊真人", gu.liuPai, "万蛊图录"].join(","),
            url: jueDuiUrl(guChongLuJing(gu.id)),
            mainEntityOfPage: jueDuiUrl(guChongLuJing(gu.id)),
            about: {
              "@type": "Thing",
              name: gu.mingCheng,
              description: [gu.liuPai, zhuanWen].filter(Boolean).join("·"),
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
      }
    : null;

  return (
    <>
      {jsonLd && (
        <script
          type="application/ld+json"
          // JSON-LD 由本地数据生成，不含用户输入
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      )}
      <GuChongDetailClient key={guChongId} guChongId={guChongId} />
    </>
  );
}

export default function GuChongDetailPage({ params }: GuChongPageProps) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[var(--xian-base)] flex items-center justify-center">
          <span className="font-mono text-[var(--xian-muted)]">调阅图录中…</span>
        </div>
      }
    >
      <GuChongNeiRong params={params} />
    </Suspense>
  );
}
