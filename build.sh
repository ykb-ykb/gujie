#!/bin/bash
# EdgeOne Pages 构建脚本
# 当控制台自动检测失败时，可将构建命令设为：bash build.sh

set -e

echo "=== 天庭·仙网中枢 - EdgeOne Pages 构建 ==="
echo "Node 版本: $(node -v)"
echo "npm 版本: $(npm -v)"

echo ""
echo "📦 安装依赖..."
npm install

echo ""
echo "🏗️  构建项目..."
npm run build

echo ""
echo "✅ 构建完成！"
echo "输出目录: .next/"
ls -la .next/ 2>/dev/null | head -20
