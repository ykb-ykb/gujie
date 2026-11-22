﻿"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import WarningBanner from "@/components/WarningBanner";
import GuCard from "@/components/GuCard";
import GuButton from "@/components/GuButton";
import DiBuDaoHang from "@/components/DiBuDaoHang";
import { lunDaoTieZiList } from "@/data/mock";
import { useXiuShiStore } from "@/store/useXiuShiStore";
import { getChengHu } from "@/constants/chengHu";
import {
  LunDaoBanKuai,
  LUN_DAO_BAN_KUAI_SHUO_MING,
  LUN_DAO_TIE_ZI_YUE_SHU,
  QING_BAO_KE_XIN_DU_YAN_SE,
  LUN_DAO_WU_JIE_GUO,
} from "@/types";
import type { LunDaoTieZi, QingBaoKeXinDu } from "@/types";
import { jianCeFanSuXinXi, XIAN_WANG_FAN_SU_TI_SHI } from "@/lib/riskControl";

/**
 * 仙网论道论坛页
 * 五板块 · 帖子约束 · 情报标记 · 论坛搜索
 * 严格遵循《仙网中枢》扩展包六·第五十二章
 */

// ========== 板块配置 ==========
const BAN_KUAI_LIST = [
  { key: LunDaoBanKuai.LUN_DAO, icon: "☯" },
  { key: LunDaoBanKuai.XUAN_SHANG, icon: "⚑" },
  { key: LunDaoBanKuai.QING_BAO, icon: "◈" },
  { key: LunDaoBanKuai.WAN_BAO, icon: "宮" },
  { key: LunDaoBanKuai.ZA_TAN, icon: "茶" },
] as const;

// ========== 板块主题色 ==========
function getBanKuaiYanSe(banKuai: LunDaoBanKuai): string {
  switch (banKuai) {
    case LunDaoBanKuai.LUN_DAO:
      return "var(--xian-primary)";
    case LunDaoBanKuai.XUAN_SHANG:
      return "var(--xian-gold)";
    case LunDaoBanKuai.QING_BAO:
      return "#A855F7";
    case LunDaoBanKuai.WAN_BAO:
      return "#C5A059";
    case LunDaoBanKuai.ZA_TAN:
      return "var(--xian-muted)";
  }
}

// ========== 服务端帖文 ==========
interface FuWuQiTieHang {
  id: string;
  daoHao: string;
  biaoTi: string;
  neiRong: string;
  fenQu: string;
  dianZanShu: number;
  huiFuShu: number;
  chuangJianShiJian: string;
  zuiHouHuiFuShiJian: string | null;
  shiBenRen?: boolean;
}

const BAN_KUAI_HE_FA = new Set<string>(Object.values(LunDaoBanKuai));

/** 论道回复（盖楼） */
interface HuiFuHang {
  id: string;
  tieId: string;
  daoHao: string;
  neiRong: string;
  chuangJianShiJian: string;
}

