"use client";

import { motion } from "framer-motion";
import { Suspense } from "react";
import { useParams, useRouter } from "next/navigation";
import WarningBanner from "@/components/WarningBanner";
import GuCard from "@/components/GuCard";
import DiBuDaoHang from "@/components/DiBuDaoHang";
import QuYuZhuTiGuanLi from "@/components/QuYuZhuTiGuanLi";
import MianBaoXieDaoHang from "@/components/MianBaoXieDaoHang";
import { wuYuList, getDiDianByQuYu } from "@/data/mock";
import { shiLiList } from "@/data/mock";
import type { WuYuMingCheng, DiLiDiDian } from "@/types";
import { JIE_BI_YA_ZHI_XI_SHU } from "@/types";
import { useXiuShiStore } from "@/store/useXiuShiStore";

/**
 * 区域主地图页（五域/两天详情）
 * 展示该域的界壁、势力、地理地点等信息
 * 支持从五域总览页进入，点击地点进入地点详情
 */

// ========== 返回按钮 + 标题栏 ==========
function FanHuiBiaoTi({
  yuMing,
  zhuTiSe,
}: {
  yuMing: string;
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
      <h1
        className="title-serif text-2xl tracking-[0.15em]"
        style={{ color: zhuTiSe }}
      >
        {yuMing}
      </h1>
    </motion.div>
  );
}

// ========== 域信息卡片 ==========
function YuXinXiKaPian({
  yuShuJu,
  zhuTiSe,
}: {
  yuShuJu: (typeof wuYuList)[number];
  zhuTiSe: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.1 }}
    >
      <GuCard className="p-5">
        {/* 域名称（特大号） */}
        <div className="text-center mb-5">
          <h2
            className="title-serif text-6xl font-bold tracking-[0.3em]"
            style={{ color: zhuTiSe }}
          >
            {yuShuJu.mingCheng}
          </h2>
        </div>

        {/* 界壁信息 */}
        <div className="mb-4 p-3 bg-[var(--xian-line)]/30 clip-card">
          <div className="flex items-center gap-2 mb-2">
            <span style={{ color: zhuTiSe }} className="text-sm">
              ◈
            </span>
            <span
              className="title-serif text-sm tracking-wider"
              style={{ color: zhuTiSe }}
            >
              {yuShuJu.jieBiMingCheng}
            </span>
          </div>
          <p className="font-mono text-xs text-[var(--xian-muted)] leading-relaxed pl-5">
            {yuShuJu.jieBiTeXing}
          </p>
        </div>

        {/* 区域描述 */}
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="text-[var(--xian-primary)] text-sm">◎</span>
            <span className="title-serif text-sm text-[var(--xian-primary)] tracking-wider">
              区域概览
            </span>
          </div>
          <p className="font-mono text-xs text-[var(--xian-muted)] leading-relaxed pl-5">
            {yuShuJu.miaoShu}
          </p>
        </div>
      </GuCard>
    </motion.div>
  );
}

