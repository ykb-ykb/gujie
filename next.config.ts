import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // EdgeOne Pages 图片优化与 Next.js 自带优化冲突，关闭 Next.js 侧优化
  images: {
    unoptimized: true,
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // 受限环境（如 Windows 沙箱）无法 spawn 项目本地的 tsc 时，
  // 设置 NEXT_INPROCESS_TSC=1 改用 TypeScript JS API 做同一套类型检查，
  // 不跳过检查，也不影响正常部署环境。
  experimental:
    process.env.NEXT_INPROCESS_TSC === "1"
      ? { useTypeScriptCli: false, workerThreads: true }
      : undefined,
};

export default nextConfig;
