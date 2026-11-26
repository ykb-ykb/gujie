"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import WarningBanner from "@/components/WarningBanner";
import GuCard from "@/components/GuCard";
import DiBuDaoHang from "@/components/DiBuDaoHang";
import {
  useXiuShiStore,
  selectKongQiaoYaLi,
  selectYiBaoTi,
} from "@/store/useXiuShiStore";
import { guChongList } from "@/data/mock";
import {
  getNengLiangDengJiMing,
  getNengLiangShangXian,
  getNengLiangYuLiang,
} from "@/constants/zhenYuan";
import {
  getKongQiaoChengShu,
  getKongQiaoRongLiang,
  getKongQiaoZhanYong,
} from "@/lib/kongQiaoRongLiang";
import { getDuJiePeiZhi } from "@/lib/duJieGuiZe";
import { duQuXianQiaoYaLi, HUAN_JIE_XIAO_HAO_XIAN_YUAN } from "@/lib/xianQiaoYaLi";
import { formatNianYue } from "@/lib/shiJieShiJian";
import { GuChongLeiXing } from "@/types/guChong";
import type { ChiYouGuChong } from "@/types/guChong";

/**
 * 空窍 / 仙窍 管理页
 * 集中展示：空窍成数与蛊位、真元/仙元、仙窍类型/等级/灾劫、凡蛊与仙蛊列表，
 * 并接通喂养、批量喂养、立本命等已落地但此前无 UI 入口的 store 行为。
 * 仅读取/写入当前修士自身存档，不触碰任何其他用户数据。
 */

const ZHUANG_TAI_SE_CAI: Record<string, string> = {
  存活: "text-[var(--xian-primary)]",
  饥饿: "text-[var(--xian-gold)]",
  反噬: "text-[var(--xian-danger)]",
  陨落: "text-[var(--xian-muted)]",
  沉眠: "text-[var(--xian-muted)]",
};

function guMingCheng(id: string): string {
  return guChongList.find((g) => g.id === id)?.mingCheng ?? id;
}

function BaoShiDuTiao({ value }: { value: number }) {
  const v = Math.max(0, Math.min(100, value));
  const color =
    v >= 50
      ? "bg-[var(--xian-primary)]"
      : v >= 30
        ? "bg-[var(--xian-gold)]"
        : "bg-[var(--xian-danger)]";
  return (
    <div className="w-full h-1.5 bg-[var(--xian-base)] border border-[var(--xian-line)]">
      <div className={`h-full transition-all ${color}`} style={{ width: `${v}%` }} />
    </div>
  );
}

function NengLiangTiao({ yuLiang, shangXian }: { yuLiang: number; shangXian: number }) {
  const baiFen = shangXian > 0 ? Math.min(100, (yuLiang / shangXian) * 100) : 0;
  return (
    <div className="w-full h-2 bg-[var(--xian-base)] border border-[var(--xian-line)]">
      <div
        className="h-full bg-[var(--xian-gold)] transition-all"
        style={{ width: `${baiFen}%` }}
      />
    </div>
  );
}

