"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import WarningBanner from "@/components/WarningBanner";
import DiBuDaoHang from "@/components/DiBuDaoHang";
import {
  JIAN_WEN_ZONG_SHU,
  qingMaoTanSuoDiDian,
} from "@/data/mock/qingMaoTanSuoData";
import type { TanSuoDongZuo, TanSuoJianWen } from "@/data/mock/qingMaoTanSuoData";
import {
  duQuTanSuoJinDu,
  xieRuTanSuoJinDu,
  type TanSuoJinDu,
} from "@/lib/yuanZhuTanSuoStorage";

/**
 * 青茅山 · 自由行
 *
 * 玩家在第 1—12 章已写到的地点之间自由往来，选择举动并录入见闻。
 * 进度独立存储，不写入仙籍主存档；所有结果均标注原著章节。
 */

interface DongZuoJieGuo {
  dongZuo: TanSuoDongZuo;
  jianWen: TanSuoJianWen | null;
  xinLuRu: boolean;
}

export default function QingMaoTanSuoPage() {
  const [jinDu, setJinDu] = useState<TanSuoJinDu>({
    jianWen: [],
    xingDongCiShu: 0,
  });
  const [xuanZhong, setXuanZhong] = useState(qingMaoTanSuoDiDian[0].id);
  const [jieGuo, setJieGuo] = useState<DongZuoJieGuo | null>(null);
  const [yiJiaZai, setYiJiaZai] = useState(false);

  useEffect(() => {
    setJinDu(duQuTanSuoJinDu());
    setYiJiaZai(true);
  }, []);

  const diDian = useMemo(
    () => qingMaoTanSuoDiDian.find((d) => d.id === xuanZhong) ?? qingMaoTanSuoDiDian[0],
    [xuanZhong]
  );

  const yiLuRu = useMemo(() => new Set(jinDu.jianWen), [jinDu.jianWen]);
  const jinDuBaiFen = JIAN_WEN_ZONG_SHU
    ? Math.round((jinDu.jianWen.length / JIAN_WEN_ZONG_SHU) * 100)
    : 0;

  function zhiXing(dongZuo: TanSuoDongZuo) {
    const jianWen = dongZuo.jianWen ?? null;
    const xinLuRu = Boolean(jianWen && !yiLuRu.has(jianWen.id));

    setJieGuo({ dongZuo, jianWen, xinLuRu });

    setJinDu((prev) => {
      const xiaYiGe: TanSuoJinDu = {
        jianWen:
          jianWen && !prev.jianWen.includes(jianWen.id)
            ? [...prev.jianWen, jianWen.id]
            : prev.jianWen,
        xingDongCiShu: prev.xingDongCiShu + 1,
      };
      xieRuTanSuoJinDu(xiaYiGe);
      return xiaYiGe;
    });
  }

  function qieHuanDiDian(id: string) {
    setXuanZhong(id);
    setJieGuo(null);
  }

  const yiLuRuJianWen = useMemo(
    () =>
      qingMaoTanSuoDiDian
        .flatMap((d) => d.dongZuo.map((a) => a.jianWen))
        .filter((jw): jw is TanSuoJianWen => Boolean(jw && yiLuRu.has(jw.id))),
    [yiLuRu]
  );

  return (
    <div className="min-h-screen flex flex-col bg-[var(--xian-base)] pb-20">
      <WarningBanner variant="green" />

      {/* 标题 */}
      <div className="px-4 pt-5 pb-4 border-b border-[var(--xian-line)]">
        <div className="max-w-4xl mx-auto">
          <Link
            href="/yuan-zhu-zhang-jie"
            className="font-mono text-[11px] text-[var(--xian-muted)] hover:text-[var(--xian-gold)] transition-colors tracking-wider"
          >
            ← 原著章节志
          </Link>
          <h1 className="title-serif text-2xl sm:text-3xl text-[var(--xian-gold)] tracking-[0.24em] mt-2">
            青茅山 · 自由行
          </h1>
          <p className="font-mono text-[11px] text-[var(--xian-muted)] mt-1.5 tracking-wider">
            原著第 1—12 章 · 自由去处与举动
          </p>
          <p className="font-mono text-[10px] leading-relaxed text-[var(--xian-muted)]/75 mt-3 max-w-2xl">
            地点、人物与事件均取自原著；每条结果标注章节。原著未写的举动标「游戏化补全」。
            进度独立保存，不写入仙籍存档。
          </p>
        </div>
      </div>

      {/* 进度 */}
      <div className="px-4 py-3 border-b border-[var(--xian-line)]/60">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-between font-mono text-[10px] tracking-wider mb-2">
            <span className="text-[var(--xian-gold)]">
              见闻 {jinDu.jianWen.length} / {JIAN_WEN_ZONG_SHU}
            </span>
            <span className="text-[var(--xian-muted)]/70">
              行动 {jinDu.xingDongCiShu} 次
            </span>
          </div>
          <div className="h-1 bg-[var(--xian-line)]/60 overflow-hidden">
            <motion.div
              animate={{ width: `${jinDuBaiFen}%` }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="h-full bg-[var(--xian-gold)]/80"
            />
          </div>
        </div>
      </div>

      <div className="flex-1 px-4 py-4">
        <div className="max-w-4xl mx-auto grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-4">
          {/* 地点列表 */}
          <div>
            <h2 className="font-mono text-[10px] tracking-[0.24em] text-[var(--xian-muted)] mb-2">
              ◇ 山 寨 去 处
            </h2>
            <div className="grid grid-cols-3 lg:grid-cols-1 gap-1.5">
              {qingMaoTanSuoDiDian.map((d) => {
                const active = d.id === diDian.id;
                const yiKan = d.dongZuo.filter(
                  (a) => a.jianWen && yiLuRu.has(a.jianWen.id)
                ).length;
                return (
                  <button
                    key={d.id}
                    onClick={() => qieHuanDiDian(d.id)}
                    className="relative px-2.5 py-2 border text-left transition-all duration-200"
                    style={{
                      borderColor: active
                        ? "var(--xian-gold)"
                        : "var(--xian-line)",
                      backgroundColor: active
                        ? "rgba(197, 160, 89, 0.08)"
                        : "transparent",
                    }}
                  >
                    <div className="flex items-center gap-1.5">
                      <span
                        className="text-sm"
                        style={{
                          color: active
                            ? "var(--xian-gold)"
                            : "var(--xian-muted)",
                        }}
                      >
                        {d.fuHao}
                      </span>
                      <span
                        className="font-mono text-[11px] tracking-wider truncate"
                        style={{
                          color: active
                            ? "var(--xian-gold)"
                            : "var(--xian-ink)",
                        }}
                      >
                        {d.mingCheng}
                      </span>
                    </div>
                    <span className="font-mono text-[9px] text-[var(--xian-muted)]/60">
                      {yiKan}/{d.dongZuo.length}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 当前地点 */}
          <div className="min-w-0">
            <AnimatePresence mode="wait">
              <motion.div
                key={diDian.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25 }}
              >
                <div className="relative w-full aspect-[16/9] overflow-hidden border border-[var(--xian-line)]">
                  <Image
                    src={diDian.tuPian}
                    alt={diDian.mingCheng}
                    fill
                    sizes="(max-width: 1024px) 100vw, 720px"
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[var(--xian-base)] via-transparent to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-3">
                    <h3 className="title-serif text-xl text-[var(--xian-ink)] tracking-[0.18em]">
                      {diDian.mingCheng}
                    </h3>
                  </div>
                </div>

                <p className="font-mono text-[11px] leading-relaxed text-[var(--xian-ink)]/85 mt-3">
                  {diDian.jianJie}
                </p>
                <p className="font-mono text-[10px] leading-relaxed text-[var(--xian-muted)]/70 border-l border-[var(--xian-primary)]/40 pl-2.5 mt-2">
                  {diDian.yinJu}
                </p>

                <h4 className="font-mono text-[10px] tracking-[0.24em] text-[var(--xian-gold)] mt-4 mb-2">
                  ◇ 可 行 之 事
                </h4>
                <div className="space-y-1.5">
                  {diDian.dongZuo.map((a) => {
                    const yi = a.jianWen && yiLuRu.has(a.jianWen.id);
                    return (
                      <button
                        key={a.id}
                        onClick={() => zhiXing(a)}
                        className="w-full flex items-center gap-2 px-3 py-2.5 border border-[var(--xian-line)] hover:border-[var(--xian-gold)] transition-colors text-left group"
                      >
                        <span className="w-1 h-1 rotate-45 bg-[var(--xian-gold)]/70 flex-shrink-0" />
                        <span className="font-mono text-[12px] text-[var(--xian-ink)]/90 group-hover:text-[var(--xian-gold)] transition-colors">
                          {a.mingCheng}
                        </span>
                        <span className="ml-auto font-mono text-[9px] text-[var(--xian-muted)]/60 flex-shrink-0">
                          第 {a.zhangHao} 章
                        </span>
                        {yi && (
                          <span className="font-mono text-[9px] text-[var(--xian-primary)] flex-shrink-0">
                            已录
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* 行动结果 */}
                <AnimatePresence mode="wait">
                  {jieGuo && (
                    <motion.div
                      key={`${diDian.id}-${jieGuo.dongZuo.id}`}
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.3 }}
                      className="overflow-hidden"
                    >
                      <div className="mt-3 p-3.5 border border-[var(--xian-gold)]/30 bg-[var(--xian-paper)]">
                        <p className="font-mono text-[10px] text-[var(--xian-gold)]/80 tracking-wider mb-1.5">
                          {jieGuo.dongZuo.mingCheng} · 原著第{" "}
                          {jieGuo.dongZuo.zhangHao} 章
                        </p>
                        <p className="font-mono text-[12px] leading-[1.9] text-[var(--xian-ink)]/90">
                          {jieGuo.dongZuo.jieGuo}
                        </p>

                        {jieGuo.dongZuo.buQuan && (
                          <p className="font-mono text-[9px] text-[var(--xian-muted)]/60 mt-2">
                            {jieGuo.dongZuo.buQuan}
                          </p>
                        )}

                        {jieGuo.jianWen && (
                          <div className="mt-3 pt-3 border-t border-[var(--xian-line)]/70">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="font-mono text-[10px] text-[var(--xian-primary)] tracking-wider">
                                ◇ 见闻录入
                              </span>
                              {jieGuo.xinLuRu && (
                                <span className="font-mono text-[9px] px-1.5 py-0.5 border border-[var(--xian-gold)]/40 text-[var(--xian-gold)]">
                                  新
                                </span>
                              )}
                            </div>
                            <p className="title-serif text-sm text-[var(--xian-ink)] tracking-wider">
                              {jieGuo.jianWen.mingCheng}
                            </p>
                            <p className="font-mono text-[11px] leading-relaxed text-[var(--xian-muted)] mt-1">
                              {jieGuo.jianWen.miaoShu}
                            </p>
                            <p className="font-mono text-[9px] text-[var(--xian-gold)]/60 mt-1.5">
                              {jieGuo.jianWen.chuChu}
                            </p>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* 见闻录 */}
        <section className="max-w-4xl mx-auto mt-8">
          <div className="flex items-center gap-3 mb-3">
            <h2 className="font-mono text-[10px] tracking-[0.24em] text-[var(--xian-gold)]">
              ◇ 青 茅 山 见 闻 录
            </h2>
            <span className="flex-1 h-px bg-[var(--xian-line)]" />
            <span className="font-mono text-[10px] text-[var(--xian-muted)]/60">
              {yiLuRuJianWen.length} 条
            </span>
          </div>

          {!yiJiaZai ? (
            <p className="font-mono text-[11px] text-[var(--xian-muted)]/60">
              正在翻检旧札…
            </p>
          ) : yiLuRuJianWen.length === 0 ? (
            <p className="font-mono text-[11px] text-[var(--xian-muted)]/60">
              尚无见闻。在上面的去处任选一件事做，所得会记在这里。
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {yiLuRuJianWen.map((jw) => (
                <motion.div
                  key={jw.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                  className="p-3 border border-[var(--xian-line)] bg-[var(--xian-paper)]"
                >
                  <p className="title-serif text-sm text-[var(--xian-ink)] tracking-wider mb-1">
                    {jw.mingCheng}
                  </p>
                  <p className="font-mono text-[10px] leading-relaxed text-[var(--xian-muted)]">
                    {jw.miaoShu}
                  </p>
                  <p className="font-mono text-[9px] text-[var(--xian-gold)]/60 mt-1.5">
                    {jw.chuChu}
                  </p>
                </motion.div>
              ))}
            </div>
          )}
        </section>
      </div>

      <DiBuDaoHang />
    </div>
  );
}
