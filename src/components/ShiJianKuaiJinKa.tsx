"use client";

import { useState } from "react";
import Link from "next/link";
import GuCard from "@/components/GuCard";
import { useXiuShiStore } from "@/store/useXiuShiStore";
import { formatNianYue } from "@/lib/shiJieShiJian";

/**
 * 时间快进卡片（游戏化补全）
 *
 * 蛊仙快进会同步推进灾劫倒计时；未辟仙窍的低境界只推进蛊界历。
 * 支持年 / 月两种单位，寿元按累计满十二个月扣一年。
 */
export default function ShiJianKuaiJinKa({ shiGuXian }: { shiGuXian: boolean }) {
  const xiuShi = useXiuShiStore((s) => s.xiuShi);
  const kuaiJinShiJieYue = useXiuShiStore((s) => s.kuaiJinShiJieYue);
  const daoJiShi = Math.max(0, xiuShi.zaiJieDaoJiShi ?? 0);
  const jieJiangLin = shiGuXian && daoJiShi <= 0;
  const [danWei, setDanWei] = useState<"nian" | "yue">("nian");
  const [ziDingYiShu, setZiDingYiShu] = useState("");
  const [fanKui, setFanKui] = useState<{ ok: boolean; msg: string } | null>(
    null
  );

  // 低境界不展示大跨度快进，避免一转新号把寿元跳到 1 年
  const keKuaiJinNian = xiuShi.zhuanShu >= 4 ? 100 : xiuShi.zhuanShu >= 2 ? 50 : 10;
  const yuShe =
    danWei === "nian"
      ? xiuShi.zhuanShu >= 4
        ? [1, 5, 10, 50, 100]
        : xiuShi.zhuanShu >= 2
          ? [1, 5, 10, 50]
          : [1, 5, 10]
      : [1, 3, 6, 12, 36];

  const kuaiJin = (shuLiang: number) => {
    const yue = danWei === "nian" ? shuLiang * 12 : shuLiang;
    setFanKui(kuaiJinShiJieYue(Math.trunc(yue)));
  };

  const ziDingYiKuaiJin = () => {
    const shuLiang = Math.trunc(Number(ziDingYiShu));
    if (!Number.isFinite(shuLiang) || shuLiang <= 0) {
      setFanKui({
        ok: false,
        msg: `请输入大于零的整数${danWei === "nian" ? "年数" : "月数"}。`,
      });
      return;
    }
    const zuiDa = danWei === "nian" ? keKuaiJinNian : keKuaiJinNian * 12;
    if (shuLiang > zuiDa) {
      setFanKui({
        ok: false,
        msg: `当前境界单次最多跳过 ${zuiDa} ${danWei === "nian" ? "年" : "个月"}。`,
      });
      return;
    }
    kuaiJin(shuLiang);
    setZiDingYiShu("");
  };

  return (
    <GuCard variant="gold" className="p-4">
      <div className="flex items-center justify-between gap-3 mb-3 pb-2 border-b border-[var(--xian-line)]">
        <h3 className="title-serif text-sm text-[var(--xian-gold)] tracking-wider">
          {shiGuXian ? "时间快进" : "凡俗时间跳过"}
        </h3>
        <span
          className="font-mono text-[10px]"
          style={{
            color: jieJiangLin ? "var(--xian-danger)" : "var(--xian-muted)",
          }}
        >
          {jieJiangLin
            ? "灾劫临头"
            : shiGuXian
              ? `距灾劫 ${formatNianYue(daoJiShi)}`
              : "只推进蛊界历"}
        </span>
      </div>
      {jieJiangLin ? (
        <div className="mb-3 border border-[var(--xian-danger)]/60 bg-[var(--xian-danger)]/5 p-3">
          <p className="font-mono text-[10px] text-[var(--xian-danger)] leading-relaxed mb-2">
            灾劫已至，天机凝滞：须先应劫，蛊界时间方能继续流转。
          </p>
          <Link
            href="/du-jie"
            className="inline-block px-3 py-1.5 border border-[var(--xian-danger)] text-[var(--xian-danger)] font-mono text-[10px] tracking-widest"
          >
            前往仙窍应劫
          </Link>
        </div>
      ) : (
        <p className="font-mono text-[10px] text-[var(--xian-muted)] leading-relaxed mb-3">
          {shiGuXian
            ? "游戏化补全：累计满十二个月扣一年寿元（至少保留一年），灾劫倒计时同步推进。"
            : "游戏化补全：仙窍未辟，不触发灾劫。跳过时间只推进蛊界历，累计满十二个月扣一年寿元（至少保留一年）。"}
        </p>
      )}
      <div className="flex items-center justify-between mb-2">
        <span className="font-mono text-[10px] text-[var(--xian-muted)]">
          {shiGuXian ? "快进单位" : "跳过单位"}
        </span>
        <div className="flex border border-[var(--xian-line)]">
          {(["nian", "yue"] as const).map((danWeiXuanXiang) => {
            const xuanZhong = danWei === danWeiXuanXiang;
            return (
              <button
                key={danWeiXuanXiang}
                type="button"
                onClick={() => setDanWei(danWeiXuanXiang)}
                className="px-3 py-1 font-mono text-[10px]"
                style={{
                  color: xuanZhong
                    ? "var(--xian-gold)"
                    : "var(--xian-muted)",
                  backgroundColor: xuanZhong
                    ? "rgba(197, 160, 89, 0.12)"
                    : "transparent",
                }}
              >
                {danWeiXuanXiang === "nian" ? "年" : "月"}
              </button>
            );
          })}
        </div>
      </div>
      <div
        className="grid gap-1.5 mb-3"
        style={{ gridTemplateColumns: `repeat(${yuShe.length}, minmax(0, 1fr))` }}
      >
        {yuShe.map((shuLiang) => (
          <button
            key={shuLiang}
            type="button"
            onClick={() => kuaiJin(shuLiang)}
            disabled={shiGuXian && daoJiShi <= 0}
            className="min-h-[36px] border border-[var(--xian-gold)] px-1 py-1.5 font-mono text-[11px] text-[var(--xian-gold)] disabled:opacity-40"
          >
            {shuLiang} {danWei === "nian" ? "年" : "月"}
          </button>
        ))}
      </div>
      <div className="flex items-stretch gap-2">
        <input
          type="number"
          inputMode="numeric"
          min={1}
          value={ziDingYiShu}
          onChange={(e) => setZiDingYiShu(e.target.value)}
          placeholder={danWei === "nian" ? "自定义年数" : "自定义月数"}
          className="min-w-0 flex-1 border border-[var(--xian-line)] bg-[var(--xian-paper)] px-3 py-2 font-mono text-xs text-[var(--xian-primary)] outline-none focus:border-[var(--xian-gold)]"
        />
        <button
          type="button"
          onClick={ziDingYiKuaiJin}
          disabled={shiGuXian && daoJiShi <= 0}
          className="px-4 py-2 border border-[var(--xian-gold)] text-[var(--xian-gold)] font-mono text-xs tracking-widest disabled:opacity-40"
        >
          {shiGuXian ? "快进" : "跳过"}
        </button>
      </div>
      {shiGuXian && !jieJiangLin && (
        <button
          type="button"
          onClick={() => kuaiJin(Math.ceil(daoJiShi * 12 - 1e-6))}
          disabled={daoJiShi <= 0}
          className="w-full mt-2 py-2 border border-[var(--xian-gold)] bg-[var(--xian-gold)]/10 text-[var(--xian-gold)] font-mono text-xs tracking-[0.2em] disabled:opacity-40"
        >
          一键快进至灾劫降临
        </button>
      )}
      <div className="mt-3 flex items-center justify-between font-mono text-[10px] text-[var(--xian-muted)]">
        <span>剩余寿元 {xiuShi.shouYuanShengYu} 年</span>
        <span>
          累计快进 {xiuShi.shiJieKuaiJinNian ?? 0} 年{" "}
          {xiuShi.shiJieKuaiJinYue ?? 0} 个月
        </span>
      </div>
      {fanKui && (
        <p
          className="font-mono text-[11px] text-center mt-3 leading-relaxed"
          style={{
            color: fanKui.ok ? "var(--xian-gold)" : "var(--xian-danger)",
          }}
        >
          {fanKui.msg}
        </p>
      )}
    </GuCard>
  );
}
