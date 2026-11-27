"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import GuCard from "@/components/GuCard";
import GuButton from "@/components/GuButton";
import DiBuDaoHang from "@/components/DiBuDaoHang";
import WarningBanner from "@/components/WarningBanner";
import { useXiuShiStore } from "@/store/useXiuShiStore";
import { guChongList } from "@/data/mock";
import { guDouDuiShouList } from "@/data/mock/guDouData";
import {
  getNengLiangMingCheng,
  getNengLiangShangXian,
  getNengLiangYuLiang,
} from "@/constants/zhenYuan";
import {
  jiSuanCuiGu,
  jiSuanWanJiaXueLiang,
  jiSuanDunZou,
  jiSuanDiRenShangHai,
  jiSuanTiaoXi,
  jiSuanShaZhao,
  jiSuanShaZhaoHaoFei,
  jiSuanKeYongShaZhao,
} from "@/lib/guDou";
import { getKongQiaoChengShu } from "@/lib/kongQiaoRongLiang";
import {
  duQuGuDouShengLiCiShu,
  duQuGuDouDaoHenMeiRi,
  jiSuanGuDouYuanShi,
} from "@/lib/guDouJiangLi";
import type {
  GuDouDiShou,
  GuDouJieDuan,
  GuDouZhanBao,
} from "@/types/guDou";

/**
 * 蛊斗
 *
 * 整个网站最需要「好玩」的地方：
 *   催蛊吃真元、杀招要凑齐蛊、调息是赌、遁走看资质。
 * 每一回合都得在「打出去」和「留口气」之间选一次。
 */

/** 开局三只杂蛊：新号空窍里没有玩意儿，先给点能打的 */
const KAI_JU_GU = ["jiu-chong", "tong-pi-gu", "yue-guang-gu"];

const ZI_ZHI_XI_SHU: Record<string, number> = {
  甲等: 0.2,
  乙等: 0.12,
  丙等: 0.05,
  丁等: 0.0,
};

interface ZhanDouZhuangTai {
  duiShou: GuDouDiShou;
  diXueLiang: number;
  woXueLiang: number;
  woXueLiangShangXian: number;
  zhenYuan: number;
  zhenYuanShangXian: number;
  huiHe: number;
  jieDuan: GuDouJieDuan;
  zhanBao: GuDouZhanBao[];
  shouShang: boolean;
}

