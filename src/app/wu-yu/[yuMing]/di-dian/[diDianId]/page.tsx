"use client";

import { useState, Suspense } from "react";
import { motion } from "framer-motion";
import { useParams, useRouter } from "next/navigation";
import WarningBanner from "@/components/WarningBanner";
import GuCard from "@/components/GuCard";
import DiBuDaoHang from "@/components/DiBuDaoHang";
import QuYuZhuTiGuanLi from "@/components/QuYuZhuTiGuanLi";
import MianBaoXieDaoHang from "@/components/MianBaoXieDaoHang";
import YeWaiYuXi from "@/components/YeWaiYuXi";
import {
  findDiDianById,
  getDiDianPath,
  wuYuList,
  tianDiMiJingList,
} from "@/data/mock";
import type { WuYuMingCheng, DiLiDiDian, YeWaiYuXiShiJian } from "@/types";
import { shengChengYuXi, jiSuanYuXiGaiLv } from "@/lib/yeWaiYuXi";
import { YE_WAI_YU_XI_GAI_LV } from "@/types/yeWaiYuXi";
import { useXiuShiStore } from "@/store/useXiuShiStore";

/**
 * 地点详情页
 * 显示地点的详细信息：描述、特产资源、所属势力、相关秘境、子地点
 * 支持野外探索（触发遇袭）
 * 多层级路径：五域 → 区域 → 主地点 → 子地点 → 小子地点
 */

// ========== 返回按钮 + 标题栏 ==========
function FanHuiBiaoTi({
  diDian,
  zhuTiSe,
}: {
  diDian: DiLiDiDian;
  zhuTiSe: string;
}) {
  const router = useRouter();

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="px-4 py-3 flex items-center gap-3 border-b border-[var(--xian-line)]"
    >
      <button
        onClick={() => router.back()}
        className="w-8 h-8 flex items-center justify-center border border-[var(--xian-line)] hover:border-[var(--xian-muted)] transition-colors clip-card"
      >
        <span className="text-[var(--xian-muted)] text-sm">◀</span>
      </button>
      <div className="flex-1">
        <h1
          className="title-serif text-2xl tracking-[0.15em]"
          style={{ color: zhuTiSe }}
        >
          {diDian.mingCheng}
        </h1>
        <div className="flex items-center gap-2 mt-1">
          <span className="font-mono text-[10px] px-1.5 py-0.5 border border-[var(--xian-line)] text-[var(--xian-muted)]">
            {diDian.leiXing}
          </span>
          {diDian.suoShuShiLi && (
            <span className="font-mono text-[10px] text-[var(--xian-muted)]">
              {diDian.suoShuShiLi}
            </span>
          )}
        </div>
      </div>
    </motion.div>
  );
}

// ========== 地点描述卡片 ==========
function DiDianMiaoShu({
  diDian,
  zhuTiSe,
}: {
  diDian: DiLiDiDian;
  zhuTiSe: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.1 }}
    >
      <GuCard className="p-5">
        <div className="text-center mb-4">
          <h2
            className="title-serif text-5xl font-bold tracking-[0.2em]"
            style={{ color: zhuTiSe }}
          >
            {diDian.mingCheng}
          </h2>
        </div>

        {/* 危险等级 */}
        {diDian.weiXianDengJi !== undefined && (
          <div className="mb-4 p-3 bg-[var(--xian-line)]/30 clip-card">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-[var(--xian-danger)] text-sm">⚠</span>
                <span className="title-serif text-sm text-[var(--xian-danger)] tracking-wider">
                  危险等级
                </span>
              </div>
              <div className="flex items-center gap-1">
                {Array.from({ length: 9 }, (_, i) => (
                  <div
                    key={i}
                    className={`w-1.5 h-3 ${
                      i < diDian.weiXianDengJi!
                        ? "bg-[var(--xian-danger)]"
                        : "bg-[var(--xian-line)]"
                    }`}
                  />
                ))}
                <span className="font-mono text-xs text-[var(--xian-danger)] ml-2">
                  {diDian.weiXianDengJi}转
                </span>
              </div>
            </div>
          </div>
        )}

        {/* 描述 */}
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="text-[var(--xian-primary)] text-sm">◎</span>
            <span className="title-serif text-sm text-[var(--xian-primary)] tracking-wider">
              地理志
            </span>
          </div>
          <p className="font-mono text-xs text-[var(--xian-muted)] leading-relaxed pl-5">
            {diDian.miaoShu}
          </p>
        </div>
      </GuCard>
    </motion.div>
  );
}

