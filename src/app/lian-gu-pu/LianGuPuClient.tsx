"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import WarningBanner from "@/components/WarningBanner";
import GuCard from "@/components/GuCard";
import DiBuDaoHang from "@/components/DiBuDaoHang";
import SouSuoLan, { TIAN_DAO_MANG_MANG_WU_JIE_GUO } from "@/components/SouSuoLan";
import { guChongList, materialsList } from "@/data/mock";
import { guChongLuJing } from "@/constants/wanGuFenLei";
import { useAuthStore } from "@/store/authStore";
import { useXiuShiStore } from "@/store/useXiuShiStore";
import type { CaiLiao, GuChong } from "@/types";
import {
  LIAN_GU_LU_XIAN,
  LU_XIAN_FU_GAI_SHU,
  LU_XIAN_SHU,
  caiLiaoWeiYang,
  chaZhaoCaiLiao,
  chaZhaoGu,
  fanChaMuBiao,
  fanChaYuan,
  guShiWuCaiLiao,
  jiSuanQueShu,
  tuiYanLianGuFangDaiJia,
  zhaoGu,
  type LianGuLuXian,
} from "@/lib/lianGuFanCha";

/**
 * 炼蛊谱 · 反查器
 *
 * 三个方向共用一套数据：
 *   由目标查炼法（我缺哪几只蛊）、由手上的蛊查去向、由材料查喂养与用途。
 * 只展示图鉴里已录入的路线，没录入就明说「暂无」，不拿推演结果充数。
 */

const CHANG_YONG_CHA_XUN = ["月光蛊", "小光蛊", "月芒蛊", "月光石"];

