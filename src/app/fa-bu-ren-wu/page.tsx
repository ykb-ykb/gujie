"use client";

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import WarningBanner from "@/components/WarningBanner";
import GuCard from "@/components/GuCard";
import GuButton from "@/components/GuButton";
import DiBuDaoHang from "@/components/DiBuDaoHang";
import { useXiuShiStore } from "@/store/useXiuShiStore";
import { wuYuList } from "@/data/mock";
import {
  ChiLingDengJi,
  CHI_LING_DENG_JI_YAN_SE,
  FA_BU_GUI_ZE,
} from "@/types";
import type { FaBuRenWu } from "@/types";
import { jiaoYanRenWuFuYan, REN_WU_FU_YAN_MAX_LEN } from "@/lib/riskControl";

/**
 * 颁布任务页
 * 悬赏招募，代价而沽
 * 严格遵循《蛊真人》原著第二十一、二十四章规范
 */

// ========== 风险等级选项 ==========
const FENG_XIAN_DENG_JI_OPTIONS = [
  { key: ChiLingDengJi.FAN_DAO, label: "凡道杂役", minZhuan: 3 },
  { key: ChiLingDengJi.XIAN_DAO, label: "仙道悬赏", minZhuan: 5 },
  { key: ChiLingDengJi.SHENG_SI_JU, label: "生死杀局", minZhuan: 6 },
];

// ========== 有效期选项 ==========
const YOU_XIAO_QI_OPTIONS = [
  { key: "7", label: "七日" },
  { key: "30", label: "一月" },
  { key: "90", label: "三月" },
  { key: "180", label: "半年" },
  { key: "365", label: "一年" },
  { key: "0", label: "无期限" },
];

// ========== 境界选项 ==========
const JING_JIE_OPTIONS = [
  { key: "", label: "不限" },
  { key: "1", label: "一转" },
  { key: "2", label: "二转" },
  { key: "3", label: "三转" },
  { key: "4", label: "四转" },
  { key: "5", label: "五转" },
  { key: "6", label: "六转" },
  { key: "7", label: "七转" },
  { key: "8", label: "八转" },
  { key: "9", label: "九转" },
];

// ========== 状态徽章颜色 ==========
function getZhuangTaiStyle(zhuangTai: FaBuRenWu["zhuangTai"]): {
  color: string;
  bg: string;
  borderColor: string;
} {
  const map: Record<FaBuRenWu["zhuangTai"], { color: string; bg: string; borderColor: string }> = {
    招募中: { color: "var(--xian-primary)", bg: "rgba(197, 160, 89, 0.1)", borderColor: "var(--xian-primary)" },
    进行中: { color: "var(--xian-gold)", bg: "rgba(197, 160, 89, 0.1)", borderColor: "var(--xian-gold)" },
    待审核: { color: "#A855F7", bg: "rgba(168, 85, 247, 0.1)", borderColor: "#A855F7" },
    待确认: { color: "#A855F7", bg: "rgba(168, 85, 247, 0.1)", borderColor: "#A855F7" },
    已完成: { color: "var(--xian-muted)", bg: "rgba(107, 123, 117, 0.1)", borderColor: "var(--xian-muted)" },
    已取消: { color: "var(--xian-muted)", bg: "rgba(107, 123, 117, 0.1)", borderColor: "var(--xian-muted)" },
    已流拍: { color: "var(--xian-danger)", bg: "rgba(255, 51, 51, 0.1)", borderColor: "var(--xian-danger)" },
  };
  return map[zhuangTai];
}

// ========== 模拟我的颁布列表 ==========
const MOCK_MY_FA_BU_LIST: FaBuRenWu[] = [
  {
    id: "fb-001",
    faBuZheId: "NJ-LD-047291",
    biaoTi: "寻找三转月光蛊合炼配方",
    miaoShu: "求购完整的月光蛊合炼配方，要求从二转月白蛊开始的完整路线。",
    muBiaoQuYu: "南疆",
    fengXianDengJi: ChiLingDengJi.FAN_DAO,
    baoChou: "300块元石",
    baoChouTuoGuan: true,
    youXiaoQi: "30天",
    xianDingJingJie: "三转",
    zhuangTai: "招募中",
    jieQuZhe: [],
    niMing: false,
  },
  {
    id: "fb-002",
    faBuZheId: "NJ-LD-047291",
    biaoTi: "护送一批蛊材穿越十万大山",
    miaoShu: "从青茅山出发，护送一批稀有蛊材至南疆正道联盟据点。路途凶险，需有实战经验者。",
    muBiaoQuYu: "南疆",
    fengXianDengJi: ChiLingDengJi.XIAN_DAO,
    baoChou: "1块仙元石",
    baoChouTuoGuan: true,
    youXiaoQi: "15天",
    xianDingJingJie: "五转",
    zhuangTai: "进行中",
    jieQuZhe: ["ZZ-JD-001234"],
    niMing: true,
  },
  {
    id: "fb-003",
    faBuZheId: "NJ-LD-047291",
    biaoTi: "采集百年份血龙草",
    miaoShu: "在血魂谷深处采集百年份血龙草十株，谷内有荒兽血虎盘踞。",
    muBiaoQuYu: "南疆",
    fengXianDengJi: ChiLingDengJi.XIAN_DAO,
    baoChou: "2块仙元石",
    baoChouTuoGuan: true,
    youXiaoQi: "90天",
    zhuangTai: "已流拍",
    jieQuZhe: [],
    niMing: false,
  },
];