function GuChongHang({
  gu,
  shiFouXianGu,
  youBenMing,
  onWeiYang,
  onBenMing,
  onShiYong,
}: {
  gu: ChiYouGuChong;
  shiFouXianGu: boolean;
  youBenMing: boolean;
  onWeiYang: (id: string) => void;
  onBenMing: (id: string) => void;
  onShiYong?: (id: string) => void;
}) {
  const yunLuo = gu.zhuangTai === "陨落";
  const guDingYi = guChongList.find((g) => g.id === gu.guChongId);
  const keShiYong =
    !!onShiYong &&
    !!guDingYi &&
    guDingYi.leiXing === GuChongLeiXing.XIAO_HAO &&
    !!guDingYi.shiYongXiaoGuo;
  return (
    <div className="py-2.5 border-b border-[var(--xian-line)]/50 last:border-b-0">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className={`font-mono text-xs shrink-0 ${ZHUANG_TAI_SE_CAI[gu.zhuangTai] ?? "text-[var(--xian-ink)]"}`}
          >
            {gu.zhuangTai}
          </span>
          <span className="title-serif text-sm text-[var(--xian-ink)] tracking-wider truncate">
            {guMingCheng(gu.guChongId)}
          </span>
          {gu.shiBenMingGu && (
            <span className="font-mono text-[9px] px-1 border border-[var(--xian-gold)] text-[var(--xian-gold)] shrink-0">
              本命
            </span>
          )}
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          {keShiYong && (
            <button
              type="button"
              disabled={yunLuo}
              onClick={() => onShiYong!(gu.guChongId)}
              className="px-2 py-1 border border-[var(--xian-gold)] text-[var(--xian-gold)] font-mono text-[10px] tracking-wider disabled:opacity-30 disabled:cursor-not-allowed"
            >
              使用
            </button>
          )}
          <button
            type="button"
            disabled={yunLuo || gu.baoShiDu >= 100}
            onClick={() => onWeiYang(gu.guChongId)}
            className="px-2 py-1 border border-[var(--xian-primary)] text-[var(--xian-primary)] font-mono text-[10px] tracking-wider disabled:opacity-30 disabled:cursor-not-allowed"
          >
            喂养
          </button>
          <button
            type="button"
            disabled={yunLuo || gu.shiBenMingGu || youBenMing}
            onClick={() => onBenMing(gu.guChongId)}
            className="px-2 py-1 border border-[var(--xian-gold)] text-[var(--xian-gold)] font-mono text-[10px] tracking-wider disabled:opacity-30 disabled:cursor-not-allowed"
          >
            立本命
          </button>
        </div>
      </div>
      <div className="mt-1.5 flex items-center gap-2">
        <BaoShiDuTiao value={gu.baoShiDu} />
        <span className="font-mono text-[10px] text-[var(--xian-muted)] shrink-0 w-8 text-right">
          {gu.baoShiDu}
        </span>
      </div>
    </div>
  );
}

function GuChongLieBiao({
  biaoTi,
  list,
  shiFouXianGu,
  youBenMing,
  onWeiYang,
  onBenMing,
  onShiYong,
  onPiLiang,
  piLiangLabel,
  emptyShuoMing,
}: {
  biaoTi: string;
  list: ChiYouGuChong[];
  shiFouXianGu: boolean;
  youBenMing: boolean;
  onWeiYang: (id: string) => void;
  onBenMing: (id: string) => void;
  onShiYong?: (id: string) => void;
  onPiLiang?: () => void;
  piLiangLabel?: string;
  emptyShuoMing: string;
}) {
  return (
    <GuCard className="p-4">
      <div className="flex items-center justify-between mb-3 pb-2 border-b border-[var(--xian-line)]">
        <h3 className="title-serif text-sm text-[var(--xian-primary)] tracking-wider flex items-center gap-2">
          <span className="w-1.5 h-1.5 bg-[var(--xian-primary)]" />
          {biaoTi}
          <span className="font-mono text-[10px] text-[var(--xian-muted)] ml-1">
            {list.length}
          </span>
        </h3>
        {onPiLiang && piLiangLabel && (
          <button
            type="button"
            onClick={onPiLiang}
            className="px-2.5 py-1 border border-[var(--xian-gold)] text-[var(--xian-gold)] font-mono text-[10px] tracking-wider"
          >
            {piLiangLabel}
          </button>
        )}
      </div>
      {list.length === 0 ? (
        <p className="font-mono text-[11px] text-[var(--xian-muted)] py-4 text-center">
          {emptyShuoMing}
        </p>
      ) : (
        <div>
          {list.map((gu, idx) => (
            <GuChongHang
              key={`${gu.guChongId}-${idx}`}
              gu={gu}
              shiFouXianGu={shiFouXianGu}
              youBenMing={youBenMing}
              onWeiYang={onWeiYang}
              onBenMing={onBenMing}
              onShiYong={onShiYong}
            />
          ))}
        </div>
      )}
    </GuCard>
  );
}

