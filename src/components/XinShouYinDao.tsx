"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import GuCard from "@/components/GuCard";
import GuButton from "@/components/GuButton";
import { useAuthStore } from "@/store/authStore";
import { useXiuShiStore } from "@/store/useXiuShiStore";

/**
 * 新手引导
 *
 * 每位修士首次进入神识中枢时弹出一次，只读本地标记，不写存档数据。
 * 标记按道号分开存放，换号登录不会互相影响。
 */

const YIN_DAO_CUN_CHU_QIAN_ZHUI = "gu-jie-xin-shou-yin-dao";
const XU_HAO = ["壹", "贰", "叁", "肆", "伍"];

interface YinDaoBuZhou {
  biaoTi: string;
  fuTi: string;
  miaoShu: string;
  luJing: string;
  anNiu: string;
}

const BU_ZHOU: YinDaoBuZhou[] = [
  {
    biaoTi: "出 生 点",
    fuTi: "五域择地 · 开窍定资",
    miaoShu:
      "若尚未开窍，先往出生点择一处出身，行开窍大典。空窍一开，资质天定，仙途自此起步。",
    luJing: "/chu-sheng-dian",
    anNiu: "前往出生点",
  },
  {
    biaoTi: "空 窍",
    fuTi: "蛊虫所居 · 真元所藏",
    miaoShu:
      "空窍是蛊修的根本。凡蛊、真元、仙元皆存于此，蛊斗与修行都要从这里调取。",
    luJing: "/kong-qiao",
    anNiu: "查看空窍",
  },
  {
    biaoTi: "万 蛊 图 录",
    fuTi: "识蛊性 · 明合炼",
    miaoShu:
      "图录录有各转蛊虫的性情、流派与合炼路线。先识蛊，再谈用蛊；炼蛊反查器可助你推算配方。",
    luJing: "/wan-gu-tu-lu",
    anNiu: "翻阅图录",
  },
  {
    biaoTi: "敕 令 与 签 到",
    fuTi: "接差事 · 领资粮",
    miaoShu:
      "天道敕令殿常年悬榜，接一道力所能及的差事换些修行资粮；每日签到亦可得元石。",
    luJing: "/tian-dao-chi-ling",
    anNiu: "去接敕令",
  },
];

export default function XinShouYinDao() {
  const router = useRouter();
  const isLoggedIn = useAuthStore((s) => s.isLoggedIn);
  const huiFuZhuangTai = useAuthStore((s) => s.huiFuZhuangTai);
  const currentDaoHao = useAuthStore((s) => s.currentDaoHao);
  const kaiQiao = useXiuShiStore((s) => s.xiuShi.kaiQiao);

  const [daKai, setDaKai] = useState(false);
  const [buZhou, setBuZhou] = useState(0);

  const cunChuJian = useMemo(
    () => `${YIN_DAO_CUN_CHU_QIAN_ZHUI}:${currentDaoHao ?? "guest"}`,
    [currentDaoHao]
  );

  // 会话恢复完成后检查是否首次进入；已有标记则不再打扰
  useEffect(() => {
    if (huiFuZhuangTai !== "yiJiuXu" || !isLoggedIn || !currentDaoHao) return;
    try {
      if (window.localStorage.getItem(cunChuJian)) return;
    } catch {
      // 隐私模式下读不到存储时，不弹引导
      return;
    }
    setDaKai(true);
  }, [huiFuZhuangTai, isLoggedIn, currentDaoHao, cunChuJian]);

  /** 关闭即记为已读，刷新后不再重复弹出 */
  const guanBi = (tiaoZhuan?: string) => {
    try {
      window.localStorage.setItem(cunChuJian, new Date().toISOString());
    } catch {
      // 写不进去也不影响本次关闭
    }
    setDaKai(false);
    if (tiaoZhuan) router.push(tiaoZhuan);
  };

  const dangQian = BU_ZHOU[buZhou];
  const shiZuiHou = buZhou >= BU_ZHOU.length - 1;

  return (
    <AnimatePresence>
      {daKai && (
        <motion.div
          key="xin-shou-yin-dao"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/70 px-6"
          role="dialog"
          aria-modal="true"
          aria-label="新手引导"
          onClick={() => guanBi()}
        >
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="w-full max-w-sm"
            onClick={(e) => e.stopPropagation()}
          >
            <GuCard variant="gold" glow className="p-6">
              {/* 头部：引导标识 + 跳过 */}
              <div className="flex items-center justify-between mb-4">
                <span className="font-mono text-[10px] text-[var(--xian-gold)] tracking-[0.3em]">
                  新 手 引 导
                </span>
                <button
                  type="button"
                  onClick={() => guanBi()}
                  className="font-mono text-[10px] text-[var(--xian-muted)] hover:text-[var(--xian-gold)] transition-colors"
                >
                  跳过
                </button>
              </div>

              {/* 步骤指示 */}
              <div className="flex items-center gap-1.5 mb-5">
                {BU_ZHOU.map((_, i) => (
                  <span
                    key={i}
                    className={`h-0.5 flex-1 transition-colors ${
                      i <= buZhou
                        ? "bg-[var(--xian-gold)]"
                        : "bg-[var(--xian-line)]"
                    }`}
                  />
                ))}
              </div>

              <div className="mb-1 font-mono text-[10px] text-[var(--xian-muted)] tracking-[0.2em]">
                {XU_HAO[buZhou]} / {XU_HAO[BU_ZHOU.length - 1]} · {dangQian.fuTi}
              </div>
              <h3 className="title-serif text-xl text-[var(--xian-gold)] tracking-widest mb-3">
                {dangQian.biaoTi}
              </h3>
              <p className="font-mono text-xs text-[var(--xian-muted)] leading-relaxed min-h-[72px]">
                {dangQian.miaoShu}
              </p>

              {/* 未开窍时，首步强调先去开窍 */}
              {buZhou === 0 && kaiQiao === false && (
                <p className="font-mono text-[10px] text-[var(--xian-danger)] leading-relaxed mt-1">
                  你尚未开窍，建议先往出生点完成开窍大典。
                </p>
              )}

              {/* 操作区 */}
              <div className="mt-6 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => guanBi()}
                  className="font-mono text-[11px] text-[var(--xian-muted)] hover:text-[var(--xian-primary)] transition-colors"
                >
                  稍后再看
                </button>
                <div className="flex items-center gap-2">
                  {shiZuiHou && (
                    <GuButton
                      variant="ghost"
                      size="sm"
                      onClick={() => guanBi("/qian-dao")}
                    >
                      去签到
                    </GuButton>
                  )}
                  <GuButton
                    variant="gold"
                    size="sm"
                    onClick={() => {
                      if (shiZuiHou) {
                        guanBi("/xian-ji");
                        return;
                      }
                      setBuZhou((i) => i + 1);
                    }}
                  >
                    {shiZuiHou ? "开始修行" : "下一步"}
                  </GuButton>
                </div>
              </div>

              {/* 直达当前步骤对应页面 */}
              <button
                type="button"
                onClick={() => guanBi(dangQian.luJing)}
                className="mt-3 w-full py-1.5 border border-[var(--xian-line)] font-mono text-[11px] text-[var(--xian-primary)] tracking-wider hover:border-[var(--xian-gold)] hover:text-[var(--xian-gold)] transition-colors"
              >
                {dangQian.anNiu} ›
              </button>
            </GuCard>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
