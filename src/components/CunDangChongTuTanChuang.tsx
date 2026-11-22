"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuthStore } from "@/store/authStore";
import { useXiuShiStore } from "@/store/useXiuShiStore";
import { guiFanHuaCunDang, tiQuGongXunZhi } from "@/lib/cunDang";
import GuCard from "@/components/GuCard";

/**
 * 云端存档冲突弹框
 *
 * 多端同时写入时，服务端按版本号（banBen）做乐观并发控制：
 * 版本不匹配返回 409 + 云端最新快照，authStore 把它存进 cunDangChongTu，
 * 自动同步暂停，由此弹框让玩家抉择：
 *   - 载入云端：丢弃本机未同步改动，采用云端最新存档
 *   - 以本机覆盖：以本机进度强制覆盖云端（显式 last-write-wins）
 *   - 稍后处理：关闭弹框，下次变更会再次触发冲突检测
 */
export default function CunDangChongTuTanChuang() {
  const chongTu = useAuthStore((s) => s.cunDangChongTu);
  const caiYongYunDuan = useAuthStore((s) => s.caiYongYunDuanCunDang);
  const fuGaiYunDuan = useAuthStore((s) => s.fuGaiYunDuanCunDang);
  const qingKong = useAuthStore((s) => s.qingKongChongTu);

  const benJiZhuanShu = useXiuShiStore((s) => s.xiuShi.zhuanShu);
  const benJiGongXun = useXiuShiStore((s) => s.gongXunZhi);

  const [zhengZaiFuGai, setZhengZaiFuGai] = useState(false);

  const yun = chongTu ? guiFanHuaCunDang(chongTu.cunDang) : null;
  const yunGongXun = chongTu ? tiQuGongXunZhi(chongTu.gongXun) : 0;

  const chuLiFuGai = async () => {
    if (zhengZaiFuGai) return;
    setZhengZaiFuGai(true);
    try {
      await fuGaiYunDuan();
    } finally {
      setZhengZaiFuGai(false);
    }
  };

  return (
    <AnimatePresence>
      {chongTu && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-black/80 z-[70]"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 20 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="fixed inset-0 z-[70] flex items-center justify-center p-4"
          >
            <div className="w-full max-w-md">
              <GuCard variant="gold" glow className="p-5">
                {/* 顶部警示 */}
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-lg text-[var(--xian-gold)] animate-breathe">
                    ⚠
                  </span>
                  <span className="font-mono text-xs text-[var(--xian-gold)] tracking-[0.2em]">
                    存 档 冲 突
                  </span>
                </div>

                <h2 className="title-serif text-xl text-[var(--xian-gold)] tracking-widest mb-2">
                  仙网存疑
                </h2>
                <p className="font-mono text-xs text-[var(--xian-primary)]/80 leading-relaxed mb-4">
                  另一处天地已写入更新的存档（版本 {chongTu.banBen}），
                  本机进度尚未同步。请择一而行，以免道基错乱。
                </p>

                {/* 两端对比 */}
                <div className="grid grid-cols-2 gap-3 mb-4">
                  <div className="p-2.5 border border-[var(--xian-line)] bg-[var(--xian-base)]">
                    <p className="font-mono text-[10px] text-[var(--xian-muted)] tracking-wider mb-1">
                      ◇ 云 端 最 新
                    </p>
                    <p className="font-mono text-xs text-[var(--xian-primary)]">
                      境界 {yun ? `${yun.zhuanShu} 转` : "—"}
                    </p>
                    <p className="font-mono text-[11px] text-[var(--xian-gold)]/80">
                      功勋 {yunGongXun}
                    </p>
                  </div>
                  <div className="p-2.5 border border-[var(--xian-line)] bg-[var(--xian-base)]">
                    <p className="font-mono text-[10px] text-[var(--xian-muted)] tracking-wider mb-1">
                      ◇ 本 机 进 度
                    </p>
                    <p className="font-mono text-xs text-[var(--xian-primary)]">
                      境界 {benJiZhuanShu} 转
                    </p>
                    <p className="font-mono text-[11px] text-[var(--xian-gold)]/80">
                      功勋 {benJiGongXun}
                    </p>
                  </div>
                </div>

                {/* 三选项 */}
                <div className="space-y-2">
                  <button
                    onClick={caiYongYunDuan}
                    className="w-full text-left px-3 py-2.5 border border-[var(--xian-gold)] hover:bg-[var(--xian-gold)]/10 transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-sm text-[var(--xian-gold)] tracking-wider">
                        载入云端
                      </span>
                    </div>
                    <p className="font-mono text-[10px] text-[var(--xian-muted)] mt-1">
                      采用云端存档，丢弃本机未同步改动
                    </p>
                  </button>

                  <button
                    onClick={chuLiFuGai}
                    disabled={zhengZaiFuGai}
                    className="w-full text-left px-3 py-2.5 border border-[var(--xian-danger)] hover:bg-[var(--xian-danger)]/10 transition-colors disabled:opacity-50"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-sm text-[var(--xian-danger)] tracking-wider">
                        {zhengZaiFuGai ? "封存中……" : "以本机覆盖"}
                      </span>
                    </div>
                    <p className="font-mono text-[10px] text-[var(--xian-muted)] mt-1">
                      以本机进度强制覆盖云端（将丢失云端那份改动）
                    </p>
                  </button>

                  <button
                    onClick={qingKong}
                    className="w-full text-left px-3 py-2.5 border border-[var(--xian-line)] hover:border-[var(--xian-primary)] hover:bg-[var(--xian-primary)]/5 transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-sm text-[var(--xian-primary)]/80 tracking-wider">
                        稍后处理
                      </span>
                    </div>
                    <p className="font-mono text-[10px] text-[var(--xian-muted)] mt-1">
                      暂不决断，下次操作时会再次提示
                    </p>
                  </button>
                </div>
              </GuCard>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
