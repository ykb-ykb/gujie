"use client";

import { useState, useMemo, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import WarningBanner from "@/components/WarningBanner";
import GuCard from "@/components/GuCard";
import GuButton from "@/components/GuButton";
import DiBuDaoHang from "@/components/DiBuDaoHang";
import { liuPaiList } from "@/data/mock";
import { useXiuShiStore } from "@/store/useXiuShiStore";
import type { LiuPai, LiuPaiJingJie } from "@/types";
import { jianCeDaoHenHuChi } from "@/types/liuPai";

/**
 * 自创流派页面
 * 严格遵循第二十五章规范
 * 推陈出新，道主独尊
 */

// ========== 可开创流派（杀道、梦道、兵道） ==========
// 从 liuPaiList 中筛选：weiKaiChuang 为 true，加上兵道（原著描述未来可开创）
const KEI_KE_KAI_CHUANG_IDS = ["shaDao", "mengDao", "bingDao"];

// ========== 开创流程阶段 ==========
type KaiChuangJieDuan = "mingMing" | "daoHenRongHe" | "liuPaiChengXing";

// ========== 道痕相冲检测（使用全局道痕互斥表） ==========
// 检测两道是否相冲（中/重度冲突视为不可融合）
function isDaoHenChongTu(daoA: string, daoB: string): boolean {
  const huChi = jianCeDaoHenHuChi(daoA, daoB);
  if (!huChi) return false;
  // 自创流派融合：中/重度冲突直接失败，轻度冲突允许但成功率降低
  return huChi.chongTuDengJi === "zhong" || huChi.chongTuDengJi === "zhongDu";
}

// 获取冲突说明
function getChongTuShuoMing(daoA: string, daoB: string): string {
  const huChi = jianCeDaoHenHuChi(daoA, daoB);
  return huChi?.shuoMing || "两道相冲，不可调和。";
}

// ========== 流派境界与道痕数量对应（模拟） ==========
function getLiuPaiJingJieByDaoHen(shuLiang: number): LiuPaiJingJie {
  if (shuLiang >= 100000) return "无上大宗师";
  if (shuLiang >= 50000) return "大宗师";
  if (shuLiang >= 20000) return "宗师";
  if (shuLiang >= 5000) return "大师";
  if (shuLiang >= 1000) return "普通";
  return "无";
}

// ========== 可开创流派卡片 ==========
function LiuPaiCard({
  liuPai,
  isSelected,
  onClick,
}: {
  liuPai: LiuPai;
  isSelected: boolean;
  onClick: () => void;
}) {
  // 开创条件简述
  const kaiChuangTiaoJian = useMemo(() => {
    switch (liuPai.id) {
      case "shaDao":
        return "以杀伐之道立本，吞噬战阵、血道之精";
      case "mengDao":
        return "以梦境之道为核，超脱虚实之界";
      case "bingDao":
        return "容纳吞并剑道、刀道，成就兵道之尊";
      default:
        return "推陈出新，开宗立派";
    }
  }, [liuPai.id]);

  // 兵道特殊说明
  const isBingDao = liuPai.id === "bingDao";

  return (
    <GuCard
      variant={isSelected ? "gold" : "default"}
      glow={isSelected}
      onClick={onClick}
      className="p-4"
    >
      {/* 流派名称 */}
      <div className="flex items-center justify-between mb-2">
        <h3 className="title-serif text-lg text-[var(--xian-gold)] tracking-wider">
          {liuPai.mingCheng}
        </h3>
        <span className="font-mono text-[10px] text-[var(--xian-danger)] border border-[var(--xian-danger)]/50 px-1.5 py-0.5">
          未开创
        </span>
      </div>

      {/* 开创条件简述 */}
      <p className="font-mono text-xs text-[var(--xian-muted)] leading-relaxed mb-2">
        {kaiChuangTiaoJian}
      </p>

      {/* 兵道额外说明 */}
      {isBingDao && (
        <p className="font-mono text-[10px] text-[var(--xian-gold)]/70 leading-relaxed italic">
          原著描述：“将来若有人开创出来，必定是将当下的剑道、刀道都容纳吞并进去”
        </p>
      )}

      {/* 选中标记 */}
      {isSelected && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mt-2 pt-2 border-t border-[var(--xian-gold)]/30 flex items-center justify-center gap-1"
        >
          <span className="font-mono text-[10px] text-[var(--xian-gold)] animate-breathe">
            ◆ 已选择
          </span>
        </motion.div>
      )}
    </GuCard>
  );
}

