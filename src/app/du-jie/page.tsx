"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import WarningBanner from "@/components/WarningBanner";
import GuCard from "@/components/GuCard";
import DiBuDaoHang from "@/components/DiBuDaoHang";
import { useXiuShiStore } from "@/store/useXiuShiStore";
import {
  getNengLiangDengJiMing,
  getNengLiangShangXian,
  getNengLiangYuLiang,
} from "@/constants/zhenYuan";
import {
  DU_JIE_PEI_ZHI,
  DU_JIE_SHUN_XU,
  getDuJieDaoHenJiaCheng,
  getDuJiePeiZhi,
  jiSuanYingJieChengGongLv,
  type YingJieJieGuo,
} from "@/lib/duJieGuiZe";
import {
  DU_JIE_GUI_ZE_SHUO_MING,
  DU_JIE_WEN_AN,
} from "@/data/mock/duJieData";
import { formatNianYue } from "@/lib/shiJieShiJian";

interface YingJieZhanBao {
  jieGuo: YingJieJieGuo;
  wenAn: string;
}

/**
 * 时间快进卡片
 *
 * 蛊仙快进会同步推进灾劫倒计时；未辟仙窍的低境界只推进蛊界历。
 * 支持年 / 月两种单位，寿元按累计满十二个月扣一年。
 */