// ========== 特产资源 ==========
function TeChanZiYuan({
  teChan,
  zhuTiSe,
}: {
  teChan: string[];
  zhuTiSe: string;
}) {
  if (teChan.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.2 }}
    >
      <GuCard className="p-4">
        <h3 className="title-serif text-sm text-[var(--xian-primary)] tracking-wider flex items-center gap-2 mb-3 pb-2 border-b border-[var(--xian-line)]">
          <span className="w-1.5 h-1.5 bg-[var(--xian-primary)] animate-breathe" />
          特产资源
        </h3>
        <div className="flex flex-wrap gap-2">
          {teChan.map((item, index) => (
            <motion.span
              key={index}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.2, delay: 0.25 + index * 0.05 }}
              className="font-mono text-[11px] px-2 py-1 border text-[var(--xian-gold)] border-[var(--xian-gold)]/40 bg-[var(--xian-gold)]/5"
            >
              {item}
            </motion.span>
          ))}
        </div>
      </GuCard>
    </motion.div>
  );
}

// ========== 所属势力 ==========
function SuoShuShiLiKaPian({
  shiLiMingCheng,
  zhuTiSe,
}: {
  shiLiMingCheng: string;
  zhuTiSe: string;
}) {
  const router = useRouter();

  if (!shiLiMingCheng) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.25 }}
      >
        <GuCard className="p-4">
          <h3 className="title-serif text-sm text-[var(--xian-primary)] tracking-wider flex items-center gap-2 mb-2 pb-2 border-b border-[var(--xian-line)]">
            <span className="w-1.5 h-1.5 bg-[var(--xian-primary)]" />
            所属势力
          </h3>
          <p className="font-mono text-xs text-[var(--xian-muted)]">
            此地无主，各方势力交错。
          </p>
        </GuCard>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.25 }}
    >
      <GuCard
        className="p-4 cursor-pointer hover:bg-[#1a2522] transition-colors"
        onClick={() => router.push(`/shi-li/${shiLiMingCheng}`)}
      >
        <h3 className="title-serif text-sm tracking-wider flex items-center gap-2 mb-2 pb-2 border-b border-[var(--xian-line)]" style={{ color: zhuTiSe }}>
          <span
            className="w-1.5 h-1.5 animate-breathe"
            style={{ backgroundColor: zhuTiSe }}
          />
          所属势力
        </h3>
        <div className="flex items-center justify-between">
          <span className="title-serif text-base text-[var(--xian-primary)]">
            {shiLiMingCheng}
          </span>
          <span className="text-[var(--xian-muted)] text-xs">▶</span>
        </div>
      </GuCard>
    </motion.div>
  );
}

