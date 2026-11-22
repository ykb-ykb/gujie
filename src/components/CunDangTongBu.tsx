"use client";

import { useEffect } from "react";
import { useXiuShiStore } from "@/store/useXiuShiStore";
import { useAuthStore } from "@/store/authStore";

/**
 * 存档上云（唯一同步通道）
 *
 * - 1.5 秒防抖：连续操作只在停下后落一次
 * - 仅 server 模式且会话已恢复（yiJiuXu）后才同步，避免本地默认存档覆盖云端
 * - in-flight 互斥 + 待发标记：上一笔 PUT 未回时新变更排队，回完合并推最新
 * - 页面隐藏 / 卸载时立即 flush 并带 keepalive，保住最后一笔
 * 本地模式由 useXiuShiStore 的 subscribe 回写 users 表，不走这里。
 */
export default function CunDangTongBu() {
  useEffect(() => {
    const jiShiQi: { current: ReturnType<typeof setTimeout> | null } = { current: null };
    let zaiTu = false;
    let daiFa = false;

    const faSong = async (keepalive = false) => {
      const auth = useAuthStore.getState();
      if (auth.moShi !== "server" || auth.huiFuZhuangTai !== "yiJiuXu") return;
      if (auth.cunDangChongTu) return;
      if (zaiTu) {
        daiFa = true;
        return;
      }
      zaiTu = true;
      try {
        const s = useXiuShiStore.getState();
        await auth.shangChuanCunDang(
          s.xiuShi,
          { zhi: s.gongXunZhi, dengJi: s.gongXunDengJi },
          keepalive,
        );
      } finally {
        zaiTu = false;
        if (daiFa) {
          daiFa = false;
          void faSong();
        }
      }
    };

    const quXiao = useXiuShiStore.subscribe((state, prev) => {
      if (state.xiuShi === prev.xiuShi) return;
      if (useAuthStore.getState().huiFuZhuangTai !== "yiJiuXu") return;
      if (jiShiQi.current) clearTimeout(jiShiQi.current);
      jiShiQi.current = setTimeout(() => {
        jiShiQi.current = null;
        void faSong();
      }, 1500);
    });

    const liJiFlush = () => {
      if (jiShiQi.current) {
        clearTimeout(jiShiQi.current);
        jiShiQi.current = null;
      }
      void faSong(true);
    };
    const onVisibility = () => {
      if (document.visibilityState === "hidden") liJiFlush();
    };
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", liJiFlush);

    return () => {
      quXiao();
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", liJiFlush);
      if (jiShiQi.current) clearTimeout(jiShiQi.current);
    };
  }, []);

  return null;
}
