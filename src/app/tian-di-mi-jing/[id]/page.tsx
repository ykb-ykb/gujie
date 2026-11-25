import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { tianDiMiJingList } from "@/data/mock";
import type { TianDiMiJing } from "@/types";
import { miJingLuJing } from "@/constants/gongKaiLuJing";
import { liuPaiLianJie } from "@/lib/gongKaiNeiLian";
import { jueDuiUrl } from "@/lib/siteUrl";

/**
 * 天地秘境详情页（纯服务端渲染）
 *
 * 与「转数/流派分类页」同一套范式：静态参数生成 + 顶部 await params，
 * 不开客户端交互，保证 19 处秘境各自有可抓取、可分享的独立网址。
 */

interface MiJingPageProps {
  params: Promise<{ id: string }>;
}

function chaZhao(id: string): TianDiMiJing | undefined {
  return tianDiMiJingList.find((miJing) => miJing.id === id);
}

/** 占据状态：有名字显示名字；名字缺失才回退，避免「血海」被误写成无主 */
function zhanJuWenZi(miJing: TianDiMiJing): string {
  if (miJing.zhanJuZhe) return miJing.zhanJuZhe;
  if (miJing.yiBeiZhanJu) return "占据者未详";
  return "无主";
}

export function generateStaticParams() {
  return tianDiMiJingList.map((miJing) => ({ id: miJing.id }));
}

export async function generateMetadata({
  params,
}: MiJingPageProps): Promise<Metadata> {
  const { id } = await params;
  const miJing = chaZhao(id);

  if (!miJing) {
    return {
      title: "秘境不存在 · 天地秘境 | 蛊界online",
      description: "此秘境不见于天地秘境图鉴。",
      robots: { index: false, follow: false },
    };
  }

  const title = `${miJing.mingCheng}（${miJing.daoTu}·${miJing.gongNengLeiXing}）— 天地秘境 | 蛊界`;
  const description = `${miJing.mingCheng}，《蛊真人》${miJing.daoTu}道途${miJing.gongNengLeiXing}秘境。${miJing.miaoShu}`.slice(
    0,
    150
  );

  return {
    title,
    description,
    keywords: [
      miJing.mingCheng,
      "蛊真人",
      "天地秘境",
      miJing.daoTu,
      miJing.gongNengLeiXing,
    ].filter(Boolean),
    alternates: { canonical: miJingLuJing(miJing.id) },
    openGraph: {
      title,
      description,
      url: jueDuiUrl(miJingLuJing(miJing.id)),
      type: "article",
    },
  };
}