// ========== 子地点列表 ==========
function ZiDiDianLieBiao({
  ziDiDian,
  yuMing,
  zhuTiSe,
}: {
  ziDiDian?: DiLiDiDian[];
  yuMing: string;
  zhuTiSe: string;
}) {
  const router = useRouter();

  if (!ziDiDian || ziDiDian.length === 0) return null;

  const dianJiZiDiDian = (diDian: DiLiDiDian) => {
    router.push(`/wu-yu/${yuMing}/di-dian/${diDian.id}`);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.3 }}
    >
      <GuCard className="p-4">
        <h3 className="title-serif text-sm text-[var(--xian-primary)] tracking-wider flex items-center gap-2 mb-3 pb-2 border-b border-[var(--xian-line)]">
          <span className="w-1.5 h-1.5 bg-[var(--xian-primary)] animate-breathe" />
          下辖地点
          <span className="ml-auto font-mono text-[10px] text-[var(--xian-muted)]">
            {ziDiDian.length} 处
          </span>
        </h3>

        <div className="space-y-2">
          {ziDiDian.map((diDian, index) => (
            <motion.div
              key={diDian.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3, delay: 0.35 + index * 0.05 }}
            >
              <GuCard
                className="p-3 cursor-pointer hover:bg-[#1a2522] transition-colors"
                variant="default"
                onClick={() => dianJiZiDiDian(diDian)}
              >
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    <div
                      className="w-1.5 h-1.5"
                      style={{ backgroundColor: zhuTiSe }}
                    />
                    <span className="title-serif text-sm text-[var(--xian-primary)]">
                      {diDian.mingCheng}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[9px] px-1 py-0.5 border border-[var(--xian-line)] text-[var(--xian-muted)]">
                      {diDian.leiXing}
                    </span>
                    <span className="text-[var(--xian-muted)] text-xs">▶</span>
                  </div>
                </div>
                <p className="font-mono text-[10px] text-[var(--xian-muted)] leading-relaxed pl-3.5 line-clamp-2">
                  {diDian.miaoShu}
                </p>
                {diDian.ziDiDian && diDian.ziDiDian.length > 0 && (
                  <div className="mt-1.5 pl-3.5">
                    <span className="font-mono text-[9px] text-[var(--xian-gold)]">
                      更深 {diDian.ziDiDian.length} 处 →
                    </span>
                  </div>
                )}
              </GuCard>
            </motion.div>
          ))}
        </div>
      </GuCard>
    </motion.div>
  );
}

// ========== 相关秘境 ==========
function XiangGuanMiJing({
  miJingIds,
  zhuTiSe,
}: {
  miJingIds?: string[];
  zhuTiSe: string;
}) {
  const router = useRouter();

  if (!miJingIds || miJingIds.length === 0) return null;

  const miJingList = tianDiMiJingList.filter((m) => miJingIds.includes(m.id));

  if (miJingList.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.35 }}
    >
      <GuCard variant="gold" className="p-4">
        <h3
          className="title-serif text-sm tracking-wider flex items-center gap-2 mb-3 pb-2 border-b border-[var(--xian-line)]"
          style={{ color: zhuTiSe }}
        >
          <span
            className="w-1.5 h-1.5 animate-breathe"
            style={{ backgroundColor: "var(--xian-gold)" }}
          />
          相关秘境
        </h3>

        <div className="space-y-2">
          {miJingList.map((miJing, index) => (
            <motion.div
              key={miJing.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3, delay: 0.4 + index * 0.1 }}
            >
              <GuCard
                className="p-3 cursor-pointer"
                variant="default"
                onClick={() => router.push(`/mi-jing/${miJing.id}`)}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="title-serif text-sm text-[var(--xian-gold)]">
                    {miJing.mingCheng}
                  </span>
                  <span className="font-mono text-[9px] px-1 py-0.5 border border-[var(--xian-gold)]/40 text-[var(--xian-gold)]">
                    {miJing.daoTu}
                  </span>
                </div>
                <p className="font-mono text-[10px] text-[var(--xian-muted)] leading-relaxed line-clamp-1">
                  {miJing.miaoShu}
                </p>
              </GuCard>
            </motion.div>
          ))}
        </div>
      </GuCard>
    </motion.div>
  );
}

