"use client";

import { useEffect, useRef } from "react";
import { useXiuShiStore } from "@/store/useXiuShiStore";
import { useAuthStore } from "@/store/authStore";

/**
 * 存档上云
 *
 * 修士数据每变一次就往服务端推一次会把接口打爆，
 * 所以做 1.5 秒防抖：连续操作只在停下后落一次。
 * 仅在 server 模式生效；本地模式下 authStore 内部会写回 users 表。
 */
export default function CunDangTongBu() {
  const jiShiQi = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const quXiao = useXiuShiStore.subscribe((state, prev) => {
      if (state.xiuShi === prev.xiuShi) return;
      if (useAuthStore.getState().moShi !== "server") return;

      if (jiShiQi.current) clearTimeout(jiShiQi.current);
      jiShiQi.current = setTimeout(() => {
        const s = useXiuShiStore.getState();
        void useAuthStore.getState().shangChuanCunDang(s.xiuShi, {
          zhi: s.gongXunZhi,
          dengJi: s.gongXunDengJi,
        });
      }, 1500);
    });

    return () => {
      quXiao();
      if (jiShiQi.current) clearTimeout(jiShiQi.current);
    };
  }, []);

  return null;
}
