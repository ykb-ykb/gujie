"use client";

import { useParams, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useMemo, useEffect, useCallback, Suspense } from "react";
import WarningBanner from "@/components/WarningBanner";
import GuCard from "@/components/GuCard";
import GuButton from "@/components/GuButton";
import DiBuDaoHang from "@/components/DiBuDaoHang";
import { chiLingList, getShiLiById, getShiLiByMingCheng } from "@/data/mock";
import { useXiuShiStore } from "@/store/useXiuShiStore";
import { useAuthStore } from "@/store/authStore";
import { yingSheChiLing } from "@/lib/chiLingZhuanHuan";
import type { FaBuRenWu, TianDaoChiLing } from "@/types";
import {
  ChiLingDengJi,
  ChiLingZhuangTai,
  CHI_LING_DENG_JI_YAN_SE,
  JIE_BI_YA_ZHI_XI_SHU,
  FA_BU_GUI_ZE,
} from "@/types";
import { jiaoYanJieQuChiLing } from "@/lib/renWuGuiZe";
import { panDuanChiLingKeTiJiao } from "@/lib/chiLingZhanDou";

/**
 * 天道敕令详情页
 * 展示单条敕令的完整信息，支持接取/放弃/提交/审核操作
 * 接令、发布者确认与七日结算属于游戏化工程补全，并非原著设定
 */

// ========== 等级对应卡片 variant 映射 ==========
function getCardVariantByDengJi(dengJi: ChiLingDengJi): {
  variant: "default" | "gold" | "blood";
  glow: boolean;
} {
  switch (dengJi) {
    case ChiLingDengJi.FAN_DAO:
      return { variant: "default", glow: false };
    case ChiLingDengJi.XIAN_DAO:
      return { variant: "gold", glow: true };
    case ChiLingDengJi.SHENG_SI_JU:
      return { variant: "blood", glow: true };
  }
}

// ========== 情报卡片 variant（凡道青灰，仙道/生死杀局血色） ==========
function getQingBaoVariant(dengJi: ChiLingDengJi): "default" | "gold" | "blood" {
  if (dengJi === ChiLingDengJi.SHENG_SI_JU) return "blood";
  if (dengJi === ChiLingDengJi.XIAN_DAO) return "gold";
  return "default";
}

// ========== 状态标签样式 ==========
function getZhuangTaiStyle(zhuangTai: ChiLingZhuangTai): {
  bg: string;
  border: string;
  text: string;
} {
  const map: Record<ChiLingZhuangTai, { bg: string; border: string; text: string }> = {
    [ChiLingZhuangTai.DAI_LING_QU]: {
      bg: "bg-[var(--xian-primary)]/15",
      border: "border-[var(--xian-primary)]",
      text: "text-[var(--xian-primary)]",
    },
    [ChiLingZhuangTai.JIN_XING_ZHONG]: {
      bg: "bg-[var(--xian-gold)]/15",
      border: "border-[var(--xian-gold)]",
      text: "text-[var(--xian-gold)]",
    },
    [ChiLingZhuangTai.DAI_SHEN_HE]: {
      bg: "bg-[#A855F7]/15",
      border: "border-[#A855F7]",
      text: "text-[#A855F7]",
    },
    [ChiLingZhuangTai.YI_WAN_CHENG]: {
      bg: "bg-[var(--xian-muted)]/15",
      border: "border-[var(--xian-muted)]",
      text: "text-[var(--xian-muted)]",
    },
    [ChiLingZhuangTai.YI_SHI_BAI]: {
      bg: "bg-[var(--xian-danger)]/15",
      border: "border-[var(--xian-danger)]",
      text: "text-[var(--xian-danger)]",
    },
  };
  return map[zhuangTai];
}

// ========== 情报关键词高亮（重要情报用血色强调） ==========
function highlightQingBao(text: string, dengJi: ChiLingDengJi): React.ReactNode {
  if (dengJi !== ChiLingDengJi.SHENG_SI_JU) {
    return <span className="text-[var(--xian-primary)]/80">{text}</span>;
  }
  // 生死杀局：全段血色强调
  return <span className="text-[var(--xian-danger)]/90">{text}</span>;
}

// ========== 服务端敕令详情读取（含逾期自动结算） ==========
async function qingQiuRenWuXiangQing(
  id: string
): Promise<{ renWu: TianDaoChiLing | null; cuoWu: string | null }> {
  try {
    const xiangYing = await fetch(
      `/api/ren-wu?id=${encodeURIComponent(id)}`,
      { cache: "no-store" }
    );
    const shuJu = await xiangYing.json().catch(() => ({}));
    if (!xiangYing.ok) {
      return {
        renWu: null,
        cuoWu:
          xiangYing.status === 404
            ? "敕令不存在或已被撤销"
            : (shuJu?.error ?? "敕令读取失败。"),
      };
    }
    if (!shuJu?.renWu) {
      return { renWu: null, cuoWu: "敕令读取失败。" };
    }
    return { renWu: yingSheChiLing(shuJu.renWu as FaBuRenWu), cuoWu: null };
  } catch {
    return { renWu: null, cuoWu: "敕令读取失败，请稍后再试。" };
  }
}

