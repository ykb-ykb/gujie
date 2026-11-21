"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import WarningBanner from "@/components/WarningBanner";
import GuButton from "@/components/GuButton";
import ForceLightPage from "@/components/ForceLightPage";
import { useAuthStore } from "@/store/authStore";

/**
 * 仙网接入页（登录页）
 * 蛊界online - 修士身份认证入口
 */

export default function LoginPage() {
  const router = useRouter();
  const dengLu = useAuthStore((s) => s.dengLu);
  const [xianWangDaoHao, setXianWangDaoHao] = useState("");
  const [xianYuanMiYao, setXianYuanMiYao] = useState("");
  const [cuoWuTiShi, setCuoWuTiShi] = useState<string | null>(null);
  const [zhengZaiJieRu, setZhengZaiJieRu] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (zhengZaiJieRu) return;
    setCuoWuTiShi(null);
    setZhengZaiJieRu(true);

    try {
      const jieGuo = await dengLu(xianWangDaoHao, xianYuanMiYao);
      if (!jieGuo.ok) {
        setCuoWuTiShi(jieGuo.msg);
        return;
      }
      // 登录成功，跳转到神识中枢
      router.push("/shen-shi-zhong-shu");
    } finally {
      setZhengZaiJieRu(false);
    }
  };

  return (
    <>
      {/* 强制亮色：登录页一律白金黄，无视用户偏好（色彩作用域隔离·第一条） */}
      <ForceLightPage />
      <div className="min-h-screen flex flex-col bg-[var(--xian-base)]">
      {/* 顶部警告横幅 */}
      <WarningBanner variant="blood" />

      {/* 主内容区 - 居中布局 */}
      <div className="flex-1 flex items-center justify-center px-4 py-8">
        <motion.div
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="w-full max-w-[400px] flex flex-col items-center"
        >
          {/* ===== Logo区域：春秋蝉符文 ===== */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.1, ease: "easeOut" }}
            className="relative mb-8"
          >
            {/* 外层发光晕 */}
            <div className="absolute inset-0 animate-breathe">
              <svg
                width="120"
                height="140"
                viewBox="0 0 120 140"
                className="drop-shadow-[0_0_20px_color-mix(in_srgb,var(--xian-gold)_60%,transparent)]"
              >
                {/* 六边形外框 - 阵纹轮廓 */}
                <polygon
                  points="60,5 110,35 110,105 60,135 10,105 10,35"
                  fill="none"
                  stroke="var(--xian-primary)"
                  strokeWidth="1.5"
                  className="animate-breathe"
                />
                {/* 内框 */}
                <polygon
                  points="60,15 98,38 98,102 60,125 22,102 22,38"
                  fill="none"
                  stroke="var(--xian-primary)"
                  strokeWidth="0.5"
                  opacity="0.4"
                />

                {/* 春秋蝉轮廓 - 头部 */}
                <ellipse
                  cx="60"
                  cy="42"
                  rx="12"
                  ry="10"
                  fill="none"
                  stroke="var(--xian-primary)"
                  strokeWidth="1"
                />
                {/* 蝉眼 */}
                <circle cx="54" cy="40" r="2" fill="var(--xian-primary)" />
                <circle cx="66" cy="40" r="2" fill="var(--xian-primary)" />

                {/* 蝉身 - 胸部 */}
                <path
                  d="M60 52 L48 70 L60 85 L72 70 Z"
                  fill="none"
                  stroke="var(--xian-primary)"
                  strokeWidth="1"
                />
                {/* 蝉身中线纹路 */}
                <line
                  x1="60"
                  y1="52"
                  x2="60"
                  y2="85"
                  stroke="var(--xian-primary)"
                  strokeWidth="0.5"
                  opacity="0.6"
                />

                {/* 蝉翼 - 左翅 */}
                <path
                  d="M48 62 Q28 58 20 75 Q25 95 48 82 Z"
                  fill="none"
                  stroke="var(--xian-primary)"
                  strokeWidth="1"
                />
                {/* 左翅纹路 */}
                <path
                  d="M35 68 Q38 78 45 76"
                  fill="none"
                  stroke="var(--xian-primary)"
                  strokeWidth="0.5"
                  opacity="0.5"
                />

                {/* 蝉翼 - 右翅 */}
                <path
                  d="M72 62 Q92 58 100 75 Q95 95 72 82 Z"
                  fill="none"
                  stroke="var(--xian-primary)"
                  strokeWidth="1"
                />
                {/* 右翅纹路 */}
                <path
                  d="M85 68 Q82 78 75 76"
                  fill="none"
                  stroke="var(--xian-primary)"
                  strokeWidth="0.5"
                  opacity="0.5"
                />

                {/* 蝉尾 */}
                <path
                  d="M60 85 L55 108 L60 115 L65 108 Z"
                  fill="none"
                  stroke="var(--xian-primary)"
                  strokeWidth="1"
                />

                {/* 蝉足 - 左侧 */}
                <path
                  d="M52 65 L38 72 M50 75 L36 82 M52 82 L40 90"
                  fill="none"
                  stroke="var(--xian-primary)"
                  strokeWidth="0.8"
                />
                {/* 蝉足 - 右侧 */}
                <path
                  d="M68 65 L82 72 M70 75 L84 82 M68 82 L80 90"
                  fill="none"
                  stroke="var(--xian-primary)"
                  strokeWidth="0.8"
                />

                {/* 触角 */}
                <path
                  d="M56 32 Q50 22 48 15"
                  fill="none"
                  stroke="var(--xian-primary)"
                  strokeWidth="0.8"
                />
                <path
                  d="M64 32 Q70 22 72 15"
                  fill="none"
                  stroke="var(--xian-primary)"
                  strokeWidth="0.8"
                />

                {/* 符文光点装饰 */}
                <circle cx="60" cy="5" r="2" fill="var(--xian-primary)" className="animate-breathe" />
                <circle cx="110" cy="35" r="1.5" fill="var(--xian-primary)" opacity="0.7" />
                <circle cx="110" cy="105" r="1.5" fill="var(--xian-primary)" opacity="0.7" />
                <circle cx="60" cy="135" r="2" fill="var(--xian-primary)" className="animate-breathe" />
                <circle cx="10" cy="105" r="1.5" fill="var(--xian-primary)" opacity="0.7" />
                <circle cx="10" cy="35" r="1.5" fill="var(--xian-primary)" opacity="0.7" />

                {/* 中心仙元核心 */}
                <circle
                  cx="60"
                  cy="70"
                  r="4"
                  fill="var(--xian-primary)"
                  className="animate-breathe"
                />
              </svg>
            </div>

            {/* 实层（不呼吸的底层轮廓，保证可见性） */}
            <svg
              width="120"
              height="140"
              viewBox="0 0 120 140"
              className="relative z-10"
            >
              <polygon
                points="60,5 110,35 110,105 60,135 10,105 10,35"
                fill="none"
                stroke="var(--xian-primary)"
                strokeWidth="1.5"
                opacity="0.9"
              />
              <ellipse
                cx="60"
                cy="42"
                rx="12"
                ry="10"
                fill="none"
                stroke="var(--xian-primary)"
                strokeWidth="1"
                opacity="0.9"
              />
              <circle cx="54" cy="40" r="2" fill="var(--xian-primary)" />
              <circle cx="66" cy="40" r="2" fill="var(--xian-primary)" />
              <path
                d="M60 52 L48 70 L60 85 L72 70 Z"
                fill="none"
                stroke="var(--xian-primary)"
                strokeWidth="1"
                opacity="0.9"
              />
              <path
                d="M48 62 Q28 58 20 75 Q25 95 48 82 Z"
                fill="none"
                stroke="var(--xian-primary)"
                strokeWidth="1"
                opacity="0.9"
              />
              <path
                d="M72 62 Q92 58 100 75 Q95 95 72 82 Z"
                fill="none"
                stroke="var(--xian-primary)"
                strokeWidth="1"
                opacity="0.9"
              />
              <path
                d="M60 85 L55 108 L60 115 L65 108 Z"
                fill="none"
                stroke="var(--xian-primary)"
                strokeWidth="1"
                opacity="0.9"
              />
              <circle cx="60" cy="70" r="4" fill="var(--xian-primary)" />
            </svg>
          </motion.div>

          {/* ===== 主标题 ===== */}
          <motion.h1
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
            className="title-serif text-3xl md:text-4xl text-[var(--xian-gold)] mb-2 text-center tracking-widest"
          >
            蛊界online
          </motion.h1>

          {/* ===== 副标题 ===== */}
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.3 }}
            className="font-mono text-xs text-[var(--xian-primary)] mb-10 tracking-[0.3em] opacity-80"
          >
            GU JIE ONLINE
          </motion.p>

          {/* ===== 登录表单 ===== */}
          <motion.form
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.4 }}
            onSubmit={handleSubmit}
            className="w-full flex flex-col gap-5"
          >
            {/* 仙网道号 输入框（第六十八章 68.4） */}
            <div className="flex flex-col gap-2">
              <label
                htmlFor="xianWangDaoHao"
                className="font-mono text-xs text-[var(--xian-muted)] tracking-wider"
              >
                仙网道号
              </label>
              <input
                id="xianWangDaoHao"
                type="text"
                value={xianWangDaoHao}
                onChange={(e) => setXianWangDaoHao(e.target.value)}
                placeholder="输入用户名"
                className="
                  w-full px-4 py-3
                  bg-[var(--xian-paper)]
                  border border-[var(--xian-line)]
                  text-[var(--xian-primary)] font-mono text-sm
                  placeholder:text-[var(--xian-muted)]/50
                  clip-card
                  outline-none
                  focus:border-[var(--xian-primary)]
                  transition-colors duration-200
                "
              />
            </div>

            {/* 仙元密钥 输入框（第六十八章 68.4） */}
            <div className="flex flex-col gap-2">
              <label
                htmlFor="xianYuanMiYao"
                className="font-mono text-xs text-[var(--xian-muted)] tracking-wider"
              >
                仙元密钥
              </label>
              <input
                id="xianYuanMiYao"
                type="password"
                value={xianYuanMiYao}
                onChange={(e) => setXianYuanMiYao(e.target.value)}
                placeholder="输入密码"
                className="
                  w-full px-4 py-3
                  bg-[var(--xian-paper)]
                  border border-[var(--xian-line)]
                  text-[var(--xian-primary)] font-mono text-sm
                  placeholder:text-[var(--xian-muted)]/50
                  clip-card
                  outline-none
                  focus:border-[var(--xian-primary)]
                  transition-colors duration-200
                "
              />
            </div>

            {/* 错误提示 */}
            <AnimatePresence>
              {cuoWuTiShi && (
                <motion.div
                  initial={{ opacity: 0, y: -5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -5 }}
                  className="p-3 border border-[var(--xian-danger)]/50 bg-[var(--xian-danger)]/10 clip-card"
                >
                  <p className="text-xs text-[var(--xian-danger)] font-mono text-center">
                    ⚠ {cuoWuTiShi}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>

            {/* 接入仙网按钮 */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.5 }}
              className="mt-4"
            >
              <div className="relative">
                {/* 呼吸光晕层 */}
                <div className="absolute inset-0 animate-breathe glow-green clip-card" />
                <GuButton
                  type="submit"
                  variant="primary"
                  size="lg"
                  disabled={zhengZaiJieRu}
                  className="w-full relative z-10 tracking-widest"
                >
                  {zhengZaiJieRu ? "接入中…" : "接入仙网"}
                </GuButton>
              </div>
            </motion.div>
          </motion.form>

          {/* ===== 底部注册链接 ===== */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.6 }}
            className="mt-8"
          >
            <Link
              href="/register"
              className="font-mono text-xs text-[var(--xian-muted)] hover:text-[var(--xian-primary)] transition-colors duration-200 tracking-wider"
            >
              未录仙籍？申请注册
            </Link>
          </motion.div>

          {/* ===== 底部装饰线 ===== */}
          <motion.div
            initial={{ opacity: 0, scaleX: 0 }}
            animate={{ opacity: 1, scaleX: 1 }}
            transition={{ duration: 0.6, delay: 0.7 }}
            className="mt-12 w-full flex items-center gap-3"
          >
            <div className="flex-1 h-px bg-[var(--xian-line)]" />
            <span className="font-mono text-[10px] text-[var(--xian-muted)] tracking-[0.2em]">
              天庭监察
            </span>
            <div className="flex-1 h-px bg-[var(--xian-line)]" />
          </motion.div>
        </motion.div>
      </div>
      </div>
    </>
  );
}