export default function KongQiaoClient() {
  const router = useRouter();
  const xiuShi = useXiuShiStore((s) => s.xiuShi);
  const kongQiaoYaLi = useXiuShiStore(selectKongQiaoYaLi);
  const yiBaoTi = useXiuShiStore(selectYiBaoTi);
  const weiYangGuChong = useXiuShiStore((s) => s.weiYangGuChong);
  const piLiangWeiYangFanGu = useXiuShiStore((s) => s.piLiangWeiYangFanGu);
  const sheDingBenMingGu = useXiuShiStore((s) => s.sheDingBenMingGu);
  const shiYongGuChong = useXiuShiStore((s) => s.shiYongGuChong);
  const xianQiaoTuNa = useXiuShiStore((s) => s.xianQiaoTuNa);
  const huanJieXianQiaoYaLi = useXiuShiStore((s) => s.huanJieXianQiaoYaLi);

  const [msg, setMsg] = useState<string>("");

  const shiXianJing = xiuShi.zhuanShu >= 6;
  const yiPiXianQiao = !!xiuShi.xianQiaoLeiXing;
  const nengLiangMing = shiXianJing ? "仙元" : "真元";
  const nengLiangDengJi = getNengLiangDengJiMing(xiuShi.zhuanShu);
  const yuLiang = getNengLiangYuLiang(xiuShi);
  const shangXian = getNengLiangShangXian(xiuShi.zhuanShu, xiuShi.ziZhi, xiuShi.kongQiaoChengShu);
  const chengShu = getKongQiaoChengShu(xiuShi);
  const rongLiang = getKongQiaoRongLiang(xiuShi);
  const zhanYong = getKongQiaoZhanYong(xiuShi.kongQiaoFanGu);

  const fanYouBenMing = xiuShi.kongQiaoFanGu.some((g) => g.shiBenMingGu);
  const xianYouBenMing = xiuShi.xianQiaoXianGu.some((g) => g.shiBenMingGu);

  const daoJiShi = xiuShi.zaiJieDaoJiShi ?? 0;
  const peiZhi = getDuJiePeiZhi(xiuShi.zhuanShu);
  const shiJueTiXianJing = xiuShi.shiJueTi !== "无" && xiuShi.zhuanShu >= 6;
  const xianQiaoYaLi = duQuXianQiaoYaLi(xiuShi);

  const handleWeiYang = (id: string, shiFouXianGu: boolean) => {
    const jieGuo = weiYangGuChong(id, shiFouXianGu);
    setMsg(jieGuo.msg);
  };
  const handleBenMing = (id: string, shiFouXianGu: boolean) => {
    const jieGuo = sheDingBenMingGu(id, shiFouXianGu);
    setMsg(jieGuo.msg);
  };
  const handleShiYong = (id: string) => {
    const jieGuo = shiYongGuChong(id);
    setMsg(jieGuo.msg);
  };
  const handlePiLiang = () => {
    const jieGuo = piLiangWeiYangFanGu();
    setMsg(jieGuo.msg);
  };
  const handleTuNa = () => {
    const jieGuo = xianQiaoTuNa();
    setMsg(jieGuo.msg);
  };
  const handleHuanJieXianQiaoYaLi = () => {
    const jieGuo = huanJieXianQiaoYaLi();
    setMsg(jieGuo.msg);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--xian-base)] pb-20">
      <WarningBanner variant="gold" />

      {/* 标题 */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="px-4 py-5 text-center border-b border-[var(--xian-line)]"
      >
        <h1 className="title-serif text-2xl tracking-[0.3em] text-[var(--xian-ink)]">
          {shiXianJing ? "仙　窍" : "空　窍"}
        </h1>
        <p className="font-mono text-[10px] text-[var(--xian-muted)] tracking-[0.3em] mt-1">
          {xiuShi.mingCheng} · {xiuShi.zhuanShu} 转 · {nengLiangDengJi}
        </p>
      </motion.div>

      {msg && (
        <div className="px-4 pt-3">
          <div className="border border-[var(--xian-gold)] bg-[var(--xian-base)] px-3 py-2 font-mono text-[11px] text-[var(--xian-gold)] tracking-wider flex items-center justify-between gap-2">
            <span>{msg}</span>
            <button
              type="button"
              onClick={() => setMsg("")}
              className="text-[var(--xian-muted)] shrink-0"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      <div className="flex-1 px-4 py-4 space-y-4 max-w-md mx-auto w-full">
        {/* 概览：蛊位 / 真元仙元 / 空窍压力 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
        >
          <GuCard className="p-4">
            <div className="grid grid-cols-3 gap-3 text-center mb-4">
              <div>
                <div className="font-mono text-[10px] text-[var(--xian-muted)] tracking-wider mb-1">
                  {shiXianJing ? "仙窍" : "空窍"}成数
                </div>
                <div className="title-serif text-base text-[var(--xian-ink)]">
                  {chengShu} 成
                </div>
              </div>
              <div>
                <div className="font-mono text-[10px] text-[var(--xian-muted)] tracking-wider mb-1">
                  蛊位占用
                </div>
                <div className="title-serif text-base text-[var(--xian-ink)]">
                  {zhanYong}/{rongLiang}
                </div>
              </div>
              <div>
                <div className="font-mono text-[10px] text-[var(--xian-muted)] tracking-wider mb-1">
                  {nengLiangDengJi}
                </div>
                <div className="title-serif text-base text-[var(--xian-gold)]">
                  {yuLiang}/{shangXian}
                </div>
              </div>
            </div>
            <div className="space-y-2">
              <div>
                <div className="flex justify-between font-mono text-[10px] text-[var(--xian-muted)] mb-1">
                  <span>{nengLiangMing}（{nengLiangDengJi}）</span>
                  <span>
                    {yuLiang}/{shangXian}
                  </span>
                </div>
                <NengLiangTiao yuLiang={yuLiang} shangXian={shangXian} />
                {shiXianJing && (
                  <div className="flex justify-end pt-1.5">
                    <button
                      type="button"
                      disabled={yuLiang >= shangXian}
                      onClick={handleTuNa}
                      className="px-2.5 py-1 border border-[var(--xian-primary)] text-[var(--xian-primary)] font-mono text-[10px] tracking-wider disabled:opacity-30 disabled:cursor-not-allowed"
                    >
                      仙窍吐纳（元石 × {xiuShi.zhuanShu * 5}）
                    </button>
                  </div>
                )}
              </div>
              {kongQiaoYaLi > 0 && (
                <div>
                  <div className="flex justify-between font-mono text-[10px] text-[var(--xian-muted)] mb-1">
                    <span>空窍压力（十绝体）</span>
                    <span className={yiBaoTi ? "text-[var(--xian-danger)]" : ""}>
                      {kongQiaoYaLi.toFixed(1)}
                      {yiBaoTi ? " · 已爆体" : ""}
                    </span>
                  </div>
                  <NengLiangTiao yuLiang={kongQiaoYaLi} shangXian={100} />
                </div>
              )}
            </div>
          </GuCard>
        </motion.div>

        {/* 仙窍信息：未升仙则提示，升仙后展示类型/等级/灾劫 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
        >
          <GuCard className="p-4" variant={yiPiXianQiao ? "gold" : "default"}>
            <h3 className="title-serif text-sm text-[var(--xian-gold)] tracking-wider mb-3 pb-2 border-b border-[var(--xian-line)] flex items-center gap-2">
              <span className="w-1.5 h-1.5 bg-[var(--xian-gold)]" />
              仙 窍
            </h3>
            {!yiPiXianQiao ? (
              <div className="py-4 text-center">
                <p className="font-mono text-[11px] text-[var(--xian-muted)] leading-relaxed">
                  尚未升仙，仙窍未辟。
                  <br />
                  五转巅峰、真元蓄满后，可于境界突破举办升仙仪式。
                </p>
                <button
                  type="button"
                  onClick={() => router.push("/jing-jie-tu-po")}
                  className="mt-3 px-3 py-1.5 border border-[var(--xian-gold)] text-[var(--xian-gold)] font-mono text-[10px] tracking-wider"
                >
                  前往突破
                </button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-3 gap-3 text-center">
                  <div>
                    <div className="font-mono text-[10px] text-[var(--xian-muted)] tracking-wider mb-1">
                      类 型
                    </div>
                    <div className="title-serif text-base text-[var(--xian-gold)]">
                      {xiuShi.xianQiaoLeiXing}
                    </div>
                    <div className="font-mono text-[9px] text-[var(--xian-muted)] mt-1">
                      本源·{xiuShi.xianQiaoLiuPai || "未定"}
                    </div>
                  </div>
                  <div>
                    <div className="font-mono text-[10px] text-[var(--xian-muted)] tracking-wider mb-1">
                      等 级
                    </div>
                    <div className="title-serif text-sm text-[var(--xian-ink)]">
                      {xiuShi.fuDiDengJi || "未知"}
                    </div>
                  </div>
                  <div>
                    <div className="font-mono text-[10px] text-[var(--xian-muted)] tracking-wider mb-1">
                      灾劫倒计时
                    </div>
                    <div className="title-serif text-base text-[var(--xian-danger)]">
                      {daoJiShi <= 0 ? "已至" : formatNianYue(daoJiShi)}
                    </div>
                  </div>
                </div>
                {shiJueTiXianJing && (
                  <div className="mt-3 pt-2.5 border-t border-[var(--xian-line)]/60 flex items-center justify-between gap-3">
                    <div className="font-mono text-[10px] text-[var(--xian-muted)]">
                      仙窍压力{" "}
                      <span
                        className={
                          xianQiaoYaLi >= 60
                            ? "text-[11px] text-[var(--xian-danger)]"
                            : "text-[11px] text-[var(--xian-ink)]"
                        }
                      >
                        {xianQiaoYaLi}/100
                      </span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {xianQiaoYaLi <= 0 ? (
                        <span className="font-mono text-[9px] text-[var(--xian-muted)]">
                          压力已平复
                        </span>
                      ) : yuLiang < HUAN_JIE_XIAO_HAO_XIAN_YUAN ? (
                        <span className="font-mono text-[9px] text-[var(--xian-danger)]">
                          仙元不足
                        </span>
                      ) : null}
                      <button
                        type="button"
                        disabled={xianQiaoYaLi <= 0 || yuLiang < HUAN_JIE_XIAO_HAO_XIAN_YUAN}
                        onClick={handleHuanJieXianQiaoYaLi}
                        className="px-2.5 py-1 border border-[var(--xian-primary)] text-[var(--xian-primary)] font-mono text-[10px] tracking-wider disabled:opacity-30 disabled:cursor-not-allowed"
                      >
                        静心压制
                      </button>
                    </div>
                  </div>
                )}
                <div className="mt-4 pt-3 border-t border-[var(--xian-line)]/60 flex items-center justify-between gap-3">
                  <p className="font-mono text-[10px] text-[var(--xian-muted)]">
                    下一场：{peiZhi.leiXing} · 已渡 {xiuShi.duJieCiShu ?? 0} 次
                  </p>
                  <button
                    type="button"
                    onClick={() => router.push("/du-jie")}
                    className="shrink-0 px-3 py-1.5 border border-[var(--xian-gold)] text-[var(--xian-gold)] font-mono text-[10px] tracking-wider"
                  >
                    {daoJiShi <= 0 ? "立即应劫" : "查看应劫"}
                  </button>
                </div>
              </>
            )}
          </GuCard>
        </motion.div>

        {/* 凡蛊列表 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.3 }}
        >
          <GuChongLieBiao
            biaoTi="凡 蛊"
            list={xiuShi.kongQiaoFanGu}
            shiFouXianGu={false}
            youBenMing={fanYouBenMing}
            onWeiYang={(id) => handleWeiYang(id, false)}
            onBenMing={(id) => handleBenMing(id, false)}
            onShiYong={handleShiYong}
            onPiLiang={handlePiLiang}
            piLiangLabel="一键喂养"
            emptyShuoMing="空窍中尚无凡蛊，可于坊市、赌石坊或蛊斗中获取。"
          />
        </motion.div>

        {/* 仙蛊列表 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.4 }}
        >
          <GuChongLieBiao
            biaoTi="仙 蛊"
            list={xiuShi.xianQiaoXianGu}
            shiFouXianGu={true}
            youBenMing={xianYouBenMing}
            onWeiYang={(id) => handleWeiYang(id, true)}
            onBenMing={(id) => handleBenMing(id, true)}
            onShiYong={handleShiYong}
            emptyShuoMing={
              yiPiXianQiao
                ? "仙窍中尚无仙蛊。仙蛊天生地养，需六转蛊仙方可豢养。"
                : "尚未开辟仙窍，无法豢养仙蛊。升仙后方可见此处。"
            }
          />
        </motion.div>
      </div>

      <DiBuDaoHang />
    </div>
  );
}
