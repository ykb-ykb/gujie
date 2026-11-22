#!/usr/bin/env bash
# ============================================================
# 蛊界online · VPS 部署脚本
#
# 用法：
#   bash scripts/deploy.sh              # 拉取 main 并部署
#   BRANCH=dev bash scripts/deploy.sh   # 指定分支
#   bash scripts/deploy.sh --rollback   # 回滚到上次成功部署的提交
#
# 可覆盖的环境变量：
#   APP_DIR=/opt/gujie  BRANCH=main  PM2_NAME=gujie
#   HEALTH_URL=http://127.0.0.1:3000/api/auth/me
#
# 说明：
# - git reset --hard 会丢弃服务器上的本地改动，请勿在服务器上直接改代码。
# - 迁移只前进不自动回滚；--rollback 仅回退代码并重建。
# ============================================================
set -euo pipefail

APP_DIR="${APP_DIR:-/opt/gujie}"
BRANCH="${BRANCH:-main}"
PM2_NAME="${PM2_NAME:-gujie}"
HEALTH_URL="${HEALTH_URL:-http://127.0.0.1:3000/api/auth/me}"
MODE="${1:-deploy}"

log()  { printf '\033[1;36m[deploy]\033[0m %s\n' "$*"; }
warn() { printf '\033[1;33m[deploy]\033[0m %s\n' "$*" >&2; }
err()  { printf '\033[1;31m[deploy]\033[0m %s\n' "$*" >&2; }

# ---------- 前置检查 ----------
cd "$APP_DIR" || { err "目录不存在：$APP_DIR"; exit 1; }

if [ ! -f .env ]; then
  err "缺少 $APP_DIR/.env，请先按 DEPLOY_VPS.md 配置环境变量。"
  exit 1
fi

for cmd in git npm npx pm2 curl; do
  command -v "$cmd" >/dev/null 2>&1 || { err "缺少命令：$cmd"; exit 1; }
done

GIT_DIR="$(git rev-parse --git-dir)"
ZUI_JIN_CHENG_GONG="$GIT_DIR/deploy-last-good"

# ---------- 健康检查 ----------
jian_kang_jian_cha() {
  local i code
  for i in $(seq 1 15); do
    code="$(curl -s -o /dev/null -w '%{http_code}' "$HEALTH_URL" || true)"
    if [[ "$code" =~ ^[0-9]+$ ]] && [ "$code" -ge 200 ] && [ "$code" -lt 500 ]; then
      log "健康检查通过（$HEALTH_URL → HTTP $code）"
      return 0
    fi
    sleep 2
  done
  err "健康检查失败（$HEALTH_URL）。请执行：pm2 logs $PM2_NAME"
  return 1
}

# ---------- 构建 + 重启 ----------
gou_jian_bing_qi_dong() {
  local mu_biao="$1"

  log "安装依赖（含 devDependencies，构建需要）"
  npm ci --include=dev --no-audit --no-fund

  log "应用数据库迁移"
  npx prisma migrate deploy

  log "构建生产包"
  npm run build

  log "重启进程 $PM2_NAME"
  pm2 restart "$PM2_NAME" --update-env
  pm2 save >/dev/null

  if jian_kang_jian_cha; then
    echo "$mu_biao" > "$ZUI_JIN_CHENG_GONG"
    log "部署完成：$mu_biao"
    return 0
  fi
  return 1
}

# ---------- 回滚 ----------
if [ "$MODE" = "--rollback" ]; then
  if [ ! -f "$ZUI_JIN_CHENG_GONG" ]; then
    err "没有可回滚的记录（$ZUI_JIN_CHENG_GONG 不存在）。"
    exit 1
  fi
  HUI_GUN="$(cat "$ZUI_JIN_CHENG_GONG")"
  log "回滚到上次成功版本：$HUI_GUN"
  warn "注意：数据库迁移不会自动回滚，若新版本已执行迁移，请人工核对。"
  git reset --hard "$HUI_GUN"

  if gou_jian_bing_qi_dong "$HUI_GUN"; then
    exit 0
  fi
  err "回滚后健康检查仍失败，请人工介入。"
  exit 1
fi

# ---------- 正常部署 ----------
QIAN_COMMIT="$(git rev-parse HEAD)"
log "当前版本：$QIAN_COMMIT"

log "拉取 origin/$BRANCH"
git fetch origin "$BRANCH"
git reset --hard "origin/$BRANCH"
XIN_COMMIT="$(git rev-parse HEAD)"
log "目标版本：$XIN_COMMIT"

if [ "$QIAN_COMMIT" = "$XIN_COMMIT" ]; then
  log "代码无变化，仍执行一次依赖/迁移/构建以确保一致。"
fi

if gou_jian_bing_qi_dong "$XIN_COMMIT"; then
  log "版本变更：$QIAN_COMMIT → $XIN_COMMIT"
  exit 0
fi

err "部署失败。回滚命令："
err "  cd $APP_DIR && bash scripts/deploy.sh --rollback"
exit 1
