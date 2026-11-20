"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuthStore } from "@/store/authStore";
import { readCurrentDaoHao } from "@/lib/userStorage";

/**
 * 登录守卫
 *
 * 未录入仙籍者不得窥探仙网内页：除登录、注册、支付回跳、关于以外，
 * 一律打回登录页。此前只有登录/注册/出生地三处调用了 authStore，
 * 其余 28 个页面在未登录状态下也能直接进，看到的是默认修士的假数据。
 */

/** 无需登录即可访问的路径 */
const GONG_KAI_LU_JING = ["/", "/register", "/payment/success", "/guan-yu"];

export default function DengLuShouWei() {
  const luJing = usePathname() || "/";
  const router = useRouter();
  const isLoggedIn = useAuthStore((s) => s.isLoggedIn);
  // 等一帧，让 zustand persist 先从 localStorage 水合，避免刷新即被踢
  const [yiPanDing, setYiPanDing] = useState(false);

  useEffect(() => {
    const jiShiQi = setTimeout(() => setYiPanDing(true), 0);
    return () => clearTimeout(jiShiQi);
  }, []);

  const yiDengLu = isLoggedIn || !!readCurrentDaoHao();
  const shiGongKai = GONG_KAI_LU_JING.includes(luJing);

  useEffect(() => {
    if (!yiPanDing) return;
    if (!yiDengLu && !shiGongKai) {
      router.replace("/");
    }
  }, [yiPanDing, yiDengLu, shiGongKai, router]);

  return null;
}
