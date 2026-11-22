"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import GuCard from "@/components/GuCard";
import DiBuDaoHang from "@/components/DiBuDaoHang";
import { useAuthStore } from "@/store/authStore";

interface TongJi {
  xianJiShu: number;
  xinJinShu: number;
  gongGaoShu: number;
  gongFengBiShu: number;
  gongFengJinE: number;
  gongFengYuanLi: number;
}

interface GongGao {
  id: string;
  tianYiId: string;
  tianYiGongGao: string;
  faBuShiJian: string;
}

interface ZuiJinXianJi {
  daoHao: string;
  createdAt: string;
}

/**
 * 天意台：管理员只读统计 + 降下天意（公告）
 * 权限由服务端 /api/tian-yi/* 校验，本页仅做展示与入口控制。
 */
export default function TianYiPage() {
  const shiGuanLiYuan = useAuthStore((s) => s.shiGuanLiYuan);
  const quanXian = useAuthStore((s) => s.quanXian);
  const moShi = useAuthStore((s) => s.moShi);
  const huiFuZhuangTai = useAuthStore((s) => s.huiFuZhuangTai);
  const daoHao = useAuthStore((s) => s.currentDaoHao);

  const [tongJi, setTongJi] = useState<TongJi | null>(null);
  const [gongGao, setGongGao] = useState<GongGao[]>([]);
  const [zuiJin, setZuiJin] = useState<ZuiJinXianJi[]>([]);
  const [jiaZai, setJiaZai] = useState(false);
  const [cuoWu, setCuoWu] = useState<string | null>(null);

  const [caoGao, setCaoGao] = useState("");
  const [queRenZhong, setQueRenZhong] = useState(false);
  const [tiJiaoZhong, setTiJiaoZhong] = useState(false);
  const [tiShi, setTiShi] = useState<string | null>(null);

  const zaiRu = useCallback(async () => {
    setJiaZai(true);
    setCuoWu(null);
    try {
      const [tj, gg] = await Promise.all([
        fetch("/api/tian-yi/tong-ji", { cache: "no-store" }),
        fetch("/api/tian-yi/gong-gao", { cache: "no-store" }),
      ]);
      if (tj.status === 403 || gg.status === 403) {
        setCuoWu("天意不可僭越：此仙籍无权登上天意台。");
        return;
      }
      if (!tj.ok || !gg.ok) {
        setCuoWu("天机紊乱，未能读取天意台数据。");
        return;
      }
      const tjShuJu = (await tj.json()) as { tongJi?: TongJi; zuiJinXianJi?: ZuiJinXianJi[] };
      const ggShuJu = (await gg.json()) as { gongGao?: GongGao[] };
      setTongJi(tjShuJu.tongJi ?? null);
      setZuiJin(tjShuJu.zuiJinXianJi ?? []);
      setGongGao(ggShuJu.gongGao ?? []);
    } catch {
      setCuoWu("仙网不通，天意台暂不可达。");
    } finally {
      setJiaZai(false);
    }
  }, []);

  useEffect(() => {
    // 异步转出，避免在 effect 体内同步 setState 触发级联渲染
    if (shiGuanLiYuan) void Promise.resolve().then(zaiRu);
  }, [shiGuanLiYuan, zaiRu]);

  const faBu = async () => {
    if (!caoGao.trim() || tiJiaoZhong) return;
    setTiJiaoZhong(true);
    setTiShi(null);
    try {
      const r = await fetch("/api/tian-yi/gong-gao", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ neiRong: caoGao.trim(), erCiQueRen: true }),
      });
      const shuJu = (await r.json().catch(() => ({}))) as {
        gongGao?: GongGao;
        error?: string;
      };
      if (!r.ok) {
        setTiShi(shuJu.error ?? "降下天意失败。");
        return;
      }
      if (shuJu.gongGao) setGongGao((qian) => [shuJu.gongGao as GongGao, ...qian]);
      setCaoGao("");
      setQueRenZhong(false);
      setTiShi("天意已降。");
    } catch {
      setTiShi("仙网不通，天意未能降下。");
    } finally {
      setTiJiaoZhong(false);
    }
  };

  const riQi = (s: string) => {
    const d = new Date(s);
    return Number.isNaN(d.getTime()) ? s : d.toLocaleString("zh-CN", { hour12: false });
  };

  // 会话恢复中：避免闪现无权页
  if (huiFuZhuangTai !== "yiJiuXu") {
    return (
      <main className="min-h-screen pb-24 flex items-center justify-center">
        <p className="font-mono text-xs text-[var(--xian-muted)] tracking-[0.3em] animate-breathe">
          接入仙网中……
        </p>
      </main>
    );
  }

  if (moShi !== "server") {
    return (
      <main className="min-h-screen pb-24 px-4 pt-8">
        <div className="max-w-md mx-auto">
          <GuCard variant="gold" className="p-5">
            <h1 className="title-serif text-lg text-[var(--xian-gold)] tracking-widest mb-2">
              天意台
            </h1>
            <p className="font-mono text-xs text-[var(--xian-primary)]/80 leading-relaxed">
              天意台需接入天机（数据库）方可登临。当前为本地存档，天意权柄不可用。
            </p>
            <Link
              href="/shen-shi-zhong-shu"
              className="inline-block mt-4 font-mono text-xs text-[var(--xian-gold)] tracking-widest border border-[var(--xian-gold)]/50 px-3 py-1.5 hover:bg-[var(--xian-gold)]/10 transition-colors"
            >
              返回洞天
            </Link>
          </GuCard>
        </div>
      </main>
    );
  }

  if (!shiGuanLiYuan) {
    return (
      <main className="min-h-screen pb-24 px-4 pt-8">
        <div className="max-w-md mx-auto">
          <GuCard variant="gold" className="p-5">
            <h1 className="title-serif text-lg text-[var(--xian-danger)] tracking-widest mb-2">
              天意不可僭越
            </h1>
            <p className="font-mono text-xs text-[var(--xian-primary)]/80 leading-relaxed">
              当前仙籍「{daoHao ?? "无名"}」无权登上天意台，请以天意道号接入仙网。
            </p>
            <Link
              href="/shen-shi-zhong-shu"
              className="inline-block mt-4 font-mono text-xs text-[var(--xian-gold)] tracking-widest border border-[var(--xian-gold)]/50 px-3 py-1.5 hover:bg-[var(--xian-gold)]/10 transition-colors"
            >
              返回洞天
            </Link>
          </GuCard>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen pb-24 px-4 pt-6">
      <div className="max-w-md mx-auto space-y-4">
        <header>
          <p className="font-mono text-[10px] text-[var(--xian-muted)] tracking-[0.3em]">
            天 意 台
          </p>
          <h1 className="title-serif text-xl text-[var(--xian-gold)] tracking-widest mt-1">
            执掌天机
          </h1>
          <p className="font-mono text-[10px] text-[var(--xian-muted)] mt-1">
            道号 {daoHao} · 权柄 {quanXian.join("、") || "只读"}
          </p>
        </header>

        {cuoWu && (
          <GuCard variant="gold" className="p-4">
            <p className="font-mono text-xs text-[var(--xian-danger)]">{cuoWu}</p>
          </GuCard>
        )}

        {/* 统计 */}
        <GuCard variant="gold" className="p-4">
          <p className="font-mono text-[10px] text-[var(--xian-gold)] tracking-[0.25em] mb-3">
            天 机 统 计
          </p>
          {jiaZai && !tongJi ? (
            <p className="font-mono text-xs text-[var(--xian-muted)]">推演中……</p>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              {[
                { name: "仙籍总数", zhi: tongJi?.xianJiShu ?? 0 },
                { name: "近七日新增", zhi: tongJi?.xinJinShu ?? 0 },
                { name: "已降公告", zhi: tongJi?.gongGaoShu ?? 0 },
                { name: "供奉笔数", zhi: tongJi?.gongFengBiShu ?? 0 },
                { name: "供奉金额", zhi: `${tongJi?.gongFengJinE ?? 0} 元` },
                { name: "香火愿力", zhi: tongJi?.gongFengYuanLi ?? 0 },
              ].map((x) => (
                <div
                  key={x.name}
                  className="border border-[var(--xian-line)] bg-[var(--xian-base)] p-2.5"
                >
                  <p className="font-mono text-[10px] text-[var(--xian-muted)] tracking-wider">
                    {x.name}
                  </p>
                  <p className="font-mono text-sm text-[var(--xian-gold)] mt-1">{x.zhi}</p>
                </div>
              ))}
            </div>
          )}
        </GuCard>

        {/* 最近仙籍 */}
        <GuCard variant="gold" className="p-4">
          <p className="font-mono text-[10px] text-[var(--xian-gold)] tracking-[0.25em] mb-2">
            最 近 入 网
          </p>
          {zuiJin.length === 0 ? (
            <p className="font-mono text-xs text-[var(--xian-muted)]">尚无可观仙籍。</p>
          ) : (
            <ul className="space-y-1.5">
              {zuiJin.map((y) => (
                <li
                  key={`${y.daoHao}-${y.createdAt}`}
                  className="flex items-center justify-between font-mono text-xs"
                >
                  <span className="text-[var(--xian-primary)]">{y.daoHao}</span>
                  <span className="text-[var(--xian-muted)] text-[10px]">
                    {riQi(y.createdAt)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </GuCard>

        {/* 降下天意 */}
        <GuCard variant="gold" className="p-4">
          <p className="font-mono text-[10px] text-[var(--xian-gold)] tracking-[0.25em] mb-2">
            降 下 天 意
          </p>
          <textarea
            value={caoGao}
            onChange={(e) => setCaoGao(e.target.value)}
            maxLength={500}
            rows={4}
            placeholder="天意昭昭，众生皆闻……"
            className="w-full bg-[var(--xian-base)] border border-[var(--xian-line)] focus:border-[var(--xian-gold)] outline-none p-2.5 font-mono text-xs text-[var(--xian-primary)] placeholder:text-[var(--xian-muted)]/60 resize-none"
          />
          <div className="flex items-center justify-between mt-2">
            <span className="font-mono text-[10px] text-[var(--xian-muted)]">
              {caoGao.length}/500 · 发布后不可撤回
            </span>
            <button
              onClick={() => setQueRenZhong(true)}
              disabled={!caoGao.trim() || tiJiaoZhong}
              className="font-mono text-xs tracking-widest px-3 py-1.5 border border-[var(--xian-gold)] text-[var(--xian-gold)] hover:bg-[var(--xian-gold)]/10 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              降 下 天 意
            </button>
          </div>
          {tiShi && (
            <p className="font-mono text-[11px] text-[var(--xian-gold)] mt-2">{tiShi}</p>
          )}
        </GuCard>

        {/* 已降天意 */}
        <GuCard variant="gold" className="p-4">
          <p className="font-mono text-[10px] text-[var(--xian-gold)] tracking-[0.25em] mb-2">
            已 降 天 意
          </p>
          {gongGao.length === 0 ? (
            <p className="font-mono text-xs text-[var(--xian-muted)]">天意未降。</p>
          ) : (
            <ul className="space-y-2.5">
              {gongGao.map((g) => (
                <li key={g.id} className="border-l border-[var(--xian-gold)]/40 pl-3">
                  <p className="font-mono text-xs text-[var(--xian-primary)] leading-relaxed whitespace-pre-wrap">
                    {g.tianYiGongGao}
                  </p>
                  <p className="font-mono text-[10px] text-[var(--xian-muted)] mt-1">
                    {riQi(g.faBuShiJian)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </GuCard>
      </div>

      {/* 二次确认 */}
      {queRenZhong && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/80" onClick={() => setQueRenZhong(false)} />
          <div className="relative w-full max-w-sm">
            <GuCard variant="gold" glow className="p-5">
              <h2 className="title-serif text-lg text-[var(--xian-gold)] tracking-widest mb-2">
                二次确认
              </h2>
              <p className="font-mono text-xs text-[var(--xian-primary)]/80 leading-relaxed">
                天意公告一经降下便不可撤回。确认以此言昭告仙网？
              </p>
              <p className="font-mono text-xs text-[var(--xian-gold)]/90 mt-3 border border-[var(--xian-line)] p-2.5 max-h-28 overflow-auto whitespace-pre-wrap">
                {caoGao.trim()}
              </p>
              <div className="flex gap-2 mt-4">
                <button
                  onClick={() => setQueRenZhong(false)}
                  className="flex-1 font-mono text-xs tracking-widest py-2 border border-[var(--xian-line)] text-[var(--xian-primary)]/80 hover:bg-[var(--xian-primary)]/5 transition-colors"
                >
                  再想想
                </button>
                <button
                  onClick={faBu}
                  disabled={tiJiaoZhong}
                  className="flex-1 font-mono text-xs tracking-widest py-2 border border-[var(--xian-gold)] text-[var(--xian-gold)] hover:bg-[var(--xian-gold)]/10 transition-colors disabled:opacity-50"
                >
                  {tiJiaoZhong ? "降下中……" : "确认降下"}
                </button>
              </div>
            </GuCard>
          </div>
        </div>
      )}

      <DiBuDaoHang />
    </main>
  );
}
