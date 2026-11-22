<#
.SYNOPSIS
  蛊界online · 本地一键部署到 VPS

.DESCRIPTION
  推送本地 main 到 Gitee，再通过 SSH 在服务器执行 scripts/deploy.sh。
  服务器侧负责：拉取代码 → 安装依赖 → prisma migrate deploy → 构建 → pm2 重启 → 健康检查。

.PARAMETER Server
  SSH 目标，形如 ubuntu@1.2.3.4。默认读环境变量 GUJIE_SERVER。

.PARAMETER Branch
  要部署的分支，默认 main。

.PARAMETER Rollback
  回滚到服务器上上次部署成功的提交。

.PARAMETER SkipPush
  跳过本地推送，直接部署服务器当前 origin 分支。

.EXAMPLE
  .\scripts\deploy.ps1 -Server ubuntu@124.220.68.222

.EXAMPLE
  $env:GUJIE_SERVER='ubuntu@124.220.68.222'; .\scripts\deploy.ps1

.EXAMPLE
  .\scripts\deploy.ps1 -Rollback
#>
[CmdletBinding()]
param(
  [string]$Server = $env:GUJIE_SERVER,
  [string]$Branch = "main",
  [switch]$Rollback,
  [switch]$SkipPush
)

$ErrorActionPreference = "Stop"
$AppDir = "/opt/gujie"
$Pm2Name = "gujie"

function Write-Step { param([string]$Msg) Write-Host "[deploy] $Msg" -ForegroundColor Cyan }
function Write-Fail { param([string]$Msg) Write-Host "[deploy] $Msg" -ForegroundColor Red }

if (-not $Server) {
  Write-Fail "未指定服务器。用 -Server ubuntu@IP，或设置 `$env:GUJIE_SERVER。"
  exit 1
}

# ---------- 本地推送 ----------
if (-not $Rollback -and -not $SkipPush) {
  Write-Step "检查工作区状态"
  $dirty = git status --porcelain
  if ($dirty) {
    Write-Host $dirty
    Write-Fail "工作区有未提交改动，请先提交（本脚本不做自动提交）。"
    exit 1
  }

  Write-Step "推送 $Branch 到 origin"
  git push origin $Branch
  if ($LASTEXITCODE -ne 0) { Write-Fail "推送失败。"; exit 1 }
}

# ---------- 远端执行 ----------
if ($Rollback) {
  Write-Step "在 $Server 执行回滚"
  $remote = "cd $AppDir && bash scripts/deploy.sh --rollback"
} else {
  Write-Step "在 $Server 执行部署（分支 $Branch）"
  # 先同步到目标分支，确保服务器上已有 scripts/deploy.sh（首次部署也能用）
  $remote = "cd $AppDir && git fetch origin $Branch && git reset --hard origin/$Branch && BRANCH=$Branch bash scripts/deploy.sh"
}

ssh $Server $remote
if ($LASTEXITCODE -ne 0) {
  Write-Fail "远端部署失败，详见上方输出。"
  exit $LASTEXITCODE
}

Write-Step "部署完成。"
Write-Host ""
Write-Host "查看日志：ssh $Server 'pm2 logs $Pm2Name --lines 50'" -ForegroundColor DarkGray
Write-Host "查看状态：ssh $Server 'pm2 status'" -ForegroundColor DarkGray