// ========== 主页面 ==========
export default function ChiLingDetailPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[var(--xian-base)] flex items-center justify-center">
        <span className="font-mono text-[var(--xian-muted)]">加载中…</span>
      </div>
    }>
      <ChiLingDetailPageContent />
    </Suspense>
  );
}

function ChiLingDetailPageContent() {
  const params = useParams();
  const router = useRouter();
  const xiuShi = useXiuShiStore((s) => s.xiuShi);
  const acceptChiLing = useXiuShiStore((s) => s.acceptChiLing);
  const fangQiChiLing = useXiuShiStore((s) => s.fangQiChiLing);
  const wanChengChiLing = useXiuShiStore((s) => s.wanChengChiLing);
  const [showSuccess, setShowSuccess] = useState(false);
  const [chengGongXiaoXi, setChengGongXiaoXi] = useState("✓ 敕令接取成功");
  const [showFangQiConfirm, setShowFangQiConfirm] = useState(false);
  const [tishi, setTishi] = useState<string | null>(null);
  const [caoZuoZhong, setCaoZuoZhong] = useState(false);

  const id = params.id as string;
  const moShi = useAuthStore((s) => s.moShi);
  const dangQianDaoHao = useAuthStore((s) => s.currentDaoHao);
  const [fuWuQiChiLing, setFuWuQiChiLing] = useState<TianDaoChiLing | null>(null);
  const [duQuCuoWu, setDuQuCuoWu] = useState<string | null>(null);

  // server 模式读全服敕令；离线模式保留 mock 单机行为
  const mockChiLing = useMemo(
    () => chiLingList.find((c) => c.id === id),
    [id]
  );
  // 天庭常驻敕令（内置 mock）在服务端模式下也走本地存档结算；
  // 全服玩家颁布的敕令仍以服务端状态为准。
  const shiGuanFang =
    moShi !== "server" || (!fuWuQiChiLing && Boolean(mockChiLing));
  const chiLing: TianDaoChiLing | undefined =
    moShi === "server" ? fuWuQiChiLing ?? mockChiLing ?? undefined : mockChiLing;

  // server 模式：读取/刷新单条敕令详情（接口内部会顺带结算逾期未确认的敕令）
  const laQuXiangQing = useCallback(async () => {
    if (moShi !== "server" || !id) return;
    const jieGuo = await qingQiuRenWuXiangQing(id);
    setFuWuQiChiLing(jieGuo.renWu);
    setDuQuCuoWu(jieGuo.cuoWu);
  }, [moShi, id]);

  useEffect(() => {
    if (moShi !== "server" || !id) return;
    void (async () => {
      const jieGuo = await qingQiuRenWuXiangQing(id);
      setFuWuQiChiLing(jieGuo.renWu);
      setDuQuCuoWu(jieGuo.cuoWu);
    })();
  }, [moShi, id]);

  // 当前是否已接取：server 以当前接令人为准；历史接取记录不能用于鉴权
  const isAccepted = shiGuanFang
    ? xiuShi.zaiBanChiLing.includes(id)
    : Boolean(dangQianDaoHao && chiLing?.dangQianJieQuZhe === dangQianDaoHao);
  // 常驻敕令为一次性任务，已结算后不再重复接取
  const yiWanCheng =
    shiGuanFang && (xiuShi.yiWanChengChiLing ?? []).includes(id);

  // 是否为颁布者本人：以服务端返回的 faBuZheDaoHao 判定
  const shiFaBuZhe = Boolean(
    moShi === "server" &&
      !shiGuanFang &&
      dangQianDaoHao &&
      chiLing?.faBuZheDaoHao &&
      chiLing.faBuZheDaoHao === dangQianDaoHao
  );
  const fuWuQiZhuangTai: ChiLingZhuangTai | undefined = chiLing?.zhuangTai;
  const dangQianShiLi = getShiLiByMingCheng(xiuShi.suoShuShiLi);
  const dangQianShiLiId = dangQianShiLi?.id;
  const xianDingShiLi = chiLing?.xianDingShiLi
    ? getShiLiById(chiLing.xianDingShiLi)
    : undefined;
  const zhuanShuFuHe =
    !chiLing?.xianDingShiLi || chiLing.xianDingShiLi === dangQianShiLiId;
  const shiFouSanXiu =
    !dangQianShiLi ||
    dangQianShiLi.jieYuan?.sanXiuShiLi === true ||
    xiuShi.suoShuShiLi.includes("散修");

  // 当前显示状态
  const displayZhuangTai: ChiLingZhuangTai = useMemo(() => {
    if (!chiLing) return ChiLingZhuangTai.DAI_LING_QU;
    // 全服敕令状态完全以服务端为准；常驻敕令按本地存档推进
    if (moShi === "server" && !shiGuanFang) return chiLing.zhuangTai;
    if (yiWanCheng) return ChiLingZhuangTai.YI_WAN_CHENG;
    if (isAccepted) return ChiLingZhuangTai.JIN_XING_ZHONG;
    return chiLing.zhuangTai;
  }, [chiLing, isAccepted, moShi, shiGuanFang, yiWanCheng]);

  // 以战养道：官方敕令提交门槛（接取后蛊斗胜场 ≥ 1，游戏化补全）；非官方敕令走服务端事务，不受此限
  const tiJiaoPanDuan = useMemo(() => {
    if (!shiGuanFang || !chiLing) return { keTiJiao: true, yiDa: 0, menJian: 1 };
    return panDuanChiLingKeTiJiao(xiuShi, chiLing.id);
  }, [shiGuanFang, chiLing, xiuShi]);

  // 卡片 variant
  const cardVariant = useMemo(() => {
    if (!chiLing) return { variant: "default" as const, glow: false };
    return getCardVariantByDengJi(chiLing.fengXianDengJi);
  }, [chiLing]);

  // 等级颜色
  const dengJiColor = useMemo(() => {
    if (!chiLing) return "var(--xian-muted)";
    return CHI_LING_DENG_JI_YAN_SE[chiLing.fengXianDengJi];
  }, [chiLing]);

  // 界壁压制检测
  const { isKuaYu, yaZhiXiShu, dangQianYu } = useMemo(() => {
    if (!chiLing) return { isKuaYu: false, yaZhiXiShu: 1, dangQianYu: "" };
    const yu = xiuShi.dangQianWeiZhi.split(" · ")[0] ?? "";
    const kuaYu = chiLing.muBiaoQuYu !== "五域" && yu !== chiLing.muBiaoQuYu;
    const xiShu = JIE_BI_YA_ZHI_XI_SHU[xiuShi.zhuanShu] ?? 1.0;
    return { isKuaYu: kuaYu, yaZhiXiShu: xiShu, dangQianYu: yu };
  }, [chiLing, xiuShi.dangQianWeiZhi, xiuShi.zhuanShu]);

  // 情报卡片 variant
  const qingBaoVariant = useMemo(() => {
    if (!chiLing) return "default" as const;
    return getQingBaoVariant(chiLing.fengXianDengJi);
  }, [chiLing]);

  // 接取限制校验：专属势力 + 持有上限 + 境界差距 + 当前散修限制
  const jieQuJieGuo = useMemo(() => {
    if (!chiLing) return { tongGuo: true };
    return jiaoYanJieQuChiLing({
      tuiJianJingJie: chiLing.tuiJianJingJie,
      dangQianZhuanShu: xiuShi.zhuanShu,
      zaiBanShu: xiuShi.zaiBanChiLing.length,
      fengXianDengJi: chiLing.fengXianDengJi,
      shiFouSanXiu,
      xianDingShiLiId: chiLing.xianDingShiLi,
      dangQianShiLiId,
    });
  }, [
    chiLing,
    xiuShi.zhuanShu,
    xiuShi.zaiBanChiLing.length,
    shiFouSanXiu,
    dangQianShiLiId,
  ]);

  // server 模式统一走服务端动作接口，成功后重新拉取详情；禁止本地假成功
  const zhiXingDongZuo = async (
    dongZuo: "jie-qu" | "fang-qi" | "ti-jiao" | "que-ren" | "bo-hui" | "che-xiao"
  ) => {
    if (!chiLing) return;
    setCaoZuoZhong(true);
    try {
      const xiangYing = await fetch("/api/ren-wu/cao-zuo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: chiLing.id, action: dongZuo }),
      });
      const shuJu = await xiangYing.json().catch(() => ({}));
      if (!xiangYing.ok || !shuJu?.ok) {
        setTishi(
          typeof shuJu?.error === "string" ? shuJu.error : "操作失败，请稍后再试。"
        );
        setTimeout(() => setTishi(null), 3500);
        return;
      }
      // 撤销会退回托管款：同步存档版本号与余额，避免本地旧档覆盖退款
      if (dongZuo === "che-xiao") {
        const xinBanBen = Number(shuJu.banBen);
        if (Number.isFinite(xinBanBen)) {
          useAuthStore.setState({ cunDangBanBen: xinBanBen });
        }
        const xinYuE = Number(shuJu.xinYuE);
        if (Number.isFinite(xinYuE)) {
          const zhi =
            shuJu.huoBiLeiXing === "仙元石" ? "xianYuanShi" : "yuanShi";
          useXiuShiStore.setState((s) => ({
            xiuShi: { ...s.xiuShi, [zhi]: xinYuE },
          }));
        }
      }
      setChengGongXiaoXi(
        `✓ ${typeof shuJu.msg === "string" ? shuJu.msg : "操作成功"}`
      );
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
      await laQuXiangQing();
    } catch {
      setTishi("仙网紊乱，操作未完成。");
      setTimeout(() => setTishi(null), 3500);
    } finally {
      setCaoZuoZhong(false);
    }
  };

  // 撤销自己颁布、尚无人接取的敕令（托管报酬退回，手续费不退）
  const handleCheXiao = () => {
    if (moShi !== "server" || shiGuanFang) return;
    if (!window.confirm("撤销后托管报酬将退回，手续费不退。确定撤销？")) return;
    void zhiXingDongZuo("che-xiao");
  };

  // 接取敕令
  const handleAccept = () => {
    if (moShi === "server" && !shiGuanFang) {
      void zhiXingDongZuo("jie-qu");
      return;
    }
    if (!chiLing || isAccepted) return;
    const jieGuo = acceptChiLing(chiLing.id, chiLing.tuiJianJingJie, chiLing.fengXianDengJi);
    if (!jieGuo.ok) {
      setTishi(jieGuo.msg);
      setTimeout(() => setTishi(null), 3000);
      return;
    }
    setChengGongXiaoXi("✓ 敕令接取成功");
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 2500);
  };

  // 放弃敕令
  const handleFangQi = () => {
    if (moShi === "server" && !shiGuanFang) {
      setShowFangQiConfirm(false);
      void zhiXingDongZuo("fang-qi");
      return;
    }
    if (!chiLing || !isAccepted) return;
    fangQiChiLing(chiLing.id);
    setShowFangQiConfirm(false);
  };

  // 提交完成
  const handleSubmit = () => {
    if (moShi === "server" && !shiGuanFang) {
      void zhiXingDongZuo("ti-jiao");
      return;
    }
    if (!chiLing || !isAccepted) return;
    const jieGuo = wanChengChiLing(chiLing.id);
    if (!jieGuo.ok) {
      setTishi(jieGuo.msg);
      setTimeout(() => setTishi(null), 3000);
      return;
    }
    setChengGongXiaoXi(jieGuo.msg);
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 3000);
  };

  // 颁布者确认结算 / 驳回提交
  const handleQueRen = () => {
    void zhiXingDongZuo("que-ren");
  };

  const handleBoHui = () => {
    void zhiXingDongZuo("bo-hui");
  };

  // server 模式：读取中 / 读取失败（404 才判定敕令不存在）
  if (moShi === "server" && !chiLing) {
    const youCuoWu = Boolean(duQuCuoWu);
    const yanSe = youCuoWu ? "var(--xian-danger)" : "var(--xian-muted)";
    return (
      <div className="min-h-screen flex flex-col bg-[var(--xian-base)] pb-20">
        <WarningBanner variant={youCuoWu ? "blood" : "gold"} />
        <div className="flex-1 flex flex-col items-center justify-center px-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3 }}
            className="text-center"
          >
            <div className="text-4xl mb-4" style={{ color: yanSe }}>
              {youCuoWu ? "⚠" : "◈"}
            </div>
            <p className="font-mono text-sm mb-4" style={{ color: yanSe }}>
              {duQuCuoWu ?? "读取敕令中…"}
            </p>
            {youCuoWu && (
              <GuButton variant="ghost" onClick={() => router.back()}>
                返回敕令列表
              </GuButton>
            )}
          </motion.div>
        </div>
        <DiBuDaoHang />
      </div>
    );
  }

  // 敕令不存在（离线模式读 mock 未命中）
  if (!chiLing) {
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
              敕令不存在或已被撤销
            </p>
            <GuButton variant="ghost" onClick={() => router.back()}>
              返回敕令列表
            </GuButton>
          </motion.div>
        </div>
        <DiBuDaoHang />
      </div>
    );
  }

  const zhuangTaiStyle = getZhuangTaiStyle(displayZhuangTai);

  return (
    <div className="min-h-screen flex flex-col bg-[var(--xian-base)] pb-20">
      {/* 1. 顶部滚动警告横幅 */}
      <WarningBanner
        variant={
          chiLing.fengXianDengJi === ChiLingDengJi.SHENG_SI_JU
            ? "blood"
            : chiLing.fengXianDengJi === ChiLingDengJi.XIAN_DAO
            ? "gold"
            : "green"
        }
      />

      {/* 2. 返回按钮 + 页面标题 */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.1 }}
        className="flex items-center gap-3 px-4 py-3 border-b border-[var(--xian-line)]"
      >
        <button
          onClick={() => router.back()}
          className="text-[var(--xian-primary)] hover:brightness-125 transition-[filter] font-mono text-sm"
        >
          ← 返回
        </button>
        <h1 className="title-serif text-base text-[var(--xian-primary)] tracking-wider">
          敕令详情
        </h1>
      </motion.div>

      {/* 主内容区 */}
      <div className="flex-1 px-4 py-4 space-y-4 max-w-md mx-auto w-full">
        {/* 3. 敕令头部信息卡片 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.15 }}
        >
          <GuCard
            variant={cardVariant.variant}
            glow={cardVariant.glow}
            className="p-5"
          >
            {/* 代号 + 风险等级标签 */}
            <div className="flex items-start justify-between mb-4">
              <span className="font-mono text-[11px] text-[var(--xian-muted)] tracking-[0.15em]">
                {chiLing.daiHao}
              </span>
              <span
                className={`px-2 py-0.5 border font-mono text-[10px] tracking-wider`}
                style={{
                  borderColor: dengJiColor,
                  color: dengJiColor,
                  backgroundColor: `${dengJiColor}15`,
                }}
              >
                {chiLing.fengXianDengJi}
              </span>
            </div>

            {/* 敕令标题 */}
            <h2
              className="title-serif text-2xl tracking-wider mb-2 leading-tight"
              style={{ color: dengJiColor }}
            >
              {chiLing.biaoTi}
            </h2>
            {chiLing.xianDingShiLi && (
              <p className="font-mono text-[10px] text-[var(--xian-gold)] tracking-wider mb-3">
                {xianDingShiLi?.mingCheng ?? chiLing.weiTuoShiLi}专属 · 游戏化补全
              </p>
            )}

            {/* 报酬 */}
            <div className="flex items-center gap-2 pt-3 border-t border-[var(--xian-line)]">
              <span className="font-mono text-[10px] text-[var(--xian-muted)] tracking-wider">
                报酬
              </span>
              <span
                className="font-mono text-lg font-bold"
                style={{
                  color:
                    chiLing.fengXianDengJi === ChiLingDengJi.FAN_DAO
                      ? "var(--xian-primary)"
                      : "var(--xian-gold)",
                }}
              >
                {chiLing.baoChou}
              </span>
            </div>
            {chiLing.xianDingShiLi && (
              <p className="font-mono text-[11px] text-[var(--xian-gold)] mt-2">
                另增本势力声望 +{chiLing.shengWangJiangLi ?? 0}，不记天庭功勋。
              </p>
            )}
          </GuCard>
        </motion.div>

        {/* 4. 详细信息区 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.25 }}
        >
          <GuCard className="p-4">
            <div className="space-y-3">
              {/* 委托人 + 所属势力 */}
              <div className="flex justify-between items-start">
                <span className="font-mono text-[11px] text-[var(--xian-muted)] tracking-wider">
                  委托人
                </span>
                <div className="text-right">
                  <div className="font-mono text-xs text-[var(--xian-primary)]">
                    {chiLing.weiTuoRen}
                  </div>
                  <div className="font-mono text-[10px] text-[var(--xian-muted)] mt-0.5">
                    {chiLing.weiTuoShiLi}
                  </div>
                </div>
              </div>

              {chiLing.xianDingShiLi && (
                <div className="flex justify-between items-center pt-2 border-t border-[var(--xian-line)]/50">
                  <span className="font-mono text-[11px] text-[var(--xian-muted)] tracking-wider">
                    接取权限
                  </span>
                  <span className="font-mono text-xs text-[var(--xian-gold)]">
                    仅限{xianDingShiLi?.mingCheng ?? chiLing.weiTuoShiLi}当前成员
                  </span>
                </div>
              )}

              {/* 目标区域 */}
              <div className="flex justify-between items-center pt-2 border-t border-[var(--xian-line)]/50">
                <span className="font-mono text-[11px] text-[var(--xian-muted)] tracking-wider">
                  目标区域
                </span>
                <span className="font-mono text-xs text-[var(--xian-primary)]">
                  {chiLing.muBiaoQuYu}
                </span>
              </div>

              {/* 推荐境界 */}
              <div className="flex justify-between items-center pt-2 border-t border-[var(--xian-line)]/50">
                <span className="font-mono text-[11px] text-[var(--xian-muted)] tracking-wider">
                  推荐境界
                </span>
                <span className="font-mono text-xs text-[var(--xian-gold)]">
                  {chiLing.tuiJianJingJie}
                </span>
              </div>

              {/* 截止时间 */}
              <div className="flex justify-between items-center pt-2 border-t border-[var(--xian-line)]/50">
                <span className="font-mono text-[11px] text-[var(--xian-muted)] tracking-wider">
                  截止时间
                </span>
                <span
                  className={`font-mono text-xs ${
                    chiLing.jieZhiShiJian === "无截止"
                      ? "text-[var(--xian-muted)]"
                      : "text-[var(--xian-primary)]"
                  }`}
                >
                  {chiLing.jieZhiShiJian}
                </span>
              </div>

              {/* 当前状态 */}
              <div className="flex justify-between items-center pt-2 border-t border-[var(--xian-line)]/50">
                <span className="font-mono text-[11px] text-[var(--xian-muted)] tracking-wider">
                  当前状态
                </span>
                <span
                  className={`px-2 py-0.5 border ${zhuangTaiStyle.bg} ${zhuangTaiStyle.border} ${zhuangTaiStyle.text} font-mono text-[10px] tracking-wider`}
                >
                  {displayZhuangTai}
                </span>
              </div>
            </div>
          </GuCard>
        </motion.div>

        {/* 5. 情报评估区 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.35 }}
        >
          <GuCard variant={qingBaoVariant} className="p-4">
            {/* 标题 */}
            <div className="flex items-center gap-2 mb-3 pb-2 border-b border-[var(--xian-line)]/50">
              <span
                className="text-base"
                style={{
                  color:
                    chiLing.fengXianDengJi === ChiLingDengJi.SHENG_SI_JU
                      ? "var(--xian-danger)"
                      : chiLing.fengXianDengJi === ChiLingDengJi.XIAN_DAO
                      ? "var(--xian-gold)"
                      : "var(--xian-muted)",
                }}
              >
                ⚠
              </span>
              <h3
                className="title-serif text-sm tracking-wider"
                style={{
                  color:
                    chiLing.fengXianDengJi === ChiLingDengJi.SHENG_SI_JU
                      ? "var(--xian-danger)"
                      : chiLing.fengXianDengJi === ChiLingDengJi.XIAN_DAO
                      ? "var(--xian-gold)"
                      : "var(--xian-primary)",
                }}
              >
                情报评估
              </h3>
            </div>

            {/* 内容 */}
            <p className="font-mono text-xs leading-relaxed">
              {highlightQingBao(chiLing.qingBaoTiShi, chiLing.fengXianDengJi)}
            </p>
          </GuCard>
        </motion.div>

        {/* 5.5 任务目标与提交条件 */}
        {(chiLing.wanChengMuBiao || chiLing.tiJiaoTiaoJian) && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.38 }}
          >
            <GuCard className="p-4">
              <h3 className="title-serif text-sm text-[var(--xian-gold)] tracking-wider mb-3 pb-2 border-b border-[var(--xian-line)]/50">
                任务目标
              </h3>
              {chiLing.wanChengMuBiao && (
                <p className="font-mono text-xs text-[var(--xian-primary)]/85 leading-relaxed">
                  {chiLing.wanChengMuBiao}
                </p>
              )}
              {chiLing.tiJiaoTiaoJian && (
                <>
                  <h4 className="font-mono text-[11px] text-[var(--xian-muted)] tracking-wider mt-3 mb-1">
                    提交条件
                  </h4>
                  <p className="font-mono text-[11px] text-[var(--xian-muted)] leading-relaxed">
                    {chiLing.tiJiaoTiaoJian}
                  </p>
                </>
              )}
            </GuCard>
          </motion.div>
        )}

        {/* 6. 界壁压制警告 */}
        <AnimatePresence>
          {isKuaYu && (
            <motion.div
              initial={{ opacity: 0, y: 20, height: 0 }}
              animate={{ opacity: 1, y: 0, height: "auto" }}
              exit={{ opacity: 0, y: -10, height: 0 }}
              transition={{ duration: 0.4, delay: 0.4 }}
            >
              <GuCard variant="blood" className="p-4">
                <div className="flex items-start gap-3">
                  <span className="text-[var(--xian-danger)] text-lg flex-shrink-0">
                    ⚠
                  </span>
                  <div className="flex-1">
                    <h4 className="font-mono text-xs text-[var(--xian-danger)] font-bold mb-1.5 tracking-wider">
                      界壁压制警告
                    </h4>
                    <p className="font-mono text-[11px] text-[var(--xian-danger)]/80 leading-relaxed">
                      当前位置：{dangQianYu}
                      <br />
                      目标区域：{chiLing.muBiaoQuYu}
                      <br />
                      跨域执行将增加 <span className="font-bold text-[var(--xian-danger)]">{yaZhiXiShu}倍</span> 仙元消耗
                    </p>
                  </div>
                </div>
              </GuCard>
            </motion.div>
          )}
        </AnimatePresence>

        {/* 6.5 接取限制警告（第五十一章 51.1） */}
        <AnimatePresence>
          {((!isAccepted && !jieQuJieGuo.tongGuo) || (isAccepted && !zhuanShuFuHe)) && (
            <motion.div
              initial={{ opacity: 0, y: 20, height: 0 }}
              animate={{ opacity: 1, y: 0, height: "auto" }}
              exit={{ opacity: 0, y: -10, height: 0 }}
              transition={{ duration: 0.4 }}
            >
              <GuCard variant="blood" className="p-4">
                <div className="flex items-start gap-3">
                  <span className="text-[var(--xian-danger)] text-lg flex-shrink-0">
                    ⚠
                  </span>
                  <div className="flex-1">
                    <h4 className="font-mono text-xs text-[var(--xian-danger)] font-bold mb-1.5 tracking-wider">
                      {isAccepted ? "提交受限" : "接取受限"}
                    </h4>
                    <p className="font-mono text-[11px] text-[var(--xian-danger)]/80 leading-relaxed">
                      {isAccepted
                        ? `你已退出${xianDingShiLi?.mingCheng ?? "原势力"}，不能提交其专属敕令；可选择放弃。`
                        : jieQuJieGuo.cuoWu}
                      {!isAccepted && (
                        <>
                          <br />
                          当前办理中敕令：{xiuShi.zaiBanChiLing.length}/{FA_BU_GUI_ZE.tongShiZuiDuo}
                          ｜ 你的境界：{xiuShi.zhuanShu}转
                        </>
                      )}
                    </p>
                  </div>
                </div>
              </GuCard>
            </motion.div>
          )}
        </AnimatePresence>

        {/* 7. 操作区 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.5 }}
          className="flex flex-wrap gap-3 pt-2"
        >
          {moShi === "server" && !shiGuanFang ? (
            <>
              {/* 招募中 · 未接取 */}
              {fuWuQiZhuangTai === ChiLingZhuangTai.DAI_LING_QU &&
                !isAccepted &&
                (shiFaBuZhe ? (
                  <>
                    <p className="flex-1 font-mono text-xs text-[var(--xian-muted)] leading-relaxed py-3">
                      此为你颁布的敕令，正等待他人接取。撤销后托管报酬退回，手续费不退。
                    </p>
                    <GuButton
                      variant="ghost"
                      size="lg"
                      onClick={handleCheXiao}
                      disabled={caoZuoZhong}
                    >
                      {caoZuoZhong ? "处理中…" : "撤销"}
                    </GuButton>
                  </>
                ) : (
                  <>
                    <GuButton
                      variant={
                        chiLing.fengXianDengJi === ChiLingDengJi.SHENG_SI_JU
                          ? "blood"
                          : chiLing.fengXianDengJi === ChiLingDengJi.XIAN_DAO
                          ? "gold"
                          : "primary"
                      }
                      size="lg"
                      onClick={handleAccept}
                      disabled={!jieQuJieGuo.tongGuo || caoZuoZhong}
                      className="flex-1"
                    >
                      {caoZuoZhong
                        ? "处理中…"
                        : jieQuJieGuo.tongGuo
                        ? "接取敕令"
                        : "接取受限"}
                    </GuButton>
                    <GuButton
                      variant="ghost"
                      size="lg"
                      onClick={() => router.back()}
                    >
                      取消
                    </GuButton>
                  </>
                ))}

              {/* 进行中 · 接取者本人 */}
              {fuWuQiZhuangTai === ChiLingZhuangTai.JIN_XING_ZHONG &&
                isAccepted && (
                  <>
                    <GuButton
                      variant="primary"
                      size="lg"
                      onClick={handleSubmit}
                      disabled={!zhuanShuFuHe || caoZuoZhong}
                      className="flex-1"
                    >
                      {caoZuoZhong
                        ? "处理中…"
                        : zhuanShuFuHe
                        ? "提交完成"
                        : "已退出原势力"}
                    </GuButton>
                    <GuButton
                      variant="ghost"
                      size="lg"
                      onClick={() => setShowFangQiConfirm(true)}
                      disabled={caoZuoZhong}
                    >
                      放弃
                    </GuButton>
                  </>
                )}

              {/* 进行中 · 非接取者（如颁布者） */}
              {fuWuQiZhuangTai === ChiLingZhuangTai.JIN_XING_ZHONG &&
                !isAccepted && (
                  <p className="flex-1 font-mono text-xs text-[var(--xian-muted)] leading-relaxed py-3">
                    此敕令已由他人接取，正在办理中。
                  </p>
                )}

              {/* 待审核 · 仅颁布者可确认结算或驳回 */}
              {fuWuQiZhuangTai === ChiLingZhuangTai.DAI_SHEN_HE &&
                (shiFaBuZhe ? (
                  <>
                    <GuButton
                      variant="gold"
                      size="lg"
                      onClick={handleQueRen}
                      disabled={caoZuoZhong}
                      className="flex-1"
                    >
                      {caoZuoZhong ? "处理中…" : "确认结算"}
                    </GuButton>
                    <GuButton
                      variant="ghost"
                      size="lg"
                      onClick={handleBoHui}
                      disabled={caoZuoZhong}
                    >
                      驳回
                    </GuButton>
                  </>
                ) : (
                  <p className="flex-1 font-mono text-xs text-[#A855F7] leading-relaxed py-3 text-center">
                    待颁布者确认（7 日内未确认将自动结算）
                  </p>
                ))}

              {/* 已完成 / 已失败等终态 */}
              {fuWuQiZhuangTai !== ChiLingZhuangTai.DAI_LING_QU &&
                fuWuQiZhuangTai !== ChiLingZhuangTai.JIN_XING_ZHONG &&
                fuWuQiZhuangTai !== ChiLingZhuangTai.DAI_SHEN_HE && (
                  <GuButton
                    variant="ghost"
                    size="lg"
                    onClick={() => router.back()}
                    className="flex-1"
                  >
                    返回敕令列表
                  </GuButton>
                )}
            </>
          ) : yiWanCheng ? (
            <GuButton
              variant="ghost"
              size="lg"
              onClick={() => router.back()}
              className="flex-1"
            >
              已完成 · 返回敕令列表
            </GuButton>
          ) : !isAccepted ? (
            <>
              <GuButton
                variant={
                  chiLing.fengXianDengJi === ChiLingDengJi.SHENG_SI_JU
                    ? "blood"
                    : chiLing.fengXianDengJi === ChiLingDengJi.XIAN_DAO
                    ? "gold"
                    : "primary"
                }
                size="lg"
                onClick={handleAccept}
                disabled={!jieQuJieGuo.tongGuo}
                className="flex-1"
              >
                {jieQuJieGuo.tongGuo ? "接取敕令" : "接取受限"}
              </GuButton>
              <GuButton
                variant="ghost"
                size="lg"
                onClick={() => router.back()}
              >
                取消
              </GuButton>
            </>
          ) : (
            <>
              {!tiJiaoPanDuan.keTiJiao && zhuanShuFuHe && (
                <p className="w-full font-mono text-xs text-[var(--xian-danger)] leading-relaxed">
                  以战养道：此敕令需先在蛊斗中取胜（当前 {tiJiaoPanDuan.yiDa}/{tiJiaoPanDuan.menJian}）方可提交。
                  <button
                    type="button"
                    onClick={() => router.push("/gu-dou")}
                    className="ml-1 underline underline-offset-2 text-[var(--xian-primary)]"
                  >
                    前往蛊斗 →
                  </button>
                </p>
              )}
              <GuButton
                variant="primary"
                size="lg"
                onClick={handleSubmit}
                disabled={!zhuanShuFuHe || !tiJiaoPanDuan.keTiJiao}
                className="flex-1"
              >
                {!zhuanShuFuHe
                  ? "已退出原势力"
                  : !tiJiaoPanDuan.keTiJiao
                    ? `需先蛊斗取胜（${tiJiaoPanDuan.yiDa}/${tiJiaoPanDuan.menJian}）`
                    : "提交完成"}
              </GuButton>
              <GuButton
                variant="ghost"
                size="lg"
                onClick={() => setShowFangQiConfirm(true)}
              >
                放弃
              </GuButton>
            </>
          )}
        </motion.div>
      </div>

      {/* 接取失败提示 */}
      <AnimatePresence>
        {tishi && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            className="fixed top-16 left-1/2 -translate-x-1/2 z-50 px-4 w-full max-w-md"
          >
            <div className="bg-[var(--xian-paper)] border border-[var(--xian-danger)] px-4 py-3 clip-card">
              <span className="font-mono text-xs text-[var(--xian-danger)] leading-relaxed">
                {tishi}
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 操作成功提示 */}
      <AnimatePresence>
        {showSuccess && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            className="fixed top-16 left-1/2 -translate-x-1/2 z-50 w-full max-w-md px-4"
          >
            <div className="bg-[var(--xian-paper)] border border-[var(--xian-primary)] px-5 py-3 clip-card text-center">
              <span className="font-mono text-sm text-[var(--xian-primary)]">
                {chengGongXiaoXi}
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 放弃确认弹窗 */}
      <AnimatePresence>
        {showFangQiConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex items-center justify-center px-6 bg-black/60"
            onClick={() => setShowFangQiConfirm(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm"
            >
              <GuCard variant="blood" className="p-5">
                <h3 className="title-serif text-base text-[var(--xian-danger)] mb-3 tracking-wider">
                  确认放弃敕令？
                </h3>
                <p className="font-mono text-xs text-[var(--xian-muted)] leading-relaxed mb-5">
                  放弃后将从在办敕令中移除，
                  <br />
                  且可能影响声望值与后续接取权限。
                </p>
                <div className="flex gap-3">
                  <GuButton
                    variant="ghost"
                    size="md"
                    onClick={() => setShowFangQiConfirm(false)}
                    className="flex-1"
                  >
                    再想想
                  </GuButton>
                  <GuButton
                    variant="blood"
                    size="md"
                    onClick={handleFangQi}
                    className="flex-1"
                  >
                    确认放弃
                  </GuButton>
                </div>
              </GuCard>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 8. 底部导航栏 */}
      <DiBuDaoHang />
    </div>
  );
}