// ========== 界壁压制说明卡片 ==========
function JieBiYaZhiShuoMing({ zhuTiSe }: { zhuTiSe: string }) {
  const zhuanShuList = [1, 2, 3, 4, 5, 6, 7, 8, 9];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.2 }}
    >
      <GuCard className="p-4">
        <h3 className="title-serif text-sm text-[var(--xian-primary)] tracking-wider flex items-center gap-2 mb-3 pb-2 border-b border-[var(--xian-line)]">
          <span className="w-1.5 h-1.5 bg-[var(--xian-primary)] animate-breathe" />
          界壁压制
        </h3>

        {/* 说明文字 */}
        <p className="font-mono text-xs text-[var(--xian-muted)] leading-relaxed mb-4">
          界壁对修为层次越高的生命，阻碍越强。六转以上蛊仙跨域时仙元消耗显著增加。
        </p>

        {/* 压制系数表 */}
        <div className="grid grid-cols-3 gap-2">
          {zhuanShuList.map((zhuan) => {
            const xiShu = JIE_BI_YA_ZHI_XI_SHU[zhuan];
            const isXian = zhuan >= 6; // 六转以上为蛊仙
            return (
              <div
                key={zhuan}
                className={`
                  p-2 text-center clip-card border
                  ${isXian ? "border-[var(--xian-danger)]/40 bg-[var(--xian-danger)]/5" : "border-[var(--xian-line)] bg-[var(--xian-line)]/30"}
                `}
              >
                <div className="font-mono text-[10px] text-[var(--xian-muted)] mb-0.5">
                  {zhuan}转
                </div>
                <div
                  className={`title-serif text-sm font-bold ${isXian ? "text-[var(--xian-danger)]" : "text-[var(--xian-primary)]"}`}
                >
                  ×{xiShu.toFixed(1)}
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-3 pt-2 border-t border-[var(--xian-line)]">
          <div className="flex items-center gap-2">
            <span className="text-[var(--xian-danger)] text-xs">⚠</span>
            <span className="font-mono text-[10px] text-[var(--xian-muted)]">
              六转以上蛊仙跨域仙元消耗倍增
            </span>
          </div>
        </div>
      </GuCard>
    </motion.div>
  );
}

// ========== 主要势力列表 ==========
function ZhuYaoShiLiLieBiao({
  yuMing,
  zhuTiSe,
  cardVariant,
}: {
  yuMing: string;
  zhuTiSe: string;
  cardVariant: "default" | "gold" | "blood" | "green";
}) {
  const router = useRouter();

  // 筛选该域的势力
  const yuNeiShiLi = shiLiList.filter(
    (shiLi) => shiLi.suoZaiQuYu === yuMing || shiLi.suoZaiQuYu === "五域"
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.3 }}
    >
      <GuCard className="p-4" variant={cardVariant}>
        <h3
          className="title-serif text-sm tracking-wider flex items-center gap-2 mb-3 pb-2 border-b border-[var(--xian-line)]"
          style={{ color: zhuTiSe }}
        >
          <span
            className="w-1.5 h-1.5 animate-breathe"
            style={{ backgroundColor: zhuTiSe }}
          />
          主要势力
        </h3>

        {yuNeiShiLi.length === 0 ? (
          <div className="py-6 text-center">
            <p className="font-mono text-xs text-[var(--xian-muted)]">暂无势力记录</p>
          </div>
        ) : (
          <div className="space-y-2">
            {yuNeiShiLi.map((shiLi, index) => (
              <motion.div
                key={shiLi.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: 0.4 + index * 0.1 }}
              >
                <GuCard
                  className="p-3 cursor-pointer"
                  variant="default"
                  onClick={() => router.push(`/shi-li/${shiLi.id}`)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div
                        className="w-1.5 h-1.5"
                        style={{ backgroundColor: zhuTiSe }}
                      />
                      <span className="title-serif text-sm text-[var(--xian-primary)]">
                        {shiLi.mingCheng}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[10px] text-[var(--xian-muted)]">
                        {shiLi.leiXing}
                      </span>
                      <span className="text-[var(--xian-muted)] text-xs">▶</span>
                    </div>
                  </div>
                </GuCard>
              </motion.div>
            ))}
          </div>
        )}
      </GuCard>
    </motion.div>
  );
}

