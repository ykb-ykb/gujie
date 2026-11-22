"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import GuCard from "@/components/GuCard";
import GuButton from "@/components/GuButton";
import { chiLingList, shiLiList } from "@/data/mock";
import { useXiuShiStore } from "@/store/useXiuShiStore";

/**
 * 势力详情
 * 展示势力渊源、核心成员与结缘条件，可直接立投名状结缘／叛出师门
 */
function ShiLiDetailNeiRong() {
  const params = useParams();
  const id = decodeURIComponent(String(params.id ?? ""));
  const xiuShi = useXiuShiStore((s) => s.xiuShi);
  const chuShengQuYu = useXiuShiStore((s) => s.chuShengQuYu);
  const jiaoYanJieYuan = useXiuShiStore((s) => s.jiaoYanJieYuan);
  const jieYuanShiLi = useXiuShiStore((s) => s.jieYuanShiLi);
  const tuiChuShiLi = useXiuShiStore((s) => s.tuiChuShiLi);
  const [tiShi, setTiShi] = useState("");

  const shiLi = shiLiList.find((s) => s.id === id || s.mingCheng === id) ?? null;

  if (!shiLi) {
    return (
      <div className="min-h-screen bg-[var(--xian-base)] text-[var(--xian-primary)]">
        <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--xian-line)]">
          <Link
            href="/shi-li"
            className="text-[var(--xian-muted)] hover:text-[var(--xian-primary)] transition-colors font-mono text-sm"
          >
            ◀ 返回
          </Link>
          <h1 className="title-serif text-xl text-[var(--xian-gold)]">势力详情</h1>
          <div className="w-12" />
        </div>
        <p className="font-mono text-sm text-[var(--xian-muted)] text-center mt-16">
          查无此势力，或许早已湮灭于岁月。
        </p>
      </div>
    );
  }

  const jy = shiLi.jieYuan;
  const dangQian = xiuShi.suoShuShiLi === shiLi.mingCheng;
  const zhuanShuRenWuShu = chiLingList.filter(
    (chiLing) => chiLing.xianDingShiLi === shiLi.id
  ).length;
  const shiSanXiu =
    xiuShi.suoShuShiLi.includes("散修") || xiuShi.chuShen === "散修";
  const se =
    jy?.zhenYing === "正道"
      ? "var(--xian-gold)"
      : jy?.zhenYing === "魔道"
        ? "var(--xian-danger)"
        : "var(--xian-muted)";

  const tiaoJian = [
    {
      ming: `境界 ${jy?.zuiDiJingJie ?? 1} 转以上`,
      man: xiuShi.zhuanShu >= (jy?.zuiDiJingJie ?? 1),
      zhi: `当前 ${xiuShi.zhuanShu} 转`,
    },
    ...(jy?.teDingWuYu
      ? [
          {
            ming: `出身 ${jy.teDingWuYu}`,
            man:
              jy.teDingWuYu === "五域" ||
              jy.teDingWuYu === chuShengQuYu,
            zhi: `当前 ${chuShengQuYu || "未知"}`,
          },
        ]
      : []),
    ...(jy?.xuYaoZhengShengWang
      ? [
          {
            ming: "声望不得为负",
            man: xiuShi.shengWangZhi >= 0,
            zhi: `当前 ${xiuShi.shengWangZhi >= 0 ? "+" : ""}${xiuShi.shengWangZhi}`,
          },
        ]
      : []),
  ];

  const handleJieYuan = () => {
    if (!jy) return;
    const jiaoYan = jiaoYanJieYuan(shiLi.id);
    if (!jiaoYan.ok) {
      setTiShi(jiaoYan.msg);
      return;
    }
    if (jiaoYan.moDaoJingGao && !confirm(jiaoYan.msg)) return;
    const res = jieYuanShiLi(shiLi.id);
    setTiShi(res.msg);
  };

  const handleTuiChu = () => {
    if (!confirm("叛出师门将声望清零，汝可敢？")) return;
    const res = tuiChuShiLi();
    setTiShi(res.msg);
  };

  return (
    <div className="min-h-screen bg-[var(--xian-base)] text-[var(--xian-primary)] pb-10">
      <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--xian-line)]">
        <Link
          href="/shi-li"
          className="text-[var(--xian-muted)] hover:text-[var(--xian-primary)] transition-colors font-mono text-sm"
        >
          ◀ 返回
        </Link>
        <h1 className="title-serif text-xl" style={{ color: se }}>
          {shiLi.mingCheng}
        </h1>
        <div className="w-12" />
      </div>

      <div className="max-w-2xl mx-auto px-4 py-5 space-y-4">
        <GuCard variant={jy?.zhenYing === "魔道" ? "blood" : "gold"} glow className="p-5">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="title-serif text-2xl tracking-wider" style={{ color: se }}>
                {shiLi.mingCheng}
              </h2>
              <p className="font-mono text-[11px] text-[var(--xian-muted)] mt-1 tracking-wider">
                {shiLi.leiXing} · {shiLi.suoZaiQuYu}
                {shiLi.chuangJianZhe && ` · 创于${shiLi.chuangJianZhe}`}
              </p>
            </div>
            <div className="flex flex-col items-end gap-1">
              <span
                className="font-mono text-[10px] px-2 py-0.5 border tracking-wider"
                style={{ color: se, borderColor: se }}
              >
                {jy?.zhenYing ?? shiLi.leiXing}
              </span>
              {dangQian && (
                <span className="font-mono text-[10px] px-2 py-0.5 border border-[var(--xian-gold)] text-[var(--xian-gold)]">
                  当前所属
                </span>
              )}
            </div>
          </div>

          <p className="font-mono text-[12px] text-[var(--xian-primary)]/80 leading-relaxed mt-4">
            {shiLi.miaoShu}
          </p>

          {shiLi.heXinChengYuan.length > 0 && (
            <div className="mt-4 pt-3 border-t border-[var(--xian-line)]">
              <p className="font-mono text-[10px] text-[var(--xian-muted)] tracking-wider mb-1">
                核心成员
              </p>
              <p className="font-mono text-[11px] text-[var(--xian-primary)]/80">
                {shiLi.heXinChengYuan.join("、")}
              </p>
            </div>
          )}

          {(shiLi.heXinGuChong?.length || shiLi.heXinXianGuWu?.length) && (
            <div className="mt-3">
              <p className="font-mono text-[10px] text-[var(--xian-muted)] tracking-wider mb-1">
                镇派底蕴
              </p>
              <p className="font-mono text-[11px] text-[var(--xian-primary)]/80">
                {[...(shiLi.heXinGuChong ?? []), ...(shiLi.heXinXianGuWu ?? [])].join("、")}
              </p>
            </div>
          )}
        </GuCard>

        {jy && (
          <GuCard className="p-4">
            <h3 className="title-serif text-sm text-[var(--xian-gold)] tracking-wider mb-3 pb-2 border-b border-[var(--xian-line)]">
              结缘条件
            </h3>
            <div className="space-y-2">
              {tiaoJian.map((t) => (
                <div key={t.ming} className="flex items-center justify-between">
                  <span className="font-mono text-[11px] text-[var(--xian-primary)]">
                    {t.man ? "✓" : "×"} {t.ming}
                  </span>
                  <span className="font-mono text-[10px] text-[var(--xian-muted)]">
                    {t.zhi}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-4 pt-3 border-t border-[var(--xian-line)] space-y-2">
              <p className="font-mono text-[11px] text-[var(--xian-primary)]/80 leading-relaxed">
                特色：{jy.shiLiTeSe}
              </p>
              <p className="font-mono text-[11px] text-[var(--xian-muted)] leading-relaxed">
                排他：{jy.paiXiXianZhi}
              </p>
              <p className="font-mono text-[11px] text-[var(--xian-muted)] leading-relaxed">
                入门初始声望：
                <span style={{ color: jy.chuShiShengWang >= 0 ? "var(--xian-gold)" : "var(--xian-danger)" }}>
                  {jy.chuShiShengWang >= 0 ? "+" : ""}
                  {jy.chuShiShengWang}
                </span>
              </p>
            </div>

            {(shiLi.jiaRuTiaoJian || shiLi.jiaRuLiuCheng) && (
              <div className="mt-3 pt-3 border-t border-[var(--xian-line)]">
                {shiLi.jiaRuTiaoJian && (
                  <p className="font-mono text-[11px] text-[var(--xian-primary)]/80 leading-relaxed">
                    门槛：{shiLi.jiaRuTiaoJian}
                  </p>
                )}
                {shiLi.jiaRuLiuCheng && (
                  <p className="font-mono text-[11px] text-[var(--xian-muted)] leading-relaxed mt-1">
                    {shiLi.jiaRuLiuCheng}
                  </p>
                )}
              </div>
            )}

            <div className="mt-5">
              {dangQian ? (
                jy.sanXiuShiLi ? (
                  <GuButton variant="ghost" className="w-full" disabled>
                    本即散修之身
                  </GuButton>
                ) : (
                  <GuButton variant="blood" className="w-full" onClick={handleTuiChu}>
                    叛 出 师 门
                  </GuButton>
                )
              ) : shiSanXiu ? (
                <GuButton
                  variant={jy.zhenYing === "魔道" ? "blood" : "gold"}
                  className="w-full"
                  onClick={handleJieYuan}
                >
                  {jy.zhenYing === "魔道" ? "立投名状，堕入魔道" : "立 投 名 状"}
                </GuButton>
              ) : (
                <GuButton variant="ghost" className="w-full" disabled>
                  已入 {xiuShi.suoShuShiLi}，不可再投他门
                </GuButton>
              )}
            </div>

            {tiShi && (
              <p className="font-mono text-[11px] text-[var(--xian-gold)] text-center mt-3 leading-relaxed">
                {tiShi}
              </p>
            )}
          </GuCard>
        )}

        {dangQian && zhuanShuRenWuShu > 0 && (
          <GuCard variant="gold" className="p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="title-serif text-sm text-[var(--xian-gold)] tracking-wider">
                  本势力专属敕令
                </h3>
                <p className="font-mono text-[11px] text-[var(--xian-primary)]/80 leading-relaxed mt-2">
                  已解锁 {zhuanShuRenWuShu} 道常驻外务。完成可得货币与本势力声望，不记天庭功勋。
                </p>
              </div>
              <span className="flex-shrink-0 px-2 py-0.5 border border-[var(--xian-gold)] text-[var(--xian-gold)] font-mono text-[10px]">
                已解锁
              </span>
            </div>
            <p className="font-mono text-[10px] text-[var(--xian-muted)] leading-relaxed mt-2">
              专属任务、等级与奖励数值均为游戏化补全。退出本势力后不可提交，可放弃在办任务。
            </p>
            <Link
              href="/tian-dao-chi-ling?fanWei=ben-shi-li"
              className="mt-4 block w-full px-4 py-2.5 border border-[var(--xian-gold)] text-center font-mono text-xs text-[var(--xian-gold)] tracking-wider hover:bg-[var(--xian-gold)]/10 transition-colors"
            >
              查看本势力专属任务 →
            </Link>
          </GuCard>
        )}
      </div>
    </div>
  );
}

/**
 * 外层壳：Next 16 要求 useParams 等动态连接在 Suspense 内读取
 */
export default function ShiLiDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[var(--xian-base)] text-[var(--xian-muted)] flex items-center justify-center font-mono text-sm">
          查 阅 势 力 名 录 ……
        </div>
      }
    >
      <ShiLiDetailNeiRong />
    </Suspense>
  );
}
