"use client";

/**
 * 打坐修行卡片（游戏化补全）
 *
 * 仅凡境一至五转显示：消耗蛊界时间推进小境界（初→中→高→巅峰），
 * 解锁突破。与十绝体空窍压力联动（复用 Phase A 纯内核）。
 * 原著无量化数值，全部数值标注「游戏化补全」。
 */

import { useState } from "react";
import Link from "next/link";
import GuCard from "@/components/GuCard";
import { useXiuShiStore, selectKongQiaoYaLi } from "@/store/useXiuShiStore";
import {
  DA_ZUO_PEI_ZHI,
  MEI_DANG_SUO_XU_LUN,
} from "@/lib/xiuXing";
import { shiFouShiJueTiFanJing } from "@/lib/kongQiaoYaLi";
import {
  getNengLiangShangXian,
  getNengLiangYuLiang,
} from "@/constants/zhenYuan";
import { SHI_JUE_TI_KONG_QIAO_YA_LI } from "@/types/jingJieTuPo";

const ZHUAN_SHU_MING: Record<number, string> = {
  1: "一转",
  2: "二转",
  3: "三转",
  4: "四转",
  5: "五转",
};

export default function XiuXingKa() {
  const xiuShi = useXiuShiStore((s) => s.xiuShi);
  const daZuoXiuXing = useXiuShiStore((s) => s.daZuoXiuXing);
  const yaLi = useXiuShiStore(selectKongQiaoYaLi);
  const [yongZhenYuan, setYongZhenYuan] = useState(false);
  const [fanKui, setFanKui] = useState<{ ok: boolean; msg: string } | null>(
    null
  );

  const zhuanShu = xiuShi.zhuanShu;
  // 仅凡境整数 1-5 显示
  if (!Number.isInteger(zhuanShu) || !(zhuanShu in MEI_DANG_SUO_XU_LUN)) {
    return null;
  }

  const suoXu = MEI_DANG_SUO_XU_LUN[zhuanShu];
  const jinDu = Math.min(
    Math.max(0, Math.trunc(xiuShi.xiuXingJinDu ?? 0)),
    Math.max(0, suoXu - 1)
  );
  const shiDianFeng = xiuShi.xiaoJingJie === "巅峰";
  const zhenYuanMan =
    getNengLiangYuLiang(xiuShi) >=
    getNengLiangShangXian(zhuanShu, xiuShi.ziZhi, xiuShi.kongQiaoChengShu);
  // 巅峰且真元未满：允许静修回元（只回气、不涨进度），避免升仙失败后卡死
  const keJingXiu = shiDianFeng && !zhenYuanMan;
  const shiShiJueTi = shiFouShiJueTiFanJing(xiuShi);
  const yaLiGao =
    shiShiJueTi && yaLi >= SHI_JUE_TI_KONG_QIAO_YA_LI.WEI_XIAN_YU_ZHI;
  const meiLunZeng =
    DA_ZUO_PEI_ZHI.MEI_LUN_GU_JIE_YUE * DA_ZUO_PEI_ZHI.SHI_JUE_TI_YA_LI_MEI_YUE;
  const jinDuBaiFenBi = suoXu > 0 ? Math.round((jinDu / suoXu) * 100) : 0;

  const daZuo = () => {
    setFanKui(daZuoXiuXing(yongZhenYuan));
  };

  return (
    <GuCard variant="gold" className="p-4">
      <div className="flex items-center justify-between gap-3 mb-3 pb-2 border-b border-[var(--xian-line)]">
        <h3 className="title-serif text-sm text-[var(--xian-gold)] tracking-wider">
          打坐修行
        </h3>
        <span className="font-mono text-[10px] text-[var(--xian-muted)]">
          {ZHUAN_SHU_MING[zhuanShu]}·{xiuShi.xiaoJingJie}
        </span>
      </div>
      <p className="font-mono text-[10px] text-[var(--xian-muted)] leading-relaxed mb-3">
        游戏化补全：打坐消耗蛊界 {DA_ZUO_PEI_ZHI.MEI_LUN_GU_JIE_YUE} 个月推进修为，满则提升一档小境界；
        每轮同时回复真元 +{DA_ZUO_PEI_ZHI.MEI_LUN_HUI_ZHEN_YUAN}（不超上限）。原著无量化数值。
      </p>

      {/* 修行进度条 */}
      <div className="mb-3">
        <div className="flex items-center justify-between font-mono text-[10px] mb-1">
          <span className="text-[var(--xian-muted)]">修行进度</span>
          <span className="text-[var(--xian-primary)]">
            {jinDu} / {suoXu}
          </span>
        </div>
        <div className="h-2 w-full bg-[var(--xian-line)]">
          <div
            className="h-full bg-[var(--xian-gold)] transition-all"
            style={{ width: `${jinDuBaiFenBi}%` }}
          />
        </div>
      </div>

      {/* 十绝体空窍压力 */}
      {shiShiJueTi && (
        <div className="mb-3 flex items-center justify-between font-mono text-[10px]">
          <span className="text-[var(--xian-muted)]">
            空窍压力（每轮 +{meiLunZeng}，游戏化补全）
          </span>
          <span
            style={{
              color: yaLiGao ? "var(--xian-danger)" : "var(--xian-primary)",
            }}
          >
            {yaLi}
          </span>
        </div>
      )}
      {yaLiGao && (
        <p className="font-mono text-[10px] text-[var(--xian-danger)] mb-3 leading-relaxed">
          空窍压力过高，可前往
          <Link href="/jing-jie-tu-po" className="underline">
            突破页
          </Link>
          缓解（不阻断打坐）。
        </p>
      )}

      {/* 真元辅助开关（巅峰静修不涨进度，无需辅助） */}
      {!shiDianFeng && (
      <label className="flex items-center justify-between gap-3 mb-2 cursor-pointer select-none">
        <span className="font-mono text-[10px] text-[var(--xian-muted)] leading-relaxed">
          真元辅助（真元 -{DA_ZUO_PEI_ZHI.ZHEN_YUAN_FU_ZHU_XIAO_HAO}、回气 +
          {DA_ZUO_PEI_ZHI.MEI_LUN_HUI_ZHEN_YUAN}，净 -
          {DA_ZUO_PEI_ZHI.ZHEN_YUAN_FU_ZHU_XIAO_HAO -
            DA_ZUO_PEI_ZHI.MEI_LUN_HUI_ZHEN_YUAN}{" "}
          / 进度 +{DA_ZUO_PEI_ZHI.ZHEN_YUAN_FU_ZHU_JIN_DU}，不足自动降级）
        </span>
        <input
          type="checkbox"
          checked={yongZhenYuan}
          onChange={(e) => setYongZhenYuan(e.target.checked)}
          className="accent-[var(--xian-gold)] shrink-0"
        />
      </label>
      )}
      <div className="font-mono text-[10px] text-[var(--xian-muted)] mb-3 text-right">
        当前真元 {getNengLiangYuLiang(xiuShi)} / {getNengLiangShangXian(zhuanShu, xiuShi.ziZhi, xiuShi.kongQiaoChengShu)}
      </div>

      <button
        type="button"
        onClick={daZuo}
        disabled={shiDianFeng && zhenYuanMan}
        className="w-full py-2 border border-[var(--xian-gold)] bg-[var(--xian-gold)]/10 text-[var(--xian-gold)] font-mono text-xs tracking-[0.2em] disabled:opacity-40"
      >
        {shiDianFeng
          ? keJingXiu
            ? "巅峰静修（回元）"
            : "真元已满，请前往突破"
          : "打坐一轮"}
      </button>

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
