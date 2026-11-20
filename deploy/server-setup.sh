#!/usr/bin/env bash
# ============================================================
# 蛊界 · 云服务器一键部署（Ubuntu / Debian）
#
# 用法（在服务器上，root 或 sudo 用户）：
#   bash server-setup.sh
#
# 做的事：装 Node 20 → 拉代码 → 装依赖 → 建库表 → 构建 → 配 systemd
# 幂等：重复执行只更新代码与依赖，不会重复建服务
# ============================================================
set -euo pipefail

APP_NAME="gujie"
APP_DIR="${APP_DIR:-/var/www/gujie}"
REPO_URL="${REPO_URL:-https://gitee.com/yuan-kangbo/gujie.git}"
NODE_MAJOR="${NODE_MAJOR:-20}"
APP_PORT="${APP_PORT:-3000}"

log() { printf '\033[1;36m[%s]\033[0m %s\n' "$(date +%H:%M:%S)" "$*"; }
die() { printf '\033[1;31m[错误]\033[0m %s\n' "$*" >&2; exit 1; }

# ---------- 1. 基础依赖 ----------
log "检查基础依赖"
if command -v apt-get >/dev/null 2>&1; then
  export DEBIAN_FRONTEND=noninteractive
  apt-get update -qq
  apt-get install -y -qq curl git ca-certificates build-essential >/dev/null
else
  die "本脚本只覆盖 apt 系发行版（Ubuntu/Debian）"
fi

# ---------- 2. Node ----------
if ! command -v node >/dev/null 2>&1 || [ "$(node -v | sed 's/v\([0-9]*\).*/\1/')" -lt "$NODE_MAJOR" ]; then
  log "安装 Node ${NODE_MAJOR}"
  curl -fsSL "https://deb.nodesource.com/setup_${NODE_MAJOR}.x" | bash -
  apt-get install -y -qq nodejs >/dev/null
else
  log "Node 已满足：$(node -v)"
fi
log "npm $(npm -v)"

# ---------- 3. 拉代码 ----------
if [ -d "$APP_DIR/.git" ]; then
  log "更新已有仓库：$APP_DIR"
  git -C "$APP_DIR" fetch --all
  git -C "$APP_DIR" reset --hard origin/main
else
  log "克隆仓库到 $APP_DIR"
  mkdir -p "$(dirname "$APP_DIR")"
  git clone "$REPO_URL" "$APP_DIR"
fi
cd "$APP_DIR"

# ---------- 4. 环境变量 ----------
if [ ! -f .env.local ]; then
  log "生成 .env.local 模板（记得填真实的 DATABASE_URL 与支付密钥）"
  cat > .env.local <<'ENVEOF'
# ===== 数据库 =====
DATABASE_URL=
# ===== 会话签名密钥 =====
SESSION_SECRET=
# ===== 易支付 =====
PAYMENT_API_URL=
PAYMENT_PID=
PAYMENT_MD5_KEY=
PAYMENT_NOTIFY_URL=
PAYMENT_RETURN_URL=
ENVEOF
fi

# 没填 DATABASE_URL 就补一个随机会话密钥，至少让站能起来
if ! grep -q '^SESSION_SECRET=.\+' .env.local 2>/dev/null; then
  log "生成 SESSION_SECRET"
  SECRET="$(head -c 32 /dev/urandom | base64 | tr -d '\n')"
  sed -i "s|^SESSION_SECRET=.*|SESSION_SECRET=${SECRET}|" .env.local
fi

# ---------- 5. 依赖与构建 ----------
log "安装依赖"
npm ci --no-audit --no-fund

log "应用数据库迁移"
if grep -q '^DATABASE_URL=.\+' .env.local; then
  npx prisma migrate deploy
else
  log "DATABASE_URL 为空，跳过迁移（站点将运行在本地存档模式）"
fi

log "构建"
npm run build

# ---------- 6. systemd ----------
log "配置 systemd 服务 $APP_NAME"
cat > "/etc/systemd/system/${APP_NAME}.service" <<SVCEOF
[Unit]
Description=蛊界 Gu Jie (Next.js)
After=network.target

[Service]
Type=simple
WorkingDirectory=${APP_DIR}
Environment=NODE_ENV=production
Environment=PORT=${APP_PORT}
ExecStart=$(command -v npm) run start -- -p ${APP_PORT}
Restart=always
RestartSec=5
StandardOutput=journal
StandardError=journal

[Install]
WantedBy=multi-user.target
SVCEOF

systemctl daemon-reload
systemctl enable "$APP_NAME"
systemctl restart "$APP_NAME"

sleep 3
if systemctl is-active --quiet "$APP_NAME"; then
  log "服务已启动：http://127.0.0.1:${APP_PORT}"
else
  journalctl -u "$APP_NAME" -n 30 --no-pager || true
  die "服务启动失败，见上方日志"
fi

log "完成。后续更新只需：cd ${APP_DIR} && git pull && npm ci && npx prisma migrate deploy && npm run build && systemctl restart ${APP_NAME}"