export default function GuDouPage() {
  const xiuShi = useXiuShiStore((s) => s.xiuShi);
  const xiaoHaoZhenYuan = useXiuShiStore((s) => s.xiaoHaoZhenYuan);
  const huiFuZhenYuan = useXiuShiStore((s) => s.huiFuZhenYuan);
  const huoDeGuChong = useXiuShiStore((s) => s.huoDeGuChong);
  const jieSuanGuDouShengLi = useXiuShiStore((s) => s.jieSuanGuDouShengLi);
  const updateXiuShi = useXiuShiStore((s) => s.updateXiuShi);
  const yiJieSuanRef = useRef(false);

  // 今日已领道痕次数：日期只在客户端取，避免服务端预渲染与本地时区不一致导致水合错位
  const [jinRiDaoHen, setJinRiDaoHen] = useState(0);
  useEffect(() => {
    setJinRiDaoHen(
      duQuGuDouDaoHenMeiRi(
        useXiuShiStore.getState().xiuShi,
        new Date().toLocaleString("zh-CN", { hour12: false }),
      ),
    );
  }, [xiuShi.daoHenLieBiao, xiuShi.guDouDaoHenMeiRi]);

  const [zhanDou, setZhanDou] = useState<ZhanDouZhuangTai | null>(null);
  const [jieSuan, setJieSuan] = useState<{
    sheng: boolean;
    wenAn: string;
    jiangLi?: string[];
    /** 结算后的小境界与转数，用于胜利弹窗二选一 CTA（巅峰→突破） */
    xiaoJingJie?: string;
    zhuanShu?: number;
  } | null>(null);

  const nengLiangMing = getNengLiangMingCheng(xiuShi.zhuanShu);
  const zhenYuanShangXian = getNengLiangShangXian(xiuShi.zhuanShu, xiuShi.ziZhi, xiuShi.kongQiaoChengShu);
  const zhenYuanDongQian = getNengLiangYuLiang(xiuShi);
  const ziZhiXiShu = ZI_ZHI_XI_SHU[xiuShi.ziZhi] ?? 0;
  const kongQiaoChengShu = getKongQiaoChengShu(xiuShi);

  /** 空窍里活着的蛊 */
  const kongQiaoGu = useMemo(
    () =>
      xiuShi.kongQiaoFanGu
        .filter((g) => g.zhuangTai !== "陨落")
        .map((g) => guChongList.find((x) => x.id === g.guChongId))
        .filter((g): g is NonNullable<typeof g> => Boolean(g))
        .filter((g) => g.zhuanShu <= xiuShi.zhuanShu + 1),
    [xiuShi.kongQiaoFanGu, xiuShi.zhuanShu]
  );

  const kongQiaoIds = kongQiaoGu.map((g) => g.id);

  /** 与纯规则及内存测试共用同一可用性口径。 */
  const keYongShaZhao = useMemo(
    () => jiSuanKeYongShaZhao(xiuShi),
    [xiuShi]
  );

  function tianBao(
    zhuanTai: ZhanDouZhuangTai,
    tiao: Omit<GuDouZhanBao, "huiHe">
  ): GuDouZhanBao[] {
    return [{ ...tiao, huiHe: zhuanTai.huiHe }, ...zhuanTai.zhanBao].slice(0, 40);
  }

  function kaiZhan(duiShou: GuDouDiShou) {
    const xueLiangShangXian = jiSuanWanJiaXueLiang(xiuShi.zhuanShu);
    setJieSuan(null);
    yiJieSuanRef.current = false;
    setZhanDou({
      duiShou,
      diXueLiang: duiShou.xueLiang,
      woXueLiang: xueLiangShangXian,
      woXueLiangShangXian: xueLiangShangXian,
      zhenYuan: zhenYuanDongQian,
      zhenYuanShangXian,
      huiHe: 1,
      jieDuan: "jiaoZhan",
      zhanBao: [
        {
          huiHe: 1,
          shiShui: "天",
          neiRong: `${duiShou.mingCheng}挡在路前。${duiShou.qingBao}`,
        },
      ],
      shouShang: false,
    });
  }

  /** 同一战斗只允许一次胜利结算，奖励由 store 单次写入。 */
  function shengLi(zhuanTai: ZhanDouZhuangTai) {
    if (yiJieSuanRef.current) return;
    const jieGuo = jieSuanGuDouShengLi(zhuanTai.duiShou.id);
    if (!jieGuo.ok) return;
    yiJieSuanRef.current = true;
    // 取结算写入后的最新修士态，避免闭包里的 xiuShi 是旧值；用于胜利 CTA 二选一。
    const xin = useXiuShiStore.getState().xiuShi;
    setJieSuan({
      sheng: true,
      wenAn: jieGuo.msg,
      jiangLi: jieGuo.jiangLi,
      xiaoJingJie: xin.xiaoJingJie,
      zhuanShu: xin.zhuanShu,
    });
    setZhanDou({ ...zhuanTai, jieDuan: "shengLi" });
  }

  /** 结算失败 */
  function shiBai(zhuanTai: ZhanDouZhuangTai) {
    const sunShi = Math.max(5, Math.round(xiuShi.yuanShi * 0.05));
    updateXiuShi({ yuanShi: Math.max(0, xiuShi.yuanShi - sunShi) });
    setJieSuan({
      sheng: false,
      wenAn: `你被${zhuanTai.duiShou.mingCheng}打得吐血而退，身上元石掉了 ${sunShi} 枚。`,
      jiangLi: ["修为未失，但这一败记下了。"],
    });
    setZhanDou({ ...zhuanTai, jieDuan: "shiBai" });
  }

  /** 敌人回合 */
  function diRenHuiHe(zhuanTai: ZhanDouZhuangTai) {
    const { shangHai, baoJi } = jiSuanDiRenShangHai(zhuanTai.duiShou, false);
    const woXueLiang = Math.max(0, zhuanTai.woXueLiang - shangHai);
    let zhanBao = tianBao(zhuanTai, {
      shiShui: "敌",
      neiRong: baoJi
        ? `${zhuanTai.duiShou.mingCheng}暴起一击，正中要害！`
        : `${zhuanTai.duiShou.mingCheng}反手打来。`,
      shangHai,
      leiXing: baoJi ? "zhongJi" : "puTong",
    });

    // 血手吸血
    let diXueLiang = zhuanTai.diXueLiang;
    if (zhuanTai.duiShou.id === "gd-08") {
      const xi = Math.round(shangHai * 0.3);
      diXueLiang = Math.min(zhuanTai.duiShou.xueLiang, diXueLiang + xi);
      zhanBao = [
        {
          huiHe: zhuanTai.huiHe,
          shiShui: "敌",
          neiRong: `血手吸走 ${xi} 点血气回复自身。`,
        },
        ...zhanBao,
      ];
    }

    const xinZhuangTai: ZhanDouZhuangTai = {
      ...zhuanTai,
      woXueLiang,
      diXueLiang,
      zhanBao,
      huiHe: zhuanTai.huiHe + 1,
      shouShang: shangHai > 0,
    };

    if (woXueLiang <= 0) {
      shiBai(xinZhuangTai);
      return;
    }
    setZhanDou(xinZhuangTai);
  }

  function cuiGu(guId: string) {
    if (!zhanDou || zhanDou.jieDuan !== "jiaoZhan") return;
    const gu = guChongList.find((g) => g.id === guId);
    if (!gu) return;

    const jieGuo = jiSuanCuiGu(gu, zhanDou.zhenYuan, zhanDou.duiShou, 0);
    if (!jieGuo.keYong) {
      setZhanDou({
        ...zhanDou,
        zhanBao: tianBao(zhanDou, {
          shiShui: "天",
          neiRong: jieGuo.wenAn,
        }),
      });
      return;
    }

    xiaoHaoZhenYuan(jieGuo.haoFei);
    const diXueLiang = Math.max(0, zhanDou.diXueLiang - jieGuo.shangHai);
    const xinZhuangTai: ZhanDouZhuangTai = {
      ...zhanDou,
      zhenYuan: zhanDou.zhenYuan - jieGuo.haoFei,
      diXueLiang,
      zhanBao: tianBao(zhanDou, {
        shiShui: "我",
        neiRong: jieGuo.wenAn,
        shangHai: jieGuo.shangHai,
      }),
    };

    if (diXueLiang <= 0) {
      shengLi(xinZhuangTai);
      return;
    }
    diRenHuiHe(xinZhuangTai);
  }

  function yongShaZhao(shaZhaoId: string) {
    if (!zhanDou || zhanDou.jieDuan !== "jiaoZhan") return;
    const jieGuo = jiSuanShaZhao(
      shaZhaoId,
      kongQiaoIds,
      zhanDou.zhenYuan,
      ziZhiXiShu,
      undefined,
      kongQiaoChengShu,
      xiuShi
    );

    if (jieGuo.haoFei <= 0 && !jieGuo.chengGong) {
      setZhanDou({
        ...zhanDou,
        zhanBao: tianBao(zhanDou, { shiShui: "天", neiRong: jieGuo.wenAn }),
      });
      return;
    }

    xiaoHaoZhenYuan(jieGuo.haoFei);
    const diXueLiang = Math.max(0, zhanDou.diXueLiang - jieGuo.shangHai);
    const woXueLiang = Math.max(0, zhanDou.woXueLiang - jieGuo.fanShi);
    const xinZhuangTai: ZhanDouZhuangTai = {
      ...zhanDou,
      zhenYuan: zhanDou.zhenYuan - jieGuo.haoFei,
      diXueLiang,
      woXueLiang,
      zhanBao: tianBao(zhanDou, {
        shiShui: "我",
        neiRong: jieGuo.wenAn,
        shangHai: jieGuo.chengGong ? jieGuo.shangHai : undefined,
        leiXing: jieGuo.chengGong ? "zhongJi" : "fanShi",
      }),
    };

    if (woXueLiang <= 0) {
      shiBai(xinZhuangTai);
      return;
    }
    if (diXueLiang <= 0) {
      shengLi(xinZhuangTai);
      return;
    }
    diRenHuiHe(xinZhuangTai);
  }

  function tiaoXi() {
    if (!zhanDou || zhanDou.jieDuan !== "jiaoZhan") return;
    const xinZhenYuan = jiSuanTiaoXi(zhanDou.zhenYuan, zhanDou.zhenYuanShangXian);
    huiFuZhenYuan(xinZhenYuan - zhanDou.zhenYuan);
    const xinZhuangTai: ZhanDouZhuangTai = {
      ...zhanDou,
      zhenYuan: xinZhenYuan,
      zhanBao: tianBao(zhanDou, {
        shiShui: "我",
        neiRong: `就地调息，${nengLiangMing}回到 ${xinZhenYuan}。`,
        leiXing: "huiFu",
      }),
    };
    diRenHuiHe(xinZhuangTai);
  }

  function dunZou() {
    if (!zhanDou || zhanDou.jieDuan !== "jiaoZhan") return;
    const gaiLv = jiSuanDunZou(ziZhiXiShu, zhanDou.duiShou.zhuanShu, xiuShi);
    if (Math.random() < gaiLv) {
      setJieSuan({
        sheng: false,
        wenAn: `你抢在${zhanDou.duiShou.mingCheng}合围前遁走，未分胜负。`,
        jiangLi: ["留得青山在。"],
      });
      setZhanDou({ ...zhanDou, jieDuan: "taoZou" });
      return;
    }
    const xinZhuangTai: ZhanDouZhuangTai = {
      ...zhanDou,
      zhanBao: tianBao(zhanDou, {
        shiShui: "天",
        neiRong: `遁走失败（成功率 ${(gaiLv * 100).toFixed(0)}%）。`,
      }),
    };
    diRenHuiHe(xinZhuangTai);
  }

  function lingQuKaiJuGu() {
    const huoDe: string[] = [];
    for (const id of KAI_JU_GU) {
      const jieGuo = huoDeGuChong(id);
      if (jieGuo.ok) huoDe.push(jieGuo.msg);
    }
    setJieSuan(null);
    if (huoDe.length === 0) return;
    // 用一次空触发重渲染
    setZhanDou(null);
  }

  const zhengZaiZhanDou = zhanDou?.jieDuan === "jiaoZhan";
  const woXueLiang = zhanDou?.woXueLiang ?? 0;
  const xueLiangBi = zhanDou
    ? Math.max(0, (woXueLiang / zhanDou.woXueLiangShangXian) * 100)
    : 100;
  const diXueBi = zhanDou
    ? Math.max(0, (zhanDou.diXueLiang / zhanDou.duiShou.xueLiang) * 100)
    : 100;

  return (
    <div className="min-h-screen flex flex-col bg-[var(--xian-base)] pb-20">
      <WarningBanner variant="blood" />

      {/* 标题 */}
      <div className="px-4 py-4 text-center border-b border-[var(--xian-line)]">
        <h1 className="title-serif text-2xl text-[var(--xian-gold)] tracking-[0.2em] mb-1">
          蛊 斗
        </h1>
        <p className="font-mono text-[11px] text-[var(--xian-muted)] tracking-wider">
          蛊师的架，从来是拿蛊和真元拼出来的
        </p>
      </div>

      <div className="flex-1 px-4 py-4 space-y-4 max-w-md mx-auto w-full">
        {/* 空窍空着：先给开局蛊 */}
        {kongQiaoGu.length === 0 && !zhanDou && (
          <GuCard className="p-4">
            <h3 className="title-serif text-sm text-[var(--xian-gold)] mb-2">
              空窍空空，先领几只杂蛊
            </h3>
            <p className="font-mono text-[11px] text-[var(--xian-muted)] leading-relaxed mb-3">
              空窍里一只蛊都没有，上去就是送死。这是家族分给你的三只一转杂蛊，
              先用着，往后自己炼好的再换。
            </p>
            <GuButton variant="gold" className="w-full" onClick={lingQuKaiJuGu}>
              领取开局杂蛊（酒虫 · 铜皮蛊 · 月光蛊）
            </GuButton>
          </GuCard>
        )}

        {/* 我的状态 */}
        <GuCard className="p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="font-mono text-[10px] text-[var(--xian-muted)] tracking-wider">
              气血
            </span>
            <span className="font-mono text-xs text-[var(--xian-danger)] font-bold">
              {zhanDou ? `${woXueLiang} / ${zhanDou.woXueLiangShangXian}` : jiSuanWanJiaXueLiang(xiuShi.zhuanShu)}
            </span>
          </div>
          <div className="w-full h-2 bg-[var(--xian-line)] skew-progress overflow-hidden mb-3">
            <motion.div
              animate={{ width: `${xueLiangBi}%` }}
              className="h-full bg-[var(--xian-danger)]"
            />
          </div>

          <div className="flex items-center justify-between mb-2">
            <span className="font-mono text-[10px] text-[var(--xian-muted)] tracking-wider">
              {nengLiangMing}
            </span>
            <span className="font-mono text-xs text-[var(--xian-gold)] font-bold">
              {zhanDou ? `${zhanDou.zhenYuan} / ${zhanDou.zhenYuanShangXian}` : `${zhenYuanDongQian} / ${zhenYuanShangXian}`}
            </span>
          </div>
          <div className="w-full h-2 bg-[var(--xian-line)] skew-progress overflow-hidden">
            <motion.div
              animate={{
                width: `${
                  zhanDou && zhanDou.zhenYuanShangXian > 0
                    ? (zhanDou.zhenYuan / zhanDou.zhenYuanShangXian) * 100
                    : (zhenYuanDongQian / Math.max(1, zhenYuanShangXian)) * 100
                }%`,
              }}
              className="h-full bg-[var(--xian-gold)]"
            />
          </div>
        </GuCard>

        {/* 战斗区 */}
        <AnimatePresence mode="wait">
          {zhanDou ? (
            <motion.div
              key="zhandou"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              className="space-y-3"
            >
              {/* 对手 */}
              <GuCard variant="blood" className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <div className="title-serif text-base text-[var(--xian-danger)]">
                      {zhanDou.duiShou.mingCheng}
                    </div>
                    <div className="font-mono text-[10px] text-[var(--xian-muted)] mt-0.5">
                      {zhanDou.duiShou.zhuanShu}转 · {zhanDou.duiShou.liuPai} · 第 {zhanDou.huiHe} 回合
                    </div>
                  </div>
                  <div className="font-mono text-xs text-[var(--xian-danger)] font-bold">
                    {zhanDou.diXueLiang} / {zhanDou.duiShou.xueLiang}
                  </div>
                </div>
                <div className="w-full h-2.5 bg-[var(--xian-line)] skew-progress overflow-hidden">
                  <motion.div
                    animate={{ width: `${diXueBi}%` }}
                    className="h-full bg-[var(--xian-danger)]"
                  />
                </div>
                {zhanDou.duiShou.teShu && (
                  <p className="font-mono text-[10px] text-[var(--xian-danger)]/70 mt-2 leading-relaxed">
                    ⚠ {zhanDou.duiShou.teShu}
                  </p>
                )}
              </GuCard>

              {/* 可用的蛊 */}
              {zhengZaiZhanDou && (
                <>
                  <div>
                    <h4 className="font-mono text-[10px] text-[var(--xian-muted)] tracking-wider mb-2">
                      催蛊（吃真元，转数越高越痛）
                    </h4>
                    <div className="grid grid-cols-2 gap-2">
                      {kongQiaoGu.map((gu) => {
                        const haoFei = gu.zhuanShu * 2;
                        const gou = (zhanDou?.zhenYuan ?? 0) >= haoFei;
                        return (
                          <button
                            key={gu.id}
                            disabled={!gou}
                            onClick={() => cuiGu(gu.id)}
                            className={`text-left p-2.5 border clip-card transition-colors ${
                              gou
                                ? "border-[var(--xian-line)] hover:border-[var(--xian-gold)] active:bg-[var(--xian-gold)]/10"
                                : "border-[var(--xian-line)]/40 opacity-40"
                            }`}
                          >
                            <div className="title-serif text-xs text-[var(--xian-primary)] truncate">
                              {gu.mingCheng}
                            </div>
                            <div className="font-mono text-[9px] text-[var(--xian-muted)] mt-0.5">
                              {gu.zhuanShu}转 · {gu.leiXing} · {haoFei}真元
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* 杀招 */}
                  {keYongShaZhao.length > 0 ? (
                    <div>
                      <h4 className="font-mono text-[10px] text-[var(--xian-gold)] tracking-wider mb-2">
                        可结凡道攻伐杀招（伤害爆炸，失败反噬）
                      </h4>
                      <div className="space-y-2">
                        {keYongShaZhao.map((s) => {
                          const haoFei = jiSuanShaZhaoHaoFei(
                            s.suoXuGuChong?.length ?? 0,
                            kongQiaoChengShu
                          );
                          const gou = (zhanDou?.zhenYuan ?? 0) >= haoFei;
                          return (
                            <button
                              key={s.id}
                              disabled={!gou}
                              onClick={() => yongShaZhao(s.id)}
                              className={`w-full text-left p-3 border clip-card transition-colors ${
                                gou
                                  ? "border-[var(--xian-gold)]/60 hover:border-[var(--xian-gold)] active:bg-[var(--xian-gold)]/10"
                                  : "border-[var(--xian-line)]/40 opacity-40"
                              }`}
                            >
                              <div className="title-serif text-sm text-[var(--xian-gold)]">
                                {s.mingCheng}
                              </div>
                              <div className="font-mono text-[9px] text-[var(--xian-muted)] mt-1">
                                {s.suoXuGuChong?.join(" · ")}　消耗 {haoFei} 真元
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ) : (
                    <div className="p-3 border border-[var(--xian-line)]/60 font-mono text-[10px] text-[var(--xian-muted)] leading-relaxed">
                      尚无可用攻伐杀招。可去
                      <Link href="/fang-shi" className="mx-1 text-[var(--xian-gold)] underline">
                        凡境坊市
                      </Link>
                      备齐底蛊，或往
                      <Link href="/sha-zhao" className="mx-1 text-[var(--xian-gold)] underline">
                        杀招图录
                      </Link>
                      推演。
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-2">
                    <GuButton variant="ghost" size="sm" onClick={tiaoXi}>
                      调息回气
                    </GuButton>
                    <GuButton variant="ghost" size="sm" onClick={dunZou}>
                      遁走
                    </GuButton>
                  </div>
                </>
              )}

              {/* 战报 */}
              <GuCard className="p-3">
                <div className="max-h-56 overflow-y-auto space-y-1.5">
                  {zhanDou.zhanBao.map((b, i) => (
                    <div key={i} className="font-mono text-[10px] leading-relaxed">
                      <span
                        className={
                          b.shiShui === "我"
                            ? "text-[var(--xian-gold)]"
                            : b.shiShui === "敌"
                              ? "text-[var(--xian-danger)]"
                              : "text-[var(--xian-muted)]"
                        }
                      >
                        [{b.huiHe}]
                      </span>{" "}
                      <span className="text-[var(--xian-primary)]/90">{b.neiRong}</span>
                      {typeof b.shangHai === "number" && (
                        <span
                          className={
                            b.leiXing === "fanShi"
                              ? "text-[var(--xian-danger)] ml-1"
                              : "text-[var(--xian-gold)] ml-1"
                          }
                        >
                          {b.leiXing === "fanShi" ? "-" : "-"}
                          {b.shangHai}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </GuCard>
            </motion.div>
          ) : (
            /* 选对手 */
            <motion.div
              key="xuanze"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-3"
            >
              <h3 className="font-mono text-[10px] text-[var(--xian-muted)] tracking-wider">
                青茅山一带的对手（越级挑战自己掂量）
              </h3>
              {xiuShi.zhuanShu <= 5 && (
                <p className="font-mono text-[10px] text-[var(--xian-gold)]/80 tracking-wider">
                  今日道痕 {jinRiDaoHen}/3
                  {jinRiDaoHen >= 3
                    ? " · 已领满，明日再来"
                    : " · 凡境每日前 3 胜各 +1 主修道痕（游戏化补全）"}
                </p>
              )}
              {guDouDuiShouList.map((d) => {
                const taiGao = d.zhuanShu - xiuShi.zhuanShu > 1;
                const ciQian = duQuGuDouShengLiCiShu(xiuShi, d.id);
                const shiJiYuanShi = jiSuanGuDouYuanShi(d.jiangLi.yuanShi, ciQian);
                const shouTongShuLiang = new Map<string, number>();
                for (const id of d.jiangLi.shouTongGuChongIds ?? []) {
                  shouTongShuLiang.set(id, (shouTongShuLiang.get(id) ?? 0) + 1);
                }
                const shouTongMing = [...shouTongShuLiang]
                  .map(([id, count]) => {
                    const ming = guChongList.find((gu) => gu.id === id)?.mingCheng;
                    return ming ? `${ming} ×${count}` : "";
                  })
                  .filter(Boolean)
                  .join("、");
                const gaiLvGuMing = guChongList.find(
                  (gu) => gu.id === d.jiangLi.guChongId,
                )?.mingCheng;
                return (
                  <GuCard key={d.id} className="p-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="title-serif text-sm text-[var(--xian-primary)]">
                            {d.mingCheng}
                          </span>
                          <span
                            className={`font-mono text-[9px] px-1.5 py-0.5 border ${
                              taiGao
                                ? "border-[var(--xian-danger)] text-[var(--xian-danger)]"
                                : "border-[var(--xian-line)] text-[var(--xian-muted)]"
                            }`}
                          >
                            {d.zhuanShu}转
                          </span>
                        </div>
                        <p className="font-mono text-[10px] text-[var(--xian-muted)] mt-1 leading-relaxed">
                          {d.qingBao}
                        </p>
                        <p className="font-mono text-[9px] text-[var(--xian-gold)]/70 mt-1 leading-relaxed">
                          {ciQian === 0 && d.jiangLi.shouTongGuChongIds?.length
                            ? "本规则首通待取"
                            : `第 ${ciQian + 1} 胜`}
                          {" · 元石 "}{shiJiYuanShi}（游戏化补全）
                          {ciQian === 0 && shouTongMing ? ` · 首通必得 ${shouTongMing}` : ""}
                          {gaiLvGuMing
                            ? ` · 随机 ${gaiLvGuMing} ${Math.round((d.jiangLi.guChongGaiLv ?? 0.2) * 100)}%`
                            : ""}
                        </p>
                      </div>
                      <GuButton
                        variant={taiGao ? "ghost" : "primary"}
                        size="sm"
                        onClick={() => kaiZhan(d)}
                      >
                        迎战
                      </GuButton>
                    </div>
                  </GuCard>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* 结算弹窗 */}
      <AnimatePresence>
        {jieSuan && !zhengZaiZhanDou && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/70 z-50"
              onClick={() => {
                setJieSuan(null);
                setZhanDou(null);
              }}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 20 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-[88%] max-w-sm"
            >
              <GuCard variant={jieSuan.sheng ? "gold" : "blood"} className="p-5">
                <h3
                  className={`title-serif text-lg text-center mb-3 tracking-widest ${
                    jieSuan.sheng ? "text-[var(--xian-gold)]" : "text-[var(--xian-danger)]"
                  }`}
                >
                  {jieSuan.sheng ? "胜" : "退"}
                </h3>
                <p className="font-mono text-xs text-[var(--xian-primary)] leading-relaxed mb-3">
                  {jieSuan.wenAn}
                </p>
                {jieSuan.jiangLi && jieSuan.jiangLi.length > 0 && (
                  <div className="border-t border-[var(--xian-line)] pt-3 mb-4 space-y-1">
                    {jieSuan.jiangLi.map((j, i) => (
                      <p
                        key={i}
                        className="font-mono text-[10px] text-[var(--xian-muted)]"
                      >
                        · {j}
                      </p>
                    ))}
                  </div>
                )}
                {!jieSuan.sheng && (
                  <div className="border-t border-[var(--xian-line)] pt-3 mb-4">
                    <p className="font-mono text-[10px] text-[var(--xian-muted)] leading-relaxed">
                      败而不馁：修为未失，元石可再赚。可
                      <Link
                        href="/xian-ji"
                        className="text-[var(--xian-gold)] hover:underline mx-1"
                      >
                        回仙籍打坐
                      </Link>
                      调息整备，或择弱敌再战。
                    </p>
                  </div>
                )}
                {jieSuan.sheng &&
                  (jieSuan.zhuanShu ?? 0) >= 1 &&
                  (jieSuan.zhuanShu ?? 0) <= 5 &&
                  jieSuan.xiaoJingJie === "巅峰" && (
                    <div className="border-t border-[var(--xian-line)] pt-3 mb-4">
                      <Link
                        href="/jing-jie-tu-po"
                        className="block text-center font-mono text-xs text-[var(--xian-gold)] hover:underline"
                      >
                        修为已达巅峰，前往突破 →
                      </Link>
                    </div>
                  )}
                {jieSuan.sheng &&
                  !(
                    (jieSuan.zhuanShu ?? 0) >= 1 &&
                    (jieSuan.zhuanShu ?? 0) <= 5 &&
                    jieSuan.xiaoJingJie === "巅峰"
                  ) && (
                    <div className="border-t border-[var(--xian-line)] pt-3 mb-4">
                      <p className="font-mono text-[10px] text-[var(--xian-muted)] leading-relaxed">
                        胜后仍有进益：可
                        <Link
                          href="/xian-ji"
                          className="text-[var(--xian-gold)] hover:underline mx-1"
                        >
                          回仙籍
                        </Link>
                        打坐炼化真元，或收起再择敌手。
                      </p>
                    </div>
                  )}
                <GuButton
                  variant="gold"
                  className="w-full"
                  onClick={() => {
                    setJieSuan(null);
                    setZhanDou(null);
                  }}
                >
                  收起
                </GuButton>
              </GuCard>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <div className="px-4 pb-2 text-center">
        <Link
          href="/shen-shi-zhong-shu"
          className="font-mono text-[10px] text-[var(--xian-muted)] hover:text-[var(--xian-primary)]"
        >
          ‹ 回神识中枢
        </Link>
      </div>

      <DiBuDaoHang />
    </div>
  );
}
