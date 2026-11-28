"use client";

import { useState, useMemo, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import WarningBanner from "@/components/WarningBanner";
import GuCard from "@/components/GuCard";
import DiBuDaoHang from "@/components/DiBuDaoHang";
import { guoLvMinGanCi } from "@/lib/minGanCiGuoLv";

/**
 * 传讯页
 * 仙网消息/情报系统页面
 * 系统公告、敕令通知、私人传讯、情报交易
 * 扩展包六·第五十三章：新增「仙网论道」入口、传讯蛊敏感词过滤、好友/记录搜索
 */

// ========== 消息类型 ==========
type XiaoXiLeiXing = "系统公告" | "敕令通知" | "私人传讯" | "情报交易";

interface ChuanXunXiaoXi {
  id: string;
  leiXing: XiaoXiLeiXing;
  biaoTi: string;
  zhaiYao: string;
  shiJian: string;
  weiDu: boolean;
  /** 发讯者代号（私人传讯用于按好友检索） */
  faXunZhe?: string;
  /** 是否来自服务端（用于标记已读） */
  shiFuWuQi?: boolean;
}

/** 服务端私信行 */
interface FuWuQiXiaoXiHang {
  id: string;
  faSongZhe: string;
  jieShouZhe: string;
  neiRong: string;
  yiDu: boolean;
  chuangJianShiJian: string;
}

/** 时间戳格式化（仅在 effect / 事件回调中调用，避免预渲染取当前时间） */
function geShiShiJian(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const bu = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${bu(d.getMonth() + 1)}-${bu(d.getDate())} ${bu(
    d.getHours(),
  )}:${bu(d.getMinutes())}`;
}

/** 服务端私信 → 前端消息形态（归入「私人传讯」） */
function yingSheXiaoXi(hang: FuWuQiXiaoXiHang): ChuanXunXiaoXi {
  return {
    id: hang.id,
    leiXing: "私人传讯",
    biaoTi: `${hang.faSongZhe} 发来传讯`,
    zhaiYao: hang.neiRong,
    shiJian: geShiShiJian(hang.chuangJianShiJian),
    weiDu: !hang.yiDu,
    faXunZhe: hang.faSongZhe,
    shiFuWuQi: true,
  };
}

// ========== Tab 配置 ==========
const TAB_LIST: { key: XiaoXiLeiXing; label: string; icon: string }[] = [
  { key: "系统公告", label: "系统公告", icon: "⚑" },
  { key: "敕令通知", label: "敕令通知", icon: "◎" },
  { key: "私人传讯", label: "私人传讯", icon: "✉" },
  { key: "情报交易", label: "情报交易", icon: "◈" },
];

// ========== 消息类型图标颜色 ==========
const LEI_XING_STYLE: Record<XiaoXiLeiXing, { color: string; icon: string }> = {
  系统公告: { color: "var(--xian-danger)", icon: "⚑" },
  敕令通知: { color: "var(--xian-gold)", icon: "◎" },
  私人传讯: { color: "var(--xian-primary)", icon: "✉" },
  情报交易: { color: "#A855F7", icon: "◈" },
};

// ========== 示例消息数据 ==========
const MOCK_XIAO_XI: ChuanXunXiaoXi[] = [
  {
    id: "1",
    leiXing: "系统公告",
    biaoTi: "天庭发布新通缉令",
    zhaiYao: "天庭近日发布最新通缉令：方源（六转蛊仙）现身北原，身怀春秋蝉仙蛊，罪大恶极。凡提供有效线索者，赏仙元石百块；击杀者，可入天庭名录，赐仙蛊一只。",
    shiJian: "半个时辰前",
    weiDu: true,
  },
  {
    id: "2",
    leiXing: "系统公告",
    biaoTi: "界壁异动警告",
    zhaiYao: "南疆瘴气界壁出现裂痕，界壁不稳，太古荒兽即将冲出。各域蛊仙请注意自身安危，尽量避免靠近界壁区域。",
    shiJian: "一个时辰前",
    weiDu: true,
  },
  {
    id: "3",
    leiXing: "敕令通知",
    biaoTi: "你接取的敕令即将到期",
    zhaiYao: "敕令【清剿青茅山兽潮】将于三日后到期，请尽快完成。逾期未完成者，将扣除声望值，并影响后续敕令接取权限。",
    shiJian: "两个时辰前",
    weiDu: true,
  },
  {
    id: "4",
    leiXing: "敕令通知",
    biaoTi: "敕令审核通过",
    zhaiYao: "你提交的敕令【采集太阴河月华莲】已通过审核，奖励仙元石二块、元石千枚已发放至仙窍。声望值+5。",
    shiJian: "昨日申时",
    weiDu: false,
  },
  {
    id: "5",
    leiXing: "私人传讯",
    biaoTi: "神秘人发来加密传讯",
    zhaiYao: "【加密】无名者：我知道你在找什么。青茅山深处，古月遗址，三日后子时，独自一人来。带上诚意，我给你答案。",
    shiJian: "昨日丑时",
    weiDu: true,
    faXunZhe: "神秘散修 Lv.6",
  },
  {
    id: "6",
    leiXing: "私人传讯",
    biaoTi: "散修联盟传讯",
    zhaiYao: "散修联盟通告：下月初一，南疆散修交易会将在腐毒草原召开。凡我散修皆可参与，交易自由，安全有保障。",
    shiJian: "前日",
    weiDu: false,
    faXunZhe: "散修联盟执事",
  },
  {
    id: "7",
    leiXing: "情报交易",
    biaoTi: "你购买的情报已送达",
    zhaiYao: "你花费三块仙元石购买的【影宗分魂最新踪迹情报】已送达仙窍。详情可查看情报玉简。",
    shiJian: "三日前",
    weiDu: false,
  },
  {
    id: "8",
    leiXing: "情报交易",
    biaoTi: "新情报上架提醒",
    zhaiYao: "【宝黄天情报阁】新上架：《北原王庭灾劫详情分析》、《东海苍水界壁地潮时刻表》，欢迎选购。",
    shiJian: "五日前",
    weiDu: false,
  },
  {
    id: "9",
    leiXing: "系统公告",
    biaoTi: "中洲圣贤界壁空间波动",
    zhaiYao: "中洲圣贤界壁检测到未知空间波动，疑似上古战阵复苏。天庭已派监察使前往查探，请附近蛊仙注意避让。",
    shiJian: "六日前",
    weiDu: false,
  },
  {
    id: "10",
    leiXing: "敕令通知",
    biaoTi: "新敕令发布",
    zhaiYao: "天道敕令榜更新，新增三道六转敕令、五道五转敕令。有兴趣者可前往天道敕令殿查看详情并接取。",
    shiJian: "七日前",
    weiDu: false,
  },
];

// ========== 消息卡片组件 ==========
function XiaoXiKaPian({
  xiaoXi,
  index,
  guanJianCi,
  onClick,
}: {
  xiaoXi: ChuanXunXiaoXi;
  index: number;
  guanJianCi: string;
  onClick?: () => void;
}) {
  const style = LEI_XING_STYLE[xiaoXi.leiXing];

  // 关键词高亮
  const gaoLiang = (wenBen: string) => {
    if (!guanJianCi.trim()) return wenBen;
    const di = guanJianCi.trim().toLowerCase();
    const idx = wenBen.toLowerCase().indexOf(di);
    if (idx < 0) return wenBen;
    return (
      <>
        {wenBen.slice(0, idx)}
        <span className="text-[var(--xian-gold)] bg-[var(--xian-gold)]/10">
          {wenBen.slice(idx, idx + di.length)}
        </span>
        {wenBen.slice(idx + di.length)}
      </>
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
    >
      <GuCard
        className="p-4 cursor-pointer"
        variant={xiaoXi.weiDu ? "green" : "default"}
        onClick={onClick ?? (() => {})}
      >
        <div className="flex gap-3">
          {/* 左侧：类型图标 */}
          <div className="flex-shrink-0 w-10 h-10 flex items-center justify-center border border-[var(--xian-line)]">
            <span className="text-xl" style={{ color: style.color }}>
              {style.icon}
            </span>
          </div>

          {/* 右侧：内容 */}
          <div className="flex-1 min-w-0">
            {/* 顶部：类型 + 未读标记 */}
            <div className="flex items-center justify-between mb-1">
              <span
                className="font-mono text-[10px] tracking-wider"
                style={{ color: style.color }}
              >
                {xiaoXi.leiXing}
              </span>
              {xiaoXi.weiDu && (
                <div className="w-2 h-2 rounded-full bg-[var(--xian-primary)] animate-breathe" />
              )}
            </div>

            {/* 标题 */}
            <h3 className="title-serif text-sm text-[var(--xian-primary)] tracking-wider mb-1 truncate">
              {gaoLiang(xiaoXi.biaoTi)}
            </h3>

            {/* 发讯者 */}
            {xiaoXi.faXunZhe && (
              <p className="font-mono text-[10px] text-[var(--xian-gold)] mb-1">
                发讯：{gaoLiang(xiaoXi.faXunZhe)}
              </p>
            )}

            {/* 摘要 */}
            <p className="font-mono text-xs text-[var(--xian-muted)] leading-relaxed line-clamp-2">
              {gaoLiang(xiaoXi.zhaiYao)}
            </p>

            {/* 时间戳 */}
            <div className="mt-2">
              <span className="font-mono text-[10px] text-[var(--xian-muted)]/60">
                {xiaoXi.shiJian}
              </span>
            </div>
          </div>
        </div>
      </GuCard>
    </motion.div>
  );
}

// ========== 空状态组件 ==========
function KongZhuangTai({ youSouSuo }: { youSouSuo: boolean }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3, delay: 0.2 }}
      className="py-20 text-center"
    >
      <div className="text-5xl text-[var(--xian-line)] mb-4">✉</div>
      <p className="font-mono text-sm text-[var(--xian-muted)] tracking-wider mb-2">
        {youSouSuo ? "仙网之上，未见此讯。" : "暂无传讯"}
      </p>
      <p className="font-mono text-xs text-[var(--xian-muted)]/60">
        {youSouSuo ? "换个称号或仙籍编号再试" : "仙网信道清静，静待讯息"}
      </p>
    </motion.div>
  );
}

// ========== 传讯蛊·发送私信组件 ==========
function ChuanXunGuFaSong({
  onSend,
}: {
  onSend: (
    shouXunRen: string,
    neiRong: string
  ) => Promise<{ ok: boolean; msg: string }>;
}) {
  const [shouXunRen, setShouXunRen] = useState("");
  const [neiRong, setNeiRong] = useState("");
  const [tiShi, setTiShi] = useState<{ leiXing: "cuo" | "cheng"; wen: string } | null>(
    null
  );

  const faSong = async () => {
    if (!shouXunRen.trim() || !neiRong.trim()) {
      setTiShi({ leiXing: "cuo", wen: "收讯人与传讯内容不得为空。" });
      return;
    }
    // 敏感词过滤：检测收讯人与消息内容
    const shouXunJieGuo = guoLvMinGanCi(shouXunRen);
    const neiRongJieGuo = guoLvMinGanCi(neiRong);
    if (!shouXunJieGuo.tongGuo || !neiRongJieGuo.tongGuo) {
      setTiShi({ leiXing: "cuo", wen: shouXunJieGuo.tiShi || neiRongJieGuo.tiShi });
      return;
    }
    const jieGuo = await onSend(shouXunRen.trim(), neiRong.trim());
    if (!jieGuo.ok) {
      setTiShi({ leiXing: "cuo", wen: jieGuo.msg });
      return;
    }
    setShouXunRen("");
    setNeiRong("");
    setTiShi({ leiXing: "cheng", wen: jieGuo.msg });
  };

  return (
    <GuCard className="p-4 mb-3" variant="default">
      <div className="flex items-center gap-2 mb-3">
        <span className="text-base text-[var(--xian-primary)]">✉</span>
        <span className="font-mono text-xs text-[var(--xian-primary)] tracking-wider">
          传讯蛊 · 放讯
        </span>
      </div>

      <input
        value={shouXunRen}
        onChange={(e) => setShouXunRen(e.target.value)}
        placeholder="收讯人称号或仙籍编号（如 NZ-LD-047291）"
        className="w-full bg-transparent border border-[var(--xian-line)] px-3 py-2 mb-2 font-mono text-xs text-[var(--xian-primary)] placeholder:text-[var(--xian-muted)]/50 focus:border-[var(--xian-primary)] outline-none"
      />
      <textarea
        value={neiRong}
        onChange={(e) => setNeiRong(e.target.value)}
        placeholder="传讯内容（仙网无法传达凡俗信息）"
        rows={3}
        className="w-full bg-transparent border border-[var(--xian-line)] px-3 py-2 mb-2 font-mono text-xs text-[var(--xian-primary)] placeholder:text-[var(--xian-muted)]/50 focus:border-[var(--xian-primary)] outline-none resize-none"
      />

      {tiShi && (
        <p
          className={`font-mono text-[11px] mb-2 ${
            tiShi.leiXing === "cuo"
              ? "text-[var(--xian-danger)]"
              : "text-[var(--xian-primary)]"
          }`}
        >
          {tiShi.wen}
        </p>
      )}

      <button
        onClick={faSong}
        className="w-full py-2 font-mono text-xs tracking-wider border border-[var(--xian-primary)] text-[var(--xian-primary)] hover:bg-[var(--xian-primary)]/10 transition-colors"
      >
        放出传讯蛊
      </button>
    </GuCard>
  );
}

// ========== 主页面 ==========
export default function ChuanXunPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<XiaoXiLeiXing>("系统公告");
  const [souSuoCi, setSouSuoCi] = useState("");
  const [souSuoYanChi, setSouSuoYanChi] = useState("");
  const [ziDingYiXiaoXi, setZiDingYiXiaoXi] = useState<ChuanXunXiaoXi[]>([]);
  const [fuWuQiXiaoXi, setFuWuQiXiaoXi] = useState<ChuanXunXiaoXi[] | null>(null);

  // 拉取服务端收件箱；503（NO_DB）或网络异常时保持 null，回落到本地列表
  const laQuXiaoXi = useCallback(async () => {
    try {
      const xiangYing = await fetch("/api/chuan-xun", { cache: "no-store" });
      if (xiangYing.status === 503 || !xiangYing.ok) return;
      const shuJu = await xiangYing.json();
      if (Array.isArray(shuJu)) {
        setFuWuQiXiaoXi((shuJu as FuWuQiXiaoXiHang[]).map(yingSheXiaoXi));
      }
    } catch {
      // 仙网不通：静默回落本地列表
    }
  }, []);

  useEffect(() => {
    // 拉取属外部同步；状态在异步回调中回填
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void laQuXiaoXi();
  }, [laQuXiaoXi]);

  // 搜索防抖 300ms（第五十七章搜索实现约束）
  useEffect(() => {
    const timer = setTimeout(() => setSouSuoYanChi(souSuoCi), 300);
    return () => clearTimeout(timer);
  }, [souSuoCi]);

  const quanBuXiaoXi = useMemo(
    () =>
      fuWuQiXiaoXi
        ? [...ziDingYiXiaoXi, ...fuWuQiXiaoXi]
        : [...ziDingYiXiaoXi, ...MOCK_XIAO_XI],
    [fuWuQiXiaoXi, ziDingYiXiaoXi]
  );

  const zhengZaiSouSuo = souSuoYanChi.trim().length > 0;

  // 筛选：搜索时跨全部消息，否则按 Tab
  const filteredList = useMemo(() => {
    if (zhengZaiSouSuo) {
      const ci = souSuoYanChi.trim().toLowerCase();
      return quanBuXiaoXi.filter(
        (x) =>
          x.biaoTi.toLowerCase().includes(ci) ||
          x.zhaiYao.toLowerCase().includes(ci) ||
          (x.faXunZhe ?? "").toLowerCase().includes(ci)
      );
    }
    return quanBuXiaoXi.filter((x) => x.leiXing === activeTab);
  }, [activeTab, zhengZaiSouSuo, souSuoYanChi, quanBuXiaoXi]);

  // 未读消息统计
  const weiDuCount = useMemo(() => {
    const count: Record<string, number> = {};
    TAB_LIST.forEach((tab) => {
      count[tab.key] = quanBuXiaoXi.filter(
        (x) => x.leiXing === tab.key && x.weiDu
      ).length;
    });
    return count;
  }, [quanBuXiaoXi]);

  // 发送私信：优先落库，数据库不可用时沿用本地「私人传讯」
  const faSongSiXin = async (
    shouXunRen: string,
    neiRong: string
  ): Promise<{ ok: boolean; msg: string }> => {
    const luoDiBenDi = () => {
      const xin: ChuanXunXiaoXi = {
        id: `cx-${Date.now()}`,
        leiXing: "私人传讯",
        biaoTi: `你向 ${shouXunRen} 放出传讯`,
        zhaiYao: neiRong,
        shiJian: "方才",
        weiDu: false,
        faXunZhe: shouXunRen,
      };
      setZiDingYiXiaoXi((prev) => [xin, ...prev]);
      setActiveTab("私人传讯");
    };

    try {
      const xiangYing = await fetch("/api/chuan-xun", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jieShouZhe: shouXunRen, neiRong }),
      });
      if (xiangYing.status === 503) {
        // 无数据库：静默回落本地
        luoDiBenDi();
        return { ok: true, msg: "传讯蛊已放出，讯息没入仙网。" };
      }
      const shuJu = (await xiangYing.json().catch(() => ({}))) as {
        error?: unknown;
      };
      if (!xiangYing.ok) {
        return {
          ok: false,
          msg:
            typeof shuJu.error === "string" ? shuJu.error : "仙网紊乱，传讯失败。",
        };
      }
      await laQuXiaoXi();
      // 服务端收件箱只含收到的私信，本地补一条发送记录
      luoDiBenDi();
      return { ok: true, msg: "传讯蛊已放出，讯息没入仙网。" };
    } catch {
      // 网络异常：静默回落本地
      luoDiBenDi();
      return { ok: true, msg: "传讯蛊已放出，讯息没入仙网。" };
    }
  };

  // 点击服务端私信：静默标记已读
  const biaoJiYiDu = async (xiaoXi: ChuanXunXiaoXi) => {
    if (!xiaoXi.shiFuWuQi || !xiaoXi.weiDu) return;
    setFuWuQiXiaoXi((prev) =>
      prev
        ? prev.map((x) => (x.id === xiaoXi.id ? { ...x, weiDu: false } : x))
        : prev
    );
    try {
      await fetch(`/api/chuan-xun/${xiaoXi.id}/yi-du`, { method: "PATCH" });
    } catch {
      // 标记失败不影响阅读
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--xian-base)] pb-20">
      {/* 1. 顶部警告横幅 */}
      <WarningBanner variant="green" />

      {/* 2. 页面标题区 */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
        className="px-4 pt-4 pb-3 border-b border-[var(--xian-line)]"
      >
        <div className="max-w-md mx-auto">
          <h1 className="title-serif text-2xl text-[var(--xian-primary)] tracking-widest mb-1">
            传讯蛊
          </h1>
          <p className="font-mono text-xs text-[var(--xian-muted)] tracking-[0.2em]">
            仙网情报互通
          </p>
        </div>
      </motion.div>

      {/* 3. 搜索栏（第五十七章：传讯页搜索好友仙籍编号/称号/记录关键词） */}
      <motion.div
        initial={{ opacity: 0, y: -5 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.12 }}
        className="px-4 py-3 border-b border-[var(--xian-line)]"
      >
        <div className="max-w-md mx-auto">
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--xian-muted)] text-sm">
              🔍
            </span>
            <input
              value={souSuoCi}
              onChange={(e) => setSouSuoCi(e.target.value)}
              placeholder="搜索称号、仙籍编号、传讯关键词…"
              className="w-full bg-transparent border border-[var(--xian-line)] pl-9 pr-3 py-2 font-mono text-xs text-[var(--xian-primary)] placeholder:text-[var(--xian-muted)]/50 focus:border-[var(--xian-primary)] outline-none"
            />
          </div>
        </div>
      </motion.div>

      {/* 4. 仙网论道入口（第五十三章 53.1：传讯 Tab 内新增论坛入口） */}
      <motion.div
        initial={{ opacity: 0, y: -5 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.14 }}
        className="px-4 pt-3"
      >
        <div className="max-w-md mx-auto">
          <button
            onClick={() => router.push("/lun-dao")}
            className="w-full flex items-center justify-between px-4 py-3 border border-[var(--xian-gold)]/60 bg-[var(--xian-gold)]/5 hover:bg-[var(--xian-gold)]/10 transition-colors"
            style={{
              clipPath:
                "polygon(6px 0, 100% 0, 100% calc(100% - 6px), calc(100% - 6px) 100%, 0 100%, 0 6px)",
            }}
          >
            <div className="flex items-center gap-3">
              <span className="text-xl text-[var(--xian-gold)]">论</span>
              <div className="text-left">
                <div className="font-mono text-sm text-[var(--xian-gold)] tracking-wider">
                  仙网论道
                </div>
                <div className="font-mono text-[10px] text-[var(--xian-muted)]">
                  五域修士，论道交锋
                </div>
              </div>
            </div>
            <span className="font-mono text-[var(--xian-gold)]">›</span>
          </button>
        </div>
      </motion.div>

      {/* 5. 消息分类 Tab */}
      <motion.div
        initial={{ opacity: 0, y: -5 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.16 }}
        className="px-4 py-3 border-b border-[var(--xian-line)]"
      >
        <div className="max-w-md mx-auto">
          <div className="grid grid-cols-4 gap-1">
            {TAB_LIST.map((tab) => {
              const active = activeTab === tab.key;
              const count = weiDuCount[tab.key] || 0;
              return (
                <button
                  key={tab.key}
                  onClick={() => {
                    setActiveTab(tab.key);
                    setSouSuoCi("");
                  }}
                  className={`
                    relative py-2 px-1
                    font-mono text-[10px] tracking-wider
                    border transition-all duration-200
                  `}
                  style={{
                    borderColor: active ? "var(--xian-primary)" : "var(--xian-line)",
                    color: active ? "var(--xian-primary)" : "var(--xian-muted)",
                    backgroundColor: active
                      ? "rgba(197, 160, 89, 0.08)"
                      : "transparent",
                    clipPath:
                      "polygon(4px 0, 100% 0, 100% calc(100% - 4px), calc(100% - 4px) 100%, 0 100%, 0 4px)",
                  }}
                >
                  <div className="flex flex-col items-center gap-0.5">
                    <span className="text-base">{tab.icon}</span>
                    <span>{tab.label}</span>
                  </div>
                  {/* 未读小红点 */}
                  {count > 0 && (
                    <div className="absolute top-1 right-1.5 min-w-[14px] h-[14px] px-1 rounded-full bg-[var(--xian-danger)] flex items-center justify-center">
                      <span className="font-mono text-[9px] text-white font-bold leading-none">
                        {count > 9 ? "9+" : count}
                      </span>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </motion.div>

      {/* 6. 消息列表 */}
      <div className="flex-1 px-4 py-4 max-w-md mx-auto w-full">
        {/* 私人传讯：传讯蛊发送面板 */}
        {activeTab === "私人传讯" && !zhengZaiSouSuo && (
          <ChuanXunGuFaSong onSend={faSongSiXin} />
        )}

        {/* 无库（服务端收件箱未接通）时，本地私信仅存于本次会话：明示有效期，避免玩家误以为讯息已持久保存 */}
        {activeTab === "私人传讯" &&
          !zhengZaiSouSuo &&
          fuWuQiXiaoXi === null &&
          ziDingYiXiaoXi.length > 0 && (
            <p className="font-mono text-[10px] text-[var(--xian-muted)] px-1 pb-2">
              本机未接仙网库：本次会话放出的传讯刷新后不保留，接入仙网后可云端留存。
            </p>
          )}

        <AnimatePresence mode="wait">
          {filteredList.length > 0 ? (
            <motion.div
              key={zhengZaiSouSuo ? "search" : activeTab}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="space-y-3"
            >
              {filteredList.map((xiaoXi, index) => (
                <XiaoXiKaPian
                  key={xiaoXi.id}
                  xiaoXi={xiaoXi}
                  index={index}
                  guanJianCi={zhengZaiSouSuo ? souSuoYanChi : ""}
                  onClick={() => void biaoJiYiDu(xiaoXi)}
                />
              ))}
            </motion.div>
          ) : (
            <KongZhuangTai youSouSuo={zhengZaiSouSuo} />
          )}
        </AnimatePresence>
      </div>

      {/* 7. 底部导航栏（传讯tab激活） */}
      <DiBuDaoHang />
    </div>
  );
}