// ========== 野外探索区域 ==========
function YeWaiTanSuo({
  diDian,
  onYuXi,
}: {
  diDian: DiLiDiDian;
  onYuXi: (shiJian: YeWaiYuXiShiJian) => void;
}) {
  const xiuShi = useXiuShiStore((s) => s.xiuShi);
  const [tanSuoZhong, setTanSuoZhong] = useState(false);

  const yuXiGaiLv = jiSuanYuXiGaiLv(
    YE_WAI_YU_XI_GAI_LV,
    diDian.weiXianDengJi
  );

  const kaiShiTanSuo = () => {
    if (tanSuoZhong) return;
    setTanSuoZhong(true);

    // 模拟探索延迟
    setTimeout(() => {
      setTanSuoZhong(false);
      // 按概率触发遇袭
      if (Math.random() < yuXiGaiLv) {
        const shiJian = shengChengYuXi(diDian.suoZaiQuYu);
        onYuXi(shiJian);
      }
    }, 1500);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.4 }}
    >
      <GuCard variant="blood" className="p-4">
        <h3 className="title-serif text-sm text-[var(--xian-danger)] tracking-wider flex items-center gap-2 mb-3 pb-2 border-b border-[var(--xian-line)]">
          <span className="w-1.5 h-1.5 bg-[var(--xian-danger)] animate-breathe" />
          野外探索
        </h3>

        <p className="font-mono text-[11px] text-[var(--xian-muted)] leading-relaxed mb-3">
          深入{diDian.mingCheng}探查，有概率遭遇荒兽、邪修或发现机缘。
        </p>

        <div className="flex items-center justify-between mb-3 p-2 bg-[var(--xian-line)]/30 clip-card">
          <span className="font-mono text-[10px] text-[var(--xian-muted)]">
            遇袭概率
          </span>
          <span className="font-mono text-[11px] text-[var(--xian-danger)]">
            {Math.round(yuXiGaiLv * 100)}%
          </span>
        </div>

        <button
          onClick={kaiShiTanSuo}
          disabled={tanSuoZhong}
          className={`
            w-full py-3 font-mono text-sm tracking-wider transition-all
            border
            ${tanSuoZhong
              ? "border-[var(--xian-muted)] text-[var(--xian-muted)] cursor-not-allowed"
              : "border-[var(--xian-danger)] text-[var(--xian-danger)] hover:bg-[var(--xian-danger)]/10"
            }
          `}
        >
          {tanSuoZhong ? "探 索 中…" : "深 入 探 查"}
        </button>

        <p className="font-mono text-[9px] text-[var(--xian-muted)] mt-2 text-center">
          当前修为：{xiuShi.zhuanShu}转 · 量力而行
        </p>
      </GuCard>
    </motion.div>
  );
}

// ========== 主页面 ==========
export default function DiDianXiangQingPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[var(--xian-base)] flex items-center justify-center">
        <span className="font-mono text-[var(--xian-muted)]">加载中…</span>
      </div>
    }>
      <DiDianXiangQingPageContent />
    </Suspense>
  );
}

