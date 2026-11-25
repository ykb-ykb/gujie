"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import WarningBanner from "@/components/WarningBanner";
import GuCard from "@/components/GuCard";
import DiBuDaoHang from "@/components/DiBuDaoHang";
import HeLianTree from "@/components/HeLianTree";
import { guChongList } from "@/data/mock";
import { quGuChongHuoQuTuJing, GU_HUO_QU_TUI_YAN_SHUO_MING } from "@/constants/guHuoQuTuJing";
import {
  guChongLuJing,
  guDeLiuPaiLuJing,
  shouGeLiuPai,
  zhuanShuLuJing,
  zhuanShuWenZi,
} from "@/constants/wanGuFenLei";
import { WEI_YANG_JING_GAO } from "@/types";
import { useXiuShiStore } from "@/store/useXiuShiStore";

/**
 * 蛊虫详情页
 * 展示单只蛊虫的完整信息，含合炼路线图
 * 严格遵循《蛊真人》原著设定与仙网中枢视觉规范
 */

// ========== 转数中文数字 ==========
const ZHUAN_SHU_CN = ["", "一", "二", "三", "四", "五", "六", "七", "八", "九", "十"];

// ========== 主页面 ==========
export default function GuChongDetailClient({
  guChongId,
}: {
  guChongId: string;
}) {
  const router = useRouter();
  const guChong = useMemo(
    () => guChongList.find((g) => g.id === guChongId),
    [guChongId]
  );

  const huoDeGuChong = useXiuShiStore((s) => s.huoDeGuChong);
  const kongQiaoFanGu = useXiuShiStore((s) => s.xiuShi.kongQiaoFanGu);
  const xianQiaoXianGu = useXiuShiStore((s) => s.xiuShi.xianQiaoXianGu);

  // 持有状态：空窍凡蛊 / 仙窍仙蛊
  const yiYongYou = useMemo(
    () =>
      Boolean(
        guChong &&
          [...kongQiaoFanGu, ...xianQiaoXianGu].some(
            (gu) => gu.guChongId === guChong.id
          )
      ),
    [guChong, kongQiaoFanGu, xianQiaoXianGu]
  );

  // 获取途径：原著向推演
  const huoQuTuJing = useMemo(
    () => (guChong ? quGuChongHuoQuTuJing(guChong) : []),
    [guChong]
  );

  // 同类蛊虫：同流派 / 同转数，给读者与爬虫都留一条横向路径
  const tongPaiGuChong = useMemo(() => {
    if (!guChong) return [];
    const pai = shouGeLiuPai(guChong);
    return guChongList
      .filter(
        (gu) => gu.id !== guChong.id && gu.liuPai.split("、").includes(pai)
      )
      .slice(0, 6);
  }, [guChong]);

  const tongZhuanGuChong = useMemo(() => {
    if (!guChong) return [];
    return guChongList
      .filter(
        (gu) =>
          guChong.zhuanShu > 0 &&
          gu.id !== guChong.id &&
          gu.zhuanShu === guChong.zhuanShu &&
          !tongPaiGuChong.some((tongPai) => tongPai.id === gu.id)
      )
      .slice(0, 6);
  }, [guChong, tongPaiGuChong]);

  // 仙蛊唯一 · 天机登记
  const [chiYouZhe, setChiYouZhe] = useState<string | null>(null);
  const [shiBenRen, setShiBenRen] = useState(false);
  const [tianJiZhuangTai, setTianJiZhuangTai] = useState<"chaXun" | "keYong" | "weiTong">(
    "chaXun"
  );
  const [tiShi, setTiShi] = useState("");
  const [tiJiaoZhong, setTiJiaoZhong] = useState(false);

  useEffect(() => {
    if (!guChong || !guChong.shiXianGu || !guChong.weiYiXing) return;
    let quXiao = false;
    fetch(`/api/xian-gu/chi-you?guChongId=${encodeURIComponent(guChong.id)}`)
      .then(async (r) => {
        if (quXiao) return;
        if (r.status === 503) {
          setTianJiZhuangTai("weiTong");
          return;
        }
        const j = await r.json().catch(() => ({}));
        setChiYouZhe(j?.chiYouZhe ?? null);
        setShiBenRen(Boolean(j?.shiBenRen));
        setTianJiZhuangTai("keYong");
      })
      .catch(() => {
        if (!quXiao) setTianJiZhuangTai("weiTong");
      });
    return () => {
      quXiao = true;
    };
  }, [guChong]);

  const renLingXianGu = async () => {
    if (!guChong) return;
    setTiJiaoZhong(true);
    setTiShi("");
    try {
      const r = await fetch("/api/xian-gu/chi-you", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ guChongId: guChong.id }),
      });
      const j = await r.json().catch(() => ({}));
      if (r.ok) {
        const jieGuo = huoDeGuChong(guChong.id);
        setChiYouZhe(j?.daoHao ?? null);
        setShiBenRen(true);
        setTiShi(jieGuo.ok ? "结缘成功，仙蛊已归入仙窍。" : "天机已登记，请到仙窍查看。");
      } else if (r.status === 503) {
        const jieGuo = huoDeGuChong(guChong.id);
        setTianJiZhuangTai("weiTong");
        setTiShi(jieGuo.msg);
      } else {
        setTiShi(j?.error ?? "认领失败。");
      }
    } catch {
      setTiShi("仙网紊乱，认领未成。");
    } finally {
      setTiJiaoZhong(false);
    }
  };

  // 蛊虫不存在
  if (!guChong) {
    return (
      <div className="min-h-screen flex flex-col bg-[var(--xian-base)] pb-20">
        <WarningBanner variant="blood" />
        <div className="flex-1 flex flex-col items-center justify-center px-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3 }}
            className="text-center"
          >
            <div className="text-4xl text-[var(--xian-danger)] mb-4">⚠</div>
            <p className="font-mono text-sm text-[var(--xian-danger)] mb-4">
              蛊虫不存在或已陨落
            </p>
            <button
              onClick={() => router.back()}
              className="font-mono text-xs text-[var(--xian-primary)] border border-[var(--xian-primary)] px-4 py-2 clip-card hover:bg-[var(--xian-primary)]/10 transition-colors"
            >
              返回图鉴
            </button>
          </motion.div>
        </div>
        <DiBuDaoHang />
      </div>
    );
  }

  // 主题色：仙蛊金色，凡蛊幽绿
  const isXianGu = guChong.shiXianGu;
  const primaryColor = isXianGu ? "var(--xian-gold)" : "var(--xian-primary)";
  const cardVariant = isXianGu ? "gold" : "default";
  const cardGlow = isXianGu;

  // 转数中文（0 转表示原著未明示）
  const zhuanShuStr =
    guChong.zhuanShu === 0
      ? "未考"
      : ZHUAN_SHU_CN[guChong.zhuanShu] || String(guChong.zhuanShu);
  const zhuanJi = isXianGu ? "仙蛊" : "凡蛊";

  // 是否有合炼路线
  const hasHeLianLuXian =
    guChong.heLianLuXian && guChong.heLianLuXian.length > 0;

  const liuPaiFenLeiLuJing = guDeLiuPaiLuJing(guChong);

  return (
    <div className="min-h-screen flex flex-col bg-[var(--xian-base)] pb-20">
      {/* 1. 顶部滚动警告横幅 */}
      <WarningBanner variant={isXianGu ? "gold" : "green"} />

      {/* 2. 面包屑：图录 / 转数 / 流派 / 本蛊 */}
      <motion.nav
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.1 }}
        className="flex flex-wrap items-center gap-1.5 px-4 py-3 border-b border-[var(--xian-line)] font-mono text-[10px] text-[var(--xian-muted)]"
      >
        <Link href="/wan-gu-tu-lu" className="hover:text-[var(--xian-gold)]">
          万蛊图录
        </Link>
        <span>/</span>
        {guChong.zhuanShu > 0 ? (
          <Link
            href={zhuanShuLuJing(guChong.zhuanShu)}
            className="hover:text-[var(--xian-gold)]"
          >
            {zhuanShuStr}转
          </Link>
        ) : (
          <span>转数未考</span>
        )}
        <span>/</span>
        {liuPaiFenLeiLuJing && (
          <>
            <Link
              href={liuPaiFenLeiLuJing}
              className="hover:text-[var(--xian-gold)]"
            >
              {shouGeLiuPai(guChong)}
            </Link>
            <span>/</span>
          </>
        )}
        <span className="truncate" style={{ color: primaryColor }}>
          {guChong.mingCheng}
        </span>
      </motion.nav>

      {/* 主内容区 */}
      <div className="flex-1 px-4 py-4 space-y-4 max-w-md mx-auto w-full">
        {/* ========== 区块一：基本信息卡片 ========== */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.15 }}
        >
          <GuCard
            variant={cardVariant as "default" | "gold" | "blood" | "green"}
            glow={cardGlow}
            className="p-5"
          >
            {/* 仙蛊徽章 */}
            {isXianGu && (
              <div className="flex justify-end mb-3">
                <span
                  className="px-2 py-1 border font-mono text-[10px] tracking-widest"
                  style={{
                    borderColor: "var(--xian-gold)",
                    color: "var(--xian-gold)",
                    backgroundColor: "rgba(197, 160, 89, 0.15)",
                  }}
                >
                  仙蛊 · 唯一
                </span>
              </div>
            )}

            {/* 蛊虫名称 */}
            <h1
              className="title-serif text-3xl tracking-wider mb-4 leading-tight"
              style={{ color: primaryColor }}
            >
              {guChong.mingCheng}
            </h1>

            {/* 转数 + 流派 + 类型 */}
            <div className="flex flex-wrap gap-2 mb-4">
              <span
                className="px-2 py-0.5 border font-mono text-[10px] tracking-wider"
                style={{
                  borderColor: primaryColor,
                  color: primaryColor,
                  backgroundColor: `${primaryColor}15`,
                }}
              >
                {guChong.zhuanShu === 0 ? "转数未考" : `${zhuanShuStr}转`}
                {zhuanJi}
              </span>
              <span className="px-2 py-0.5 border border-[var(--xian-line)] font-mono text-[10px] tracking-wider text-[var(--xian-primary)]">
                {guChong.liuPai}
              </span>
              <span className="px-2 py-0.5 border border-[var(--xian-line)] font-mono text-[10px] tracking-wider text-[var(--xian-muted)]">
                {guChong.leiXing}
              </span>
              <span
                className="px-2 py-0.5 border font-mono text-[10px] tracking-wider"
                style={
                  yiYongYou
                    ? {
                        borderColor: "var(--xian-primary)",
                        color: "var(--xian-primary)",
                        backgroundColor: "rgba(197, 160, 89, 0.12)",
                      }
                    : {
                        borderColor: "var(--xian-line)",
                        color: "var(--xian-muted)",
                        backgroundColor: "transparent",
                      }
                }
              >
                {yiYongYou ? `已拥有 · ${isXianGu ? "仙窍" : "空窍"}` : "未拥有"}
              </span>
            </div>

            {/* 食物 */}
            <div className="flex items-center gap-2 mb-4 pt-3 border-t border-[var(--xian-line)]/50">
              <span className="font-mono text-[11px] text-[var(--xian-muted)] tracking-wider">
                食物
              </span>
              <span className="font-mono text-xs text-[var(--xian-primary)]">
                {guChong.shiWu}
              </span>
            </div>

            {/* 描述 */}
            <div className="pt-3 border-t border-[var(--xian-line)]/50">
              <span className="font-mono text-[11px] text-[var(--xian-muted)] tracking-wider block mb-2">
                描述
              </span>
              <p className="font-mono text-xs leading-relaxed text-[var(--xian-primary)]/80">
                {guChong.miaoShu}
              </p>
            </div>

            {/* 原著出处 */}
            {guChong.yuanZhuChuChu && (
              <div className="pt-3 border-t border-[var(--xian-line)]/50">
                <span className="font-mono text-[11px] text-[var(--xian-muted)] tracking-wider block mb-2">
                  原著出处
                </span>
                <p className="font-mono text-xs leading-relaxed text-[var(--xian-primary)]/70">
                  {guChong.yuanZhuChuChu}
                </p>
              </div>
            )}

            {/* 详细设定 */}
            {guChong.xiangXiSheDing && guChong.xiangXiSheDing.length > 0 && (
              <div className="pt-3 border-t border-[var(--xian-line)]/50">
                <span className="font-mono text-[11px] text-[var(--xian-muted)] tracking-wider block mb-2">
                  详细设定
                </span>
                <ul className="space-y-1.5">
                  {guChong.xiangXiSheDing.map((tiao, index) => (
                    <li
                      key={index}
                      className="font-mono text-xs leading-relaxed text-[var(--xian-primary)]/70 flex gap-2"
                    >
                      <span className="text-[var(--xian-muted)] shrink-0">·</span>
                      <span>{tiao}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* 升炼上限提示 */}
            {guChong.yiDaShangXian && (
              <div className="mt-4 pt-3 border-t border-[var(--xian-line)]/50">
                <span
                  className="font-mono text-[10px] tracking-wider"
                  style={{ color: isXianGu ? "var(--xian-gold)" : "var(--xian-muted)" }}
                >
                  ◆ 已达升炼上限，无法继续升炼
                </span>
              </div>
            )}
          </GuCard>
        </motion.div>

        {/* ========== 区块一·附二：获取途径 ========== */}
        {huoQuTuJing.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.18 }}
        >
          <GuCard
            variant={cardVariant as "default" | "gold" | "blood" | "green"}
            className="p-4"
          >
            <div className="flex items-center gap-2 mb-3 pb-2 border-b border-[var(--xian-line)]/50">
              <span className="text-base" style={{ color: primaryColor }}>
                ◇
              </span>
              <h3
                className="title-serif text-sm tracking-wider"
                style={{ color: primaryColor }}
              >
                获取途径
              </h3>
            </div>
            <ul className="space-y-2">
              {huoQuTuJing.map((tuJing, index) => (
                <li key={index} className="flex gap-2">
                  <span
                    className="font-mono text-[10px] flex-shrink-0 mt-0.5"
                    style={{ color: primaryColor }}
                  >
                    ◆
                  </span>
                  <span className="font-mono text-[11px] leading-relaxed text-[var(--xian-primary)]/80">
                    {tuJing}
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-3 pt-2 border-t border-[var(--xian-line)]/50 font-mono text-[9px] text-[var(--xian-muted)]/60 leading-relaxed">
              {GU_HUO_QU_TUI_YAN_SHUO_MING}
            </p>
          </GuCard>
        </motion.div>
        )}

        {/* ========== 区块一·附：仙蛊唯一 · 天机登记 ========== */}
        {isXianGu && guChong.weiYiXing && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
          >
            <GuCard variant="gold" className="p-4">
              <div className="flex items-center justify-between mb-2">
                <span
                  className="font-mono text-[11px] tracking-widest"
                  style={{ color: "var(--xian-gold)" }}
                >
                  仙蛊唯一 · 天机登记
                </span>
                <span className="font-mono text-[10px] text-[var(--xian-muted)]">
                  {tianJiZhuangTai === "chaXun"
                    ? "查询中"
                    : tianJiZhuangTai === "weiTong"
                      ? "仙网未通"
                      : chiYouZhe
                        ? "已现世"
                        : "无主"}
                </span>
              </div>
              <p className="font-mono text-xs leading-relaxed text-[var(--xian-primary)]/80">
                {tianJiZhuangTai === "weiTong"
                  ? "仙网未通，此蛊暂不登记天机，可自行获取。"
                  : chiYouZhe
                    ? shiBenRen
                      ? "此仙蛊已为你所有。仙蛊唯一，天下不可有二。"
                      : `此仙蛊已为「${chiYouZhe}」所有，天下不可有二。`
                    : yiYongYou
                      ? "此仙蛊已在你的仙窍之中。仙蛊唯一，天下不可有二。"
                      : "此仙蛊暂无主人。先到先得，认领之后，他人永不可再得。"}
              </p>
              {tianJiZhuangTai === "keYong" && !chiYouZhe && !yiYongYou && (
                <button
                  onClick={renLingXianGu}
                  disabled={tiJiaoZhong}
                  className="mt-3 w-full py-2 border font-mono text-xs tracking-widest transition-colors disabled:opacity-50"
                  style={{
                    borderColor: "var(--xian-gold)",
                    color: "var(--xian-gold)",
                    backgroundColor: "rgba(197, 160, 89, 0.12)",
                  }}
                >
                  {tiJiaoZhong ? "登记中……" : "结缘认领"}
                </button>
              )}
              {tiShi && (
                <p
                  className="mt-2 font-mono text-[11px]"
                  style={{ color: "var(--xian-muted)" }}
                >
                  {tiShi}
                </p>
              )}
            </GuCard>
          </motion.div>
        )}

        {/* ========== 区块二：合炼路线图 ========== */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.25 }}
        >
          <GuCard
            variant={cardVariant as "default" | "gold" | "blood" | "green"}
            className="p-4"
          >
            {/* 标题 */}
            <div className="flex items-center gap-2 mb-3 pb-2 border-b border-[var(--xian-line)]/50">
              <span
                className="text-base"
                style={{ color: isXianGu ? "var(--xian-gold)" : "var(--xian-primary)" }}
              >
                ◈
              </span>
              <h3
                className="title-serif text-sm tracking-wider"
                style={{ color: isXianGu ? "var(--xian-gold)" : "var(--xian-primary)" }}
              >
                合炼路线
              </h3>
            </div>

            {/* 合炼树 */}
            {hasHeLianLuXian ? (
              <HeLianTree guChongId={guChong.id} guChongList={guChongList} />
            ) : (
              <div className="text-center py-6">
                <span className="font-mono text-xs text-[var(--xian-muted)]">
                  暂无已知合炼路线
                </span>
              </div>
            )}
            <div className="mt-3 pt-2 border-t border-[var(--xian-line)]/50 text-center">
              <Link
                href="/lian-gu-pu"
                className="font-mono text-[10px] text-[var(--xian-gold)] hover:underline"
              >
                在炼蛊谱中反查炼法与喂养 →
              </Link>
            </div>
          </GuCard>
        </motion.div>

        {/* ========== 区块二·附：同类蛊虫内链 ========== */}
        {(tongPaiGuChong.length > 0 || tongZhuanGuChong.length > 0) && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.3 }}
          >
            <GuCard className="p-4">
              <div className="flex items-center gap-2 mb-3 pb-2 border-b border-[var(--xian-line)]/50">
                <span className="text-base" style={{ color: primaryColor }}>
                  ◇
                </span>
                <h3
                  className="title-serif text-sm tracking-wider"
                  style={{ color: primaryColor }}
                >
                  同类蛊虫
                </h3>
              </div>

              {tongPaiGuChong.length > 0 && (
                <div className="mb-3">
                  <div className="mb-1.5 font-mono text-[10px] tracking-wider text-[var(--xian-muted)]">
                    同流派 · {shouGeLiuPai(guChong)}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {tongPaiGuChong.map((gu) => (
                      <Link
                        key={gu.id}
                        href={guChongLuJing(gu.id)}
                        className="border border-[var(--xian-line)] px-2 py-1 font-mono text-[10px] text-[var(--xian-primary)]/80 transition-colors hover:border-[var(--xian-gold)] hover:text-[var(--xian-gold)]"
                      >
                        {gu.mingCheng}
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {tongZhuanGuChong.length > 0 && (
                <div>
                  <div className="mb-1.5 font-mono text-[10px] tracking-wider text-[var(--xian-muted)]">
                    同转数 · {zhuanShuStr}转
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {tongZhuanGuChong.map((gu) => (
                      <Link
                        key={gu.id}
                        href={guChongLuJing(gu.id)}
                        className="border border-[var(--xian-line)] px-2 py-1 font-mono text-[10px] text-[var(--xian-primary)]/80 transition-colors hover:border-[var(--xian-gold)] hover:text-[var(--xian-gold)]"
                      >
                        {gu.mingCheng}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </GuCard>
          </motion.div>
        )}

        {/* ========== 区块三：仙蛊唯一性（仅仙蛊显示） ========== */}
        {isXianGu && guChong.chiYouLiShi && guChong.chiYouLiShi.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.35 }}
          >
            <GuCard variant="gold" glow={true} className="p-4">
              {/* 标题 */}
              <div className="flex items-center gap-2 mb-3 pb-2 border-b border-[var(--xian-gold)]/30">
                <span className="text-base text-[var(--xian-gold)]">⚑</span>
                <h3 className="title-serif text-sm tracking-wider text-[var(--xian-gold)]">
                  持有历史
                </h3>
              </div>

              {/* 唯一性说明 */}
              <div className="mb-4 px-3 py-2 border border-[var(--xian-gold)]/30 bg-[var(--xian-gold)]/5">
                <p className="font-mono text-[10px] text-[var(--xian-gold)] leading-relaxed tracking-wide">
                  唯一性：同一时间不可存二
                </p>
                {guChong.yiDaShangXian && (
                  <p className="font-mono text-[10px] text-[var(--xian-gold)]/80 leading-relaxed tracking-wide mt-1">
                    升炼上限：已达上限，无法继续升炼
                  </p>
                )}
              </div>

              {/* 时间线 */}
              <div className="relative pl-5">
                {/* 左侧竖线 */}
                <div className="absolute left-1.5 top-1 bottom-1 w-px bg-[var(--xian-gold)]/40" />

                {guChong.chiYouLiShi.map((liShi, index) => {
                  const isCurrent = liShi.jieShuZhangJie === null;

                  return (
                    <motion.div
                      key={liShi.chiYouZheId}
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.3, delay: 0.4 + index * 0.1 }}
                      className="relative pb-4 last:pb-0"
                    >
                      {/* 节点圆点 */}
                      <div
                        className={`
                          absolute -left-[17px] top-1 w-2.5 h-2.5 border
                          ${isCurrent ? "bg-[var(--xian-gold)]" : "bg-[var(--xian-paper)]"}
                        `}
                        style={{
                          borderColor: "var(--xian-gold)",
                          transform: "rotate(45deg)",
                        }}
                      />

                      {/* 持有者名称 */}
                      <div
                        className={`font-mono text-xs mb-0.5 ${
                          isCurrent ? "text-[var(--xian-gold)] font-bold" : "text-[var(--xian-gold)]"
                        }`}
                      >
                        {liShi.chiYouZheMingCheng}
                        {isCurrent && (
                          <span className="ml-2 text-[9px] px-1.5 py-px border border-[var(--xian-gold)] bg-[var(--xian-gold)]/15 tracking-wider">
                            当前持有
                          </span>
                        )}
                      </div>

                      {/* 持有类型 */}
                      <div className="font-mono text-[10px] text-[var(--xian-muted)] mb-1">
                        {liShi.chiYouLeiXing}
                      </div>

                      {/* 时间锚点 */}
                      <div className="font-mono text-[10px] text-[var(--xian-muted)]/70">
                        {liShi.kaiShiZhangJie}
                        {liShi.jieShuZhangJie && (
                          <>
                            <span className="mx-1">~</span>
                            {liShi.jieShuZhangJie}
                          </>
                        )}
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </GuCard>
          </motion.div>
        )}

        {/* ========== 区块四：喂养警告 ========== */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: isXianGu ? 0.45 : 0.35 }}
        >
          <GuCard variant="blood" className="p-4">
            <div className="flex items-start gap-3">
              <span className="text-[var(--xian-danger)] text-lg flex-shrink-0 leading-none">
                ⚠
              </span>
              <div className="flex-1">
                <h4 className="font-mono text-xs text-[var(--xian-danger)] font-bold mb-1.5 tracking-wider">
                  喂养警告
                </h4>
                <p className="font-mono text-[11px] text-[var(--xian-danger)]/80 leading-relaxed">
                  {WEI_YANG_JING_GAO}
                </p>
              </div>
            </div>
          </GuCard>
        </motion.div>
      </div>

      {/* 底部导航栏 */}
      <DiBuDaoHang />
    </div>
  );
}
