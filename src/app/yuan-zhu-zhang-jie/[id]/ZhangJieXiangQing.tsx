"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import GuCard from "@/components/GuCard";
import DiBuDaoHang from "@/components/DiBuDaoHang";
import { getLinZhang, getZhangJieById } from "@/data/mock";

/**
 * 章节详情
 * 卷轴展开式排版：配图 → 梗概 → 人物地点 → 登场蛊虫 → 出处考据
 */

/** 已有插图的蛊虫；其余用符纹占位 */
const GU_CHA_TU: Record<string, string> = {
  "chun-qiu-chan": "/images/yuan-zhu/chun-qiu-chan.jpg",
  "jiu-chong": "/images/yuan-zhu/jiu-chong.jpg",
  "yue-guang-gu": "/images/yuan-zhu/yue-guang-gu.jpg",
  "sheng-guang-gu": "/images/yuan-zhu/sheng-guang-gu.jpg",
};

function JuanZhouFenGe() {
  return (
    <div className="flex items-center gap-3 my-7">
      <motion.span
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="flex-1 h-px origin-right"
        style={{
          background:
            "linear-gradient(to left, transparent, var(--xian-line) 60%)",
        }}
      />
      <span className="text-[10px] text-[var(--xian-gold)]/70 tracking-[0.3em]">
        ❖
      </span>
      <motion.span
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="flex-1 h-px origin-left"
        style={{
          background:
            "linear-gradient(to right, transparent, var(--xian-line) 60%)",
        }}
      />
    </div>
  );
}

