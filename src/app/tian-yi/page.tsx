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
  fengJinShu: number;
  jinRiHuoYue: number;
  zuoRiHuoYue: number;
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

interface QuShiDian {
  riQi: string;
  renShu: number;
}

interface XianJi {
  daoHao: string;
  createdAt: string;
  zuiHouHuoYue: string | null;
  laiYuan: string | null;
  qianYiShiJian: string | null;
  fengJin: boolean;
  fengJinYuanYin: string | null;
  fengJinShiJian: string | null;
  shiTianYi: boolean;
}

const MEI_YE = 20;

/**
 * 天意台：日活统计、仙籍封禁、公告发布
 * 权限由服务端 /api/tian-yi/* 校验，本页仅做展示与入口控制。
 */
export default function TianYiPage() {
  const shiGuanLiYuan = useAuthStore((s) => s.shiGuanLiYuan);
  const quanXian = useAuthStore((s) => s.quanXian);
  const moShi = useAuthStore((s) => s.moShi);
  const huiFuZhuangTai = useAuthStore((s) => s.huiFuZhuangTai);
  const daoHao = useAuthStore((s) => s.currentDaoHao);

  const [tongJi, setTongJi] = useState<TongJi | null>(null);
  const [quShi, setQuShi] = useState<QuShiDian[]>([]);
  const [gongGao, setGongGao] = useState<GongGao[]>([]);
  const [zuiJin, setZuiJin] = useState<ZuiJinXianJi[]>([]);
  const [jiaZai, setJiaZai] = useState(false);
  const [cuoWu, setCuoWu] = useState<string | null>(null);

  const [guanJianCi, setGuanJianCi] = useState("");
  const [xianJiLieBiao, setXianJiLieBiao] = useState<XianJi[]>([]);
  const [xianJiZongShu, setXianJiZongShu] = useState(0);
  const [xianJiYe, setXianJiYe] = useState(1);
  const [xianJiYeShu, setXianJiYeShu] = useState(1);
  const [xianJiJiaZai, setXianJiJiaZai] = useState(false);
  const [xianJiCuoWu, setXianJiCuoWu] = useState<string | null>(null);

  const [chuZhi, setChuZhi] = useState<{ daoHao: string; fengJin: boolean } | null>(null);
  const [fengJinYuanYin, setFengJinYuanYin] = useState("");
  const [chuZhiZhong, setChuZhiZhong] = useState(false);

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
      const tjShuJu = (await tj.json()) as {
        tongJi?: TongJi;
        qiRiQuShi?: QuShiDian[];
        zuiJinXianJi?: ZuiJinXianJi[];
      };
      const ggShuJu = (await gg.json()) as { gongGao?: GongGao[] };
      setTongJi(tjShuJu.tongJi ?? null);
      setQuShi(tjShuJu.qiRiQuShi ?? []);
      setZuiJin(tjShuJu.zuiJinXianJi ?? []);
      setGongGao(ggShuJu.gongGao ?? []);
    } catch {
      setCuoWu("仙网不通，天意台暂不可达。");
    } finally {
      setJiaZai(false);
    }
  }, []);

  const zaiRuXianJi = useCallback(async (kw: string, page: number) => {
    setXianJiJiaZai(true);
    setXianJiCuoWu(null);
    try {
      const q = new URLSearchParams();
      if (kw.trim()) q.set("keyword", kw.trim());
      q.set("page", String(page));
      const r = await fetch(`/api/tian-yi/yong-hu?${q.toString()}`, { cache: "no-store" });
      if (!r.ok) {
        setXianJiCuoWu("仙籍名录读取失败。");
        return;
      }
      const j = (await r.json()) as {
        lieBiao?: XianJi[];
        zongShu?: number;
        yeMa?: number;
        yeShu?: number;
      };
      setXianJiLieBiao(j.lieBiao ?? []);
      setXianJiZongShu(j.zongShu ?? 0);
      setXianJiYe(j.yeMa ?? page);
      setXianJiYeShu(j.yeShu ?? 1);
    } catch {
      setXianJiCuoWu("仙网不通，仙籍名录暂不可达。");
    } finally {
      setXianJiJiaZai(false);
    }
  }, []);

  useEffect(() => {
    // 异步转出，避免在 effect 体内同步 setState 触发级联渲染
    if (shiGuanLiYuan) {
      void Promise.resolve().then(zaiRu);
      void Promise.resolve().then(() => zaiRuXianJi("", 1));
    }
  }, [shiGuanLiYuan, zaiRu, zaiRuXianJi]);

  const chaZhao = () => {
    void zaiRuXianJi(guanJianCi, 1);
  };

  const zhuanYe = (muBiao: number) => {
    if (muBiao < 1 || muBiao > xianJiYeShu || muBiao === xianJiYe) return;
    void zaiRuXianJi(guanJianCi, muBiao);
  };

  const kaiChuZhi = (x: XianJi) => {
    setChuZhi({ daoHao: x.daoHao, fengJin: !x.fengJin });
    setFengJinYuanYin("");
  };

  const queRenChuZhi = async () => {
    if (!chuZhi || chuZhiZhong) return;
    if (chuZhi.fengJin && fengJinYuanYin.trim().length < 2) {
      return;
    }
    setChuZhiZhong(true);
    try {
      const r = await fetch("/api/tian-yi/yong-hu", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          daoHao: chuZhi.daoHao,
          fengJin: chuZhi.fengJin,
          yuanYin: chuZhi.fengJin ? fengJinYuanYin : undefined,
        }),
      });
      const j = (await r.json().catch(() => ({}))) as { error?: string };
      if (!r.ok) {
        setXianJiCuoWu(j.error ?? "处置失败。");
        return;
      }
      setXianJiLieBiao((qian) =>
        qian.map((x) =>
          x.daoHao === chuZhi.daoHao
            ? {
                ...x,
                fengJin: chuZhi.fengJin,
                fengJinYuanYin: chuZhi.fengJin ? fengJinYuanYin.trim() : null,
                fengJinShiJian: chuZhi.fengJin ? new Date().toISOString() : null,
              }
            : x
        )
      );
      setChuZhi(null);
      void zaiRu();
    } catch {
      setXianJiCuoWu("仙网不通，处置未生效。");
    } finally {
      setChuZhiZhong(false);
    }
  };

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
      void zaiRu();
    } catch {
      setTiShi("仙网不通，天意未能降下。");
    } finally {
      setTiJiaoZhong(false);
    }
  };

  const riQi = (s: string | null) => {
    if (!s) return "—";
    const d = new Date(s);
    return Number.isNaN(d.getTime())
      ? s
      : d.toLocaleString("zh-CN", { hour12: false, month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" });
  };

  const quShiZuiGao = Math.max(1, ...quShi.map((x) => x.renShu));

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

        {/* 日活 */}
        <GuCard variant="gold" glow className="p-4">
          <p className="font-mono text-[10px] text-[var(--xian-gold)] tracking-[0.25em] mb-3">
            日 活 之 数
          </p>
          <div className="grid grid-cols-2 gap-3 mb-4">
            <div className="border border-[var(--xian-gold)]/40 bg-[var(--xian-base)] p-3">
              <p className="font-mono text-[10px] text-[var(--xian-muted)] tracking-wider">
                今日日活
              </p>
              <p className="font-mono text-2xl text-[var(--xian-gold)] mt-1">
                {tongJi?.jinRiHuoYue ?? 0}
              </p>
            </div>
            <div className="border border-[var(--xian-line)] bg-[var(--xian-base)] p-3">
              <p className="font-mono text-[10px] text-[var(--xian-muted)] tracking-wider">
                昨日日活
              </p>
              <p className="font-mono text-2xl text-[var(--xian-primary)] mt-1">
                {tongJi?.zuoRiHuoYue ?? 0}
              </p>
            </div>
          </div>
          <div className="flex items-end justify-between gap-1.5 h-24">
            {quShi.map((d) => (
              <div key={d.riQi} className="flex-1 flex flex-col items-center gap-1">
                <span className="font-mono text-[9px] text-[var(--xian-gold)]/80">{d.renShu}</span>
                <div
                  className="w-full bg-[var(--xian-gold)]/60"
                  style={{ height: `${Math.max(4, (d.renShu / quShiZuiGao) * 64)}px` }}
                />
                <span className="font-mono text-[9px] text-[var(--xian-muted)]">
                  {d.riQi.slice(5)}
                </span>
              </div>
            ))}
          </div>
        </GuCard>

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
                { name: "封禁仙籍", zhi: tongJi?.fengJinShu ?? 0 },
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

        {/* 仙籍管理 */}
        <GuCard variant="gold" className="p-4">
          <p className="font-mono text-[10px] text-[var(--xian-gold)] tracking-[0.25em] mb-2">
            仙 籍 管 理
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              chaZhao();
            }}
            className="flex gap-2 mb-3"
          >
            <input
              value={guanJianCi}
              onChange={(e) => setGuanJianCi(e.target.value)}
              placeholder="按道号检索"
              className="flex-1 bg-[var(--xian-base)] border border-[var(--xian-line)] focus:border-[var(--xian-gold)] outline-none px-2.5 py-1.5 font-mono text-xs text-[var(--xian-primary)] placeholder:text-[var(--xian-muted)]/60"
            />
            <button
              type="submit"
              className="font-mono text-xs tracking-widest px-3 py-1.5 border border-[var(--xian-gold)] text-[var(--xian-gold)] hover:bg-[var(--xian-gold)]/10 transition-colors"
            >
              检索
            </button>
          </form>

          {xianJiCuoWu && (
            <p className="font-mono text-[11px] text-[var(--xian-danger)] mb-2">{xianJiCuoWu}</p>
          )}

          {xianJiJiaZai ? (
            <p className="font-mono text-xs text-[var(--xian-muted)]">查阅仙籍中……</p>
          ) : xianJiLieBiao.length === 0 ? (
            <p className="font-mono text-xs text-[var(--xian-muted)]">无匹配仙籍。</p>
          ) : (
            <ul className="space-y-2">
              {xianJiLieBiao.map((x) => (
                <li
                  key={x.daoHao}
                  className="border border-[var(--xian-line)] bg-[var(--xian-base)] p-2.5"
                >
                  <div className="flex items-center justify-between">
                    <div className="min-w-0">
                      <p className="font-mono text-xs text-[var(--xian-primary)] truncate">
                        {x.daoHao}
                        {x.shiTianYi && (
                          <span className="ml-2 text-[9px] text-[var(--xian-gold)] border border-[var(--xian-gold)]/50 px-1">
                            天意
                          </span>
                        )}
                        {x.fengJin && (
                          <span className="ml-2 text-[9px] text-[var(--xian-danger)] border border-[var(--xian-danger)]/50 px-1">
                            封禁
                          </span>
                        )}
                        <span className="ml-2 text-[9px] text-[var(--xian-muted)] border border-[var(--xian-line)] px-1">
                          {x.laiYuan === "BEN_DI_QIAN_YI"
                            ? "本机迁入"
                            : x.laiYuan === "ZI_ZHU_ZHU_CE"
                              ? "云端注册"
                              : "早期账号"}
                        </span>
                      </p>
                      <p className="font-mono text-[10px] text-[var(--xian-muted)] mt-1">
                        最近活跃 {riQi(x.zuiHouHuoYue)} · 入网 {riQi(x.createdAt)}
                        {x.qianYiShiJian && <> · 迁入 {riQi(x.qianYiShiJian)}</>}
                      </p>
                      {x.fengJin && x.fengJinYuanYin && (
                        <p className="font-mono text-[10px] text-[var(--xian-danger)]/80 mt-0.5">
                          原因：{x.fengJinYuanYin}
                        </p>
                      )}
                    </div>
                    <button
                      onClick={() => kaiChuZhi(x)}
                      disabled={x.shiTianYi}
                      className={`ml-2 shrink-0 font-mono text-[10px] tracking-widest px-2 py-1 border transition-colors disabled:opacity-30 ${
                        x.fengJin
                          ? "border-[var(--xian-gold)] text-[var(--xian-gold)] hover:bg-[var(--xian-gold)]/10"
                          : "border-[var(--xian-danger)] text-[var(--xian-danger)] hover:bg-[var(--xian-danger)]/10"
                      }`}
                    >
                      {x.fengJin ? "解封" : "封禁"}
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}

          <div className="flex items-center justify-between mt-3 font-mono text-[10px] text-[var(--xian-muted)]">
            <span>共 {xianJiZongShu} 籍 · 第 {xianJiYe}/{xianJiYeShu} 页</span>
            <div className="flex gap-2">
              <button
                onClick={() => zhuanYe(xianJiYe - 1)}
                disabled={xianJiYe <= 1}
                className="px-2 py-0.5 border border-[var(--xian-line)] hover:border-[var(--xian-gold)] disabled:opacity-30"
              >
                上一页
              </button>
              <button
                onClick={() => zhuanYe(xianJiYe + 1)}
                disabled={xianJiYe >= xianJiYeShu}
                className="px-2 py-0.5 border border-[var(--xian-line)] hover:border-[var(--xian-gold)] disabled:opacity-30"
              >
                下一页
              </button>
            </div>
          </div>
          <p className="font-mono text-[9px] text-[var(--xian-muted)] mt-2">
            每页 {MEI_YE} 条 · 天意之身不可处置
          </p>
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

      {/* 公告二次确认 */}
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

      {/* 封禁 / 解封确认 */}
      {chuZhi && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/80" onClick={() => setChuZhi(null)} />
          <div className="relative w-full max-w-sm">
            <GuCard variant="gold" glow className="p-5">
              <h2 className="title-serif text-lg text-[var(--xian-danger)] tracking-widest mb-2">
                {chuZhi.fengJin ? "降下天谴" : "撤销天谴"}
              </h2>
              <p className="font-mono text-xs text-[var(--xian-primary)]/80 leading-relaxed">
                {chuZhi.fengJin
                  ? `封禁「${chuZhi.daoHao}」后，其将无法登录，云端存档冻结。`
                  : `解封「${chuZhi.daoHao}」，其可重新接入仙网。`}
              </p>
              {chuZhi.fengJin && (
                <textarea
                  value={fengJinYuanYin}
                  onChange={(e) => setFengJinYuanYin(e.target.value)}
                  maxLength={100}
                  rows={2}
                  placeholder="封禁原因（至少 2 字，将展示给被封者）"
                  className="w-full mt-3 bg-[var(--xian-base)] border border-[var(--xian-line)] focus:border-[var(--xian-danger)] outline-none p-2 font-mono text-xs text-[var(--xian-primary)] placeholder:text-[var(--xian-muted)]/60 resize-none"
                />
              )}
              <div className="flex gap-2 mt-4">
                <button
                  onClick={() => setChuZhi(null)}
                  className="flex-1 font-mono text-xs tracking-widest py-2 border border-[var(--xian-line)] text-[var(--xian-primary)]/80 hover:bg-[var(--xian-primary)]/5 transition-colors"
                >
                  取消
                </button>
                <button
                  onClick={queRenChuZhi}
                  disabled={
                    chuZhiZhong || (chuZhi.fengJin && fengJinYuanYin.trim().length < 2)
                  }
                  className={`flex-1 font-mono text-xs tracking-widest py-2 border transition-colors disabled:opacity-40 ${
                    chuZhi.fengJin
                      ? "border-[var(--xian-danger)] text-[var(--xian-danger)] hover:bg-[var(--xian-danger)]/10"
                      : "border-[var(--xian-gold)] text-[var(--xian-gold)] hover:bg-[var(--xian-gold)]/10"
                  }`}
                >
                  {chuZhiZhong ? "处置中……" : chuZhi.fengJin ? "确认封禁" : "确认解封"}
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