/** 时间戳格式化（仅在 effect / 事件回调中调用，避免预渲染取当前时间） */
function geShiShiJian(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const bu = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${bu(d.getMonth() + 1)}-${bu(d.getDate())} ${bu(
    d.getHours(),
  )}:${bu(d.getMinutes())}`;
}

/** 服务端帖文 → 前端帖子形态 */
function yingSheTieZi(hang: FuWuQiTieHang): LunDaoTieZi {
  return {
    id: hang.id,
    banKuai: (BAN_KUAI_HE_FA.has(hang.fenQu)
      ? hang.fenQu
      : LunDaoBanKuai.ZA_TAN) as LunDaoBanKuai,
    biaoTi: hang.biaoTi,
    neiRong: hang.neiRong,
    zuoZheDaiHao: hang.daoHao,
    zuoZheJingJie: "仙网修士",
    faTieShiJian: geShiShiJian(hang.chuangJianShiJian),
    dianZanShu: hang.dianZanShu,
    pingLunShu: hang.huiFuShu,
    shiFouQingBao: false,
  };
}

// ========== 帖子卡片 ==========
function TieZiKaPian({
  tieZi,
  index,
  onClick,
}: {
  tieZi: LunDaoTieZi;
  index: number;
  onClick: () => void;
}) {
  const yanSe = getBanKuaiYanSe(tieZi.banKuai);
  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3, delay: index * 0.04 }}
    >
      <GuCard
        variant={tieZi.shiFouQingBao ? "gold" : "default"}
        className="p-4 cursor-pointer"
        onClick={onClick}
      >
        {/* 顶部：板块 + 标记 */}
        <div className="flex items-center gap-2 mb-2">
          <span
            className="px-1.5 py-0.5 border font-mono text-[10px] tracking-wider"
            style={{
              color: yanSe,
              borderColor: yanSe,
              backgroundColor: `${yanSe}15`,
            }}
          >
            {tieZi.banKuai}
          </span>
          {tieZi.zhiDing && (
            <span className="px-1.5 py-0.5 border border-[var(--xian-danger)]/60 text-[var(--xian-danger)] font-mono text-[10px]">
              置顶
            </span>
          )}
          {tieZi.shiFouQingBao && (
            <span
              className="px-1.5 py-0.5 border font-mono text-[10px] tracking-wider"
              style={{
                color: QING_BAO_KE_XIN_DU_YAN_SE[tieZi.qingBaoKeXinDu ?? "待考证"],
                borderColor: QING_BAO_KE_XIN_DU_YAN_SE[tieZi.qingBaoKeXinDu ?? "待考证"],
                backgroundColor: `${QING_BAO_KE_XIN_DU_YAN_SE[tieZi.qingBaoKeXinDu ?? "待考证"]}15`,
              }}
            >
              情报 · {tieZi.qingBaoKeXinDu}
            </span>
          )}
        </div>

        {/* 标题 */}
        <h3 className="title-serif text-base text-[var(--xian-primary)] mb-2 leading-snug tracking-wide">
          {tieZi.biaoTi}
        </h3>

        {/* 摘要 */}
        <p className="font-mono text-[11px] text-[var(--xian-muted)] leading-relaxed line-clamp-2 mb-3">
          {tieZi.neiRong}
        </p>

        {/* 底部：作者 + 数据 */}
        <div className="flex items-center justify-between pt-2 border-t border-[var(--xian-line)]/60">
          <span className="font-mono text-[10px] text-[var(--xian-gold)]/80 truncate max-w-[60%]">
            {tieZi.zuoZheDaiHao} · {tieZi.zuoZheJingJie}
          </span>
          <span className="font-mono text-[10px] text-[var(--xian-muted)] flex-shrink-0">
            ◇ {tieZi.dianZanShu} ｜ ✎ {tieZi.pingLunShu} ｜ {tieZi.faTieShiJian}
          </span>
        </div>
      </GuCard>
    </motion.div>
  );
}

// ========== 帖子详情弹窗 ==========
function TieZiXiangQing({
  tieZi,
  keHuiFu,
  onClose,
}: {
  tieZi: LunDaoTieZi | null;
  /** 该帖是否存于仙网（服务端），否则只能阅览 */
  keHuiFu: boolean;
  onClose: () => void;
}) {
  const [huiFuList, setHuiFuList] = useState<HuiFuHang[]>([]);
  const [huiFuJiaZai, setHuiFuJiaZai] = useState(true);
  const [huiFuNeiRong, setHuiFuNeiRong] = useState("");
  const [huiFuTiJiao, setHuiFuTiJiao] = useState(false);
  const [huiFuCuoWu, setHuiFuCuoWu] = useState<string | null>(null);
  const [huiFuShu, setHuiFuShu] = useState(tieZi?.pingLunShu ?? 0);

  const tieZiId = tieZi?.id;

  // 组件以帖子 id 作 key：换帖即重挂，状态天然归零；effect 内只做异步回填
  useEffect(() => {
    if (!tieZiId || !keHuiFu) return;
    let yiQuXiao = false;
    fetch(`/api/lun-dao/${tieZiId}/hui-fu`)
      .then(async (r) => {
        const data = await r.json().catch(() => null);
        if (!r.ok) throw new Error(data?.error ?? "回复拉取失败。");
        return data;
      })
      .then((data) => {
        if (!yiQuXiao) setHuiFuList(Array.isArray(data) ? data : []);
      })
      .catch((e) => {
        if (!yiQuXiao) {
          setHuiFuCuoWu(e instanceof Error ? e.message : "回复拉取失败。");
        }
      })
      .finally(() => {
        if (!yiQuXiao) setHuiFuJiaZai(false);
      });
    return () => {
      yiQuXiao = true;
    };
  }, [tieZiId, keHuiFu]);

  const tiJiaoHuiFu = async () => {
    if (!tieZiId || huiFuTiJiao) return;
    const neiRong = huiFuNeiRong.trim();
    if (!neiRong) {
      setHuiFuCuoWu("回复内容不得为空。");
      return;
    }
    setHuiFuTiJiao(true);
    setHuiFuCuoWu(null);
    try {
      const r = await fetch(`/api/lun-dao/${tieZiId}/hui-fu`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ neiRong }),
      });
      const data = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(data.error ?? "回复失败。");
      setHuiFuList((prev) => [...prev, data.huiFu]);
      if (typeof data.huiFuShu === "number") {
        setHuiFuShu(data.huiFuShu);
      } else {
        setHuiFuShu((n) => n + 1);
      }
      setHuiFuNeiRong("");
    } catch (e) {
      setHuiFuCuoWu(e instanceof Error ? e.message : "回复失败。");
    } finally {
      setHuiFuTiJiao(false);
    }
  };
  return (
    <AnimatePresence>
      {tieZi && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-black/70 z-50"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none"
          >
            <div
              className="w-full max-w-md max-h-[85vh] overflow-y-auto pointer-events-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <GuCard
                variant={tieZi.shiFouQingBao ? "gold" : "default"}
                className="p-5"
              >
                <button
                  onClick={onClose}
                  className="absolute top-3 right-3 text-[var(--xian-muted)] hover:text-[var(--xian-primary)] text-lg z-10"
                >
                  ✕
                </button>

                <div className="flex items-center gap-2 mb-3">
                  <span
                    className="px-2 py-0.5 border font-mono text-[10px] tracking-wider"
                    style={{
                      color: getBanKuaiYanSe(tieZi.banKuai),
                      borderColor: getBanKuaiYanSe(tieZi.banKuai),
                      backgroundColor: `${getBanKuaiYanSe(tieZi.banKuai)}15`,
                    }}
                  >
                    {tieZi.banKuai}
                  </span>
                  {tieZi.shiFouQingBao && (
                    <span
                      className="px-2 py-0.5 border font-mono text-[10px] tracking-wider"
                      style={{
                        color: QING_BAO_KE_XIN_DU_YAN_SE[tieZi.qingBaoKeXinDu ?? "待考证"],
                        borderColor: QING_BAO_KE_XIN_DU_YAN_SE[tieZi.qingBaoKeXinDu ?? "待考证"],
                        backgroundColor: `${QING_BAO_KE_XIN_DU_YAN_SE[tieZi.qingBaoKeXinDu ?? "待考证"]}15`,
                      }}
                    >
                      情报帖 · {tieZi.qingBaoKeXinDu}
                    </span>
                  )}
                </div>

                <h2 className="title-serif text-xl text-[var(--xian-primary)] tracking-wide mb-3 leading-snug">
                  {tieZi.biaoTi}
                </h2>

                <div className="flex items-center justify-between mb-3 pb-3 border-b border-[var(--xian-line)]/60">
                  <span className="font-mono text-[11px] text-[var(--xian-gold)]">
                    {tieZi.zuoZheDaiHao} · {tieZi.zuoZheJingJie}
                  </span>
                  <span className="font-mono text-[10px] text-[var(--xian-muted)]">
                    {tieZi.faTieShiJian}
                  </span>
                </div>

                <p className="font-mono text-xs text-[var(--xian-primary)]/85 leading-relaxed mb-4 whitespace-pre-wrap">
                  {tieZi.neiRong}
                </p>

                {tieZi.guanLianQuYu && (
                  <div className="mb-3">
                    <span className="font-mono text-[10px] text-[var(--xian-muted)]">
                      关联区域：
                      <span className="text-[var(--xian-gold)]"> {tieZi.guanLianQuYu}</span>
                    </span>
                  </div>
                )}

                <div className="flex items-center gap-4 pt-3 border-t border-[var(--xian-line)]/60">
                  <span className="font-mono text-[11px] text-[var(--xian-primary)]">
                    ◇ 点赞 {tieZi.dianZanShu}
                  </span>
                  <span className="font-mono text-[11px] text-[var(--xian-muted)]">
                    ✎ 评论 {huiFuShu}
                  </span>
                </div>

                {tieZi.shiFouQingBao && (
                  <div className="mt-4 p-3 border border-[var(--xian-gold)]/30 bg-[var(--xian-gold)]/5">
                    <p className="font-mono text-[10px] text-[var(--xian-gold)]/80 leading-relaxed">
                      ⚠ 情报真假自辨。仙网仅作信道，不为情报真伪担保。
                    </p>
                  </div>
                )}

                {/* 盖楼区 */}
                <div className="mt-4 pt-3 border-t border-[var(--xian-line)]/60">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-mono text-[11px] tracking-wider text-[var(--xian-primary)]">
                      ◇ 回复 · {huiFuShu} 楼
                    </h3>
                    {keHuiFu && huiFuJiaZai && (
                      <span className="font-mono text-[9px] text-[var(--xian-muted)]">
                        读取中……
                      </span>
                    )}
                  </div>

                  {!keHuiFu ? (
                    <p className="font-mono text-[10px] text-[var(--xian-muted)] leading-relaxed">
                      此帖为仙网旧档残卷，仙网未留信标，无从落笔回复。
                    </p>
                  ) : (
                    <>
                      {huiFuList.length === 0 && !huiFuJiaZai ? (
                        <p className="font-mono text-[10px] text-[var(--xian-muted)] mb-3">
                          尚无回复，来盖第一楼。
                        </p>
                      ) : (
                        <div className="space-y-2 max-h-56 overflow-y-auto pr-1 mb-3">
                          {huiFuList.map((huiFu, i) => (
                            <div
                              key={huiFu.id}
                              className="border border-[var(--xian-line)] bg-[var(--xian-paper)]/60 p-2"
                            >
                              <div className="flex items-center justify-between mb-1 gap-2">
                                <span className="font-mono text-[10px] text-[var(--xian-gold)] truncate">
                                  #{i + 1} {huiFu.daoHao}
                                </span>
                                <div className="flex items-center gap-2 flex-shrink-0">
                                  <span className="font-mono text-[9px] text-[var(--xian-muted)]">
                                    {geShiShiJian(huiFu.chuangJianShiJian)}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setHuiFuNeiRong(`回复 #${i + 1} ${huiFu.daoHao}：`)
                                    }
                                    className="font-mono text-[9px] text-[var(--xian-muted)] hover:text-[var(--xian-gold)]"
                                  >
                                    引用
                                  </button>
                                </div>
                              </div>
                              <p className="font-mono text-[11px] text-[var(--xian-primary)]/85 leading-relaxed whitespace-pre-wrap">
                                {huiFu.neiRong}
                              </p>
                            </div>
                          ))}
                        </div>
                      )}

                      <textarea
                        value={huiFuNeiRong}
                        onChange={(e) => setHuiFuNeiRong(e.target.value)}
                        rows={3}
                        maxLength={2000}
                        placeholder="以道号落笔，回复此帖……"
                        className="w-full px-3 py-2 font-mono text-[11px] leading-relaxed bg-[var(--xian-paper)] border border-[var(--xian-line)] text-[var(--xian-primary)] outline-none resize-none focus:border-[var(--xian-gold)]"
                      />
                      <div className="flex items-center justify-between mt-2">
                        <span className="font-mono text-[9px] text-[var(--xian-muted)]">
                          {huiFuNeiRong.length}/2000
                        </span>
                        <button
                          type="button"
                          onClick={tiJiaoHuiFu}
                          disabled={huiFuTiJiao}
                          className="px-4 py-1.5 border border-[var(--xian-gold)] font-mono text-[11px] tracking-wider text-[var(--xian-gold)] disabled:opacity-40"
                        >
                          {huiFuTiJiao ? "落笔中……" : "回复"}
                        </button>
                      </div>
                      {huiFuCuoWu && (
                        <p className="font-mono text-[10px] text-[var(--xian-danger)] mt-1">
                          {huiFuCuoWu}
                        </p>
                      )}
                    </>
                  )}
                </div>
              </GuCard>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