export default function ZhangJieXiangQing({ zhangJieId }: { zhangJieId: string }) {
  const zhangJie = getZhangJieById(zhangJieId);

  if (!zhangJie) {
    return (
      <div className="min-h-screen flex flex-col bg-[var(--xian-base)]">
        <div className="flex-1 flex flex-col items-center justify-center gap-4 px-4">
          <div className="text-4xl text-[var(--xian-line)]">❖</div>
          <p className="font-mono text-sm text-[var(--xian-muted)] tracking-wider">
            此章尚未录入章节志
          </p>
          <Link
            href="/yuan-zhu-zhang-jie"
            className="px-4 py-2 border border-[var(--xian-gold)] font-mono text-xs text-[var(--xian-gold)]"
          >
            返回章节志
          </Link>
        </div>
        <DiBuDaoHang />
      </div>
    );
  }

  const { shang, xia } = getLinZhang(zhangJie.id);

  return (
    <div className="min-h-screen flex flex-col bg-[var(--xian-base)] pb-20">
      {/* 顶部返回 */}
      <div className="sticky top-0 z-30 bg-[var(--xian-base)]/92 backdrop-blur border-b border-[var(--xian-line)]/70">
        <div className="max-w-3xl mx-auto px-4 h-11 flex items-center justify-between">
          <Link
            href="/yuan-zhu-zhang-jie"
            className="font-mono text-[11px] text-[var(--xian-muted)] hover:text-[var(--xian-gold)] transition-colors tracking-wider"
          >
            ← 原著章节志
          </Link>
          <span className="font-mono text-[10px] text-[var(--xian-gold)]/80 tracking-[0.2em]">
            第 {zhangJie.zhangHao} 章
          </span>
        </div>
      </div>

      {/* 卷首配图 */}
      <div className="relative w-full h-[42vh] min-h-[240px] max-h-[420px] overflow-hidden border-b border-[var(--xian-line)]">
        <motion.div
          initial={{ scale: 1.08, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1.2, ease: "easeOut" }}
          className="absolute inset-0"
        >
          <Image
            src={zhangJie.chaTu.src}
            alt={zhangJie.chaTu.alt}
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
        </motion.div>
        <div className="absolute inset-0 bg-gradient-to-t from-[var(--xian-base)] via-[var(--xian-base)]/35 to-transparent" />

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.25 }}
          className="absolute bottom-0 left-0 right-0 px-4 pb-5"
        >
          <div className="max-w-3xl mx-auto">
            <p className="font-mono text-[10px] tracking-[0.28em] text-[var(--xian-gold)] mb-1.5">
              {zhangJie.juan}
            </p>
            <h1 className="title-serif text-2xl sm:text-3xl text-[var(--xian-ink)] tracking-[0.14em] leading-tight">
              {zhangJie.tiYao}
            </h1>
            {zhangJie.yuanZhuHuiMu && (
              <p className="title-serif text-xs text-[var(--xian-muted)] tracking-[0.2em] mt-1.5">
                原著回目 · {zhangJie.yuanZhuHuiMu}
              </p>
            )}
          </div>
        </motion.div>
      </div>

      {/* 正文 */}
      <div className="flex-1 px-4 pt-5">
        <div className="max-w-3xl mx-auto">
          {/* 图注 */}
          <p className="font-mono text-[10px] leading-relaxed text-[var(--xian-muted)]/70 border-l border-[var(--xian-gold)]/40 pl-3 mb-6">
            {zhangJie.chaTu.caption}
          </p>

          {/* 梗概 */}
          <section>
            <h2 className="font-mono text-[10px] tracking-[0.24em] text-[var(--xian-gold)] mb-3">
              ◇ 本 章 梗 概
            </h2>
            <div className="space-y-4">
              {zhangJie.gaiYao.map((duan, i) => (
                <motion.p
                  key={i}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, delay: 0.1 + i * 0.08 }}
                  className="font-mono text-[13px] leading-[1.95] text-[var(--xian-ink)]/90"
                >
                  {duan}
                </motion.p>
              ))}
            </div>
          </section>

          <JuanZhouFenGe />

          {/* 人物与地点 */}
          <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <h3 className="font-mono text-[10px] tracking-[0.24em] text-[var(--xian-gold)] mb-2">
                ◇ 登 场 人 物
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {zhangJie.renWu.map((ren) => (
                  <span
                    key={ren}
                    className="px-2 py-1 border border-[var(--xian-line)] font-mono text-[11px] text-[var(--xian-ink)]/80"
                  >
                    {ren}
                  </span>
                ))}
              </div>
            </div>
            <div>
              <h3 className="font-mono text-[10px] tracking-[0.24em] text-[var(--xian-primary)] mb-2">
                ◇ 所 在 之 地
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {zhangJie.diDian.map((di) => (
                  <span
                    key={di}
                    className="px-2 py-1 border border-[var(--xian-line)] font-mono text-[11px] text-[var(--xian-muted)]"
                  >
                    {di}
                  </span>
                ))}
              </div>
            </div>
          </section>

          {/* 蛊虫 */}
          {zhangJie.guChong.length > 0 && (
            <>
              <JuanZhouFenGe />
              <section>
                <h3 className="font-mono text-[10px] tracking-[0.24em] text-[var(--xian-gold)] mb-3">
                  ◇ 本 章 登 场 蛊 虫
                </h3>
                <div className="space-y-2.5">
                  {zhangJie.guChong.map((gu) => {
                    const tu = GU_CHA_TU[gu.id];
                    return (
                      <Link
                        key={`${gu.id}-${gu.zaiCiZhang}`}
                        href={`/wan-gu-tu-lu/${gu.id}`}
                        className="block group"
                      >
                        <GuCard className="p-3 hover:border-[var(--xian-gold)] transition-colors">
                          <div className="flex items-center gap-3">
                            <div className="relative w-14 h-14 flex-shrink-0 overflow-hidden border border-[var(--xian-line)] bg-[var(--xian-base)]">
                              {tu ? (
                                <Image
                                  src={tu}
                                  alt={gu.mingCheng}
                                  fill
                                  sizes="56px"
                                  className="object-cover"
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center text-lg text-[var(--xian-gold)]/70">
                                  ◈
                                </div>
                              )}
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="title-serif text-base text-[var(--xian-primary)] tracking-wider">
                                  {gu.mingCheng}
                                </span>
                                <span className="font-mono text-[10px] text-[var(--xian-gold)]/60 group-hover:text-[var(--xian-gold)] transition-colors">
                                  图录 →
                                </span>
                              </div>
                              <p className="font-mono text-[11px] text-[var(--xian-muted)] leading-relaxed mt-0.5">
                                {gu.zaiCiZhang}
                              </p>
                            </div>
                          </div>
                        </GuCard>
                      </Link>
                    );
                  })}
                </div>
              </section>
            </>
          )}

          <JuanZhouFenGe />

          {/* 关键词 */}
          <section>
            <div className="flex flex-wrap gap-1.5">
              {zhangJie.guanJianCi.map((ci) => (
                <span
                  key={ci}
                  className="px-2 py-0.5 font-mono text-[10px] text-[var(--xian-gold)]/80 border border-[var(--xian-gold)]/25 bg-[var(--xian-gold)]/5"
                >
                  #{ci}
                </span>
              ))}
            </div>
          </section>

          {/* 出处与考据 */}
          <section className="mt-6 p-4 border border-[var(--xian-line)] bg-[var(--xian-paper)]">
            <h3 className="font-mono text-[10px] tracking-[0.24em] text-[var(--xian-gold)] mb-2">
              ◇ 原 著 出 处
            </h3>
            <p className="font-mono text-[11px] text-[var(--xian-ink)]/80 leading-relaxed">
              {zhangJie.yuanZhuChuChu}
            </p>
            {zhangJie.kaoJu && (
              <p className="font-mono text-[10px] text-[var(--xian-muted)] leading-relaxed mt-2 pt-2 border-t border-[var(--xian-line)]/60">
                考据说明：{zhangJie.kaoJu}
              </p>
            )}
          </section>

          {/* 上一章 / 下一章 */}
          <nav className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-7">
            {shang ? (
              <Link href={`/yuan-zhu-zhang-jie/${shang.id}`} className="block group">
                <div className="p-3 border border-[var(--xian-line)] hover:border-[var(--xian-gold)] transition-colors">
                  <p className="font-mono text-[10px] text-[var(--xian-muted)]/60 mb-1">
                    ← 上一章 · 第 {shang.zhangHao} 章
                  </p>
                  <p className="title-serif text-sm text-[var(--xian-ink)]/80 group-hover:text-[var(--xian-gold)] transition-colors tracking-wider">
                    {shang.tiYao}
                  </p>
                </div>
              </Link>
            ) : (
              <div className="p-3 border border-[var(--xian-line)]/40">
                <p className="font-mono text-[10px] text-[var(--xian-muted)]/40">
                  已是开篇
                </p>
              </div>
            )}
            {xia ? (
              <Link
                href={`/yuan-zhu-zhang-jie/${xia.id}`}
                className="block group text-right"
              >
                <div className="p-3 border border-[var(--xian-line)] hover:border-[var(--xian-gold)] transition-colors">
                  <p className="font-mono text-[10px] text-[var(--xian-muted)]/60 mb-1">
                    下一章 · 第 {xia.zhangHao} 章 →
                  </p>
                  <p className="title-serif text-sm text-[var(--xian-ink)]/80 group-hover:text-[var(--xian-gold)] transition-colors tracking-wider">
                    {xia.tiYao}
                  </p>
                </div>
              </Link>
            ) : (
              <div className="p-3 border border-[var(--xian-line)]/40 text-right">
                <p className="font-mono text-[10px] text-[var(--xian-muted)]/40">
                  后章待续
                </p>
              </div>
            )}
          </nav>
        </div>
      </div>

      <DiBuDaoHang />
    </div>
  );
}
