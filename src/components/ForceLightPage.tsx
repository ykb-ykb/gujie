"use client";

import { useEffect } from "react";
import { useThemeStore } from "@/store/themeStore";

/**
 * 页面级强制亮色（色彩作用域隔离·第一条）
 *
 * 登录页、注册页等公共页面必须强制亮色，无视用户偏好与区域覆盖。
 * 挂载时调用 forceLightOn，卸载时调用 forceLightOff。
 *
 * 用法：在页面组件顶部直接渲染 <ForceLightPage /> 即可。
 */
export default function ForceLightPage() {
  const forceLightOn = useThemeStore((s) => s.forceLightOn);
  const forceLightOff = useThemeStore((s) => s.forceLightOff);

  useEffect(() => {
    forceLightOn();
    return () => forceLightOff();
  }, [forceLightOn, forceLightOff]);

  return null;
}