// ========== 规则说明卡片 ==========
function GuiZeShuoMingCard() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.15 }}
    >
      <GuCard variant="gold" className="p-4">
        <h3 className="title-serif text-sm text-[var(--xian-gold)] tracking-wider flex items-center gap-2 mb-3 pb-2 border-b border-[var(--xian-line)]">
          <span className="w-1.5 h-1.5 bg-[var(--xian-gold)] animate-breathe" />
          颁布规则
        </h3>

        <div className="space-y-3">
          <div className="flex items-start gap-2">
            <span className="text-[var(--xian-gold)] text-xs mt-0.5">◆</span>
            <div>
              <span className="font-mono text-[11px] text-[var(--xian-gold)]">报酬托管：</span>
              <span className="font-mono text-[11px] text-[var(--xian-muted)]">
                颁布任务时报酬自动扣除托管，任务完成后支付给接取者
              </span>
            </div>
          </div>

          <div className="flex items-start gap-2">
            <span className="text-[var(--xian-gold)] text-xs mt-0.5">◆</span>
            <div>
              <span className="font-mono text-[11px] text-[var(--xian-gold)]">手续费：</span>
              <span className="font-mono text-[11px] text-[var(--xian-muted)]">
                正常颁布 {FA_BU_GUI_ZE.shouXuFei * 100}%，匿名颁布 {FA_BU_GUI_ZE.niMingShouXuFei * 100}%
              </span>
            </div>
          </div>

          <div className="flex items-start gap-2">
            <span className="text-[var(--xian-gold)] text-xs mt-0.5">◆</span>
            <div>
              <span className="font-mono text-[11px] text-[var(--xian-gold)]">等级约束：</span>
              <span className="font-mono text-[11px] text-[var(--xian-muted)]">
                凡道杂役至少三转颁布，仙道悬赏至少五转，生死杀局至少六转
              </span>
            </div>
          </div>

          <div className="flex items-start gap-2">
            <span className="text-[var(--xian-gold)] text-xs mt-0.5">◆</span>
            <div>
              <span className="font-mono text-[11px] text-[var(--xian-gold)]">接取限制：</span>
              <span className="font-mono text-[11px] text-[var(--xian-muted)]">
                境界差距 {FA_BU_GUI_ZE.jieQuXianZhiChaJu} 转以内方可接取
              </span>
            </div>
          </div>
        </div>
      </GuCard>
    </motion.div>
  );
}