// ========== 发帖弹窗 ==========
function FaTieTanChuang({
  isOpen,
  onClose,
  onPublish,
}: {
  isOpen: boolean;
  onClose: () => void;
  onPublish: (tieZi: LunDaoTieZi) => Promise<void>;
}) {
  const xiuShi = useXiuShiStore((s) => s.xiuShi);
  const chengHu = getChengHu(xiuShi.zhuanShu);

  const [banKuai, setBanKuai] = useState<LunDaoBanKuai>(LunDaoBanKuai.LUN_DAO);
  const [biaoTi, setBiaoTi] = useState("");
  const [neiRong, setNeiRong] = useState("");
  const [shiFouQingBao, setShiFouQingBao] = useState(false);
  const [qingBaoKeXinDu, setQingBaoKeXinDu] =
    useState<QingBaoKeXinDu>("待考证");
  const [cuoWu, setCuoWu] = useState<string | null>(null);

  const chongZhi = () => {
    setBiaoTi("");
    setNeiRong("");
    setShiFouQingBao(false);
    setQingBaoKeXinDu("待考证");
    setCuoWu(null);
  };

  const tiJiao = async () => {
    if (!biaoTi.trim() || !neiRong.trim()) {
      setCuoWu("标题与正文不得为空。");
      return;
    }
    // 帖子约束（第五十二章 52.2）：真实世界信息拦截
    const mingZhong =
      jianCeFanSuXinXi(biaoTi) ?? jianCeFanSuXinXi(neiRong);
    if (mingZhong) {
      setCuoWu(XIAN_WANG_FAN_SU_TI_SHI);
      return;
    }
    const tieZi: LunDaoTieZi = {
      id: `ld-${Date.now()}`,
      banKuai,
      biaoTi: biaoTi.trim(),
      neiRong: neiRong.trim(),
      zuoZheDaiHao: `[${chengHu}] ${xiuShi.xianJiBianHao}`,
      zuoZheJingJie: `${xiuShi.zhuanShu}转`,
      faTieShiJian: "方才",
      dianZanShu: 0,
      pingLunShu: 0,
      shiFouQingBao,
      qingBaoKeXinDu: shiFouQingBao ? qingBaoKeXinDu : undefined,
    };
    await onPublish(tieZi);
    chongZhi();
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-black/70 z-50"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none"
          >
            <div
              className="w-full max-w-md max-h-[88vh] overflow-y-auto pointer-events-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <GuCard variant="gold" className="p-5">
                <h3 className="title-serif text-lg text-[var(--xian-gold)] tracking-widest text-center mb-4">
                  发 帖
                </h3>

                {/* 板块选择 */}
                <label className="font-mono text-[11px] text-[var(--xian-gold)] mb-1.5 block tracking-wider">
                  ◇ 选择板块
                </label>
                <div className="flex flex-wrap gap-1 mb-4">
                  {BAN_KUAI_LIST.map((b) => {
                    const active = banKuai === b.key;
                    const yanSe = getBanKuaiYanSe(b.key);
                    return (
                      <button
                        key={b.key}
                        onClick={() => setBanKuai(b.key)}
                        className="px-2 py-1 font-mono text-[10px] border tracking-wider"
                        style={{
                          borderColor: active ? yanSe : "var(--xian-line)",
                          color: active ? yanSe : "var(--xian-muted)",
                          backgroundColor: active ? `${yanSe}15` : "transparent",
                        }}
                      >
                        {b.key}
                      </button>
                    );
                  })}
                </div>

                {/* 标题 */}
                <label className="font-mono text-[11px] text-[var(--xian-gold)] mb-1.5 block tracking-wider">
                  ◇ 标题
                </label>
                <input
                  type="text"
                  value={biaoTi}
                  maxLength={LUN_DAO_TIE_ZI_YUE_SHU.biaoTiMaxLen}
                  onChange={(e) => setBiaoTi(e.target.value)}
                  placeholder="请输入帖子标题"
                  className="w-full px-3 py-2 mb-1 font-mono text-[12px] bg-[var(--xian-base)] border border-[var(--xian-line)] text-[var(--xian-primary)] outline-none focus:border-[var(--xian-gold)]"
                />
                <div className="text-right mb-3">
                  <span className="font-mono text-[10px] text-[var(--xian-muted)]">
                    {biaoTi.length}/{LUN_DAO_TIE_ZI_YUE_SHU.biaoTiMaxLen}
                  </span>
                </div>

                {/* 正文 */}
                <label className="font-mono text-[11px] text-[var(--xian-gold)] mb-1.5 block tracking-wider">
                  ◇ 正文
                </label>
                <textarea
                  value={neiRong}
                  maxLength={LUN_DAO_TIE_ZI_YUE_SHU.neiRongMaxLen}
                  onChange={(e) => setNeiRong(e.target.value)}
                  rows={5}
                  placeholder="请输入帖子正文（须为原著语境，不得含凡俗信息）"
                  className="w-full px-3 py-2 mb-1 font-mono text-[12px] bg-[var(--xian-base)] border border-[var(--xian-line)] text-[var(--xian-primary)] outline-none focus:border-[var(--xian-gold)] resize-none"
                />
                <div className="text-right mb-3">
                  <span className="font-mono text-[10px] text-[var(--xian-muted)]">
                    {neiRong.length}/{LUN_DAO_TIE_ZI_YUE_SHU.neiRongMaxLen} · 须为原著语境
                  </span>
                </div>

                {/* 情报标记 */}
                <div className="flex items-center justify-between py-2 border-y border-[var(--xian-line)] mb-3">
                  <div>
                    <span className="font-mono text-[11px] text-[var(--xian-primary)]">
                      标记为情报帖
                    </span>
                    <p className="font-mono text-[10px] text-[var(--xian-muted)] mt-0.5">
                      情报帖将显示可信度徽章
                    </p>
                  </div>
                  <button
                    onClick={() => setShiFouQingBao(!shiFouQingBao)}
                    className={`relative w-12 h-6 border transition-colors ${
                      shiFouQingBao
                        ? "border-[var(--xian-gold)] bg-[var(--xian-gold)]/20"
                        : "border-[var(--xian-line)] bg-[var(--xian-base)]"
                    }`}
                  >
                    <motion.div
                      animate={{ x: shiFouQingBao ? 24 : 2 }}
                      transition={{ duration: 0.2 }}
                      className={`absolute top-1 w-4 h-4 ${
                        shiFouQingBao ? "bg-[var(--xian-gold)]" : "bg-[var(--xian-muted)]"
                      }`}
                    />
                  </button>
                </div>

                {/* 情报可信度选择 */}
                {shiFouQingBao && (
                  <div className="mb-3">
                    <label className="font-mono text-[11px] text-[var(--xian-gold)] mb-1.5 block tracking-wider">
                      ◇ 情报可信度
                    </label>
                    <div className="flex gap-1">
                      {(["已证实", "待考证", "不可信"] as QingBaoKeXinDu[]).map(
                        (d) => {
                          const active = qingBaoKeXinDu === d;
                          const yanSe = QING_BAO_KE_XIN_DU_YAN_SE[d];
                          return (
                            <button
                              key={d}
                              onClick={() => setQingBaoKeXinDu(d)}
                              className="px-2 py-1 font-mono text-[10px] border tracking-wider"
                              style={{
                                borderColor: active ? yanSe : "var(--xian-line)",
                                color: active ? yanSe : "var(--xian-muted)",
                                backgroundColor: active ? `${yanSe}15` : "transparent",
                              }}
                            >
                              {d}
                            </button>
                          );
                        },
                      )}
                    </div>
                  </div>
                )}

                {/* 错误提示 */}
                {cuoWu && (
                  <div className="mb-3 p-2 border border-[var(--xian-danger)]/40 bg-[var(--xian-danger)]/5">
                    <p className="font-mono text-[10px] text-[var(--xian-danger)]">
                      ⚠ {cuoWu}
                    </p>
                  </div>
                )}

                <div className="flex gap-3">
                  <GuButton variant="ghost" className="flex-1" onClick={onClose}>
                    取消
                  </GuButton>
                  <GuButton variant="gold" className="flex-1" onClick={tiJiao}>
                    发布
                  </GuButton>
                </div>
              </GuCard>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

// ========== 主页面 ==========
export default function LunDaoPage() {
  const [activeBanKuai, setActiveBanKuai] = useState<LunDaoBanKuai>(
    LunDaoBanKuai.LUN_DAO,
  );
  const [guanJianCi, setGuanJianCi] = useState("");
  const [jiaoJie, setJiaoJie] = useState("");
  const [ziJianTieZi, setZiJianTieZi] = useState<LunDaoTieZi[]>([]);
  const [fuWuQiTieZi, setFuWuQiTieZi] = useState<LunDaoTieZi[] | null>(null);
  const [selectedTieZi, setSelectedTieZi] = useState<LunDaoTieZi | null>(null);
  const [showFaTie, setShowFaTie] = useState(false);

  // 拉取服务端帖文；503（NO_DB）或网络异常时保持 null，回落到本地列表
  const laQuTieZi = useCallback(async () => {
    try {
      const xiangYing = await fetch("/api/lun-dao", { cache: "no-store" });
      if (xiangYing.status === 503 || !xiangYing.ok) return;
      const shuJu = await xiangYing.json();
      // 仙网尚无帖时保留旧档残卷（只读），避免论坛一片空白
      if (Array.isArray(shuJu) && shuJu.length > 0) {
        setFuWuQiTieZi((shuJu as FuWuQiTieHang[]).map(yingSheTieZi));
      }
    } catch {
      // 仙网不通：静默回落本地列表
    }
  }, []);

  useEffect(() => {
    // 拉取属外部同步；状态在异步回调中回填
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void laQuTieZi();
  }, [laQuTieZi]);

  // 服务端帖 id 集合：只有落在仙网的帖子才可盖楼
  const keHuiFuIdSet = useMemo(
    () => new Set((fuWuQiTieZi ?? []).map((t) => t.id)),
    [fuWuQiTieZi],
  );

  // 合并数据：服务端可用时以服务端为准并保留本地待同步帖，否则本地自发帖在前
  const quanBuTieZi = useMemo(
    () =>
      fuWuQiTieZi
        ? [...ziJianTieZi, ...fuWuQiTieZi]
        : [...ziJianTieZi, ...lunDaoTieZiList],
    [fuWuQiTieZi, ziJianTieZi],
  );

  // 论坛搜索 + 板块筛选（搜索时跨板块检索）
  const filteredList = useMemo(() => {
    const ci = jiaoJie.trim().toLowerCase();
    return quanBuTieZi
      .filter((t) => {
        if (ci) {
          const mingZhong =
            t.biaoTi.toLowerCase().includes(ci) ||
            t.neiRong.toLowerCase().includes(ci) ||
            t.zuoZheDaiHao.toLowerCase().includes(ci) ||
            (t.guanLianQuYu ?? "").toLowerCase().includes(ci);
          if (!mingZhong) return false;
        } else if (t.banKuai !== activeBanKuai) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (!!a.zhiDing !== !!b.zhiDing) return a.zhiDing ? -1 : 1;
        return b.dianZanShu - a.dianZanShu;
      });
  }, [quanBuTieZi, jiaoJie, activeBanKuai]);

  // 300ms 防抖
  const shuRu = (v: string) => {
    setGuanJianCi(v);
    const ci = v.trim();
    setTimeout(() => setJiaoJie(ci), 300);
  };

  const faBuTieZi = async (tieZi: LunDaoTieZi) => {
    // 先本地可见，保证弱网/无库时交互不中断
    setZiJianTieZi((prev) => [tieZi, ...prev]);
    setActiveBanKuai(tieZi.banKuai);
    try {
      const xiangYing = await fetch("/api/lun-dao", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          biaoTi: tieZi.biaoTi,
          neiRong: tieZi.neiRong,
          fenQu: tieZi.banKuai,
        }),
      });
      if (!xiangYing.ok) return; // 503/401 等：保留本地帖
      await laQuTieZi();
      // 服务端列表已含此帖，移除本地副本避免重复
      setZiJianTieZi((prev) => prev.filter((t) => t.id !== tieZi.id));
    } catch {
      // 网络异常：保留本地帖
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--xian-base)] pb-20">
      {/* 1. 顶部金色警告横幅 */}
      <WarningBanner variant="gold" />

      {/* 2. 页面标题区 */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
        className="px-4 pt-4 pb-3 border-b border-[var(--xian-line)]"
      >
        <div className="max-w-2xl mx-auto flex items-start justify-between">
          <div>
            <h1 className="title-serif text-2xl text-[var(--xian-gold)] tracking-widest mb-1">
              仙网论道
            </h1>
            <p className="font-mono text-xs text-[var(--xian-muted)] tracking-[0.2em]">
              五域修士，论道交锋
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowFaTie(true)}
            className="flex-shrink-0 flex items-center gap-1.5 px-2.5 py-1.5 border border-[var(--xian-gold)]/60 text-[var(--xian-gold)] transition-colors hover:border-[var(--xian-gold)]"
            style={{
              clipPath:
                "polygon(5px 0, 100% 0, 100% calc(100% - 5px), calc(100% - 5px) 100%, 0 100%, 0 5px)",
            }}
          >
            <span className="text-base">✎</span>
            <span className="font-mono text-[11px] tracking-wider">发帖</span>
          </button>
        </div>
      </motion.div>

      {/* 主内容区 */}
      <div className="flex-1 px-4 py-4 space-y-4 max-w-2xl mx-auto w-full">
        {/* 3. 论坛搜索栏 */}
        <div className="flex items-center gap-2 px-3 py-2.5 border border-[var(--xian-line)] bg-[var(--xian-paper)] clip-card">
          <span className="text-[var(--xian-muted)] text-sm">⌕</span>
          <input
            type="text"
            value={guanJianCi}
            onChange={(e) => shuRu(e.target.value)}
            placeholder="搜索帖子标题、正文、作者…"
            className="flex-1 bg-transparent outline-none font-mono text-xs text-[var(--xian-primary)] tracking-wider placeholder:text-[var(--xian-muted)]"
          />
          {guanJianCi && (
            <button
              type="button"
              onClick={() => {
                setGuanJianCi("");
                setJiaoJie("");
              }}
              className="text-[var(--xian-muted)] text-xs hover:text-[var(--xian-primary)]"
            >
              ✕
            </button>
          )}
        </div>

        {/* 4. 五板块 Tab */}
        <div className="grid grid-cols-5 gap-1">
          {BAN_KUAI_LIST.map((b) => {
            const active = !jiaoJie && activeBanKuai === b.key;
            const yanSe = getBanKuaiYanSe(b.key);
            return (
              <button
                key={b.key}
                onClick={() => {
                  setActiveBanKuai(b.key);
                  setGuanJianCi("");
                  setJiaoJie("");
                }}
                className="flex flex-col items-center gap-0.5 py-2 border font-mono text-[10px] tracking-wider transition-all duration-200"
                style={{
                  borderColor: active ? yanSe : "var(--xian-line)",
                  color: active ? yanSe : "var(--xian-muted)",
                  backgroundColor: active ? `${yanSe}12` : "transparent",
                  clipPath:
                    "polygon(4px 0, 100% 0, 100% calc(100% - 4px), calc(100% - 4px) 100%, 0 100%, 0 4px)",
                }}
              >
                <span className="text-base">{b.icon}</span>
                <span>{b.key}</span>
              </button>
            );
          })}
        </div>

        {/* 板块说明 */}
        {!jiaoJie && (
          <p className="font-mono text-[10px] text-[var(--xian-muted)]/80 tracking-wider text-center">
            {LUN_DAO_BAN_KUAI_SHUO_MING[activeBanKuai]}
          </p>
        )}

        {/* 结果统计 */}
        <div className="flex items-center justify-between">
          <span className="font-mono text-[11px] text-[var(--xian-muted)]">
            {jiaoJie ? (
              <>
                搜索「<span className="text-[var(--xian-gold)]">{jiaoJie}</span>」共{" "}
                <span className="text-[var(--xian-gold)]">{filteredList.length}</span> 帖
              </>
            ) : (
              <>
                共 <span className="text-[var(--xian-gold)]">{filteredList.length}</span> 帖
              </>
            )}
          </span>
          <span className="font-mono text-[10px] text-[var(--xian-muted)]/60">
            {jiaoJie ? "跨板块检索" : "按热度排序"}
          </span>
        </div>

        {/* 5. 帖子列表 */}
        <div className="space-y-3">
          {filteredList.length > 0 ? (
            filteredList.map((tieZi, index) => (
              <TieZiKaPian
                key={tieZi.id}
                tieZi={tieZi}
                index={index}
                onClick={() => setSelectedTieZi(tieZi)}
              />
            ))
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3 }}
              className="py-16 text-center"
            >
              <div className="text-3xl text-[var(--xian-line)] mb-3">◈</div>
              <p className="font-mono text-sm text-[var(--xian-muted)] tracking-wider">
                {LUN_DAO_WU_JIE_GUO}
              </p>
            </motion.div>
          )}
        </div>
      </div>

      {/* 6. 底部导航栏 */}
      <DiBuDaoHang />

      {/* 帖子详情 */}
      <TieZiXiangQing
        key={selectedTieZi?.id ?? "wu"}
        tieZi={selectedTieZi}
        keHuiFu={selectedTieZi ? keHuiFuIdSet.has(selectedTieZi.id) : false}
        onClose={() => setSelectedTieZi(null)}
      />

      {/* 发帖弹窗 */}
      <FaTieTanChuang
        isOpen={showFaTie}
        onClose={() => setShowFaTie(false)}
        onPublish={faBuTieZi}
      />
    </div>
  );
}