/** 路线行：源蛊 → 目标；未得此方时只露目标，源蛊与配比一概隐去 */
function LuXianHang({
  lu,
  yiZhi,
  chiYouMing,
  isLoggedIn,
  onTuiYan,
}: {
  lu: LianGuLuXian;
  yiZhi: boolean;
  chiYouMing: Map<string, number>;
  isLoggedIn: boolean;
  onTuiYan: (id: string) => void;
}) {
  const queShu = isLoggedIn && yiZhi ? jiSuanQueShu(lu, chiYouMing) : [];
  const keLian = isLoggedIn && yiZhi && queShu.length === 0;
  const fengXianSe =
    lu.fengXian === "低"
      ? "var(--xian-primary)"
      : lu.fengXian === "中"
        ? "var(--xian-gold)"
        : "var(--xian-danger)";
  const daiJia = tuiYanLianGuFangDaiJia(lu);

  if (!yiZhi) {
    return (
      <div
        className="border border-[var(--xian-line)] bg-[var(--xian-base)]/40 px-3 py-2.5"
        style={{
          clipPath:
            "polygon(6px 0, 100% 0, 100% calc(100% - 6px), calc(100% - 6px) 100%, 0 100%, 0 6px)",
        }}
      >
        <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
          <span className="font-mono text-[11px] text-[var(--xian-muted)]">？ ？ ？</span>
          <span className="font-mono text-[11px] text-[var(--xian-gold)] mx-1">→</span>
          <span className="title-serif text-sm text-[var(--xian-gold)]">
            {lu.muBiaoMing}
          </span>
          <span className="font-mono text-[9px] px-1.5 py-px border border-[var(--xian-line)] text-[var(--xian-muted)] ml-auto">
            未得此方
          </span>
        </div>
        <div className="mt-1.5 flex flex-wrap items-center gap-2">
          <span className="font-mono text-[9px] px-1.5 py-px border border-[var(--xian-line)] text-[var(--xian-muted)]">
            {lu.leiXing}
          </span>
          <span
            className="font-mono text-[9px] px-1.5 py-px border"
            style={{ borderColor: fengXianSe, color: fengXianSe }}
          >
            风险·{lu.fengXian}
          </span>
          <span className="font-mono text-[9px] text-[var(--xian-muted)]/70">
            蛊方隐去
          </span>
          <button
            type="button"
            onClick={() => onTuiYan(lu.id)}
            disabled={!isLoggedIn}
            className="ml-auto font-mono text-[9px] px-2 py-0.5 border border-[var(--xian-gold)]/60 text-[var(--xian-gold)] transition-colors hover:bg-[var(--xian-gold)]/10 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {isLoggedIn
              ? `推演此方 · ${daiJia.shuLiang} ${daiJia.huoBi}`
              : "登录后推演"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className="border border-[var(--xian-line)] bg-[var(--xian-base)]/40 px-3 py-2.5"
      style={{
        clipPath:
          "polygon(6px 0, 100% 0, 100% calc(100% - 6px), calc(100% - 6px) 100%, 0 100%, 0 6px)",
      }}
    >
      <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
        {lu.yuan.map((yuan, i) => (
          <span key={`${yuan.mingCheng}-${i}`} className="flex items-center gap-1">
            {i > 0 && (
              <span className="font-mono text-[10px] text-[var(--xian-muted)]">+</span>
            )}
            {yuan.gu ? (
              <Link
                href={guChongLuJing(yuan.gu.id)}
                className="font-mono text-[11px] text-[var(--xian-primary)] hover:text-[var(--xian-gold)] transition-colors"
              >
                {yuan.mingCheng}
              </Link>
            ) : (
              <span className="font-mono text-[11px] text-[var(--xian-muted)]">
                {yuan.mingCheng}（未录入）
              </span>
            )}
            {yuan.shuLiang > 1 && (
              <span className="font-mono text-[10px] text-[var(--xian-muted)]">
                ×{yuan.shuLiang}
              </span>
            )}
          </span>
        ))}
        <span className="font-mono text-[11px] text-[var(--xian-gold)] mx-1">→</span>
        {lu.muBiao ? (
          <Link
            href={guChongLuJing(lu.muBiao.id)}
            className="title-serif text-sm text-[var(--xian-gold)] hover:underline"
          >
            {lu.muBiaoMing}
          </Link>
        ) : (
          <span className="title-serif text-sm text-[var(--xian-gold)]">
            {lu.muBiaoMing}（未录入）
          </span>
        )}
      </div>

      <div className="mt-1.5 flex flex-wrap items-center gap-2">
        <span className="font-mono text-[9px] px-1.5 py-px border border-[var(--xian-line)] text-[var(--xian-muted)]">
          {lu.leiXing}
        </span>
        <span
          className="font-mono text-[9px] px-1.5 py-px border"
          style={{ borderColor: fengXianSe, color: fengXianSe }}
        >
          风险·{lu.fengXian}
        </span>
        <span className="font-mono text-[9px] text-[var(--xian-muted)]/70">
          {lu.chuChu}
        </span>
        {isLoggedIn ? (
          <span
            className="font-mono text-[9px] ml-auto"
            style={{
              color: keLian ? "var(--xian-primary)" : "var(--xian-danger)",
            }}
          >
            {keLian ? "蛊材已齐" : `缺：${queShu.join("、")}`}
          </span>
        ) : (
          <span className="font-mono text-[9px] text-[var(--xian-muted)]/60 ml-auto">
            登录后可核对空窍
          </span>
        )}
      </div>
    </div>
  );
}

/** 蛊虫结果卡 */
function GuJieGuoCard({
  gu,
  yiZhiSet,
  chiYouMing,
  isLoggedIn,
  onTuiYan,
}: {
  gu: GuChong;
  yiZhiSet: Set<string>;
  chiYouMing: Map<string, number>;
  isLoggedIn: boolean;
  onTuiYan: (id: string) => void;
}) {
  const lianFa = fanChaMuBiao(gu.mingCheng);
  const quXiang = fanChaYuan(gu.mingCheng);
  const shiWuCaiLiao = guShiWuCaiLiao(gu);
  const se = gu.shiXianGu ? "var(--xian-gold)" : "var(--xian-primary)";

  return (
    <GuCard variant={gu.shiXianGu ? "gold" : "default"} className="p-4">
      <div className="flex items-start justify-between gap-2 mb-3">
        <div>
          <Link
            href={guChongLuJing(gu.id)}
            className="title-serif text-lg tracking-wider hover:underline"
            style={{ color: se }}
          >
            {gu.mingCheng}
          </Link>
          <div className="mt-1 font-mono text-[10px] text-[var(--xian-muted)]">
            {gu.zhuanShu}转 · {gu.liuPai} · {gu.leiXing}
          </div>
        </div>
        <span className="font-mono text-[9px] px-1.5 py-0.5 border border-[var(--xian-line)] text-[var(--xian-muted)] flex-shrink-0">
          食物：{gu.shiWu}
        </span>
      </div>

      <div className="mb-3">
        <div className="font-mono text-[10px] tracking-wider text-[var(--xian-muted)] mb-1.5">
          ◇ 炼 法
        </div>
        {lianFa.length > 0 ? (
          <div className="space-y-1.5">
            {lianFa.map((lu, i) => (
              <LuXianHang
                key={`${lu.muBiaoMing}-${i}`}
                lu={lu}
                yiZhi={yiZhiSet.has(lu.id)}
                chiYouMing={chiYouMing}
                isLoggedIn={isLoggedIn}
                onTuiYan={onTuiYan}
              />
            ))}
          </div>
        ) : (
          <p className="font-mono text-[10px] text-[var(--xian-muted)]/70 leading-relaxed">
            暂无已录入炼法。原著或有它途，待逐章校订后补入。
          </p>
        )}
      </div>

      {quXiang.length > 0 && (
        <div className="mb-3">
          <div className="font-mono text-[10px] tracking-wider text-[var(--xian-muted)] mb-1.5">
            ◇ 可 作 源 蛊
          </div>
          <div className="space-y-1.5">
            {quXiang.map((lu, i) => (
              <LuXianHang
                key={`qu-${lu.muBiaoMing}-${i}`}
                lu={lu}
                yiZhi={yiZhiSet.has(lu.id)}
                chiYouMing={chiYouMing}
                isLoggedIn={isLoggedIn}
                onTuiYan={onTuiYan}
              />
            ))}
          </div>
        </div>
      )}

      {shiWuCaiLiao.length > 0 && (
        <div className="pt-2 border-t border-[var(--xian-line)]/50">
          <div className="font-mono text-[10px] tracking-wider text-[var(--xian-muted)] mb-1.5">
            ◇ 可 食 材 料
          </div>
          <div className="flex flex-wrap gap-1.5">
            {shiWuCaiLiao.map((cai) => (
              <span
                key={cai.id}
                className="border border-[var(--xian-line)] px-2 py-0.5 font-mono text-[10px] text-[var(--xian-primary)]/80"
              >
                {cai.name} · {cai.rank}转{cai.type}
              </span>
            ))}
          </div>
        </div>
      )}
    </GuCard>
  );
}

/** 材料结果卡 */
function CaiLiaoJieGuoCard({ cai }: { cai: CaiLiao }) {
  const keWeiYang = caiLiaoWeiYang(cai);

  return (
    <GuCard className="p-4">
      <div className="flex items-start justify-between gap-2 mb-3">
        <div>
          <h3 className="title-serif text-lg text-[var(--xian-primary)] tracking-wider">
            {cai.name}
          </h3>
          <div className="mt-1 font-mono text-[10px] text-[var(--xian-muted)]">
            {cai.rank}转 · {cai.type}
          </div>
        </div>
        <div className="flex flex-wrap gap-1 justify-end">
          {cai.usage.map((yongTu) => (
            <span
              key={yongTu}
              className="font-mono text-[9px] px-1.5 py-0.5 border border-[var(--xian-line)] text-[var(--xian-muted)]"
            >
              {yongTu}
            </span>
          ))}
        </div>
      </div>

      <p className="font-mono text-[11px] leading-relaxed text-[var(--xian-primary)]/75 mb-3">
        {cai.description}
      </p>

      <div className="pt-2 border-t border-[var(--xian-line)]/50">
        <div className="font-mono text-[10px] tracking-wider text-[var(--xian-muted)] mb-1.5">
          ◇ 可 喂 养
        </div>
        {keWeiYang.length > 0 ? (
          <div className="flex flex-wrap gap-1.5">
            {keWeiYang.map((gu) => (
              <Link
                key={gu.id}
                href={guChongLuJing(gu.id)}
                className="border border-[var(--xian-line)] px-2 py-0.5 font-mono text-[10px] text-[var(--xian-primary)]/80 transition-colors hover:border-[var(--xian-gold)] hover:text-[var(--xian-gold)]"
              >
                {gu.mingCheng}
              </Link>
            ))}
          </div>
        ) : (
          <p className="font-mono text-[10px] text-[var(--xian-muted)]/70">
            图鉴未录入以它为食的蛊虫。
          </p>
        )}
      </div>
    </GuCard>
  );
}

export default function LianGuPuClient() {
  const [souSuoCi, setSouSuoCi] = useState("");
  const [tiShi, setTiShi] = useState("");

  const isLoggedIn = useAuthStore((s) => s.isLoggedIn);
  const kongQiaoFanGu = useXiuShiStore((s) => s.xiuShi.kongQiaoFanGu);
  const xianQiaoXianGu = useXiuShiStore((s) => s.xiuShi.xianQiaoXianGu);
  const yiZhiLianGuFang = useXiuShiStore((s) => s.xiuShi.yiZhiLianGuFang);
  const tuiYanLianGuFang = useXiuShiStore((s) => s.tuiYanLianGuFang);

  const yiZhiSet = useMemo(
    () => new Set(yiZhiLianGuFang ?? []),
    [yiZhiLianGuFang],
  );

  const chuTuiYan = (luId: string) => {
    const jieGuo = tuiYanLianGuFang(luId);
    setTiShi(jieGuo.msg);
  };

  // 存活蛊虫按名称计数，用于核对缺口
  const chiYouMing = useMemo(() => {
    const jiShu = new Map<string, number>();
    for (const gu of [...kongQiaoFanGu, ...xianQiaoXianGu]) {
      if (gu.zhuangTai === "陨落") continue;
      // 配方按名称记载，持有记录只存 ID，需回图鉴取名称
      const ming = zhaoGu(gu.guChongId)?.mingCheng ?? gu.guChongId;
      jiShu.set(ming, (jiShu.get(ming) ?? 0) + 1);
    }
    return jiShu;
  }, [kongQiaoFanGu, xianQiaoXianGu]);

  const keLianLuXian = useMemo(() => {
    if (!isLoggedIn) return [];
    return LIAN_GU_LU_XIAN.filter(
      (lu) =>
        yiZhiSet.has(lu.id) && jiSuanQueShu(lu, chiYouMing).length === 0,
    );
  }, [isLoggedIn, chiYouMing, yiZhiSet]);

  const piPeiGu = useMemo(() => chaZhaoGu(souSuoCi), [souSuoCi]);
  const piPeiCaiLiao = useMemo(() => chaZhaoCaiLiao(souSuoCi), [souSuoCi]);

  const zhengZaiSouSuo = souSuoCi.trim().length > 0;
  const wuJieGuo =
    zhengZaiSouSuo && piPeiGu.length === 0 && piPeiCaiLiao.length === 0;

  return (
    <div className="min-h-screen flex flex-col bg-[var(--xian-base)] pb-20">
      <WarningBanner variant="green" />

      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
        className="px-4 py-3 border-b border-[var(--xian-line)]"
      >
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <Link
            href="/wan-gu-tu-lu"
            className="font-mono text-sm text-[var(--xian-muted)] hover:text-[var(--xian-primary)] transition-colors"
          >
            ◀ 图录
          </Link>
          <h1 className="title-serif text-xl text-[var(--xian-gold)] tracking-widest">
            炼 蛊 谱
          </h1>
          <div className="w-12" />
        </div>
      </motion.div>

      <div className="flex-1 px-4 py-4 max-w-2xl mx-auto w-full space-y-4">
        <GuCard className="p-4">
          <p className="font-mono text-[11px] text-[var(--xian-primary)]/80 leading-relaxed">
            炼蛊方乃蛊师秘传，杀招亦是心血所系。未得者只闻其名，不见蛊方：
            杀招可耗资推演，或破传承真传而得；炼蛊方眼下须在此推演。
          </p>
          <p className="mt-2 font-mono text-[10px] text-[var(--xian-primary)]/60 leading-relaxed">
            蛊材喂养之属不涉秘传，仍可自由反查；已得之方则显示完整源蛊与配比。
          </p>
          <p className="mt-2 font-mono text-[10px] text-[var(--xian-muted)]/70 leading-relaxed">
            已收录配方 {LU_XIAN_SHU} 条，覆盖 {LU_XIAN_FU_GAI_SHU} 只蛊虫 · 已得{" "}
            {yiZhiSet.size} 条 · 推演耗资为游戏化补全
          </p>
        </GuCard>

        <SouSuoLan
          value={souSuoCi}
          onChange={setSouSuoCi}
          placeholder="输入蛊虫或材料名称，如：月光蛊 / 月光石…"
        />

        {tiShi && (
          <p className="font-mono text-[10px] text-[var(--xian-gold)]/90 px-1">
            {tiShi}
          </p>
        )}

        {!zhengZaiSouSuo && (
          <>
            <div>
              <div className="font-mono text-[10px] tracking-wider text-[var(--xian-muted)] mb-2">
                ◇ 常 用 查 询
              </div>
              <div className="flex flex-wrap gap-2">
                {CHANG_YONG_CHA_XUN.map((ming) => (
                  <button
                    key={ming}
                    onClick={() => setSouSuoCi(ming)}
                    className="border border-[var(--xian-line)] px-2.5 py-1 font-mono text-[10px] text-[var(--xian-primary)]/80 transition-colors hover:border-[var(--xian-gold)] hover:text-[var(--xian-gold)]"
                  >
                    {ming}
                  </button>
                ))}
              </div>
            </div>

            {isLoggedIn && (
              <GuCard variant="gold" className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-[var(--xian-gold)]">◈</span>
                  <h2 className="title-serif text-sm tracking-wider text-[var(--xian-gold)]">
                    我的空窍可炼
                  </h2>
                </div>
                {keLianLuXian.length > 0 ? (
                  <div className="space-y-1.5">
                    {keLianLuXian.map((lu, i) => (
                      <LuXianHang
                        key={`ke-${lu.muBiaoMing}-${i}`}
                        lu={lu}
                        yiZhi
                        chiYouMing={chiYouMing}
                        isLoggedIn={isLoggedIn}
                        onTuiYan={chuTuiYan}
                      />
                    ))}
                  </div>
                ) : (
                  <p className="font-mono text-[10px] text-[var(--xian-muted)]/70 leading-relaxed">
                    空窍之中暂无蛊材齐备的已得配方。未得之方需先推演，蛊材可去图鉴寻蛊，或到宝黄天购置。
                  </p>
                )}
              </GuCard>
            )}

            <div>
              <div className="font-mono text-[10px] tracking-wider text-[var(--xian-muted)] mb-2">
                ◇ 全 部 配 方 · 未 得 者 蛊 方 隐 去
              </div>
              {LIAN_GU_LU_XIAN.length > 0 ? (
                <div className="space-y-1.5">
                  {LIAN_GU_LU_XIAN.map((lu, i) => (
                    <LuXianHang
                      key={`all-${lu.muBiaoMing}-${i}`}
                      lu={lu}
                      yiZhi={yiZhiSet.has(lu.id)}
                      chiYouMing={chiYouMing}
                      isLoggedIn={isLoggedIn}
                      onTuiYan={chuTuiYan}
                    />
                  ))}
                </div>
              ) : (
                <p className="font-mono text-[10px] text-[var(--xian-muted)]/70">
                  暂无已录入配方。
                </p>
              )}
            </div>

            <div className="pt-1 text-center">
              <Link
                href="/sheng-lian"
                className="font-mono text-[11px] text-[var(--xian-gold)] hover:underline"
              >
                携蛊材前往升炼台开炉 →
              </Link>
            </div>
          </>
        )}

        {zhengZaiSouSuo && (
          <div className="space-y-4">
            {piPeiGu.length > 0 && (
              <div>
                <div className="font-mono text-[10px] tracking-wider text-[var(--xian-muted)] mb-2">
                  ◇ 蛊 虫 · {piPeiGu.length} 条
                </div>
                <div className="space-y-3">
                  {piPeiGu.slice(0, 6).map((gu) => (
                    <GuJieGuoCard
                      key={gu.id}
                      gu={gu}
                      yiZhiSet={yiZhiSet}
                      chiYouMing={chiYouMing}
                      isLoggedIn={isLoggedIn}
                      onTuiYan={chuTuiYan}
                    />
                  ))}
                </div>
              </div>
            )}

            {piPeiCaiLiao.length > 0 && (
              <div>
                <div className="font-mono text-[10px] tracking-wider text-[var(--xian-muted)] mb-2">
                  ◇ 材 料 · {piPeiCaiLiao.length} 条
                </div>
                <div className="space-y-3">
                  {piPeiCaiLiao.map((cai) => (
                    <CaiLiaoJieGuoCard key={cai.id} cai={cai} />
                  ))}
                </div>
              </div>
            )}

            {wuJieGuo && (
              <GuCard className="p-8 text-center">
                <p className="font-mono text-sm text-[var(--xian-muted)] tracking-wider">
                  {TIAN_DAO_MANG_MANG_WU_JIE_GUO}
                </p>
                <p className="mt-2 font-mono text-[10px] text-[var(--xian-muted)]/60">
                  在录蛊虫 {guChongList.length} 只、材料 {materialsList.length} 种，可换个名称再试
                </p>
              </GuCard>
            )}
          </div>
        )}
      </div>

      <DiBuDaoHang />
    </div>
  );
}
