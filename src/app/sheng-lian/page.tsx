"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import GuCard from "@/components/GuCard";
import GuButton from "@/components/GuButton";
import { guChongList } from "@/data/mock";
import { jiSuanHeLianChengGongLv } from "@/lib/chengGongLv";
import { useXiuShiStore } from "@/store/useXiuShiStore";
import { HeLianLeiXing } from "@/types/guChong";

/**
 * 升炼台
 * 以蛊方为据合炼，或以同名低转凡蛊升炼。
 * 数据取自蛊虫图鉴的合炼/升炼路线，执行沿用 store 的 heLianGuChong。
 */

interface ShengLianLuXian {
  leiXing: HeLianLeiXing;
  yuanMing: string[];
  muBiaoId: string;
  muBiaoMing: string;
  muBiaoZhuanShu: number;
  fengXian: string;
  queShu: string[];
}

export default function ShengLianPage() {
  const xiuShi = useXiuShiStore((s) => s.xiuShi);
  const heLianGuChong = useXiuShiStore((s) => s.heLianGuChong);
  const [tiShi, setTiShi] = useState("");
  // 低成功率路线先上膛、再确认，避免误点一次就损毁蛊材
  const [daiQueRen, setDaiQueRen] = useState<string | null>(null);

  // 存活的持有蛊虫（含重复数量）
  const chiYou = useMemo(
    () =>
      [...xiuShi.kongQiaoFanGu, ...xiuShi.xianQiaoXianGu].filter(
        (g) => g.zhuangTai !== "陨落",
      ),
    [xiuShi.kongQiaoFanGu, xiuShi.xianQiaoXianGu],
  );

  // 收集所有可升炼路线（按路线去重）
  const luXianList = useMemo<ShengLianLuXian[]>(() => {
    const jieGuo: ShengLianLuXian[] = [];
    const yiJian = new Set<string>();
    const yiYouMing = new Set(
      chiYou
        .map((g) => guChongList.find((c) => c.id === g.guChongId)?.mingCheng)
        .filter(Boolean) as string[],
    );

    for (const ying of guChongList) {
      if (!yiYouMing.has(ying.mingCheng)) continue;
      for (const lu of ying.heLianLuXian) {
        if (
          lu.heLianLeiXing !== HeLianLeiXing.SHENG_LIAN &&
          lu.heLianLeiXing !== HeLianLeiXing.HE_LIAN
        ) continue;
        const luJian = `${lu.heLianLeiXing}:${lu.yuanGuChong.join("+")}>${lu.muBiaoGuChong}`;
        if (yiJian.has(luJian)) continue;
        const muBiao = guChongList.find((c) => c.mingCheng === lu.muBiaoGuChong);
        if (!muBiao) continue;
        yiJian.add(luJian);

        // 逐个核对源蛊是否足够（按名称计数）
        const keYong = new Map<string, number>();
        for (const g of chiYou) {
          const c = guChongList.find((x) => x.id === g.guChongId);
          if (c) keYong.set(c.mingCheng, (keYong.get(c.mingCheng) ?? 0) + 1);
        }
        const queShu: string[] = [];
        for (const ming of lu.yuanGuChong) {
          const sheng = keYong.get(ming) ?? 0;
          if (sheng > 0) keYong.set(ming, sheng - 1);
          else queShu.push(ming);
        }

        jieGuo.push({
          leiXing: lu.heLianLeiXing,
          yuanMing: lu.yuanGuChong,
          muBiaoId: muBiao.id,
          muBiaoMing: muBiao.mingCheng,
          muBiaoZhuanShu: muBiao.zhuanShu,
          fengXian: lu.fengXianDengJi,
          queShu,
        });
      }
    }
    return jieGuo;
  }, [chiYou]);

  const handleShengLian = (lu: ShengLianLuXian, luJian: string) => {
    const yuanIds = lu.yuanMing
      .map((ming) => guChongList.find((gu) => gu.mingCheng === ming)?.id)
      .filter((id): id is string => Boolean(id));
    if (yuanIds.length !== lu.yuanMing.length) {
      setTiShi("蛊方中的源蛊无法解析，未开炉、未消耗。");
      return;
    }
    const leiXingStr =
      lu.leiXing === HeLianLeiXing.SHENG_LIAN ? "shengLian" : "heLian";
    const lvMingXi = jiSuanHeLianChengGongLv(
      xiuShi,
      lu.muBiaoZhuanShu,
      leiXingStr
    );
    if (lvMingXi.lv < 50 && daiQueRen !== luJian) {
      setDaiQueRen(luJian);
      setTiShi(
        `炼「${lu.muBiaoMing}」成功率仅 ${lvMingXi.lv.toFixed(1)}%，失败则蛊材尽毁。再点一次「确认开炉」方炼。`,
      );
      return;
    }
    setDaiQueRen(null);
    const jieGuo = heLianGuChong(lu.muBiaoId, yuanIds, leiXingStr);
    setTiShi(jieGuo.msg);
  };

  return (
    <div className="min-h-screen bg-[var(--xian-base)] text-[var(--xian-primary)] pb-10">
      <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--xian-line)]">
        <Link
          href="/wan-gu-tu-lu"
          className="text-[var(--xian-muted)] hover:text-[var(--xian-primary)] transition-colors font-mono text-sm"
        >
          ◀ 返回
        </Link>
        <h1 className="title-serif text-xl text-[var(--xian-gold)]">合 炼 · 升 炼 台</h1>
        <div className="w-12" />
      </div>

      <div className="max-w-2xl mx-auto px-4 py-5 space-y-4">
        <GuCard className="p-4">
          <p className="font-mono text-[11px] text-[var(--xian-primary)]/80 leading-relaxed">
            蛊有九转，凡蛊一至五转，仙蛊六至九转。依蛊方可合炼新蛊，亦可以同名同转之蛊升炼；
            蛊材按方精确消耗，此处只列与汝持有源蛊相关的合炼、升炼路线。
          </p>
          <p className="font-mono text-[10px] text-[var(--xian-muted)]/70 mt-2 leading-relaxed">
            仙蛊升炼：六转及以上仙蛊多为天地所生，原著未逐一载其升炼之法；本界依「照理可由低转升炼而得」补全其升炼路线（属游戏化补全），风险皆为「高」，且须已成蛊仙、辟得仙窍方可开炉。春秋蝉、宿命蛊、至尊仙窍等已达上限之奇蛊，不可升炼。
          </p>
          <Link
            href="/lian-gu-pu"
            className="mt-2 inline-block font-mono text-[10px] text-[var(--xian-gold)] hover:underline"
          >
            不确定缺哪几只？去炼蛊谱反查 →
          </Link>
        </GuCard>

        {luXianList.length === 0 ? (
          <GuCard className="p-8 text-center">
            <p className="font-mono text-sm text-[var(--xian-muted)] leading-relaxed">
              空窍之中，暂无可升炼的蛊虫。
            </p>
            <p className="font-mono text-[11px] text-[var(--xian-muted)]/70 mt-2">
              先去图鉴或宝黄天寻得同类蛊材罢。
            </p>
          </GuCard>
        ) : (
          luXianList.map((lu, i) => {
            const keLian = lu.queShu.length === 0;
            const leiXingStr =
              lu.leiXing === HeLianLeiXing.SHENG_LIAN ? "shengLian" : "heLian";
            const lvMingXi = jiSuanHeLianChengGongLv(
              xiuShi,
              lu.muBiaoZhuanShu,
              leiXingStr
            );
            const luJian = `${lu.leiXing}-${lu.muBiaoId}-${i}`;
            const yiShangTang = daiQueRen === luJian;
            const shuLiang = new Map<string, number>();
            for (const ming of lu.yuanMing) shuLiang.set(ming, (shuLiang.get(ming) ?? 0) + 1);
            const yuanZhanShi = [...shuLiang]
              .map(([ming, count]) => `${ming}${count > 1 ? ` ×${count}` : ""}`)
              .join(" + ");
            return (
              <motion.div
                key={`${lu.leiXing}-${lu.muBiaoId}-${i}`}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: i * 0.05 }}
              >
                <GuCard className="p-4" variant={keLian ? "gold" : "default"}>
                  <div className="flex items-center justify-between">
                    <div className="font-mono text-xs text-[var(--xian-primary)]">
                      {yuanZhanShi}
                      <span className="text-[var(--xian-gold)] mx-2">→</span>
                      <span className="title-serif text-base text-[var(--xian-gold)]">
                        {lu.muBiaoMing}
                      </span>
                    </div>
                    <span className="font-mono text-[10px] px-1.5 py-0.5 border border-[var(--xian-line)] text-[var(--xian-muted)]">
                      {lu.muBiaoZhuanShu}转
                    </span>
                  </div>

                  <div className="mt-2 font-mono text-[10px] text-[var(--xian-muted)]">
                    路线：{lu.leiXing} · 风险：{lu.fengXian}
                    <span
                      className={`ml-3 ${
                        lvMingXi.lv >= 50
                          ? "text-[var(--xian-primary)]"
                          : lvMingXi.lv >= 20
                          ? "text-[var(--xian-gold)]"
                          : "text-[var(--xian-danger)]"
                      }`}
                    >
                      成功率 {lvMingXi.lv.toFixed(1)}%
                    </span>
                    {!keLian && (
                      <span className="text-[var(--xian-danger)] ml-3">
                        缺：{lu.queShu.join("、")}
                      </span>
                    )}
                  </div>

                  <div className="mt-3">
                    <GuButton
                      variant={!keLian ? "ghost" : yiShangTang ? "blood" : "gold"}
                      className="w-full"
                      disabled={!keLian}
                      onClick={() => handleShengLian(lu, luJian)}
                    >
                      {!keLian
                        ? "蛊材未齐"
                        : yiShangTang
                        ? `确认开炉（成功率 ${lvMingXi.lv.toFixed(1)}%，失败蛊材尽毁）`
                        : lvMingXi.lv < 50
                        ? "开炉炼制（有失败之险）"
                        : "开 炉 炼 制"}
                    </GuButton>
                  </div>
                </GuCard>
              </motion.div>
            );
          })
        )}

        {tiShi && (
          <p className="font-mono text-[11px] text-[var(--xian-gold)] text-center leading-relaxed">
            {tiShi}
          </p>
        )}
      </div>
    </div>
  );
}