function KuaiJinKa({ shiGuXian }: { shiGuXian: boolean }) {
  const xiuShi = useXiuShiStore((s) => s.xiuShi);
  const kuaiJinShiJieYue = useXiuShiStore((s) => s.kuaiJinShiJieYue);
  const daoJiShi = Math.max(0, xiuShi.zaiJieDaoJiShi ?? 0);
  const [danWei, setDanWei] = useState<"nian" | "yue">("nian");
  const [ziDingYiShu, setZiDingYiShu] = useState("");
  const [fanKui, setFanKui] = useState<{ ok: boolean; msg: string } | null>(
    null
  );

  const yuShe = danWei === "nian" ? [1, 5, 10, 50, 100] : [1, 3, 6, 12, 36];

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
    kuaiJin(shuLiang);
    setZiDingYiShu("");
  };

  return (
    <GuCard variant="gold" className="p-4">
      <div className="flex items-center justify-between gap-3 mb-3 pb-2 border-b border-[var(--xian-line)]">
        <h3 className="title-serif text-sm text-[var(--xian-gold)] tracking-wider">
          时间快进
        </h3>
        <span className="font-mono text-[10px] text-[var(--xian-muted)]">
          {shiGuXian ? `距灾劫 ${formatNianYue(daoJiShi)}` : "蛊界历快进"}
        </span>
      </div>
      <p className="font-mono text-[10px] text-[var(--xian-muted)] leading-relaxed mb-3">
        {shiGuXian
          ? "可直接快进蛊界年数或月数：累计满十二个月扣一年寿元（至少保留一年），灾劫倒计时同步推进。"
          : "仙窍未辟，暂不触发灾劫。快进只推进蛊界历并按整年扣寿元（至少保留一年），用来跳过等待。"}
      </p>
      <div className="flex items-center justify-between mb-2">
        <span className="font-mono text-[10px] text-[var(--xian-muted)]">
          快进单位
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
      <div className="grid grid-cols-5 gap-1.5 mb-3">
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
          快进
        </button>
      </div>
      {shiGuXian && (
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

/** 主动应劫：倒计时、仙元消耗与道痕结算均由 store 同步完成。 */
export default function DuJiePage() {
  const xiuShi = useXiuShiStore((s) => s.xiuShi);
  const yingJie = useXiuShiStore((s) => s.yingJie);
  const [tiShi, setTiShi] = useState("");
  const [zhanBao, setZhanBao] = useState<YingJieZhanBao | null>(null);
  const yingJieLock = useRef(false);

  const shiGuXian = xiuShi.zhuanShu >= 6 && Boolean(xiuShi.xianQiaoLeiXing);
  const peiZhi = getDuJiePeiZhi(xiuShi.zhuanShu);
  const wenAn = DU_JIE_WEN_AN[peiZhi.leiXing];
  const daoJiShi = xiuShi.zaiJieDaoJiShi ?? 0;
  const xianYuanShangXian = getNengLiangShangXian(xiuShi.zhuanShu, xiuShi.ziZhi);
  const xianYuanYuLiang = getNengLiangYuLiang(xiuShi);
  const zhuXiuDaoHen =
    xiuShi.daoHenLieBiao.find((d) => d.leiXing === xiuShi.zhuXiuLiuPai)?.shuLiang ?? 0;
  const daoHenJiaCheng = getDuJieDaoHenJiaCheng(xiuShi.zhuanShu, zhuXiuDaoHen);
  const chengGongLv = jiSuanYingJieChengGongLv(xiuShi.zhuanShu, zhuXiuDaoHen);
  const xianYuanBuZu = xianYuanYuLiang < peiZhi.xianYuanXiaoHao;
  const keYingJie = daoJiShi <= 0 && !xianYuanBuZu;

  const handleYingJie = () => {
    if (yingJieLock.current) return;
    yingJieLock.current = true;
    setTiShi("");
    const jieGuo = yingJie();
    if (
      !jieGuo.ok ||
      typeof jieGuo.chengGong !== "boolean" ||
      !jieGuo.zaiJieLeiXing
    ) {
      setTiShi(jieGuo.msg);
      yingJieLock.current = false;
      return;
    }
    setZhanBao({
      jieGuo,
      wenAn:
        DU_JIE_WEN_AN[jieGuo.zaiJieLeiXing][
          jieGuo.chengGong ? "chengGong" : "shiBai"
        ],
    });
    yingJieLock.current = false;
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--xian-base)] pb-20">
      <WarningBanner variant="gold" />

      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="px-4 pt-4 pb-3 border-b border-[var(--xian-line)]"
      >
        <div className="max-w-md mx-auto">
          <h1 className="title-serif text-2xl text-[var(--xian-gold)] tracking-widest mb-1">
            仙窍应劫
          </h1>
          <p className="font-mono text-xs text-[var(--xian-muted)] tracking-[0.2em]">
            灾劫临窍，道痕承天
          </p>
        </div>
      </motion.div>

      <div className="flex-1 px-4 py-4 max-w-md mx-auto w-full space-y-4">
        <KuaiJinKa shiGuXian={shiGuXian} />

        {!shiGuXian ? (
          <GuCard className="p-5 text-center">
            <div className="title-serif text-lg text-[var(--xian-muted)] mb-2">
              仙窍未辟
            </div>
            <p className="font-mono text-xs text-[var(--xian-muted)] leading-relaxed mb-4">
              唯有成就蛊仙、开辟仙窍，方有天地灾劫降临。
            </p>
            <Link
              href="/jing-jie-tu-po"
              className="inline-block px-5 py-2 border border-[var(--xian-gold)] text-[var(--xian-gold)] font-mono text-xs tracking-widest"
            >
              升级境界
            </Link>
          </GuCard>
        ) : (
          <>
            <GuCard variant="gold" className="p-4">
              <div className="flex items-start justify-between gap-3 mb-4 pb-3 border-b border-[var(--xian-line)]">
                <div>
                  <div className="font-mono text-[10px] text-[var(--xian-muted)] tracking-wider mb-1">
                    当前灾劫
                  </div>
                  <div className="title-serif text-2xl text-[var(--xian-gold)] tracking-widest">
                    {peiZhi.leiXing}
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-mono text-[10px] text-[var(--xian-muted)] mb-1">
                    已成功应劫
                  </div>
                  <div className="title-serif text-xl text-[var(--xian-primary)]">
                    {xiuShi.duJieCiShu ?? 0} 次
                  </div>
                </div>
              </div>

              <p className="font-mono text-[11px] text-[var(--xian-muted)] leading-relaxed mb-3">
                {wenAn.yuZhao}
              </p>
              <p className="font-mono text-[11px] text-[var(--xian-ink)] leading-relaxed">
                {wenAn.kaiChang}
              </p>
              <div className="mt-4 pt-3 border-t border-[var(--xian-line)]/60 flex items-center justify-between gap-3">
                <span className="font-mono text-[10px] text-[var(--xian-muted)]">
                  当前修为：{xiuShi.zhuanShu} 转 · {xiuShi.xiaoJingJie}
                </span>
                <Link
                  href="/jing-jie-tu-po"
                  className="shrink-0 px-4 py-2 border border-[var(--xian-gold)] text-[var(--xian-gold)] font-mono text-xs tracking-widest"
                >
                  升级境界
                </Link>
              </div>
            </GuCard>

            <GuCard className="p-4">
              <div className="grid grid-cols-2 gap-3 text-center">
                <div className="p-3 border border-[var(--xian-line)]/60">
                  <div className="font-mono text-[10px] text-[var(--xian-muted)] mb-1">
                    灾劫倒计时
                  </div>
                  <div
                    className="title-serif text-xl"
                    style={{
                      color:
                        daoJiShi <= 0 ? "var(--xian-danger)" : "var(--xian-primary)",
                    }}
                  >
                    {daoJiShi <= 0 ? "灾劫已至" : formatNianYue(daoJiShi)}
                  </div>
                </div>
                <div className="p-3 border border-[var(--xian-line)]/60">
                  <div className="font-mono text-[10px] text-[var(--xian-muted)] mb-1">
                    本次成功率 · 游戏化
                  </div>
                  <div className="title-serif text-xl text-[var(--xian-gold)]">
                    {chengGongLv}%
                  </div>
                </div>
              </div>

              <div className="mt-4 space-y-2 font-mono text-[11px]">
                <div className="flex justify-between gap-3">
                  <span className="text-[var(--xian-muted)]">
                    {getNengLiangDengJiMing(xiuShi.zhuanShu)}
                  </span>
                  <span className={xianYuanBuZu ? "text-[var(--xian-danger)]" : "text-[var(--xian-primary)]"}>
                    {xianYuanYuLiang}/{xianYuanShangXian}（消耗 {peiZhi.xianYuanXiaoHao}）
                  </span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-[var(--xian-muted)]">主修道痕加成</span>
                  <span className="text-[var(--xian-gold)]">
                    {peiZhi.jiChuChengGongLv}% + {daoHenJiaCheng}%
                  </span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-[var(--xian-muted)]">成功道痕奖励</span>
                  <span className="text-[var(--xian-gold)]">
                    {xiuShi.zhuXiuLiuPai} +{peiZhi.daoHenJiangLi}
                  </span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-[var(--xian-muted)]">失败道痕损毁</span>
                  <span className="text-[var(--xian-danger)]">主修道痕 10%</span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleYingJie}
                aria-disabled={!keYingJie}
                className="w-full mt-4 py-3 border font-mono text-sm tracking-[0.3em] transition-opacity"
                style={{
                  borderColor: keYingJie ? "var(--xian-gold)" : "var(--xian-line)",
                  color: keYingJie ? "var(--xian-gold)" : "var(--xian-muted)",
                  backgroundColor: keYingJie
                    ? "rgba(197, 160, 89, 0.1)"
                    : "transparent",
                }}
              >
                {daoJiShi > 0 ? "灾劫未至" : xianYuanBuZu ? "仙元不足" : "迎 劫"}
              </button>
              {tiShi && (
                <p className="font-mono text-[11px] text-[var(--xian-danger)] text-center mt-3 leading-relaxed">
                  {tiShi}
                </p>
              )}
              <p className="font-mono text-[9px] text-[var(--xian-muted)]/70 text-center mt-3 leading-relaxed">
                结算后距下次应劫 {peiZhi.zhouQiNian} 年；现实一天按蛊界一年递减。
              </p>
            </GuCard>
          </>
        )}

        <GuCard className="p-4">
          <h3 className="title-serif text-sm text-[var(--xian-gold)] tracking-wider mb-3 pb-2 border-b border-[var(--xian-line)]/60">
            四劫道痕
          </h3>
          <div className="grid grid-cols-4 gap-1 text-center">
            {DU_JIE_SHUN_XU.map((leiXing) => (
              <div key={leiXing}>
                <div className="font-mono text-[10px] text-[var(--xian-muted)]">
                  {leiXing}
                </div>
                <div className="font-mono text-[11px] text-[var(--xian-gold)]">
                  +{DU_JIE_PEI_ZHI[leiXing].daoHenJiangLi}
                </div>
              </div>
            ))}
          </div>
        </GuCard>

        <GuCard className="p-4">
          <h3 className="title-serif text-sm text-[var(--xian-primary)] tracking-wider mb-3 pb-2 border-b border-[var(--xian-line)]/60">
            应劫须知
          </h3>
          <div className="space-y-2">
            {DU_JIE_GUI_ZE_SHUO_MING.map((shuoMing) => (
              <p
                key={shuoMing}
                className="font-mono text-[10px] text-[var(--xian-muted)] leading-relaxed"
              >
                {shuoMing}
              </p>
            ))}
            <p className="font-mono text-[10px] text-[var(--xian-muted)] leading-relaxed">
              主修道痕每积累一份当次奖励数量，成功率增加 5 个百分点，至多增加 20 个百分点；失败损毁比例同为游戏化规则。
            </p>
          </div>
        </GuCard>
      </div>

      <AnimatePresence>
        {zhanBao && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/70 z-50"
              onClick={() => setZhanBao(null)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 16 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none"
            >
              <div className="w-full max-w-sm pointer-events-auto">
                <GuCard
                  variant={zhanBao.jieGuo.chengGong ? "gold" : "default"}
                  className="p-5"
                >
                  <div className="text-center mb-3">
                    <div className="font-mono text-[10px] text-[var(--xian-muted)] tracking-widest mb-2">
                      {zhanBao.jieGuo.zaiJieLeiXing} · 应劫战报
                    </div>
                    <h2
                      className="title-serif text-2xl tracking-widest"
                      style={{
                        color: zhanBao.jieGuo.chengGong
                          ? "var(--xian-gold)"
                          : "var(--xian-danger)",
                      }}
                    >
                      {zhanBao.jieGuo.chengGong ? "渡劫成功" : "应劫失败"}
                    </h2>
                  </div>
                  <p className="font-mono text-[11px] text-[var(--xian-ink)] leading-relaxed mb-4">
                    {zhanBao.wenAn}
                  </p>
                  <div className="py-3 border-y border-[var(--xian-line)]/60 space-y-2 font-mono text-xs text-center">
                    <p className="text-[var(--xian-muted)]">
                      仙元 -{zhanBao.jieGuo.xianYuanXiaoHao}
                    </p>
                    <p
                      style={{
                        color:
                          (zhanBao.jieGuo.daoHenBianHua ?? 0) >= 0
                            ? "var(--xian-gold)"
                            : "var(--xian-danger)",
                      }}
                    >
                      主修道痕 {(zhanBao.jieGuo.daoHenBianHua ?? 0) >= 0 ? "+" : ""}
                      {zhanBao.jieGuo.daoHenBianHua ?? 0}
                    </p>
                    <p className="text-[var(--xian-muted)] leading-relaxed">
                      {zhanBao.jieGuo.msg}
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-2 mt-4">
                    <button
                      type="button"
                      onClick={() => setZhanBao(null)}
                      className="py-2 border border-[var(--xian-line)] text-[var(--xian-muted)] font-mono text-xs tracking-widest"
                    >
                      继续修行
                    </button>
                    <Link
                      href="/jing-jie-tu-po"
                      className="py-2 border border-[var(--xian-gold)] text-[var(--xian-gold)] font-mono text-xs tracking-widest text-center"
                    >
                      升级境界
                    </Link>
                  </div>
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