// ========== 预览区：敕令卡片 ==========
function YuLanCard({
  biaoTi,
  miaoShu,
  muBiaoQuYu,
  fengXianDengJi,
  baoChouShuLiang,
  huoBiLeiXing,
  youXiaoQi,
  xianDingJingJie,
  niMing,
  faBuZheMingCheng,
}: {
  biaoTi: string;
  miaoShu: string;
  muBiaoQuYu: string;
  fengXianDengJi: ChiLingDengJi;
  baoChouShuLiang: number;
  huoBiLeiXing: "元石" | "仙元石";
  youXiaoQi: string;
  xianDingJingJie: string;
  niMing: boolean;
  faBuZheMingCheng: string;
}) {
  const dengJiYanSe = CHI_LING_DENG_JI_YAN_SE[fengXianDengJi];
  const cardVariant =
    fengXianDengJi === ChiLingDengJi.SHENG_SI_JU
      ? "blood"
      : fengXianDengJi === ChiLingDengJi.XIAN_DAO
      ? "gold"
      : "default";

  const youXiaoQiLabel =
    youXiaoQi === "0"
      ? "无期限"
      : youXiaoQi === "7"
      ? "七日"
      : youXiaoQi === "30"
      ? "一月"
      : youXiaoQi === "90"
      ? "三月"
      : youXiaoQi === "180"
      ? "半年"
      : "一年";

  const jingJieLabel = xianDingJingJie
    ? JING_JIE_OPTIONS.find((j) => j.key === xianDingJingJie)?.label || "不限"
    : "不限";

  return (
    <GuCard variant={cardVariant as "default" | "gold" | "blood"} className="p-4">
      {/* 顶部：等级徽章 */}
      <div className="flex items-center justify-between mb-3">
        <div
          className="px-2.5 py-1 border font-mono text-[10px] tracking-widest"
          style={{
            color: dengJiYanSe,
            borderColor: dengJiYanSe,
            backgroundColor: `${dengJiYanSe}15`,
          }}
        >
          {fengXianDengJi}
        </div>
        <span className="font-mono text-[10px] text-[var(--xian-muted)]">
          {muBiaoQuYu || "未指定区域"}
        </span>
      </div>

      {/* 标题 */}
      <h3
        className="title-serif text-base mb-2 leading-snug"
        style={{ color: dengJiYanSe }}
      >
        {biaoTi || "任务标题预览"}
      </h3>

      {/* 描述 */}
      <p className="font-mono text-[11px] text-[var(--xian-muted)] leading-relaxed mb-3 line-clamp-3">
        {miaoShu || "任务描述预览区域，填写后将在此处显示。"}
      </p>

      {/* 信息行 */}
      <div className="space-y-1.5 pt-3 border-t border-[var(--xian-line)]">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[10px] text-[var(--xian-muted)]/80">报酬</span>
          <span className="font-mono text-[11px]" style={{ color: dengJiYanSe }}>
            {baoChouShuLiang || 0} 块{huoBiLeiXing}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="font-mono text-[10px] text-[var(--xian-muted)]/80">限定境界</span>
          <span className="font-mono text-[11px] text-[var(--xian-muted)]">{jingJieLabel}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="font-mono text-[10px] text-[var(--xian-muted)]/80">有效期</span>
          <span className="font-mono text-[11px] text-[var(--xian-muted)]">{youXiaoQiLabel}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="font-mono text-[10px] text-[var(--xian-muted)]/80">颁布者</span>
          <span className="font-mono text-[11px] text-[var(--xian-muted)]">
            {niMing ? "匿名修士" : faBuZheMingCheng}
          </span>
        </div>
      </div>
    </GuCard>
  );
}

// ========== 确认弹窗 ==========
function QueRenModal({
  isOpen,
  onClose,
  onConfirm,
  baoChou,
  shouXuFei,
  zongJi,
  huoBi,
}: {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  baoChou: number;
  shouXuFei: number;
  zongJi: number;
  huoBi: string;
}) {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* 遮罩 */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-black/70 z-50"
            onClick={onClose}
          />
          {/* 弹窗 */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ duration: 0.25 }}
            className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-[90%] max-w-sm"
          >
            <GuCard variant="gold" className="p-5">
              <h3 className="title-serif text-lg text-[var(--xian-gold)] tracking-widest text-center mb-2">
                确认颁布
              </h3>
              <p className="font-mono text-xs text-[var(--xian-muted)] text-center mb-4">
                确认发布此敕令？报酬将立即扣除托管。
              </p>

              {/* 费用明细 */}
              <div className="space-y-2 py-3 border-y border-[var(--xian-line)] mb-4">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] text-[var(--xian-muted)]">
                    报酬托管
                  </span>
                  <span className="font-mono text-[11px] text-[var(--xian-primary)]">
                    {baoChou} 块{huoBi}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] text-[var(--xian-muted)]">
                    手续费
                  </span>
                  <span className="font-mono text-[11px] text-[var(--xian-gold)]">
                    {shouXuFei} 块{huoBi}
                  </span>
                </div>
                <div className="flex items-center justify-between pt-1">
                  <span className="font-mono text-xs text-[var(--xian-gold)]">
                    总计扣除
                  </span>
                  <span className="title-serif text-base text-[var(--xian-gold)] font-bold">
                    {zongJi} 块{huoBi}
                  </span>
                </div>
              </div>

              <div className="flex gap-3">
                <GuButton
                  variant="ghost"
                  className="flex-1"
                  onClick={onClose}
                >
                  再想想
                </GuButton>
                <GuButton
                  variant="gold"
                  className="flex-1"
                  onClick={onConfirm}
                >
                  确认颁布
                </GuButton>
              </div>
            </GuCard>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