// ========== 地理地点列表 ==========
function DiLiDiDianLieBiao({
  yuMing,
  zhuTiSe,
}: {
  yuMing: string;
  zhuTiSe: string;
}) {
  const router = useRouter();
  const diDianList = getDiDianByQuYu(yuMing);

  const dianJiDiDian = (diDian: DiLiDiDian) => {
    router.push(`/wu-yu/${yuMing}/di-dian/${diDian.id}`);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.4 }}
    >
      <GuCard className="p-4">
        <h3 className="title-serif text-sm text-[var(--xian-primary)] tracking-wider flex items-center gap-2 mb-3 pb-2 border-b border-[var(--xian-line)]">
          <span className="w-1.5 h-1.5 bg-[var(--xian-primary)] animate-breathe" />
          地理志
          <span className="ml-auto font-mono text-[10px] text-[var(--xian-muted)]">
            {diDianList.length} 处
          </span>
        </h3>

        {diDianList.length === 0 ? (
          <div className="py-6 text-center">
            <p className="font-mono text-xs text-[var(--xian-muted)]">
              此地暂无地理记录
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {diDianList.map((diDian, index) => (
              <motion.div
                key={diDian.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: 0.5 + index * 0.05 }}
              >
                <GuCard
                  className="p-3 cursor-pointer hover:bg-[#1a2522] transition-colors"
                  variant="default"
                  onClick={() => dianJiDiDian(diDian)}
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
                  {/* 危险等级 + 子地点数量 */}
                  <div className="flex items-center gap-3 mt-2 pl-3.5">
                    {diDian.weiXianDengJi !== undefined && (
                      <span className="font-mono text-[9px] text-[var(--xian-danger)]">
                        危险 {diDian.weiXianDengJi} 转
                      </span>
                    )}
                    {diDian.ziDiDian && diDian.ziDiDian.length > 0 && (
                      <span className="font-mono text-[9px] text-[var(--xian-gold)]">
                        下辖 {diDian.ziDiDian.length} 处
                      </span>
                    )}
                    {diDian.suoShuShiLi && (
                      <span className="font-mono text-[9px] text-[var(--xian-muted)]">
                        {diDian.suoShuShiLi}
                      </span>
                    )}
                  </div>
                </GuCard>
              </motion.div>
            ))}
          </div>
        )}
      </GuCard>
    </motion.div>
  );
}

// ========== 福地遗民认知隔绝 ==========
function RenZhiGeJueTiShiQuYu({ fuDiMingCheng }: { fuDiMingCheng: string }) {
  const router = useRouter();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <GuCard variant="blood" glow className="p-5">
        <div className="flex items-center gap-2 mb-3">
          <span className="text-lg text-[var(--xian-danger)] animate-breathe">
            ◈
          </span>
          <h2 className="title-serif text-lg text-[var(--xian-danger)] tracking-widest">
            认 知 有 限
          </h2>
        </div>

        <p className="font-mono text-xs text-[var(--xian-primary)]/80 leading-relaxed mb-4">
          汝久居{fuDiMingCheng}之中，对外界地理仅止于传说。
          欲探知此域详情，需先打破认知隔绝。
        </p>

        <div className="space-y-2">
          <div className="flex items-start gap-2">
            <span className="text-[var(--xian-gold)] text-xs mt-0.5">◇</span>
            <p className="font-mono text-[11px] text-[var(--xian-muted)] leading-relaxed">
              <span className="text-[var(--xian-gold)]">界壁裂缝</span>：
              福地界壁出现裂隙，偶有外界信息流入。
            </p>
          </div>
          <div className="flex items-start gap-2">
            <span className="text-[var(--xian-gold)] text-xs mt-0.5">◇</span>
            <p className="font-mono text-[11px] text-[var(--xian-muted)] leading-relaxed">
              <span className="text-[var(--xian-gold)]">外敌入侵</span>：
              击退来犯之外界蛊仙，可搜得其身上的舆图与情报。
            </p>
          </div>
          <div className="flex items-start gap-2">
            <span className="text-[var(--xian-gold)] text-xs mt-0.5">◇</span>
            <p className="font-mono text-[11px] text-[var(--xian-muted)] leading-relaxed">
              <span className="text-[var(--xian-gold)]">传承印记</span>：
              解开先祖传承封印，其中记载着外界的地理志。
            </p>
          </div>
        </div>

        <button
          onClick={() => router.push("/wu-yu")}
          className="w-full mt-4 py-2 border border-[var(--xian-primary)] text-[var(--xian-primary)] font-mono text-xs tracking-wider hover:bg-[var(--xian-primary)]/10 transition-colors"
        >
          返回福地
        </button>
      </GuCard>
    </motion.div>
  );
}

