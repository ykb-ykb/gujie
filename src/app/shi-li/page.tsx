"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import GuCard from "@/components/GuCard";
import { shiLiList } from "@/data/mock";
import { useXiuShiStore } from "@/store/useXiuShiStore";
import type { ShiLiZhenYing } from "@/types/shiLi";

/**
 * 势力名目
 * 列出所有可结缘势力，展示阵营、门槛与特色，点击进入详情结缘
 */

type ShaiXuan = "quanBu" | ShiLiZhenYing;

const SHAI_XUAN_BIAO: { key: ShaiXuan; mingCheng: string }[] = [
  { key: "quanBu", mingCheng: "全部" },
  { key: "正道", mingCheng: "正道" },
  { key: "魔道", mingCheng: "魔道" },
  { key: "中立", mingCheng: "中立" },
];

function zhenYingYanSe(zhenYing?: ShiLiZhenYing): string {
  switch (zhenYing) {
    case "正道":
      return "var(--xian-gold)";
    case "魔道":
      return "var(--xian-danger)";
    default:
      return "var(--xian-muted)";
  }
}

export default function ShiLiPage() {
  const router = useRouter();
  const suoShuShiLi = useXiuShiStore((s) => s.xiuShi.suoShuShiLi);
  const [shaiXuan, setShaiXuan] = useState<ShaiXuan>("quanBu");

  const lieBiao = useMemo(() => {
    const quanBu = shiLiList.filter((s) => s.jieYuan);
    if (shaiXuan === "quanBu") return quanBu;
    return quanBu.filter((s) => s.jieYuan?.zhenYing === shaiXuan);
  }, [shaiXuan]);

  return (
    <div className="min-h-screen bg-[var(--xian-base)] text-[var(--xian-primary)] pb-10">
      <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--xian-line)]">
        <Link
          href="/shen-shi-zhong-shu"
          className="text-[var(--xian-muted)] hover:text-[var(--xian-primary)] transition-colors font-mono text-sm"
        >
          ◀ 返回
        </Link>
        <h1 className="title-serif text-xl text-[var(--xian-gold)]">势力名目</h1>
        <div className="w-12" />
      </div>

      <div className="max-w-2xl mx-auto px-4 py-5 space-y-4">
        <GuCard className="p-4">
          <p className="font-mono text-[11px] text-[var(--xian-muted)] tracking-wider">
            当前归属
          </p>
          <p className="title-serif text-lg text-[var(--xian-gold)] mt-1">
            {suoShuShiLi || "游历散修"}
          </p>
          <p className="font-mono text-[11px] text-[var(--xian-muted)] leading-relaxed mt-2">
            结缘乃修行大事。宗门庇佑资源丰厚，然规矩森严；散修逍遥无拘，却无依无靠。
          </p>
        </GuCard>

        <div className="flex gap-2">
          {SHAI_XUAN_BIAO.map((b) => (
            <button
              key={b.key}
              type="button"
              onClick={() => setShaiXuan(b.key)}
              className={`flex-1 py-1.5 font-mono text-xs tracking-widest border transition-colors ${
                shaiXuan === b.key
                  ? "border-[var(--xian-gold)] bg-[var(--xian-gold)]/10 text-[var(--xian-gold)]"
                  : "border-[var(--xian-line)] text-[var(--xian-muted)] hover:text-[var(--xian-primary)]"
              }`}
            >
              {b.mingCheng}
            </button>
          ))}
        </div>

        {lieBiao.map((shiLi, index) => {
          const jy = shiLi.jieYuan!;
          const dangQian = suoShuShiLi === shiLi.mingCheng;
          const se = zhenYingYanSe(jy.zhenYing);
          return (
            <motion.div
              key={shiLi.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.04 }}
            >
              <GuCard
                className="p-4 cursor-pointer"
                variant={jy.zhenYing === "魔道" ? "blood" : "gold"}
                glow={dangQian}
              >
                <div onClick={() => router.push(`/shi-li/${shiLi.id}`)}>
                  <div className="flex items-start justify-between">
                    <div>
                      <h2 className="title-serif text-xl" style={{ color: se }}>
                        {shiLi.mingCheng}
                      </h2>
                      <p className="font-mono text-[10px] text-[var(--xian-muted)] mt-1 tracking-wider">
                        {shiLi.suoZaiQuYu} · {jy.dengJi} · 最低 {jy.zuiDiJingJie} 转
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <span
                        className="font-mono text-[10px] px-2 py-0.5 border tracking-wider"
                        style={{ color: se, borderColor: se }}
                      >
                        {jy.zhenYing}
                      </span>
                      {dangQian && (
                        <span className="font-mono text-[10px] px-2 py-0.5 border border-[var(--xian-gold)] text-[var(--xian-gold)]">
                          当前所属
                        </span>
                      )}
                    </div>
                  </div>

                  <p className="font-mono text-[11px] text-[var(--xian-primary)]/75 leading-relaxed mt-3">
                    {jy.shiLiTeSe}
                  </p>

                  <div className="flex flex-wrap gap-2 mt-3">
                    {jy.teDingWuYu && (
                      <span className="font-mono text-[10px] px-1.5 py-0.5 border border-[var(--xian-line)] text-[var(--xian-muted)]">
                        限{jy.teDingWuYu}
                      </span>
                    )}
                    {jy.xuYaoZhengShengWang && (
                      <span className="font-mono text-[10px] px-1.5 py-0.5 border border-[var(--xian-line)] text-[var(--xian-muted)]">
                        需声望非负
                      </span>
                    )}
                    <span className="font-mono text-[10px] px-1.5 py-0.5 border border-[var(--xian-line)] text-[var(--xian-muted)]">
                      宝黄天税率 {Math.round(jy.baoHuangTianShuiLv * 100)}%
                    </span>
                  </div>
                </div>
              </GuCard>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
