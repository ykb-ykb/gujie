"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import WarningBanner from "@/components/WarningBanner";
import GuCard from "@/components/GuCard";
import GuButton from "@/components/GuButton";
import DiBuDaoHang from "@/components/DiBuDaoHang";
import { guChongList } from "@/data/mock";
import {
  FAN_JING_FANG_SHI_SHANG_PIN,
  jiSuanFangShiHeJi,
} from "@/data/mock/fanJingFangShiData";
import { jiSuanKeYongShaZhao } from "@/lib/guDou";
import { useXiuShiStore } from "@/store/useXiuShiStore";

const YOU_XI_HUA_SHUO_MING =
  "本坊货单、库存、价格与限购均为游戏化补全，不是原著物价；坊市交易凡蛊为世界观既有设定。";

export default function FangShiPage() {
  const xiuShi = useXiuShiStore((state) => state.xiuShi);
  const gouMaiFanGu = useXiuShiStore((state) => state.gouMaiFanGu);
  const gouMaiLock = useRef(false);
  const [gouMaiZhong, setGouMaiZhong] = useState<string | null>(null);
  const [tiShi, setTiShi] = useState<{ ok: boolean; msg: string } | null>(null);

  const yiWuWanWo = (xiuShi.yiZhiShaZhao ?? []).includes("sz-002");
  const yiYouIds = new Set(
    (xiuShi.kongQiaoFanGu ?? [])
      .filter((item) => item.zhuangTai !== "陨落")
      .map((item) => item.guChongId),
  );
  const yiYouShu = FAN_JING_FANG_SHI_SHANG_PIN.filter((item) =>
    yiYouIds.has(item.guChongId),
  ).length;
  const wanWoKeYong = jiSuanKeYongShaZhao(xiuShi).some(
    (item) => item.id === "sz-002",
  );

  function gouMai(guChongId: string) {
    if (gouMaiLock.current) return;
    gouMaiLock.current = true;
    setGouMaiZhong(guChongId);
    const result = gouMaiFanGu(guChongId);
    setTiShi(result);
    setGouMaiZhong(null);
    gouMaiLock.current = false;
  }

  return (
    <div className="min-h-screen flex flex-col bg-[var(--xian-base)] pb-20">
      <WarningBanner variant="green" />

      <motion.header
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="px-4 pt-4 pb-3 border-b border-[var(--xian-line)]"
      >
        <div className="max-w-4xl mx-auto flex items-end justify-between gap-3">
          <div>
            <h1 className="title-serif text-2xl text-[var(--xian-primary)] tracking-widest mb-1">
              凡境坊市
            </h1>
            <p className="font-mono text-xs text-[var(--xian-muted)] tracking-[0.2em]">
              明码标价，只做凡蛊
            </p>
          </div>
          <Link
            href="/shen-shi-zhong-shu"
            className="font-mono text-[10px] text-[var(--xian-muted)] hover:text-[var(--xian-primary)]"
          >
            返回神识中枢
          </Link>
        </div>
      </motion.header>

      <main className="flex-1 px-4 py-4 max-w-4xl mx-auto w-full space-y-4">
        <GuCard variant="gold" className="p-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <div className="font-mono text-[10px] text-[var(--xian-muted)] mb-1">
                囊中元石
              </div>
              <div className="title-serif text-2xl text-[var(--xian-gold)]">
                {xiuShi.yuanShi}
              </div>
            </div>
            <div className="text-right font-mono text-[10px] text-[var(--xian-muted)] leading-relaxed">
              <p>四蛊货单合计 {jiSuanFangShiHeJi()} 元石</p>
              <p>当前 {xiuShi.zhuanShu} 转 · 已备 {yiYouShu}/4</p>
            </div>
          </div>
          <p className="font-mono text-[10px] text-[var(--xian-muted)]/80 leading-relaxed mt-3 pt-3 border-t border-[var(--xian-line)]/60">
            {YOU_XI_HUA_SHUO_MING}
          </p>
        </GuCard>

        {tiShi && (
          <p
            className={`p-3 border font-mono text-[11px] leading-relaxed ${
              tiShi.ok
                ? "border-[var(--xian-primary)]/60 text-[var(--xian-primary)]"
                : "border-[var(--xian-danger)]/60 text-[var(--xian-danger)]"
            }`}
            role="status"
          >
            {tiShi.msg}
          </p>
        )}

        <section className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {FAN_JING_FANG_SHI_SHANG_PIN.map((shangPin) => {
            const gu = guChongList.find((item) => item.id === shangPin.guChongId);
            if (!gu) return null;
            const yiYou = yiYouIds.has(gu.id);
            const jinYunLuo = !yiYou && (xiuShi.kongQiaoFanGu ?? []).some(
              (item) => item.guChongId === gu.id && item.zhuangTai === "陨落",
            );
            const zhuanSuo = gu.zhuanShu > xiuShi.zhuanShu + 1;
            const queShi = Math.max(0, shangPin.jiaGe - xiuShi.yuanShi);
            const buZu = queShi > 0;
            const disabled =
              gouMaiZhong !== null || yiYou || zhuanSuo || buZu;
            const zhuangTaiWenAn = yiYou
              ? "空窍已有"
              : zhuanSuo
                ? `需${gu.zhuanShu - 1}转方可驭使`
                : buZu
                  ? `元石不足（差 ${queShi}）`
                  : jinYunLuo
                    ? "仅陨落，可再购"
                    : "可购入";

            return (
              <GuCard key={gu.id} className="p-4 flex flex-col h-full">
                <div className="flex items-start justify-between gap-3 mb-2 pb-2 border-b border-[var(--xian-line)]/60">
                  <div>
                    <h2 className="title-serif text-base text-[var(--xian-primary)] tracking-wider">
                      {gu.mingCheng}
                    </h2>
                    <p className="font-mono text-[10px] text-[var(--xian-muted)] mt-1">
                      {gu.zhuanShu}转 · {gu.leiXing} · {gu.liuPai}
                    </p>
                  </div>
                  <span className="font-mono text-sm text-[var(--xian-gold)] whitespace-nowrap">
                    {shangPin.jiaGe} 元石
                  </span>
                </div>
                <p className="font-mono text-[11px] text-[var(--xian-muted)] leading-relaxed flex-1">
                  {shangPin.duanWen}
                </p>
                <p className="font-mono text-[10px] text-[var(--xian-muted)] mt-3 mb-2">
                  {zhuangTaiWenAn}
                </p>
                <GuButton
                  variant={yiYou ? "ghost" : "gold"}
                  size="sm"
                  className="w-full"
                  disabled={disabled}
                  onClick={() => gouMai(gu.id)}
                >
                  {gouMaiZhong === gu.id
                    ? "交易中……"
                    : yiYou
                      ? "无需再购"
                      : `购入 · ${shangPin.jiaGe} 元石`}
                </GuButton>
              </GuCard>
            );
          })}
        </section>

        <GuCard className="p-4">
          <div className="flex items-center justify-between gap-3 mb-3 pb-2 border-b border-[var(--xian-line)]/60">
            <h2 className="title-serif text-sm text-[var(--xian-gold)] tracking-wider">
              {yiWuWanWo ? "万我 · 四蛊筹备" : "力道底蛊 · 四只一套"}
            </h2>
            <span className="font-mono text-[10px] text-[var(--xian-muted)]">
              {yiYouShu}/4
            </span>
          </div>
          {yiWuWanWo ? (
            <div className="space-y-2">
              <div className="grid grid-cols-2 gap-2">
                {FAN_JING_FANG_SHI_SHANG_PIN.map((shangPin) => {
                  const gu = guChongList.find((item) => item.id === shangPin.guChongId);
                  return (
                    <p key={shangPin.guChongId} className="font-mono text-[10px] text-[var(--xian-muted)]">
                      <span className={yiYouIds.has(shangPin.guChongId) ? "text-[var(--xian-primary)]" : ""}>
                        {yiYouIds.has(shangPin.guChongId) ? "已备" : "未备"}
                      </span>
                      {" · "}{gu?.mingCheng ?? shangPin.guChongId}
                    </p>
                  );
                })}
              </div>
              {wanWoKeYong && (
                <Link href="/gu-dou" className="inline-block font-mono text-[11px] text-[var(--xian-gold)] underline mt-2">
                  四蛊齐备，可往蛊斗施展万我
                </Link>
              )}
            </div>
          ) : (
            <p className="font-mono text-[11px] text-[var(--xian-muted)] leading-relaxed">
              掌柜只备底蛊，不说蛊方。凑齐后可往
              <Link href="/sha-zhao" className="mx-1 text-[var(--xian-gold)] underline">
                杀招图录
              </Link>
              耗资推演。
            </p>
          )}
        </GuCard>

        <GuCard className="p-4">
          <h2 className="title-serif text-sm text-[var(--xian-primary)] tracking-wider mb-3 pb-2 border-b border-[var(--xian-line)]/60">
            掌柜的生意经
          </h2>
          <ol className="space-y-2 font-mono text-[11px] text-[var(--xian-muted)] leading-relaxed list-decimal list-inside">
            <li>先打坐提升境界；三转蛊至少二转方可驭使，三转上路更宽裕。</li>
            <li>往蛊斗首胜偷蛊贼，取得两只小光蛊，再去升炼台合炼月芒蛊。</li>
            <li>以月芒蛊挑战对手积累元石，回坊市逐只购齐四蛊。</li>
            <li>往杀招图录推演，再回蛊斗结招；杀招可能失败并反噬，须留足真元。</li>
          </ol>
          <div className="flex gap-3 mt-3">
            <Link href="/gu-dou" className="text-[var(--xian-gold)] font-mono text-[10px] underline">前往蛊斗</Link>
            <Link href="/sheng-lian" className="text-[var(--xian-gold)] font-mono text-[10px] underline">前往升炼台</Link>
            <Link href="/du-shi-fang" className="text-[var(--xian-muted)] font-mono text-[10px] underline">改去赌石坊</Link>
          </div>
        </GuCard>

        <p className="text-center font-mono text-[9px] text-[var(--xian-muted)]/70 leading-relaxed">
          不售仙蛊、不赊账、不限时。刷新后再买，避免多开标签页。
        </p>
      </main>

      <DiBuDaoHang />
    </div>
  );
}