export default async function MiJingXiangQingPage({ params }: MiJingPageProps) {
  const { id } = await params;
  const miJing = chaZhao(id);

  if (!miJing) notFound();

  const daoTuLianJie = liuPaiLianJie(miJing.daoTu);
  const xiangGuan = tianDiMiJingList
    .filter(
      (item) =>
        item.id !== miJing.id &&
        (item.daoTu === miJing.daoTu ||
          item.gongNengLeiXing === miJing.gongNengLeiXing)
    )
    .slice(0, 6);

  const mianBao = [
    { name: "天地秘境", item: jueDuiUrl("/tian-di-mi-jing") },
    { name: miJing.mingCheng, item: jueDuiUrl(miJingLuJing(miJing.id)) },
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Place",
        name: miJing.mingCheng,
        description: miJing.miaoShu,
        url: jueDuiUrl(miJingLuJing(miJing.id)),
        isPartOf: {
          "@type": "CollectionPage",
          name: "天地秘境",
          url: jueDuiUrl("/tian-di-mi-jing"),
        },
        additionalProperty: [
          { "@type": "PropertyValue", name: "道途", value: miJing.daoTu },
          {
            "@type": "PropertyValue",
            name: "功能类型",
            value: miJing.gongNengLeiXing,
          },
          { "@type": "PropertyValue", name: "状态", value: zhanJuWenZi(miJing) },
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
          <Link href="/tian-di-mi-jing" className="hover:text-[var(--xian-gold)]">
            天地秘境
          </Link>
          <span>/</span>
          <span className="text-[var(--xian-gold)]">{miJing.mingCheng}</span>
        </nav>
      </header>

      <main className="mx-auto w-full max-w-3xl px-4 py-5">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="title-serif text-2xl tracking-widest text-[var(--xian-gold)]">
              {miJing.mingCheng}
            </h1>
            <p className="mt-1 font-mono text-[11px] text-[var(--xian-muted)]">
              {miJing.daoTu} · {miJing.gongNengLeiXing}
              {miJing.renZao ? " · 人造秘境" : " · 天然秘境"}
            </p>
          </div>
          <Link
            href="/tian-di-mi-jing"
            className="border border-[var(--xian-line)] px-3 py-1.5 font-mono text-[11px] text-[var(--xian-muted)] transition-colors hover:border-[var(--xian-gold)] hover:text-[var(--xian-gold)]"
          >
            返回图鉴
          </Link>
        </div>

        <section className="mb-5 border border-[var(--xian-line)] p-4">
          <h2 className="mb-2 font-mono text-[11px] tracking-[0.2em] text-[var(--xian-gold)]">
            ◇ 秘境简述
          </h2>
          <p className="font-mono text-[12px] leading-relaxed text-[var(--xian-primary)]/85">
            {miJing.miaoShu}
          </p>
        </section>

        <section className="mb-5 border border-[var(--xian-line)] p-4">
          <h2 className="mb-3 font-mono text-[11px] tracking-[0.2em] text-[var(--xian-gold)]">
            ◇ 资料
          </h2>
          <dl className="space-y-2 font-mono text-[11px]">
            <div className="flex items-start justify-between gap-3 border-b border-[var(--xian-line)]/50 pb-2">
              <dt className="text-[var(--xian-muted)]">所属道途</dt>
              <dd className="text-right text-[var(--xian-primary)]">
                {daoTuLianJie ? (
                  <Link
                    href={daoTuLianJie.href}
                    className="hover:text-[var(--xian-gold)]"
                  >
                    {miJing.daoTu} ›
                  </Link>
                ) : (
                  miJing.daoTu
                )}
              </dd>
            </div>
            <div className="flex items-start justify-between gap-3 border-b border-[var(--xian-line)]/50 pb-2">
              <dt className="text-[var(--xian-muted)]">功能类型</dt>
              <dd className="text-right text-[var(--xian-primary)]">
                {miJing.gongNengLeiXing}
              </dd>
            </div>
            <div className="flex items-start justify-between gap-3 border-b border-[var(--xian-line)]/50 pb-2">
              <dt className="text-[var(--xian-muted)]">占据状态</dt>
              <dd
                className="text-right"
                style={{
                  color: miJing.yiBeiZhanJu
                    ? "var(--xian-muted)"
                    : "var(--xian-primary)",
                }}
              >
                {zhanJuWenZi(miJing)}
              </dd>
            </div>
            {miJing.renZao && miJing.renZaoJieDuan && (
              <div className="flex items-start justify-between gap-3">
                <dt className="text-[var(--xian-muted)]">人造阶段</dt>
                <dd className="text-right text-[var(--xian-primary)]">
                  {miJing.renZaoJieDuan}
                </dd>
              </div>
            )}
          </dl>
        </section>

        <section className="mb-5 border border-[var(--xian-danger)]/40 p-4">
          <h2 className="mb-2 font-mono text-[11px] tracking-[0.2em] text-[var(--xian-danger)]">
            ◇ 进入警告
          </h2>
          <p className="font-mono text-[11px] leading-relaxed text-[var(--xian-danger)]/90">
            {miJing.jingGao}
          </p>
          <p className="mt-2 font-mono text-[10px] leading-relaxed text-[var(--xian-muted)]/70">
            秘境产出数量、进入流程与探索收益为游戏化补全，原著未给出具体数值；本页不展示虚构报酬。
          </p>
        </section>

        {xiangGuan.length > 0 && (
          <section className="mb-5 border border-[var(--xian-line)] p-4">
            <h2 className="mb-3 font-mono text-[11px] tracking-[0.2em] text-[var(--xian-gold)]">
              ◇ 相关秘境
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {xiangGuan.map((item) => (
                <Link
                  key={item.id}
                  href={miJingLuJing(item.id)}
                  className="border border-[var(--xian-line)] px-2.5 py-1 font-mono text-[10px] text-[var(--xian-muted)] transition-colors hover:border-[var(--xian-gold)] hover:text-[var(--xian-gold)]"
                >
                  {item.mingCheng}
                </Link>
              ))}
            </div>
          </section>
        )}

        <p className="border-t border-[var(--xian-line)]/60 pt-3 font-mono text-[10px] leading-relaxed text-[var(--xian-muted)]/60">
          秘境名称、道途、功能类型与占据状态取自《蛊真人》原著；未考据之处不作虚构补全。
        </p>
      </main>
    </div>
  );
}