// ========== 条件检测项 ==========
function TiaoJianXiang({
  title,
  description,
  isMet,
  reason,
  currentValue,
}: {
  title: string;
  description: string;
  isMet: boolean;
  reason?: string;
  currentValue?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3 }}
      className="flex items-start gap-3 py-2.5 px-3 bg-[var(--xian-base)]/50"
    >
      {/* 状态图标 */}
      <span
        className={`text-base mt-0.5 ${
          isMet ? "text-[var(--xian-primary)]" : "text-[var(--xian-danger)]"
        }`}
      >
        {isMet ? "✓" : "✗"}
      </span>

      {/* 内容 */}
      <div className="flex-1">
        <div className="flex items-center justify-between mb-0.5">
          <span
            className={`font-mono text-xs ${
              isMet ? "text-[var(--xian-primary)]" : "text-[var(--xian-danger)]"
            }`}
          >
            {title}
          </span>
          {currentValue && (
            <span
              className={`font-mono text-[10px] ${
                isMet ? "text-[var(--xian-primary)]" : "text-[var(--xian-muted)]"
              }`}
            >
              {currentValue}
            </span>
          )}
        </div>
        <p className="font-mono text-[10px] text-[var(--xian-muted)] leading-relaxed">
          {description}
        </p>
        {!isMet && reason && (
          <p className="font-mono text-[10px] text-[var(--xian-danger)]/70 mt-1">
            原因：{reason}
          </p>
        )}
      </div>
    </motion.div>
  );
}

