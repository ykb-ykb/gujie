"use client";

import { useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import WarningBanner from "@/components/WarningBanner";
import GuCard from "@/components/GuCard";
import DiBuDaoHang from "@/components/DiBuDaoHang";
import { useXiuShiStore } from "@/store/useXiuShiStore";
import {
  DU_SHI_SHI_LIAO,
  DU_SHI_CHANG_XU_ZHI,
  guChongList,
  materialsList,
} from "@/data/mock";
import type { DuShiJieGuo, DuShiShiLiao } from "@/data/mock";

/**
 * 赌石坊
 *
 * 原著第四十章：商队赌石坊切紫金化石，石中偶藏蛊虫。
 * 凡石只收元石；切石结果只出凡蛊、凡材、元石或空石，绝不出仙蛊。
 */

interface QieShiJieGuo {
  shiLiao: string;
  leiXing: DuShiJieGuo["leiXing"];
  wenAn: string;
  jiangLi: string;
}

/** 按权重抽取结果 */
function chouJieGuo(shiLiao: DuShiShiLiao): DuShiJieGuo {
  const zongZhong = shiLiao.jieGuoChi.reduce((he, jieGuo) => he + jieGuo.gaiLv, 0);
  let suiJi = Math.random() * zongZhong;
  for (const jieGuo of shiLiao.jieGuoChi) {
    suiJi -= jieGuo.gaiLv;
    if (suiJi < 0) return jieGuo;
  }
  return shiLiao.jieGuoChi[shiLiao.jieGuoChi.length - 1];
}

/** 在指定转数的凡蛊中随机取一只 */
function xuanFanGu(zhuanShu: number): string | null {
  const chi = guChongList.filter(
    (gu) => !gu.shiXianGu && gu.zhuanShu === zhuanShu && gu.miaoShu.length > 0
  );
  if (chi.length === 0) return null;
  return chi[Math.floor(Math.random() * chi.length)].id;
}

/** 在指定转数的凡材中随机取一份（不足则向下取） */
function xuanFanCai(zhuanShu: number) {
  let chi = materialsList.filter(
    (caiLiao) => caiLiao.type === "凡材" && caiLiao.rank === zhuanShu
  );
  if (chi.length === 0) {
    chi = materialsList.filter(
      (caiLiao) => caiLiao.type === "凡材" && caiLiao.rank <= zhuanShu
    );
  }
  if (chi.length === 0) return null;
  return chi[Math.floor(Math.random() * chi.length)];
}

export default function DuShiFangPage() {
  const xiuShi = useXiuShiStore((s) => s.xiuShi);
  const updateXiuShi = useXiuShiStore((s) => s.updateXiuShi);
  const huoDeGuChong = useXiuShiStore((s) => s.huoDeGuChong);
  const addCaiLiao = useXiuShiStore((s) => s.addCaiLiao);

  const [qieShiZhong, setQieShiZhong] = useState(false);
  const [jieGuo, setJieGuo] = useState<QieShiJieGuo | null>(null);
  const [tiShi, setTiShi] = useState("");
  // 同步锁：防止连点导致同一笔元石被重复结算
  const qieShiLock = useRef(false);

  const qieShi = (shiLiao: DuShiShiLiao) => {
    if (qieShiLock.current) return;
    if (!Number.isInteger(shiLiao.jiaGe) || shiLiao.jiaGe <= 0) {
      setTiShi("石价不合规矩。");
      return;
    }
    if (xiuShi.yuanShi < shiLiao.jiaGe) {
      setTiShi("囊中元石不足，切不起这块石料。");
      return;
    }

    qieShiLock.current = true;
    setQieShiZhong(true);
    setTiShi("");

    const chouZhong = chouJieGuo(shiLiao);
    let xinYuanShi = xiuShi.yuanShi - shiLiao.jiaGe;
    let jiangLi = "空手而归";

    if (chouZhong.leiXing === "元石" && chouZhong.yuanShi) {
      xinYuanShi += chouZhong.yuanShi;
      jiangLi = `元石 +${chouZhong.yuanShi}`;
    } else if (chouZhong.leiXing === "凡蛊") {
      const guId = xuanFanGu(chouZhong.zhuanShu ?? 1);
      if (guId) {
        const jie = huoDeGuChong(guId);
        const gu = guChongList.find((item) => item.id === guId);
        jiangLi = jie.ok
          ? `获得凡蛊：${gu?.mingCheng ?? "无名蛊"}`
          : "石中蛊影一闪而逝";
      }
    } else if (chouZhong.leiXing === "凡材") {
      const caiLiao = xuanFanCai(chouZhong.zhuanShu ?? 1);
      if (caiLiao) {
        const jie = addCaiLiao(caiLiao.id, 1);
        jiangLi = jie.ok ? `获得凡材：${caiLiao.name}` : "石中凡材化为齑粉";
      }
    }

    updateXiuShi({ yuanShi: xinYuanShi });
    setJieGuo({
      shiLiao: shiLiao.mingCheng,
      leiXing: chouZhong.leiXing,
      wenAn: chouZhong.miaoShu,
      jiangLi,
    });
    setQieShiZhong(false);
    qieShiLock.current = false;
  };

  const jieGuoYanSe =
    jieGuo?.leiXing === "空石"
      ? "var(--xian-muted)"
      : jieGuo?.leiXing === "凡蛊"
        ? "var(--xian-gold)"
        : "var(--xian-primary)";

  return (
    <div className="min-h-screen flex flex-col bg-[var(--xian-base)] pb-20">
      <WarningBanner variant="green" />

      {/* 标题 */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
        className="px-4 pt-4 pb-3 border-b border-[var(--xian-line)]"
      >
        <div className="max-w-4xl mx-auto">
          <h1 className="title-serif text-2xl text-[var(--xian-primary)] tracking-widest mb-1">
            赌石坊
          </h1>
          <p className="font-mono text-xs text-[var(--xian-muted)] tracking-[0.2em]">
            石中藏蛊，切石不悔
          </p>
        </div>
      </motion.div>

      <div className="flex-1 px-4 py-4 max-w-4xl mx-auto w-full space-y-4">
        {/* 囊中元石 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.15 }}
        >
          <GuCard variant="gold" className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="font-mono text-[10px] text-[var(--xian-muted)] tracking-wider mb-1">
                  囊中元石
                </div>
                <div className="title-serif text-2xl text-[var(--xian-gold)]">
                  {xiuShi.yuanShi}
                </div>
              </div>
              <p className="font-mono text-[10px] text-[var(--xian-muted)]/70 max-w-[60%] text-right leading-relaxed">
                凡石只收元石。石中或有蛊，或空无一物。
              </p>
            </div>
          </GuCard>
        </motion.div>

        {/* 石料 */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {DU_SHI_SHI_LIAO.map((shiLiao, index) => {
            const buZu = xiuShi.yuanShi < shiLiao.jiaGe;
            return (
              <motion.div
                key={shiLiao.key}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.2 + index * 0.05 }}
              >
                <GuCard className="p-4 h-full flex flex-col">
                  <div className="flex items-center justify-between mb-2 pb-2 border-b border-[var(--xian-line)]/60">
                    <h3 className="title-serif text-sm text-[var(--xian-primary)] tracking-wider">
                      {shiLiao.mingCheng}
                    </h3>
                    <span className="font-mono text-[11px] text-[var(--xian-gold)]">
                      {shiLiao.jiaGe} 元石
                    </span>
                  </div>
                  <p className="font-mono text-[11px] text-[var(--xian-muted)] leading-relaxed flex-1 mb-3">
                    {shiLiao.miaoShu}
                  </p>
                  <button
                    type="button"
                    onClick={() => qieShi(shiLiao)}
                    disabled={qieShiZhong || buZu}
                    className="w-full py-2 border font-mono text-xs tracking-widest transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                    style={{
                      borderColor: "var(--xian-gold)",
                      color: "var(--xian-gold)",
                      backgroundColor: "rgba(197, 160, 89, 0.1)",
                    }}
                  >
                    {buZu ? "元石不足" : qieShiZhong ? "切石中……" : "切 石"}
                  </button>
                </GuCard>
              </motion.div>
            );
          })}
        </div>

        {tiShi && (
          <p className="font-mono text-[11px] text-[var(--xian-danger)] text-center">
            {tiShi}
          </p>
        )}

        {/* 须知 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.35 }}
        >
          <GuCard className="p-4">
            <h3 className="title-serif text-sm text-[var(--xian-gold)] tracking-wider mb-2 pb-2 border-b border-[var(--xian-line)]/60">
              赌石须知
            </h3>
            <p className="font-mono text-[11px] text-[var(--xian-muted)] leading-relaxed">
              {DU_SHI_CHANG_XU_ZHI}
            </p>
            <p className="font-mono text-[10px] text-[var(--xian-muted)] leading-relaxed mt-2">
              不愿赌？
              <Link href="/fang-shi" className="ml-1 text-[var(--xian-gold)] underline">
                凡境坊市明码售凡蛊
              </Link>
            </p>
            <p className="font-mono text-[9px] text-[var(--xian-muted)]/60 leading-relaxed mt-3 pt-2 border-t border-[var(--xian-line)]/50">
              原著第四十章：商队赌石坊切紫金化石，石中偶藏蛊虫。本坊只出凡蛊、凡材与元石，仙蛊不入石中。
            </p>
          </GuCard>
        </motion.div>
      </div>

      {/* 切石结果 */}
      <AnimatePresence>
        {jieGuo && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/70 z-50"
              onClick={() => setJieGuo(null)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none"
            >
              <div
                className="w-full max-w-sm pointer-events-auto"
                onClick={(event) => event.stopPropagation()}
              >
                <GuCard
                  variant={jieGuo.leiXing === "空石" ? "default" : "gold"}
                  className="p-5"
                >
                  <div className="text-center mb-3">
                    <span className="font-mono text-[10px] text-[var(--xian-muted)] tracking-widest">
                      {jieGuo.shiLiao}
                    </span>
                  </div>
                  <p
                    className="title-serif text-lg text-center leading-relaxed mb-3"
                    style={{ color: jieGuoYanSe }}
                  >
                    {jieGuo.wenAn}
                  </p>
                  <p
                    className="font-mono text-sm text-center tracking-wider mb-4"
                    style={{ color: jieGuoYanSe }}
                  >
                    {jieGuo.jiangLi}
                  </p>
                  <button
                    type="button"
                    onClick={() => setJieGuo(null)}
                    className="w-full py-2 border font-mono text-xs tracking-widest transition-colors"
                    style={{
                      borderColor: jieGuoYanSe,
                      color: jieGuoYanSe,
                      backgroundColor: "transparent",
                    }}
                  >
                    收 下
                  </button>
                </GuCard>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <DiBuDaoHang />
    </div>
  );
}
