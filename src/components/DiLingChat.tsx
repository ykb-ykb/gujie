"use client";

import { useState, useRef, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { DiLingTianLing } from "@/types";
import { DI_LING_AI_YUE_SHU } from "@/types";
import { diLingHuiFu } from "@/lib/diLingAI";
import type { DiLingHuiFu } from "@/lib/diLingAI";
import GuCard from "./GuCard";
import GuButton from "./GuButton";

/**
 * 地灵/天灵对话界面组件
 * 受限AI对话：严格遵循原著设定的知识边界与执念机制
 */

interface DiLingChatProps {
  /** 可选：指定地灵/天灵，不传则显示选择器 */
  diLingList?: DiLingTianLing[];
  className?: string;
}

/** 单条聊天消息 */
interface LiaoTianXiaoXi {
  id: string;
  /** 发送方：用户 / 地灵 */
  faSongFang: "用户" | "地灵";
  /** 消息内容 */
  neiRong: string;
  /** 拒绝原因（仅地灵消息可能有） */
  juJueYuanYin?: string | null;
  /** 时间戳 */
  shiJian: number;
}

export default function DiLingChat({
  diLingList = [],
  className = "",
}: DiLingChatProps) {
  const [xuanZhongDiLing, setXuanZhongDiLing] = useState<DiLingTianLing | null>(
    diLingList.length > 0 ? diLingList[0] : null,
  );
  const [xiaoXiLieBiao, setXiaoXiLieBiao] = useState<LiaoTianXiaoXi[]>([]);
  const [shuRuKuang, setShuRuKuang] = useState("");
  const [zhengZaiHuiFu, setZhengZaiHuiFu] = useState(false);
  const [zhanShiYueShu, setZhanShiYueShu] = useState(false);
  const xiaoXiRongQiRef = useRef<HTMLDivElement>(null);

  // 欢迎消息（从当前地灵派生，切换地灵时自动更新）
  const huanYingXiaoXi = useMemo<LiaoTianXiaoXi | null>(() => {
    if (!xuanZhongDiLing) return null;
    return {
      id: `welcome-${xuanZhongDiLing.id}`,
      faSongFang: "地灵",
      neiRong: `吾乃${xuanZhongDiLing.mingCheng}，镇守${xuanZhongDiLing.suoZaiFuDi}。${xuanZhongDiLing.zhiNianMiaoShu}`,
      shiJian: Date.now(),
    };
  }, [xuanZhongDiLing]);

  // 最终显示的消息列表 = 欢迎消息 + 对话消息
  const xianShiXiaoXiLieBiao = useMemo(() => {
    if (!huanYingXiaoXi) return xiaoXiLieBiao;
    return [huanYingXiaoXi, ...xiaoXiLieBiao];
  }, [huanYingXiaoXi, xiaoXiLieBiao]);

  // 自动滚动到底部
  useEffect(() => {
    if (xiaoXiRongQiRef.current) {
      xiaoXiRongQiRef.current.scrollTop = xiaoXiRongQiRef.current.scrollHeight;
    }
  }, [xianShiXiaoXiLieBiao]);

  /** 发送消息 */
  function faSongXiaoXi() {
    if (!xuanZhongDiLing || !shuRuKuang.trim() || zhengZaiHuiFu) return;

    const yongHuWenTi = shuRuKuang.trim();
    const yongHuXiaoXi: LiaoTianXiaoXi = {
      id: `user-${Date.now()}`,
      faSongFang: "用户",
      neiRong: yongHuWenTi,
      shiJian: Date.now(),
    };

    setXiaoXiLieBiao((prev) => [...prev, yongHuXiaoXi]);
    setShuRuKuang("");
    setZhengZaiHuiFu(true);

    // 模拟地灵思考延迟（增加沉浸感）
    setTimeout(() => {
      const huiFu: DiLingHuiFu = diLingHuiFu(xuanZhongDiLing, yongHuWenTi);
      const diLingXiaoXi: LiaoTianXiaoXi = {
        id: `diling-${Date.now()}`,
        faSongFang: "地灵",
        neiRong: huiFu.wenAn,
        juJueYuanYin: huiFu.juJueYuanYin,
        shiJian: Date.now(),
      };
      setXiaoXiLieBiao((prev) => [...prev, diLingXiaoXi]);
      setZhengZaiHuiFu(false);
    }, 600 + Math.random() * 400);
  }

  /** 键盘回车发送 */
  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      faSongXiaoXi();
    }
  }

  /** 获取拒绝原因标签颜色 */
  function getJuJueBiaoQian(juJueYuanYin?: string | null) {
    if (!juJueYuanYin) return null;
    const yanSe: Record<string, string> = {
      跨域: "bg-[var(--xian-gold)]/20 text-[var(--xian-gold)] border-[var(--xian-gold)]/40",
      非本流派: "bg-[var(--xian-primary)]/20 text-[var(--xian-primary)] border-[var(--xian-primary)]/40",
      超出认知: "bg-[var(--xian-danger)]/20 text-[var(--xian-danger)] border-[var(--xian-danger)]/40",
      敏感词: "bg-red-900/40 text-red-400 border-red-500/40",
      占位符: "bg-gray-700/40 text-gray-400 border-gray-500/40",
    };
    return (
      <span className={`text-xs px-2 py-0.5 border font-mono ${yanSe[juJueYuanYin] || ""}`}>
        {juJueYuanYin}
      </span>
    );
  }

  if (!xuanZhongDiLing && diLingList.length === 0) {
    return (
      <div className={`text-center py-12 text-[var(--xian-muted)] ${className}`}>
        暂无地灵/天灵数据
      </div>
    );
  }

  return (
    <div className={`flex flex-col h-[600px] ${className}`}>
      {/* 顶部：地灵信息栏 */}
      <div className="flex items-center justify-between px-4 py-3 bg-[var(--xian-paper)] border-b border-[var(--xian-line)]">
        <div className="flex items-center gap-3">
          {/* 地灵头像占位 */}
          <div className="w-10 h-10 clip-card bg-[var(--xian-gold)]/20 border border-[var(--xian-gold)]/40 flex items-center justify-center text-[var(--xian-gold)] font-bold font-mono">
            {xuanZhongDiLing?.mingCheng.charAt(0)}
          </div>
          <div>
            <div className="font-bold text-[var(--xian-text)]">
              {xuanZhongDiLing?.mingCheng}
            </div>
            <div className="text-xs text-[var(--xian-muted)] font-mono">
              {xuanZhongDiLing?.suoZaiFuDi} · 执念：{xuanZhongDiLing?.zhiNianZhuTi}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* 地灵切换选择器 */}
          {diLingList.length > 1 && (
            <select
              value={xuanZhongDiLing?.id || ""}
              onChange={(e) => {
                const dl = diLingList.find((d) => d.id === e.target.value);
                if (dl) setXuanZhongDiLing(dl);
              }}
              className="bg-[var(--xian-base)] border border-[var(--xian-line)] text-[var(--xian-text)] text-xs px-2 py-1 font-mono cursor-pointer"
            >
              {diLingList.map((dl) => (
                <option key={dl.id} value={dl.id}>
                  {dl.mingCheng}
                </option>
              ))}
            </select>
          )}
          {/* 约束说明按钮 */}
          <GuButton
            variant="ghost"
            size="sm"
            onClick={() => setZhanShiYueShu(!zhanShiYueShu)}
          >
            {zhanShiYueShu ? "收起约束" : "五条约束"}
          </GuButton>
        </div>
      </div>

      {/* 约束说明展开面板 */}
      <AnimatePresence>
        {zhanShiYueShu && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden bg-[var(--xian-paper)]/50 border-b border-[var(--xian-line)]"
          >
            <div className="px-4 py-3">
              <div className="text-xs text-[var(--xian-muted)] mb-2 font-mono">
                地灵/天灵受限AI · 五条强制约束（原著第五十章 50.2）
              </div>
              <ul className="space-y-1">
                {DI_LING_AI_YUE_SHU.map((yueShu, idx) => (
                  <li
                    key={idx}
                    className="text-xs text-[var(--xian-text)]/80 font-mono flex gap-2"
                  >
                    <span className="text-[var(--xian-gold)]">{idx + 1}.</span>
                    <span>{yueShu}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-2 text-xs text-[var(--xian-muted)] font-mono">
                认知流派：{xuanZhongDiLing?.keZhiLiuPai.join("、")}
                <span className="mx-2">|</span>
                认知地域：{xuanZhongDiLing?.keZhiQuYu.join("、")}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 聊天消息区域 */}
      <div
        ref={xiaoXiRongQiRef}
        className="flex-1 overflow-y-auto px-4 py-4 space-y-4 bg-[var(--xian-base)]"
      >
        {xianShiXiaoXiLieBiao.map((xiaoXi) => (
          <motion.div
            key={xiaoXi.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className={`flex ${xiaoXi.faSongFang === "用户" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[80%] ${
                xiaoXi.faSongFang === "用户" ? "items-end" : "items-start"
              } flex flex-col gap-1`}
            >
              <div
                className={`text-xs font-mono ${
                  xiaoXi.faSongFang === "用户"
                    ? "text-[var(--xian-primary)]"
                    : "text-[var(--xian-gold)]"
                }`}
              >
                {xiaoXi.faSongFang === "用户" ? "你" : xuanZhongDiLing?.mingCheng}
              </div>
              <GuCard
                variant={
                  xiaoXi.faSongFang === "用户"
                    ? "green"
                    : xiaoXi.juJueYuanYin
                      ? "blood"
                      : "gold"
                }
                className="px-4 py-2.5"
              >
                <p className="text-sm text-[var(--xian-text)] leading-relaxed whitespace-pre-wrap">
                  {xiaoXi.neiRong}
                </p>
              </GuCard>
              {xiaoXi.juJueYuanYin && (
                <div className="mt-0.5">{getJuJueBiaoQian(xiaoXi.juJueYuanYin)}</div>
              )}
            </div>
          </motion.div>
        ))}

        {/* 正在回复指示器 */}
        {zhengZaiHuiFu && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex justify-start"
          >
            <div className="flex flex-col gap-1 items-start">
              <div className="text-xs font-mono text-[var(--xian-gold)]">
                {xuanZhongDiLing?.mingCheng}
              </div>
              <GuCard variant="gold" className="px-4 py-2.5">
                <div className="flex gap-1">
                  <span className="w-2 h-2 bg-[var(--xian-gold)] rounded-full animate-bounce [animation-delay:0ms]" />
                  <span className="w-2 h-2 bg-[var(--xian-gold)] rounded-full animate-bounce [animation-delay:150ms]" />
                  <span className="w-2 h-2 bg-[var(--xian-gold)] rounded-full animate-bounce [animation-delay:300ms]" />
                </div>
              </GuCard>
            </div>
          </motion.div>
        )}
      </div>

      {/* 底部输入区域 */}
      <div className="border-t border-[var(--xian-line)] bg-[var(--xian-paper)] p-3">
        <div className="flex gap-2 items-end">
          <textarea
            value={shuRuKuang}
            onChange={(e) => setShuRuKuang(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="向地灵发问……（Enter 发送，Shift+Enter 换行）"
            rows={2}
            className="flex-1 bg-[var(--xian-base)] border border-[var(--xian-line)] text-[var(--xian-text)] text-sm px-3 py-2 font-mono resize-none focus:outline-none focus:border-[var(--xian-gold)]/60 placeholder:text-[var(--xian-muted)]"
            disabled={zhengZaiHuiFu || !xuanZhongDiLing}
          />
          <GuButton
            variant="gold"
            size="md"
            onClick={faSongXiaoXi}
            disabled={!shuRuKuang.trim() || zhengZaiHuiFu || !xuanZhongDiLing}
          >
            发问
          </GuButton>
        </div>
        <div className="mt-2 text-xs text-[var(--xian-muted)] font-mono flex items-center justify-between">
          <span>地灵所知有限，超出认知范围之事恕不能答。</span>
          <span>{shuRuKuang.length} 字</span>
        </div>
      </div>
    </div>
  );
}