// ========== 道痕融合动画 ==========
function DaoHenRongHeDongHua({
  zhuDao,
  fuDao,
  isConflicting,
  onComplete,
}: {
  zhuDao: string;
  fuDao: string;
  isConflicting: boolean;
  onComplete: (success: boolean) => void;
}) {
  const [jinDu, setJinDu] = useState(0);

  // 阶段由进度直接派生，避免在 effect 中同步 setState
  const phase: "jinJun" | "rongHe" | "jieGuo" =
    jinDu < 40 ? "jinJun" : jinDu < 100 ? "rongHe" : "jieGuo";

  useEffect(() => {
    // 进度动画
    const timer = setInterval(() => {
      setJinDu((prev) => {
        if (prev >= 100) {
          clearInterval(timer);
          return 100;
        }
        return Math.min(100, prev + 2);
      });
    }, 40);

    return () => clearInterval(timer);
  }, []);

  // 融合完成回调
  useEffect(() => {
    if (jinDu >= 100) {
      const t = setTimeout(() => onComplete(!isConflicting), 1200);
      return () => clearTimeout(t);
    }
  }, [jinDu, isConflicting, onComplete]);

  // 道痕颜色（按流派区分）
  const getDaoHenColor = (daoMing: string): string => {
    const colorMap: Record<string, string> = {
      力道: "#FFD700",
      魂道: "#8B5CF6",
      奴道: "#EC4899",
      炎道: "#FF6B35",
      水道: "#3B82F6",
      木道: "#22C55E",
      金道: "#EAB308",
      土道: "#A16207",
      风道: "#67E8F9",
      雷道: "#FBBF24",
      光道: "#FEF08A",
      暗道: "#1F2937",
      血道: "#DC2626",
      智道: "#60A5FA",
      星道: "#818CF8",
      运道: "#F59E0B",
      剑道: "#94A3B8",
      刀道: "#71717A",
      杀道: "#EF4444",
      梦道: "#A78BFA",
      兵道: "#78716C",
    };
    return colorMap[daoMing] || "var(--xian-primary)";
  };

  const zhuDaoColor = getDaoHenColor(zhuDao);
  const fuDaoColor = getDaoHenColor(fuDao);

  return (
    <div className="flex flex-col items-center justify-center py-8">
      {/* 融合动画区域 */}
      <div className="relative w-64 h-40 mb-6">
        {/* 主修道痕光带 - 从左 */}
        <motion.div
          animate={{
            x: phase === "jinJun" ? [-40, -10] : phase === "rongHe" ? [-10, 0] : 0,
            scale: phase === "jieGuo" ? (isConflicting ? [1, 1.3, 0] : [1, 1.2, 1]) : 1,
            opacity: phase === "jieGuo" && isConflicting ? [1, 0.5, 0] : 1,
          }}
          transition={{ duration: 0.8, ease: "easeInOut" }}
          className="absolute top-1/2 left-4 -translate-y-1/2 w-20 h-6 blur-md"
          style={{ backgroundColor: zhuDaoColor }}
        />
        {/* 主修道痕文字 */}
        <motion.div
          animate={{
            x: phase === "jinJun" ? [-40, -10] : phase === "rongHe" ? [-10, 0] : 0,
          }}
          transition={{ duration: 0.8, ease: "easeInOut" }}
          className="absolute top-1/2 left-4 -translate-y-1/2 w-20 flex items-center justify-center"
        >
          <span className="font-mono text-xs text-white/90 font-bold drop-shadow-lg">
            {zhuDao}
          </span>
        </motion.div>

        {/* 辅修道痕光带 - 从右 */}
        <motion.div
          animate={{
            x: phase === "jinJun" ? [40, 10] : phase === "rongHe" ? [10, 0] : 0,
            scale: phase === "jieGuo" ? (isConflicting ? [1, 1.3, 0] : [1, 1.2, 1]) : 1,
            opacity: phase === "jieGuo" && isConflicting ? [1, 0.5, 0] : 1,
          }}
          transition={{ duration: 0.8, ease: "easeInOut" }}
          className="absolute top-1/2 right-4 -translate-y-1/2 w-20 h-6 blur-md"
          style={{ backgroundColor: fuDaoColor }}
        />
        {/* 辅修道痕文字 */}
        <motion.div
          animate={{
            x: phase === "jinJun" ? [40, 10] : phase === "rongHe" ? [10, 0] : 0,
          }}
          transition={{ duration: 0.8, ease: "easeInOut" }}
          className="absolute top-1/2 right-4 -translate-y-1/2 w-20 flex items-center justify-center"
        >
          <span className="font-mono text-xs text-white/90 font-bold drop-shadow-lg">
            {fuDao}
          </span>
        </motion.div>

        {/* 融合中心点 */}
        {phase === "rongHe" && (
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{
              scale: [1, 1.5, 1.2],
              opacity: [0, 1, 1],
            }}
            transition={{ duration: 1, repeat: Infinity, repeatType: "reverse" }}
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 rounded-full blur-md"
            style={{
              borderRadius: "50%",
              background: `radial-gradient(circle, ${zhuDaoColor} 0%, ${fuDaoColor} 100%)`,
            }}
          />
        )}

        {/* 冲突爆发效果 */}
        {phase === "jieGuo" && isConflicting && (
          <motion.div
            initial={{ scale: 0, opacity: 1 }}
            animate={{ scale: 3, opacity: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 rounded-full bg-[var(--xian-danger)]"
            style={{ borderRadius: "50%" }}
          />
        )}

        {/* 成功融合效果 */}
        {phase === "jieGuo" && !isConflicting && (
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: [0, 1.5, 1], opacity: [0, 1, 1] }}
            transition={{ duration: 1, ease: "easeOut" }}
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 rounded-full border-2 border-[var(--xian-gold)] glow-gold flex items-center justify-center"
            style={{ borderRadius: "50%" }}
          >
            <span className="title-serif text-lg text-[var(--xian-gold)]">道</span>
          </motion.div>
        )}
      </div>

      {/* 融合进度 */}
      <div className="w-56 mb-3">
        <div className="flex items-center justify-between mb-1">
          <span className="font-mono text-[10px] text-[var(--xian-muted)]">
            道痕融合
          </span>
          <span
            className={`font-mono text-xs font-bold ${
              isConflicting && phase === "jieGuo" ? "text-[var(--xian-danger)]" : "text-[var(--xian-gold)]"
            }`}
          >
            {Math.floor(jinDu)}%
          </span>
        </div>
        <div className="w-full h-2 bg-[var(--xian-line)] skew-progress overflow-hidden">
          <motion.div
            className="h-full"
            style={{
              width: `${jinDu}%`,
              backgroundColor: isConflicting && phase === "jieGuo" ? "var(--xian-danger)" : "var(--xian-gold)",
            }}
          />
        </div>
      </div>

      {/* 状态文字 */}
      <motion.p
        animate={{ opacity: [1, 0.5, 1] }}
        transition={{ duration: 1.5, repeat: Infinity }}
        className={`font-mono text-xs tracking-wider ${
          phase === "jieGuo"
            ? isConflicting
              ? "text-[var(--xian-danger)]"
              : "text-[var(--xian-gold)]"
            : "text-[var(--xian-gold)]"
        }`}
      >
        {phase === "jinJun" && "道痕汇聚中……"}
        {phase === "rongHe" && "道痕交融中……"}
        {phase === "jieGuo" &&
          (isConflicting ? "道痕相冲，开创失败" : "道痕融合成功！")}
      </motion.p>
    </div>
  );
}