function DiDianXiangQingPageContent() {
  const params = useParams<{ yuMing: string; diDianId: string }>();
  const yuMing = params?.yuMing as WuYuMingCheng;
  const diDianId = params?.diDianId as string;
  const fuDiYiMin = useXiuShiStore((s) => s.fuDiYiMin);
  const fuDiMingCheng = useXiuShiStore((s) => s.fuDiMingCheng);
  const xiuShi = useXiuShiStore((s) => s.xiuShi);
  const router = useRouter();

  const [yuXiShiJian, setYuXiShiJian] = useState<YeWaiYuXiShiJian | null>(null);

  // 查找地点数据
  const diDian = findDiDianById(diDianId);
  const diDianPath = getDiDianPath(diDianId);

  // 查找域数据（获取主题色）
  const yuShuJu = wuYuList.find((y) => y.mingCheng === yuMing);
  const zhuTiSe = yuShuJu?.zhuTiSe || "var(--xian-primary)";
  const bannerVariant = yuShuJu?.bannerColor || "green";

  // 面包屑导航
  const mianBaoXieItems = [
    { mingCheng: "五域两天", lianJie: "/wu-yu" },
    { mingCheng: yuMing, lianJie: `/wu-yu/${yuMing}` },
    ...diDianPath.map((d, index) => ({
      mingCheng: d.mingCheng,
      lianJie:
        index < diDianPath.length - 1
          ? `/wu-yu/${yuMing}/di-dian/${d.id}`
          : undefined,
    })),
  ];

  const handleYuXi = (shiJian: YeWaiYuXiShiJian) => {
    setYuXiShiJian(shiJian);
  };

  const handleCloseYuXi = () => {
    setYuXiShiJian(null);
  };

  if (!diDian) {
    return (
      <div className="min-h-screen flex flex-col bg-[var(--xian-base)] pb-20">
        <WarningBanner variant="blood" />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="title-serif text-2xl text-[var(--xian-danger)] mb-2">
              未知地点
            </div>
            <p className="font-mono text-xs text-[var(--xian-muted)]">
              未能查询到此地的相关信息
            </p>
          </div>
        </div>
        <DiBuDaoHang />
      </div>
    );
  }

  // 福地遗民：认知隔绝
  if (fuDiYiMin) {
    return (
      <div className="min-h-screen flex flex-col bg-[var(--xian-base)] pb-20">
        <WarningBanner variant="blood" />
        <MianBaoXieDaoHang
          items={[{ mingCheng: "五域两天", lianJie: "/wu-yu" }, { mingCheng: yuMing }]}
          zhuTiSe={zhuTiSe}
        />
        <div className="flex-1 px-4 py-4 max-w-md mx-auto w-full">
          <GuCard variant="blood" glow className="p-5">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-lg text-[var(--xian-danger)] animate-breathe">
                ◈
              </span>
              <h2 className="title-serif text-lg text-[var(--xian-danger)] tracking-widest">
                认 知 不 足
              </h2>
            </div>
            <p className="font-mono text-xs text-[var(--xian-primary)]/80 leading-relaxed mb-4">
              汝乃{fuDiMingCheng}遗民，外界地理于汝而言只是传说。
              此地之名，汝尚无从知晓。
            </p>
            <button
              onClick={() => router.push("/wu-yu")}
              className="w-full py-2 border border-[var(--xian-primary)] text-[var(--xian-primary)] font-mono text-xs tracking-wider hover:bg-[var(--xian-primary)]/10 transition-colors"
            >
              返回福地
            </button>
          </GuCard>
        </div>
        <DiBuDaoHang />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[var(--xian-base)] pb-20">
      {/* 区域主题绑定 */}
      <QuYuZhuTiGuanLi key={yuMing} quYuMing={yuMing} />

      {/* 1. 顶部警告横幅 */}
      <WarningBanner variant={bannerVariant} />

      {/* 2. 面包屑导航 */}
      <MianBaoXieDaoHang items={mianBaoXieItems} zhuTiSe={zhuTiSe} />

      {/* 3. 返回按钮 + 标题 */}
      <FanHuiBiaoTi diDian={diDian} zhuTiSe={zhuTiSe} />

      {/* 主内容区 */}
      <div className="flex-1 px-4 py-4 space-y-4 max-w-md mx-auto w-full">
        {/* 4. 地点描述 */}
        <DiDianMiaoShu diDian={diDian} zhuTiSe={zhuTiSe} />

        {/* 5. 特产资源 */}
        <TeChanZiYuan teChan={diDian.teChan} zhuTiSe={zhuTiSe} />

        {/* 6. 所属势力 */}
        <SuoShuShiLiKaPian
          shiLiMingCheng={diDian.suoShuShiLi}
          zhuTiSe={zhuTiSe}
        />

        {/* 7. 相关秘境 */}
        <XiangGuanMiJing
          miJingIds={diDian.xiangGuanMiJing}
          zhuTiSe={zhuTiSe}
        />

        {/* 8. 子地点列表 */}
        <ZiDiDianLieBiao
          ziDiDian={diDian.ziDiDian}
          yuMing={yuMing}
          zhuTiSe={zhuTiSe}
        />

        {/* 9. 野外探索 */}
        <YeWaiTanSuo diDian={diDian} onYuXi={handleYuXi} />
      </div>

      {/* 10. 底部导航栏 */}
      <DiBuDaoHang />

      {/* 遇袭弹窗 */}
      {yuXiShiJian && (
        <YeWaiYuXi
          shiJian={yuXiShiJian}
          dangQianZhuanShu={xiuShi.zhuanShu}
          onClose={handleCloseYuXi}
        />
      )}
    </div>
  );
}