// ========== 主页面 ==========
export default function WuYuXiangQingPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[var(--xian-base)] flex items-center justify-center">
        <span className="font-mono text-[var(--xian-muted)]">加载中…</span>
      </div>
    }>
      <WuYuXiangQingPageContent />
    </Suspense>
  );
}

function WuYuXiangQingPageContent() {
  const params = useParams<{ yuMing: string }>();
  const yuMing = params?.yuMing as WuYuMingCheng;
  const fuDiYiMin = useXiuShiStore((s) => s.fuDiYiMin);
  const fuDiMingCheng = useXiuShiStore((s) => s.fuDiMingCheng);

  // 查找域数据
  const yuShuJu = wuYuList.find((y) => y.mingCheng === yuMing);

  const bannerVariant = yuShuJu?.bannerColor || "green";
  const zhuTiSe = yuShuJu?.zhuTiSe || "var(--xian-primary)";
  const cardVariant = yuShuJu?.cardVariant || "default";

  // 面包屑
  const mianBaoXieItems = [
    { mingCheng: "五域两天", lianJie: "/wu-yu" },
    { mingCheng: yuMing },
  ];

  if (!yuShuJu) {
    return (
      <div className="min-h-screen flex flex-col bg-[var(--xian-base)] pb-20">
        <WarningBanner variant="blood" />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="title-serif text-2xl text-[var(--xian-danger)] mb-2">
              未知域界
            </div>
            <p className="font-mono text-xs text-[var(--xian-muted)]">
              未能查询到「{yuMing}」的相关信息
            </p>
          </div>
        </div>
        <DiBuDaoHang />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[var(--xian-base)] pb-20">
      {/* 区域主题绑定：进入本域时同步区域色系，离开深色域恢复用户偏好 */}
      <QuYuZhuTiGuanLi key={yuMing} quYuMing={yuMing} />

      {/* 1. 顶部滚动警告横幅 */}
      <WarningBanner variant={bannerVariant} />

      {/* 2. 面包屑导航 */}
      <MianBaoXieDaoHang items={mianBaoXieItems} zhuTiSe={zhuTiSe} />

      {/* 3. 返回按钮 + 标题 */}
      <FanHuiBiaoTi yuMing={yuMing} zhuTiSe={zhuTiSe} />

      {/* 主内容区 */}
      <div className="flex-1 px-4 py-4 space-y-4 max-w-md mx-auto w-full">
        {/* 福地遗民：认知隔绝提示 */}
        {fuDiYiMin && <RenZhiGeJueTiShiQuYu fuDiMingCheng={fuDiMingCheng} />}

        {/* 以下内容仅对非福地遗民显示（福地遗民认知有限） */}
        {!fuDiYiMin && (
          <>
            {/* 4. 域信息卡片 */}
            <YuXinXiKaPian yuShuJu={yuShuJu} zhuTiSe={zhuTiSe} />

            {/* 5. 界壁压制说明卡片 */}
            <JieBiYaZhiShuoMing zhuTiSe={zhuTiSe} />

            {/* 6. 地理地点列表（新增） */}
            <DiLiDiDianLieBiao yuMing={yuMing} zhuTiSe={zhuTiSe} />

            {/* 7. 主要势力列表 */}
            <ZhuYaoShiLiLieBiao
              yuMing={yuMing}
              zhuTiSe={zhuTiSe}
              cardVariant={cardVariant}
            />
          </>
        )}
      </div>

      {/* 8. 底部导航栏 */}
      <DiBuDaoHang />
    </div>
  );
}
