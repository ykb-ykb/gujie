"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuthStore } from "@/store/authStore";

/**
 * 登录守卫
 *
 * 未录入仙籍者不得进入游戏内页，但「资料库」必须公开：
 * 蛊虫图鉴、分类页、秘境、杀招、尊者录、五域地图这些页面是给搜索引擎
 * 和新访客看的，如果一并打回登录页，再好的 sitemap 也抓不到内容。
 */
const GONG_KAI_LU_JING = [
  "/",
  "/register",
  "/payment/success",
  "/guan-yu",
];

/** 公开目录：含其全部子路径（详情页、分类页） */
const GONG_KAI_MU_LU = [
  "/wan-gu-tu-lu",
  "/tian-di-mi-jing",
  "/sha-zhao",
  "/zun-zhe-lu",
  "/wu-yu",
  "/shi-li",
];

function shiGongKaiLuJing(luJing: string): boolean {
  if (GONG_KAI_LU_JING.includes(luJing)) return true;
  return GONG_KAI_MU_LU.some(
    (muLu) => luJing === muLu || luJing.startsWith(`${muLu}/`)
  );
}

export default function DengLuShouWei() {
  const luJing = usePathname() || "/";
  const router = useRouter();
  const isLoggedIn = useAuthStore((s) => s.isLoggedIn);
  const huiFuZhuangTai = useAuthStore((s) => s.huiFuZhuangTai);

  const shiGongKai = shiGongKaiLuJing(luJing);

  useEffect(() => {
    if (huiFuZhuangTai !== "yiJiuXu") return;
    if (!isLoggedIn && !shiGongKai) {
      router.replace("/");
    }
  }, [huiFuZhuangTai, isLoggedIn, shiGongKai, router]);

  // 恢复未完成时受保护页面显示加载遮罩，避免闪默认假数据；公开页直接放行
  if (huiFuZhuangTai !== "yiJiuXu" && !shiGongKai) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--xian-base)]">
        <span className="font-mono text-sm text-[var(--xian-muted)] tracking-wider">
          接入仙网中……
        </span>
      </div>
    );
  }
  return null;
}
