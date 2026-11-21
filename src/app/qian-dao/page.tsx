"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import GuCard from "@/components/GuCard";
import DiBuDaoHang from "@/components/DiBuDaoHang";
import { useXiuShiStore } from "@/store/useXiuShiStore";

/** 本地日期 YYYY-MM-DD，与 store 内签到判定保持一致 */
function geShiRiQi(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

const QI_TIAN = [1, 2, 3, 4, 5, 6, 7];

export default function QianDaoPage() {
  const xiuShi = useXiuShiStore((s) => s.xiuShi);
  const qianDao = useXiuShiStore((s) => s.qianDao);
  const [tiShi, setTiShi] = useState("");
  const [chengGong, setChengGong] = useState(false);
  // 本地日期在客户端挂载后取值，避免预渲染时固化（Next.js Cache Components）
  const [jinRi, setJinRi] = useState("");
  useEffect(() => {
    setJinRi(geShiRiQi(new Date()));
  }, []);

  const ji = xiuShi.qianDao;
  const yiQian = jinRi !== "" && ji?.zuiHouRiQi === jinRi;
  const lianXu = ji?.lianXuTianShu ?? 0;
  const zongTian = ji?.zongTianShu ?? 0;
  const shiXianJie = xiuShi.zhuanShu >= 6;

  /** 七日周期中的当前位置：已签为今日，未签为待签日 */
  const dangQianTian = yiQian ? ((lianXu - 1) % 7) + 1 : (lianXu % 7) + 1;
  const yiQianGeShu = yiQian ? dangQianTian : dangQianTian - 1;

  const jiangLi = (tian: number) =>
    shiXianJie ? (tian === 7 ? 2 : 1) : 10 + (tian - 1) * 5 + (tian === 7 ? 30 : 0);
  const danWei = shiXianJie ? "仙元石" : "元石";

  const dianJiQianDao = () => {
    const jieGuo = qianDao();
    setTiShi(jieGuo.msg);
    setChengGong(jieGuo.ok);
  };

  return (
    <>
      <div className="min-h-screen bg-[var(--xian-base)] text-[var(--xian-primary)] pb-20">
        <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--xian-line)]">
          <Link
            href="/shen-shi-zhong-shu"
            className="text-[var(--xian-muted)] hover:text-[var(--xian-primary)] transition-colors font-mono text-sm"
          >
            ◀ 返回
          </Link>
          <h1 className="title-serif text-xl text-[var(--xian-gold)]">每日签到</h1>
          <div className="w-12" />
        </div>

        <div className="max-w-2xl mx-auto px-4 py-6 space-y-4">
          <GuCard variant="gold" className="p-5">
            <p className="font-mono text-[11px] tracking-widest text-[var(--xian-muted)]">
              蛊道无情 · 日日不辍
            </p>
            <div className="flex items-end gap-6 mt-3">
              <div>
                <span className="title-serif text-4xl text-[var(--xian-gold)]">{lianXu}</span>
                <span className="font-mono text-xs text-[var(--xian-muted)] ml-2">日连签</span>
              </div>
              <div className="pb-1">
                <span className="font-mono text-sm text-[var(--xian-primary)]">{zongTian}</span>
                <span className="font-mono text-xs text-[var(--xian-muted)] ml-2">日累计</span>
              </div>
            </div>
            <p className="font-mono text-xs text-[var(--xian-muted)] mt-3 leading-relaxed">
              连签七日为一轮。第七日额外丰厚，断签则从头再来。
              {shiXianJie ? "六转以上以仙元石结算。" : ""}
            </p>
          </GuCard>

          <GuCard className="p-4">
            <div className="grid grid-cols-7 gap-2">
              {QI_TIAN.map((tian) => {
                const yiLing = tian <= yiQianGeShu;
                const shiJinRi = tian === dangQianTian;
                return (
                  <div
                    key={tian}
                    className="border px-1 py-3 text-center transition-colors"
                    style={{
                      borderColor: yiLing
                        ? "var(--xian-gold)"
                        : shiJinRi
                          ? "var(--xian-primary)"
                          : "var(--xian-line)",
                      backgroundColor: yiLing
                        ? "rgba(197, 160, 89, 0.14)"
                        : shiJinRi
                          ? "rgba(50, 205, 50, 0.08)"
                          : "transparent",
                    }}
                  >
                    <div className="font-mono text-[10px] text-[var(--xian-muted)]">
                      第{tian}日
                    </div>
                    <div
                      className="font-mono text-sm mt-1"
                      style={{ color: yiLing ? "var(--xian-gold)" : "var(--xian-primary)" }}
                    >
                      {jiangLi(tian)}
                    </div>
                    <div className="font-mono text-[9px] text-[var(--xian-muted)] mt-0.5">
                      {danWei}
                    </div>
                  </div>
                );
              })}
            </div>

            <button
              onClick={dianJiQianDao}
              disabled={yiQian}
              className="mt-4 w-full py-2.5 border font-mono text-sm tracking-widest transition-colors disabled:opacity-50"
              style={{
                borderColor: "var(--xian-gold)",
                color: "var(--xian-gold)",
                backgroundColor: "rgba(197, 160, 89, 0.12)",
              }}
            >
              {yiQian ? "今日已签 · 明日再来" : "签到领取"}
            </button>

            {tiShi && (
              <p
                className="mt-3 font-mono text-xs text-center"
                style={{ color: chengGong ? "var(--xian-gold)" : "var(--xian-muted)" }}
              >
                {tiShi}
              </p>
            )}
          </GuCard>

          <p className="font-mono text-[10px] text-[var(--xian-muted)] leading-relaxed px-1">
            签到以本地日期为准，按现实一日结算一次。连签与累计仅记入仙籍存档。
          </p>
        </div>
      </div>
      <DiBuDaoHang />
    </>
  );
}