// ========== 我的颁布列表 ==========
function WoDeFaBuLieBiao() {
  const woFaBuRenWuList = useXiuShiStore((s) => s.woFaBuRenWuList);
  // 真实颁布记录在前，示例历史记录在后
  const list = [...woFaBuRenWuList, ...MOCK_MY_FA_BU_LIST];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.5 }}
    >
      <div className="flex items-center justify-between mb-3">
        <h3 className="title-serif text-sm text-[var(--xian-primary)] tracking-wider flex items-center gap-2">
          <span className="w-1.5 h-1.5 bg-[var(--xian-primary)] animate-breathe" />
          我的颁布
        </h3>
        <span className="font-mono text-[10px] text-[var(--xian-muted)]">
          共 {list.length} 条
        </span>
      </div>

      <div className="space-y-3">
        {list.map((renWu, index) => {
          const ztStyle = getZhuangTaiStyle(renWu.zhuangTai);
          const dengJiYanSe = CHI_LING_DENG_JI_YAN_SE[renWu.fengXianDengJi];
          return (
            <motion.div
              key={renWu.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.55 + index * 0.08 }}
            >
              <GuCard className="p-3">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span
                        className="px-2 py-0.5 border font-mono text-[9px] tracking-wider"
                        style={{
                          color: dengJiYanSe,
                          borderColor: dengJiYanSe,
                          backgroundColor: `${dengJiYanSe}15`,
                        }}
                      >
                        {renWu.fengXianDengJi}
                      </span>
                      <span
                        className="px-2 py-0.5 border font-mono text-[9px]"
                        style={{
                          color: ztStyle.color,
                          borderColor: ztStyle.borderColor,
                          backgroundColor: ztStyle.bg,
                        }}
                      >
                        {renWu.zhuangTai}
                      </span>
                    </div>
                    <h4 className="title-serif text-sm text-[var(--xian-primary)] truncate">
                      {renWu.biaoTi}
                    </h4>
                  </div>
                  <div className="text-right ml-3 flex-shrink-0">
                    <div
                      className="title-serif text-sm font-bold"
                      style={{ color: dengJiYanSe }}
                    >
                      {renWu.baoChou}
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] text-[var(--xian-muted)]">
                    {renWu.muBiaoQuYu} · {renWu.youXiaoQi}
                  </span>
                  <span className="font-mono text-[10px] text-[var(--xian-muted)]">
                    {renWu.niMing ? "匿名颁布" : "公开颁布"}
                  </span>
                </div>
              </GuCard>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}

// ========== 主页面 ==========
export default function FaBuRenWuPage() {
  const zhuanShu = useXiuShiStore((s) => s.xiuShi.zhuanShu);
  const xianYuanShi = useXiuShiStore((s) => s.xiuShi.xianYuanShi);
  const yuanShi = useXiuShiStore((s) => s.xiuShi.yuanShi);
  const mingCheng = useXiuShiStore((s) => s.xiuShi.mingCheng);
  const faBuRenWu = useXiuShiStore((s) => s.faBuRenWu);

  // 表单状态
  const [biaoTi, setBiaoTi] = useState("");
  const [miaoShu, setMiaoShu] = useState("");
  const [muBiaoQuYu, setMuBiaoQuYu] = useState("南疆");
  const [fengXianDengJi, setFengXianDengJi] = useState<ChiLingDengJi>(
    ChiLingDengJi.FAN_DAO
  );
  const [baoChouShuLiang, setBaoChouShuLiang] = useState<number>(100);
  const [huoBiLeiXing, setHuoBiLeiXing] = useState<"元石" | "仙元石">("元石");
  const [youXiaoQi, setYouXiaoQi] = useState("30");
  const [xianDingJingJie, setXianDingJingJie] = useState("");
  const [niMing, setNiMing] = useState(false);
  const [fuYan, setFuYan] = useState("");
  const [showConfirm, setShowConfirm] = useState(false);
  const [jieGuoTishi, setJieGuoTishi] = useState<string | null>(null);

  // 附言校验（第五十一章 51.2：原著语境，禁止真实世界信息）
  const fuYanJieGuo = useMemo(() => jiaoYanRenWuFuYan(fuYan), [fuYan]);

  // 计算手续费和总计
  const { shouXuFei, zongJiKouChu } = useMemo(() => {
    const rate = niMing ? FA_BU_GUI_ZE.niMingShouXuFei : FA_BU_GUI_ZE.shouXuFei;
    const fee = Math.ceil(baoChouShuLiang * rate);
    return {
      shouXuFei: fee,
      zongJiKouChu: baoChouShuLiang + fee,
    };
  }, [baoChouShuLiang, niMing]);

  // 检查当前境界是否满足颁布条件
  const canFaBu = useMemo(() => {
    const option = FENG_XIAN_DENG_JI_OPTIONS.find(
      (o) => o.key === fengXianDengJi
    );
    return option ? zhuanShu >= option.minZhuan : false;
  }, [zhuanShu, fengXianDengJi]);

  // 检查余额是否足够
  const yuZuGou = useMemo(() => {
    const yuE = huoBiLeiXing === "仙元石" ? xianYuanShi : yuanShi;
    return yuE >= zongJiKouChu;
  }, [huoBiLeiXing, zongJiKouChu, xianYuanShi, yuanShi]);

  // 提交表单
  const handleSubmit = () => {
    if (!biaoTi.trim() || !miaoShu.trim() || baoChouShuLiang <= 0) return;
    if (!fuYanJieGuo.tongGuo) return;
    if (!canFaBu || !yuZuGou) return;
    setShowConfirm(true);
  };

  // 确认颁布
  const handleConfirm = () => {
    setShowConfirm(false);
    void (async () => {
      const jieGuo = await faBuRenWu({
        biaoTi,
        miaoShu,
        muBiaoQuYu,
        fengXianDengJi,
        youXiaoQi,
        xianDingJingJie,
        niMing,
        fuYan,
        baoChouShuLiang,
        huoBiLeiXing,
      });
      setJieGuoTishi(jieGuo.msg);
      setTimeout(() => setJieGuoTishi(null), 3500);
      if (jieGuo.ok) {
        setBiaoTi("");
        setMiaoShu("");
        setFuYan("");
      }
    })();
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--xian-base)] pb-20">
      {/* 1. 顶部金色警告横幅 */}
      <WarningBanner variant="gold" />

      {/* 2. 页面标题 */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="px-4 py-5 text-center border-b border-[var(--xian-line)]"
      >
        <h1 className="title-serif text-3xl text-[var(--xian-gold)] tracking-[0.2em] mb-1">
          颁布敕令
        </h1>
        <p className="font-mono text-xs text-[var(--xian-muted)] tracking-wider">
          悬赏招募，代价而沽
        </p>
      </motion.div>

      {/* 主内容区 */}
      <div className="flex-1 px-4 py-4 space-y-4 max-w-md mx-auto w-full">
        {/* 3. 规则说明卡片 */}
        <GuiZeShuoMingCard />

        {/* 4. 颁布表单 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.25 }}
        >
          <GuCard className="p-4">
            <h3 className="title-serif text-sm text-[var(--xian-primary)] tracking-wider flex items-center gap-2 mb-4 pb-2 border-b border-[var(--xian-line)]">
              <span className="w-1.5 h-1.5 bg-[var(--xian-primary)] animate-breathe" />
              任务信息
            </h3>

            <div className="space-y-4">
              {/* 任务标题 */}
              <div>
                <label className="font-mono text-[11px] text-[var(--xian-gold)] mb-1.5 block tracking-wider">
                  ◇ 任务标题
                </label>
                <input
                  type="text"
                  value={biaoTi}
                  onChange={(e) => setBiaoTi(e.target.value)}
                  placeholder="请输入任务标题"
                  className="
                    w-full px-3 py-2 font-mono text-[12px]
                    bg-[var(--xian-base)] border border-[var(--xian-line)]
                    text-[var(--xian-primary)] placeholder-[var(--xian-muted)]/50
                    outline-none transition-colors duration-200
                    focus:border-[var(--xian-primary)]
                  "
                  style={{
                    clipPath:
                      "polygon(6px 0, 100% 0, 100% calc(100% - 6px), calc(100% - 6px) 100%, 0 100%, 0 6px)",
                  }}
                  maxLength={50}
                />
              </div>

              {/* 任务描述 */}
              <div>
                <label className="font-mono text-[11px] text-[var(--xian-gold)] mb-1.5 block tracking-wider">
                  ◇ 任务描述
                </label>
                <textarea
                  value={miaoShu}
                  onChange={(e) => setMiaoShu(e.target.value)}
                  placeholder="详细描述任务内容、要求、注意事项等"
                  rows={4}
                  className="
                    w-full px-3 py-2 font-mono text-[12px]
                    bg-[var(--xian-base)] border border-[var(--xian-line)]
                    text-[var(--xian-primary)] placeholder-[var(--xian-muted)]/50
                    outline-none transition-colors duration-200
                    focus:border-[var(--xian-primary)] resize-none
                  "
                  style={{
                    clipPath:
                      "polygon(6px 0, 100% 0, 100% calc(100% - 6px), calc(100% - 6px) 100%, 0 100%, 0 6px)",
                  }}
                  maxLength={500}
                />
                <div className="text-right mt-1">
                  <span className="font-mono text-[10px] text-[var(--xian-muted)]">
                    {miaoShu.length}/500
                  </span>
                </div>
              </div>

              {/* 目标区域 + 风险等级 */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-mono text-[11px] text-[var(--xian-gold)] mb-1.5 block tracking-wider">
                    ◇ 目标区域
                  </label>
                  <select
                    value={muBiaoQuYu}
                    onChange={(e) => setMuBiaoQuYu(e.target.value)}
                    className="
                      w-full px-3 py-2 font-mono text-[11px]
                      bg-[var(--xian-base)] border border-[var(--xian-line)]
                      text-[var(--xian-muted)] outline-none cursor-pointer
                      transition-colors duration-200
                      hover:border-[var(--xian-gold)]/50 focus:border-[var(--xian-gold)]
                    "
                    style={{
                      clipPath:
                        "polygon(6px 0, 100% 0, 100% calc(100% - 6px), calc(100% - 6px) 100%, 0 100%, 0 6px)",
                    }}
                  >
                    {wuYuList.map((wy) => (
                      <option
                        key={wy.mingCheng}
                        value={wy.mingCheng}
                        className="bg-[var(--xian-paper)]"
                      >
                        {wy.mingCheng}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-mono text-[11px] text-[var(--xian-gold)] mb-1.5 block tracking-wider">
                    ◇ 风险等级
                  </label>
                  <select
                    value={fengXianDengJi}
                    onChange={(e) =>
                      setFengXianDengJi(e.target.value as ChiLingDengJi)
                    }
                    className="
                      w-full px-3 py-2 font-mono text-[11px]
                      bg-[var(--xian-base)] border border-[var(--xian-line)]
                      text-[var(--xian-muted)] outline-none cursor-pointer
                      transition-colors duration-200
                      hover:border-[var(--xian-gold)]/50 focus:border-[var(--xian-gold)]
                    "
                    style={{
                      clipPath:
                        "polygon(6px 0, 100% 0, 100% calc(100% - 6px), calc(100% - 6px) 100%, 0 100%, 0 6px)",
                    }}
                  >
                    {FENG_XIAN_DENG_JI_OPTIONS.map((opt) => (
                      <option
                        key={opt.key}
                        value={opt.key}
                        className="bg-[var(--xian-paper)]"
                      >
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* 境界不足警告 */}
              {!canFaBu && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  className="p-2 border border-[var(--xian-danger)]/40 bg-[var(--xian-danger)]/5"
                  style={{
                    clipPath:
                      "polygon(4px 0, 100% 0, 100% calc(100% - 4px), calc(100% - 4px) 100%, 0 100%, 0 4px)",
                  }}
                >
                  <p className="font-mono text-[10px] text-[var(--xian-danger)]">
                    ⚠ 当前境界不足，无法颁布{fengXianDengJi}等级任务
                  </p>
                </motion.div>
              )}

              {/* 报酬 */}
              <div>
                <label className="font-mono text-[11px] text-[var(--xian-gold)] mb-1.5 block tracking-wider">
                  ◇ 报酬
                </label>
                <div className="flex gap-2">
                  {/* 货币类型切换 */}
                  <div className="flex border border-[var(--xian-line)]"
                    style={{
                      clipPath:
                        "polygon(4px 0, 100% 0, 100% calc(100% - 4px), calc(100% - 4px) 100%, 0 100%, 0 4px)",
                    }}
                  >
                    <button
                      onClick={() => setHuoBiLeiXing("元石")}
                      className={`px-3 py-2 font-mono text-[11px] transition-colors ${
                        huoBiLeiXing === "元石"
                          ? "bg-[var(--xian-primary)]/10 text-[var(--xian-primary)]"
                          : "text-[var(--xian-muted)] hover:text-[var(--xian-primary)]"
                      }`}
                    >
                      元石
                    </button>
                    <button
                      onClick={() => setHuoBiLeiXing("仙元石")}
                      className={`px-3 py-2 font-mono text-[11px] transition-colors border-l border-[var(--xian-line)] ${
                        huoBiLeiXing === "仙元石"
                          ? "bg-[var(--xian-gold)]/10 text-[var(--xian-gold)]"
                          : "text-[var(--xian-muted)] hover:text-[var(--xian-gold)]"
                      }`}
                    >
                      仙元石
                    </button>
                  </div>
                  {/* 数量输入 */}
                  <input
                    type="number"
                    value={baoChouShuLiang}
                    onChange={(e) =>
                      setBaoChouShuLiang(Math.max(0, parseInt(e.target.value) || 0))
                    }
                    min={0}
                    className="
                      flex-1 px-3 py-2 font-mono text-[12px]
                      bg-[var(--xian-base)] border border-[var(--xian-line)]
                      text-[var(--xian-primary)] outline-none
                      transition-colors duration-200
                      focus:border-[var(--xian-primary)]
                    "
                    style={{
                      clipPath:
                        "polygon(6px 0, 100% 0, 100% calc(100% - 6px), calc(100% - 6px) 100%, 0 100%, 0 6px)",
                    }}
                  />
                </div>
                <div className="flex items-center justify-between mt-1.5">
                  <span className="font-mono text-[10px] text-[var(--xian-muted)]">
                    当前持有：{huoBiLeiXing === "仙元石" ? xianYuanShi : yuanShi} 块{huoBiLeiXing}
                  </span>
                  {!yuZuGou && (
                    <span className="font-mono text-[10px] text-[var(--xian-danger)]">
                      余额不足
                    </span>
                  )}
                </div>
              </div>

              {/* 附言（第五十一章 51.2：原著语境，禁止真实世界信息） */}
              <div>
                <label className="font-mono text-[11px] text-[var(--xian-gold)] mb-1.5 block tracking-wider">
                  ◇ 附言（可选）
                </label>
                <input
                  type="text"
                  value={fuYan}
                  maxLength={REN_WU_FU_YAN_MAX_LEN}
                  onChange={(e) => setFuYan(e.target.value)}
                  placeholder="如：此区域有魔道蛊师活动记录"
                  className="
                    w-full px-3 py-2 font-mono text-[12px]
                    bg-[var(--xian-base)] border border-[var(--xian-line)]
                    text-[var(--xian-primary)] outline-none
                    transition-colors duration-200
                    focus:border-[var(--xian-gold)]
                  "
                  style={{
                    clipPath:
                      "polygon(6px 0, 100% 0, 100% calc(100% - 6px), calc(100% - 6px) 100%, 0 100%, 0 6px)",
                  }}
                />
                <div className="flex items-center justify-between mt-1.5">
                  <span className="font-mono text-[10px] text-[var(--xian-muted)]">
                    {fuYan.length}/{REN_WU_FU_YAN_MAX_LEN} · 须为原著语境
                  </span>
                  {!fuYanJieGuo.tongGuo && (
                    <span className="font-mono text-[10px] text-[var(--xian-danger)]">
                      {fuYanJieGuo.cuoWu}
                    </span>
                  )}
                </div>
              </div>

              {/* 有效期 + 限定境界 */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-mono text-[11px] text-[var(--xian-gold)] mb-1.5 block tracking-wider">
                    ◇ 有效期
                  </label>
                  <select
                    value={youXiaoQi}
                    onChange={(e) => setYouXiaoQi(e.target.value)}
                    className="
                      w-full px-3 py-2 font-mono text-[11px]
                      bg-[var(--xian-base)] border border-[var(--xian-line)]
                      text-[var(--xian-muted)] outline-none cursor-pointer
                      transition-colors duration-200
                      hover:border-[var(--xian-gold)]/50 focus:border-[var(--xian-gold)]
                    "
                    style={{
                      clipPath:
                        "polygon(6px 0, 100% 0, 100% calc(100% - 6px), calc(100% - 6px) 100%, 0 100%, 0 6px)",
                    }}
                  >
                    {YOU_XIAO_QI_OPTIONS.map((opt) => (
                      <option
                        key={opt.key}
                        value={opt.key}
                        className="bg-[var(--xian-paper)]"
                      >
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-mono text-[11px] text-[var(--xian-gold)] mb-1.5 block tracking-wider">
                    ◇ 限定境界
                  </label>
                  <select
                    value={xianDingJingJie}
                    onChange={(e) => setXianDingJingJie(e.target.value)}
                    className="
                      w-full px-3 py-2 font-mono text-[11px]
                      bg-[var(--xian-base)] border border-[var(--xian-line)]
                      text-[var(--xian-muted)] outline-none cursor-pointer
                      transition-colors duration-200
                      hover:border-[var(--xian-gold)]/50 focus:border-[var(--xian-gold)]
                    "
                    style={{
                      clipPath:
                        "polygon(6px 0, 100% 0, 100% calc(100% - 6px), calc(100% - 6px) 100%, 0 100%, 0 6px)",
                    }}
                  >
                    {JING_JIE_OPTIONS.map((opt) => (
                      <option
                        key={opt.key}
                        value={opt.key}
                        className="bg-[var(--xian-paper)]"
                      >
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* 匿名颁布开关 */}
              <div className="flex items-center justify-between py-2 border-y border-[var(--xian-line)]">
                <div>
                  <span className="font-mono text-[11px] text-[var(--xian-primary)]">
                    匿名颁布
                  </span>
                  <p className="font-mono text-[10px] text-[var(--xian-muted)] mt-0.5">
                    隐藏身份，手续费翻倍
                  </p>
                </div>
                <button
                  onClick={() => setNiMing(!niMing)}
                  className={`
                    relative w-12 h-6 border transition-colors duration-200
                    ${niMing ? "border-[var(--xian-gold)] bg-[var(--xian-gold)]/20" : "border-[var(--xian-line)] bg-[var(--xian-base)]"}
                  `}
                  style={{
                    clipPath:
                      "polygon(3px 0, 100% 0, 100% calc(100% - 3px), calc(100% - 3px) 100%, 0 100%, 0 3px)",
                  }}
                >
                  <motion.div
                    animate={{ x: niMing ? 24 : 2 }}
                    transition={{ duration: 0.2 }}
                    className={`
                      absolute top-1 w-4 h-4
                      ${niMing ? "bg-[var(--xian-gold)]" : "bg-[var(--xian-muted)]"}
                    `}
                    style={{
                      clipPath:
                        "polygon(2px 0, 100% 0, 100% calc(100% - 2px), calc(100% - 2px) 100%, 0 100%, 0 2px)",
                    }}
                  />
                </button>
              </div>

              {/* 实时费用计算 */}
              <div className="space-y-2 pt-2">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] text-[var(--xian-muted)]">
                    报酬金额
                  </span>
                  <span className="font-mono text-[11px] text-[var(--xian-primary)]">
                    {baoChouShuLiang} 块{huoBiLeiXing}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] text-[var(--xian-muted)]">
                    手续费（{niMing ? "20%" : "10%"}）
                  </span>
                  <span className="font-mono text-[11px] text-[var(--xian-gold)]">
                    {shouXuFei} 块{huoBiLeiXing}
                  </span>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-[var(--xian-line)]">
                  <span className="font-mono text-xs text-[var(--xian-gold)]">
                    总计扣除
                  </span>
                  <span className="title-serif text-lg text-[var(--xian-gold)] font-bold">
                    {zongJiKouChu} 块{huoBiLeiXing}
                  </span>
                </div>
              </div>
            </div>
          </GuCard>
        </motion.div>

        {/* 5. 预览区 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.35 }}
        >
          <h3 className="title-serif text-sm text-[var(--xian-primary)] tracking-wider flex items-center gap-2 mb-3">
            <span className="w-1.5 h-1.5 bg-[var(--xian-primary)] animate-breathe" />
            发布预览
          </h3>
          <YuLanCard
            biaoTi={biaoTi}
            miaoShu={miaoShu}
            muBiaoQuYu={muBiaoQuYu}
            fengXianDengJi={fengXianDengJi}
            baoChouShuLiang={baoChouShuLiang}
            huoBiLeiXing={huoBiLeiXing}
            youXiaoQi={youXiaoQi}
            xianDingJingJie={xianDingJingJie}
            niMing={niMing}
            faBuZheMingCheng={mingCheng}
          />
        </motion.div>

        {/* 6. 提交按钮 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.4 }}
        >
          <GuButton
            variant="gold"
            size="lg"
            className="w-full"
            disabled={!canFaBu || !yuZuGou || !biaoTi.trim() || !miaoShu.trim() || baoChouShuLiang <= 0}
            onClick={handleSubmit}
          >
            发布敕令
          </GuButton>
          {(!canFaBu || !yuZuGou) && (
            <p className="font-mono text-[10px] text-[var(--xian-danger)] text-center mt-2">
              {!canFaBu ? "境界不足，无法颁布此等级任务" : "余额不足，请先充值"}
            </p>
          )}
        </motion.div>

        {/* 7. 我的颁布列表 */}
        <WoDeFaBuLieBiao />
      </div>

      {/* 8. 底部导航栏 */}
      <DiBuDaoHang />

      {/* 颁布结果提示 */}
      <AnimatePresence>
        {jieGuoTishi && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            className="fixed top-16 left-1/2 -translate-x-1/2 z-50 px-4 w-full max-w-md"
          >
            <div className="bg-[var(--xian-paper)] border border-[var(--xian-gold)] px-4 py-3 clip-card">
              <span className="font-mono text-xs text-[var(--xian-gold)] leading-relaxed">
                {jieGuoTishi}
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 确认弹窗 */}
      <QueRenModal
        isOpen={showConfirm}
        onClose={() => setShowConfirm(false)}
        onConfirm={handleConfirm}
        baoChou={baoChouShuLiang}
        shouXuFei={shouXuFei}
        zongJi={zongJiKouChu}
        huoBi={huoBiLeiXing}
      />
    </div>
  );
}
