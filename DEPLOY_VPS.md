# 蛊真人 · VPS 部署手册（方案B · 完整版）

目标机器：4核 / 4GB / 40GB SSD / 3Mbps 带宽 Linux 云服务器（到期 2027-10-16）。
架构：`npm start` 长驻 Next.js 服务 + 本机 PostgreSQL + pm2 守护 + nginx 反代。

---

## 一、安装基础依赖（首次部署）

```bash
# Node.js 20+（Next.js 16 要求）
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

# PostgreSQL
sudo apt-get update && sudo apt-get install -y postgresql postgresql-contrib

# pm2 进程守护
sudo npm install -g pm2

# nginx 反向代理（可选但推荐）
sudo apt-get install -y nginx
```

## 二、建库

```bash
sudo -u postgres psql <<'SQL'
CREATE DATABASE gujie ENCODING 'UTF8';
CREATE USER gujie_user WITH PASSWORD '换成强密码';
GRANT ALL PRIVILEGES ON DATABASE gujie TO gujie_user;
SQL
```

连接串（写进 .env 的 DATABASE_URL）：

```
postgresql://gujie_user:换成强密码@127.0.0.1:5432/gujie
```

## 三、拉代码 + 配环境变量

```bash
cd /opt
git clone <你的 Gitee 仓库地址> gu-jie && cd gu-jie

cp .env.example .env
nano .env
```

.env 必填项：

| 变量 | 说明 |
| --- | --- |
| `DATABASE_URL` | 上面的 PostgreSQL 连接串（**留空 = 本地存档模式，多人不可见**） |
| `SESSION_SECRET` | `openssl rand -base64 32` 生成；换了会导致所有旧登录态失效 |
| `PAYMENT_API_URL` / `PAYMENT_PID` / `PAYMENT_MD5_KEY` / `PAYMENT_NOTIFY_URL` / `PAYMENT_RETURN_URL` | 易支付接口，不接入供奉系统可留空 |

## 四、安装依赖 + 迁移 + 构建

```bash
npm install
npx prisma migrate deploy   # 应用全部迁移（含宝黄天状态机、供奉、任务表）
npm run build
```

## 五、pm2 启动与守护

```bash
pm2 start npm --name gu-jie -- start
pm2 save
pm2 startup   # 按提示执行输出的 sudo 命令，开机自启
```

常用命令：`pm2 logs gu-jie` 看日志；`pm2 restart gu-jie` 重启；`pm2 monit` 监控。

## 六、nginx 反代（可选，配了才能走 80/443 与 https）

```nginx
server {
    listen 80;
    server_name 你的域名或公网IP;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-Proto $scheme;   # 会话 cookie 的 Secure 判定依赖此头
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

```bash
sudo nginx -t && sudo systemctl reload nginx
```

> 注意：`x-forwarded-proto` 必须正确传递——登录 cookie 在 https 下才带 Secure 标记，
> 会话机制（huiHua.ts）以实际请求协议为准。若用 EdgeOne/CDN 套壳同理。

## 七、更新发布（后续版本）

```bash
cd /opt/gu-jie
git pull
npm install
npx prisma migrate deploy
npm run build
pm2 restart gu-jie
```

## 八、验证清单

1. `curl http://127.0.0.1:3000/api/auth/me` → 返回 JSON（非 5xx）
2. 注册账号 → 另一台设备登录同道号 → 数据互通（存档上云）
3. 宝黄天出价 → 另一账号确认看不到道号，只见匿名代号；结拍后背包收到材料
4. 供奉支付回调 → 愿力到账、供奉记录入库（`SELECT * FROM xiang_huo_gong_feng ORDER BY created_at DESC LIMIT 5;`）
5. 颁布任务 → 托管扣费生效，敕令台列表可见

## 九、资源水位参考（4核/4GB）

- Next.js 常驻 ~250MB + PostgreSQL ~350MB，内存余量充足，无需调参
- 3Mbps 带宽瓶颈在静态资源首屏；构建已做代码分割与骨架屏，首载约 1-2s
- 如后续加压力：`pm2 start npm --name gu-jie -- -i 2` 起 2 实例（cluster 模式，4核可承受）

---

## 十、本次实际部署记录（2026-11-21 · 124.220.68.222）

线上实况与本手册前文的差异，后续维护以本节为准。

| 项目 | 实际值 |
| --- | --- |
| 系统 | Ubuntu 24.04.4 LTS，4核 / 3.7GB / 40G（已加 2G swap 防构建 OOM） |
| Node | v22.23.3（镜像自带，满足 Next 16 要求） |
| PostgreSQL | 16.15，库 `gujie`，用户 `gujie_user`，仅监听 127.0.0.1 |
| 代码目录 | `/opt/gujie`（注意：不是 `/opt/gu-jie`） |
| 进程名 | `pm2` 中为 `gujie` |
| 反代 | 镜像预装 **Caddy** 占用 80 端口，已改用 Caddy 而非 nginx |
| 环境变量 | `/opt/gujie/.env`（权限 600，含随机 SESSION_SECRET） |
| 开机自启 | `pm2-ubuntu.service` 已 enabled；PM2 在运行时手动 start 会报 protocol 失败属正常，重启后自动恢复 |

### Caddyfile（/etc/caddy/Caddyfile）

```caddy
:80 {
	encode zstd gzip
	reverse_proxy 127.0.0.1:3000 {
		header_up X-Real-IP {remote_host}
	}
}
```

原始配置已备份为 `/etc/caddy/Caddyfile.bak.*`。改完执行 `sudo systemctl reload caddy`。

### 后续更新命令（当前线上）

```bash
cd /opt/gujie
git fetch origin && git reset --hard origin/main
npm ci --no-audit --no-fund
npx prisma migrate deploy
npm run build
pm2 restart gujie --update-env
```

### 数据库连接串存放位置

`/home/ubuntu/.gujie-db-url`（权限 600），冒烟测试可直接：

```bash
psql "$(cat /home/ubuntu/.gujie-db-url)" -c '\dt'
```

### 排障备忘

- `P2022 ColumnNotFound`：schema 有新字段但迁移里漏了列。用
  `npx prisma migrate diff --from-config-datasource --to-schema prisma/schema.prisma --script`
  生成漂移 SQL，补一个迁移再 `migrate deploy`。
- 时间相关测试：`jieShuShiJian` 是 `timestamp(3)` 无时区，Prisma 按 UTC 写入。
  手工改过期时间必须写 `(now() AT TIME ZONE 'UTC')`，否则会差 8 小时。