// ========== 主页面 ==========
export default function ZiChuangLiuPaiPage() {
  const xiuShi = useXiuShiStore((s) => s.xiuShi);

  // 可开创流派列表
  const keKaiChuangLiuPai = useMemo(
    () => liuPaiList.filter((lp) => KEI_KE_KAI_CHUANG_IDS.includes(lp.id)),
    []
  );

  // 当前选中的目标流派
  const [selectedLiuPaiId, setSelectedLiuPaiId] = useState<string | null>(null);
  const selectedLiuPai = keKaiChuangLiuPai.find(
    (lp) => lp.id === selectedLiuPaiId
  );

  // ========== 条件检测 ==========
  const jianCeJieGuo = useMemo(() => {
    if (!selectedLiuPai) {
      return null;
    }

    // 条件1：流派境界 - 至少大宗师级别
    // 从用户道痕中查找对应流派的道痕数量（若未找到，则为0）
    const targetDaoHen = xiuShi.daoHenLieBiao.find((d) => {
      // 道痕类型名与流派名匹配
      return d.leiXing === selectedLiuPai.mingCheng;
    });
    const daoHenShuLiang = targetDaoHen?.shuLiang || 0;
    const liuPaiJingJie = getLiuPaiJingJieByDaoHen(daoHenShuLiang);
    const jingJieZhiBiao = ["无", "普通", "大师", "宗师", "大宗师", "无上大宗师"];
    const jingJieIndex = jingJieZhiBiao.indexOf(liuPaiJingJie);
    const daZongShiIndex = jingJieZhiBiao.indexOf("大宗师");
    const tiaoJian1ManZu = jingJieIndex >= daZongShiIndex;

    // 条件2：资源点 - 该流派必须已存在对应的道痕、资源点和蛊虫
    // 简化检测：用户需有该流派的道痕
    const tiaoJian2ManZu = daoHenShuLiang > 0;

    // 条件3：修行者 - 必须有至少一名修行者（用户自己）
    const tiaoJian3ManZu = true;

    // 条件4：整合要求 - 必须将该流派修到极高境界，兼顾整合形成完整体系
    // 简化检测：需要至少宗师境界，且有一定道痕基础
    const tiaoJian4ManZu = jingJieIndex >= jingJieZhiBiao.indexOf("宗师") && daoHenShuLiang >= 3000;

    return {
      tiaoJian1: {
        title: "流派境界",
        description: "流派境界至少达到大宗师级别",
        isMet: tiaoJian1ManZu,
        currentValue: liuPaiJingJie,
        reason: tiaoJian1ManZu ? undefined : `当前境界为${liuPaiJingJie}，尚未达到大宗师`,
      },
      tiaoJian2: {
        title: "资源点",
        description: `需具备${selectedLiuPai.mingCheng}道痕、资源点与蛊虫`,
        isMet: tiaoJian2ManZu,
        currentValue: tiaoJian2ManZu ? `${daoHenShuLiang}道道痕` : "无",
        reason: tiaoJian2ManZu ? undefined : `尚未积累${selectedLiuPai.mingCheng}道痕`,
      },
      tiaoJian3: {
        title: "修行者",
        description: "至少有一名修行者开创此道",
        isMet: tiaoJian3ManZu,
        currentValue: "已满足",
      },
      tiaoJian4: {
        title: "整合要求",
        description: "修到极高境界，兼顾整合形成完整体系",
        isMet: tiaoJian4ManZu,
        currentValue: tiaoJian4ManZu ? "体系完备" : "尚需积淀",
        reason: tiaoJian4ManZu
          ? undefined
          : `需宗师以上境界且道痕三千道以上，当前${liuPaiJingJie} / ${daoHenShuLiang}道`,
      },
      allMet:
        tiaoJian1ManZu && tiaoJian2ManZu && tiaoJian3ManZu && tiaoJian4ManZu,
      liuPaiJingJie,
      daoHenShuLiang,
    };
  }, [selectedLiuPai, xiuShi.daoHenLieBiao]);

  // ========== 开创流程状态 ==========
  const [showKaiChuang, setShowKaiChuang] = useState(false);
  const [kaiChuangJieDuan, setKaiChuangJieDuan] = useState<KaiChuangJieDuan>("mingMing");

  // 步骤1：命名
  const [xinLiuPaiMing, setXinLiuPaiMing] = useState("");
  const [mingMingError, setMingMingError] = useState("");

  // 步骤2：道痕融合
  const [zhuXiuDaoHen, setZhuXiuDaoHen] = useState("");
  const [fuXiuDaoHen, setFuXiuDaoHen] = useState("");
  const [rongHeJinXing, setRongHeJinXing] = useState(false);
  const [rongHeShiBai, setRongHeShiBai] = useState(false);

  // 步骤3：流派成型
  const [kaiChuangChengGong, setKaiChuangChengGong] = useState(false);

  // 用户拥有的道痕流派列表（用于选择主辅道痕）
  const yongYouDaoHenList = useMemo(
    () => xiuShi.daoHenLieBiao.map((d) => d.leiXing),
    [xiuShi.daoHenLieBiao]
  );

  // 检测名称是否重复
  const jianCeMingChongFu = (ming: string): boolean => {
    return liuPaiList.some((lp) => lp.mingCheng === ming);
  };

  // 命名确认
  const handleMingMingQueRen = () => {
    if (!xinLiuPaiMing.trim()) {
      setMingMingError("请输入流派名称");
      return;
    }
    if (jianCeMingChongFu(xinLiuPaiMing.trim())) {
      setMingMingError("此道已有其名，不可重复。");
      return;
    }
    setMingMingError("");
    setKaiChuangJieDuan("daoHenRongHe");
  };

  // 开始道痕融合
  const handleKaiShiRongHe = () => {
    if (!zhuXiuDaoHen || !fuXiuDaoHen) return;
    if (zhuXiuDaoHen === fuXiuDaoHen) return;

    const chongTu = isDaoHenChongTu(zhuXiuDaoHen, fuXiuDaoHen);
    setRongHeJinXing(true);
    setRongHeShiBai(false);

    if (chongTu) {
      // 冲突会在动画结束后触发失败
    }
  };

  // 道痕融合完成
  const handleRongHeWanCheng = (success: boolean) => {
    setRongHeJinXing(false);
    if (success) {
      setKaiChuangJieDuan("liuPaiChengXing");
      setKaiChuangChengGong(true);
    } else {
      setRongHeShiBai(true);
    }
  };

  // 重新融合
  const handleChongXinRongHe = () => {
    setRongHeShiBai(false);
    setZhuXiuDaoHen("");
    setFuXiuDaoHen("");
  };

  // 开始开创
  const handleKaiShiKaiChuang = () => {
    if (!jianCeJieGuo?.allMet) return;
    setShowKaiChuang(true);
    setKaiChuangJieDuan("mingMing");
    setXinLiuPaiMing("");
    setMingMingError("");
    setZhuXiuDaoHen("");
    setFuXiuDaoHen("");
    setRongHeJinXing(false);
    setRongHeShiBai(false);
    setKaiChuangChengGong(false);
  };

  // 关闭开创流程
  const handleGuanBiKaiChuang = () => {
    setShowKaiChuang(false);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--xian-base)] pb-20">
      {/* 1. 顶部警告横幅 */}
      <WarningBanner variant="gold" />

      {/* 2. 页面标题 */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="px-4 py-5 text-center border-b border-[var(--xian-line)]"
      >
        <h1 className="title-serif text-2xl text-[var(--xian-gold)] tracking-[0.2em] mb-1">
          开创流派
        </h1>
        <p className="font-mono text-xs text-[var(--xian-muted)] tracking-wider">
          推陈出新，道主独尊
        </p>
      </motion.div>

      {/* 主内容区 */}
      <div className="flex-1 px-4 py-4 space-y-5 max-w-md mx-auto w-full">
        {/* 3. 可开创流派展示区 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
        >
          <div className="flex items-center gap-2 mb-3">
            <span className="w-1.5 h-1.5 bg-[var(--xian-gold)] animate-breathe" />
            <h2 className="title-serif text-sm text-[var(--xian-gold)] tracking-wider">
              未开创流派
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-3">
            {keKaiChuangLiuPai.map((liuPai, index) => (
              <motion.div
                key={liuPai.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: 0.2 + index * 0.1 }}
              >
                <LiuPaiCard
                  liuPai={liuPai}
                  isSelected={selectedLiuPaiId === liuPai.id}
                  onClick={() => setSelectedLiuPaiId(liuPai.id)}
                />
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* 4. 开创条件检测区 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.3 }}
        >
          <GuCard className="p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="title-serif text-sm text-[var(--xian-primary)] tracking-wider flex items-center gap-2">
                <span className="w-1.5 h-1.5 bg-[var(--xian-primary)] animate-breathe" />
                开创条件检测
              </h3>
              {selectedLiuPai && jianCeJieGuo && (
                <span
                  className={`font-mono text-[10px] ${
                    jianCeJieGuo.allMet ? "text-[var(--xian-primary)]" : "text-[var(--xian-danger)]"
                  }`}
                >
                  {jianCeJieGuo.allMet ? "条件齐备" : "条件未足"}
                </span>
              )}
            </div>

            {!selectedLiuPai ? (
              <div className="py-8 text-center">
                <p className="font-mono text-xs text-[var(--xian-muted)]">
                  请先选择目标流派
                </p>
              </div>
            ) : (
              jianCeJieGuo && (
                <>
                  {/* 目标流派信息 */}
                  <div className="mb-4 pb-3 border-b border-[var(--xian-line)]">
                    <span className="font-mono text-[10px] text-[var(--xian-muted)] tracking-wider block mb-1">
                      目标流派
                    </span>
                    <span className="title-serif text-xl text-[var(--xian-gold)] tracking-wider">
                      {selectedLiuPai.mingCheng}
                    </span>
                  </div>

                  {/* 四项条件 */}
                  <div className="space-y-2 mb-5">
                    <TiaoJianXiang
                      title={jianCeJieGuo.tiaoJian1.title}
                      description={jianCeJieGuo.tiaoJian1.description}
                      isMet={jianCeJieGuo.tiaoJian1.isMet}
                      currentValue={jianCeJieGuo.tiaoJian1.currentValue}
                      reason={jianCeJieGuo.tiaoJian1.reason}
                    />
                    <TiaoJianXiang
                      title={jianCeJieGuo.tiaoJian2.title}
                      description={jianCeJieGuo.tiaoJian2.description}
                      isMet={jianCeJieGuo.tiaoJian2.isMet}
                      currentValue={jianCeJieGuo.tiaoJian2.currentValue}
                      reason={jianCeJieGuo.tiaoJian2.reason}
                    />
                    <TiaoJianXiang
                      title={jianCeJieGuo.tiaoJian3.title}
                      description={jianCeJieGuo.tiaoJian3.description}
                      isMet={jianCeJieGuo.tiaoJian3.isMet}
                      currentValue={jianCeJieGuo.tiaoJian3.currentValue}
                    />
                    <TiaoJianXiang
                      title={jianCeJieGuo.tiaoJian4.title}
                      description={jianCeJieGuo.tiaoJian4.description}
                      isMet={jianCeJieGuo.tiaoJian4.isMet}
                      currentValue={jianCeJieGuo.tiaoJian4.currentValue}
                      reason={jianCeJieGuo.tiaoJian4.reason}
                    />
                  </div>

                  {/* 开创按钮 */}
                  <GuButton
                    variant="gold"
                    size="lg"
                    disabled={!jianCeJieGuo.allMet}
                    onClick={handleKaiShiKaiChuang}
                    className="w-full"
                  >
                    {jianCeJieGuo.allMet
                      ? "开 创 流 派"
                      : `条件未满足（${
                          [
                            jianCeJieGuo.tiaoJian1,
                            jianCeJieGuo.tiaoJian2,
                            jianCeJieGuo.tiaoJian3,
                            jianCeJieGuo.tiaoJian4,
                          ].filter((t) => !t.isMet).length
                        }项）`}
                  </GuButton>
                </>
              )
            )}
          </GuCard>
        </motion.div>

        {/* 5. 道主身份约束说明 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.5 }}
        >
          <GuCard variant="gold" className="p-4">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-[var(--xian-gold)] text-sm">⚑</span>
              <h3 className="title-serif text-sm text-[var(--xian-gold)] tracking-wider">
                道主身份约束
              </h3>
            </div>
            <div className="space-y-2">
              <div className="flex items-start gap-2">
                <span className="text-[var(--xian-gold)] text-xs mt-0.5">·</span>
                <p className="font-mono text-[11px] text-[var(--xian-gold)]/80 leading-relaxed">
                  同一个时代，同一个流派只能有一位道主。
                </p>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-[var(--xian-gold)] text-xs mt-0.5">·</span>
                <p className="font-mono text-[11px] text-[var(--xian-gold)]/80 leading-relaxed">
                  道主境界本质上还是无上大宗师，但感知炼化自然道痕需要九转蛊尊修为。
                </p>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-[var(--xian-gold)] text-xs mt-0.5">·</span>
                <p className="font-mono text-[11px] text-[var(--xian-gold)]/80 leading-relaxed">
                  若已有道主，天道不容二主，不可重复开创。
                </p>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-[var(--xian-gold)] text-xs mt-0.5">·</span>
                <p className="font-mono text-[11px] text-[var(--xian-gold)]/80 leading-relaxed">
                  道主陨落后，身份释放，可由新的九转蛊尊接任。
                </p>
              </div>
            </div>
          </GuCard>
        </motion.div>
      </div>

      {/* 6. 底部导航栏 */}
      <DiBuDaoHang />

      {/* 7. 开创流程弹窗 */}
      <AnimatePresence>
        {showKaiChuang && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/95 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="w-full max-w-md"
            >
              <GuCard variant="gold" glow={kaiChuangChengGong} className="p-5">
                {/* 弹窗标题 */}
                <div className="flex items-center justify-between mb-5">
                  <h2 className="title-serif text-lg text-[var(--xian-gold)] tracking-[0.15em]">
                    {kaiChuangChengGong ? "流派开创成功" : "开创流派"}
                  </h2>
                  {!kaiChuangChengGong && (
                    <button
                      onClick={handleGuanBiKaiChuang}
                      className="font-mono text-xs text-[var(--xian-muted)] hover:text-[var(--xian-danger)] transition-colors"
                    >
                      放弃 ✕
                    </button>
                  )}
                </div>

                {/* 步骤指示器 */}
                {!kaiChuangChengGong && (
                  <div className="flex items-center justify-center gap-2 mb-5">
                    {["mingMing", "daoHenRongHe", "liuPaiChengXing"].map(
                      (jd, index) => {
                        const jieDuanList: KaiChuangJieDuan[] = [
                          "mingMing",
                          "daoHenRongHe",
                          "liuPaiChengXing",
                        ];
                        const currentIndex = jieDuanList.indexOf(kaiChuangJieDuan);
                        const isActive = index === currentIndex;
                        const isPast = index < currentIndex;
                        const label = ["命名", "道痕融合", "流派成型"][index];
                        return (
                          <div key={jd} className="flex items-center gap-1">
                            <div
                              className={`
                                w-5 h-5 flex items-center justify-center border
                                clip-card text-[9px] font-mono font-bold
                                ${isActive ? "bg-[var(--xian-gold)] border-[var(--xian-gold)] text-[var(--xian-base)]" : ""}
                                ${isPast ? "bg-[var(--xian-primary)]/20 border-[var(--xian-primary)] text-[var(--xian-primary)]" : ""}
                                ${!isActive && !isPast ? "bg-transparent border-[var(--xian-line)] text-[var(--xian-muted)]" : ""}
                              `}
                            >
                              {isPast ? "✓" : index + 1}
                            </div>
                            <span
                              className={`
                                font-mono text-[10px]
                                ${isActive ? "text-[var(--xian-gold)]" : ""}
                                ${isPast ? "text-[var(--xian-primary)]" : ""}
                                ${!isActive && !isPast ? "text-[var(--xian-muted)]" : ""}
                              `}
                            >
                              {label}
                            </span>
                            {index < 2 && (
                              <div
                                className={`w-4 h-px ${
                                  isPast ? "bg-[var(--xian-primary)]" : "bg-[var(--xian-line)]"
                                }`}
                              />
                            )}
                          </div>
                        );
                      }
                    )}
                  </div>
                )}

                {/* 步骤1：命名 */}
                {kaiChuangJieDuan === "mingMing" && (
                  <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <div className="mb-4">
                      <label className="font-mono text-[10px] text-[var(--xian-muted)] tracking-wider block mb-2">
                        新流派名称
                      </label>
                      <input
                        type="text"
                        value={xinLiuPaiMing}
                        onChange={(e) => {
                          setXinLiuPaiMing(e.target.value);
                          setMingMingError("");
                        }}
                        placeholder="请输入流派名称……"
                        maxLength={6}
                        className="w-full bg-[var(--xian-base)] border border-[var(--xian-line)] px-3 py-2.5
                                   font-mono text-sm text-[var(--xian-gold)] placeholder-[var(--xian-muted)]/50
                                   focus:border-[var(--xian-gold)] focus:outline-none clip-card
                                   transition-colors"
                      />
                      {mingMingError && (
                        <motion.p
                          initial={{ opacity: 0, y: -5 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="font-mono text-[10px] text-[var(--xian-danger)] mt-2 animate-breathe"
                        >
                          {mingMingError}
                        </motion.p>
                      )}
                      <p className="font-mono text-[9px] text-[var(--xian-muted)] mt-2">
                        名称不得与已有五十一种流派重复。
                      </p>
                    </div>

                    <GuButton
                      variant="gold"
                      size="md"
                      disabled={!xinLiuPaiMing.trim()}
                      onClick={handleMingMingQueRen}
                      className="w-full"
                    >
                      确 定 名 号
                    </GuButton>
                  </motion.div>
                )}

                {/* 步骤2：道痕融合 */}
                {kaiChuangJieDuan === "daoHenRongHe" && !rongHeJinXing && (
                  <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <p className="font-mono text-xs text-[var(--xian-muted)] mb-4 leading-relaxed">
                      选择主修与辅修道痕，二者交融淬炼，方能开辟新道。
                      {rongHeShiBai && zhuXiuDaoHen && fuXiuDaoHen && (
                        <span className="block text-[var(--xian-danger)] mt-2 animate-breathe">
                          道痕相冲，开创失败！{getChongTuShuoMing(zhuXiuDaoHen, fuXiuDaoHen)}
                        </span>
                      )}
                    </p>

                    {/* 主修道痕选择 */}
                    <div className="mb-3">
                      <label className="font-mono text-[10px] text-[var(--xian-gold)] tracking-wider block mb-2">
                        主修道痕
                      </label>
                      <div className="grid grid-cols-3 gap-2">
                        {yongYouDaoHenList.map((dao) => (
                          <button
                            key={`zhu-${dao}`}
                            onClick={() => setZhuXiuDaoHen(dao)}
                            className={`
                              py-2 px-2 font-mono text-[11px] clip-card border transition-colors
                              ${zhuXiuDaoHen === dao
                                ? "bg-[var(--xian-gold)]/20 border-[var(--xian-gold)] text-[var(--xian-gold)]"
                                : "bg-[var(--xian-base)] border-[var(--xian-line)] text-[var(--xian-muted)] hover:border-[var(--xian-gold)]/50"
                              }
                            `}
                          >
                            {dao}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* 辅修道痕选择 */}
                    <div className="mb-5">
                      <label className="font-mono text-[10px] text-[var(--xian-primary)] tracking-wider block mb-2">
                        辅修道痕
                      </label>
                      <div className="grid grid-cols-3 gap-2">
                        {yongYouDaoHenList.map((dao) => (
                          <button
                            key={`fu-${dao}`}
                            onClick={() => setFuXiuDaoHen(dao)}
                            disabled={dao === zhuXiuDaoHen}
                            className={`
                              py-2 px-2 font-mono text-[11px] clip-card border transition-colors
                              ${fuXiuDaoHen === dao
                                ? "bg-[var(--xian-primary)]/20 border-[var(--xian-primary)] text-[var(--xian-primary)]"
                                : dao === zhuXiuDaoHen
                                ? "bg-[var(--xian-base)]/50 border-[var(--xian-line)] text-[#333] cursor-not-allowed"
                                : "bg-[var(--xian-base)] border-[var(--xian-line)] text-[var(--xian-muted)] hover:border-[var(--xian-primary)]/50"
                              }
                            `}
                          >
                            {dao}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex gap-3">
                      <GuButton
                        variant="ghost"
                        size="md"
                        onClick={() => setKaiChuangJieDuan("mingMing")}
                        className="flex-1"
                      >
                        上一步
                      </GuButton>
                      <GuButton
                        variant="gold"
                        size="md"
                        disabled={!zhuXiuDaoHen || !fuXiuDaoHen || zhuXiuDaoHen === fuXiuDaoHen}
                        onClick={handleKaiShiRongHe}
                        className="flex-1"
                      >
                        开 始 融 合
                      </GuButton>
                    </div>
                  </motion.div>
                )}

                {/* 道痕融合动画 */}
                {kaiChuangJieDuan === "daoHenRongHe" && rongHeJinXing && (
                  <DaoHenRongHeDongHua
                    zhuDao={zhuXiuDaoHen}
                    fuDao={fuXiuDaoHen}
                    isConflicting={isDaoHenChongTu(zhuXiuDaoHen, fuXiuDaoHen)}
                    onComplete={handleRongHeWanCheng}
                  />
                )}

                {/* 融合失败后重试 */}
                {kaiChuangJieDuan === "daoHenRongHe" && rongHeShiBai && !rongHeJinXing && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-center py-4"
                  >
                    <p className="title-serif text-xl text-[var(--xian-danger)] mb-2">
                      道痕相冲
                    </p>
                    <p className="font-mono text-xs text-[var(--xian-danger)]/70 mb-5">
                      两道相冲，不可调和，开创失败。
                    </p>
                    <GuButton
                      variant="ghost"
                      size="md"
                      onClick={handleChongXinRongHe}
                    >
                      重 新 选 择
                    </GuButton>
                  </motion.div>
                )}

                {/* 步骤3：流派成型 */}
                {kaiChuangChengGong && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.5, ease: "easeOut" }}
                    className="text-center py-4"
                  >
                    {/* 成功图标 */}
                    <motion.div
                      initial={{ scale: 0, rotate: -180 }}
                      animate={{ scale: 1, rotate: 0 }}
                      transition={{ duration: 0.8, ease: "backOut", delay: 0.2 }}
                      className="w-20 h-20 mx-auto mb-5 border-2 border-[var(--xian-gold)] glow-gold rounded-full flex items-center justify-center"
                      style={{ borderRadius: "50%" }}
                    >
                      <span className="title-serif text-3xl text-[var(--xian-gold)]">道</span>
                    </motion.div>

                    {/* 成功文字 */}
                    <motion.p
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.5 }}
                      className="title-serif text-2xl text-[var(--xian-gold)] tracking-[0.2em] mb-2"
                    >
                      流派开创成功！
                    </motion.p>
                    <motion.p
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.7 }}
                      className="font-mono text-sm text-[var(--xian-gold)]/80 mb-6"
                    >
                      汝为{xinLiuPaiMing || "新道"}道主。
                    </motion.p>

                    {/* 道主特权 */}
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.9 }}
                      className="text-left mb-6 p-3 bg-[var(--xian-gold)]/10 border border-[var(--xian-gold)]/30"
                    >
                      <p className="font-mono text-[10px] text-[var(--xian-gold)] tracking-wider mb-2">
                        道主特权
                      </p>
                      <div className="space-y-1.5">
                        <p className="font-mono text-[10px] text-[var(--xian-gold)]/80 leading-relaxed">
                          · 能够感知天地自然中自身主修流派的全部道痕
                        </p>
                        <p className="font-mono text-[10px] text-[var(--xian-gold)]/80 leading-relaxed">
                          · 能够炼化道痕，随意操纵
                        </p>
                        <p className="font-mono text-[10px] text-[var(--xian-gold)]/80 leading-relaxed">
                          · 超脱仙元令杀招永存，自行运转
                        </p>
                      </div>
                    </motion.div>

                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 1.2 }}
                    >
                      <GuButton
                        variant="gold"
                        size="lg"
                        onClick={handleGuanBiKaiChuang}
                        className="w-full"
                      >
                        证 道 归 来
                      </GuButton>
                    </motion.div>
                  </motion.div>
                )}
              </GuCard>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
