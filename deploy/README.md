# 部署到云服务器

## 前置条件

- Ubuntu / Debian（apt 系）
- root 或可 sudo 的账号
- 一个 PostgreSQL 库（本机装、或用 Neon / Supabase 的免费库）
- 228 端口外网可访问（用 IP 直接访问时）

## 方式一：一键脚本（推荐）

```bash
# 把脚本传上去，或者直接服务器上 curl
scp deploy/server-setup.sh root@<服务器IP>:/root/
ssh root@<服务器IP> 'bash /root/server-setup.sh'
```

脚本会：装 Node 20 → 克隆 Gitee 仓库到 `/var/www/gujie` → `npm ci` → `prisma migrate deploy` → 构建 → 配 systemd 并启动。

可覆盖的变量：

| 变量 | 默认值 | 说明 |
|---|---|---|
| `APP_DIR` | `/var/www/gujie` | 代码目录 |
| `APP_PORT` | `3000` | 监听端口 |
| `REPO_URL` | `https://gitee.com/yuan-kangbo/gujie.git` | 仓库地址 |
| `NODE_MAJOR` | `20` | Node 大版本 |

```bash
APP_PORT=8080 APP_DIR=/opt/gujie bash server-setup.sh
```

## 方式二：手动

```bash
apt-get update && apt-get install -y curl git
curl -fsSL https://deb.nodesource.com/setup_20.x | bash - && apt-get install -y nodejs

git clone https://gitee.com/yuan-kangbo/gujie.git /var/www/gujie
cd /var/www/gujie

cat > .env.local <<'EOF'
DATABASE_URL=postgresql://user:pass@host:5432/gujie
SESSION_SECRET=<openssl rand -base64 32 的输出>
PAYMENT_API_URL=
PAYMENT_PID=
PAYMENT_MD5_KEY=
PAYMENT_NOTIFY_URL=https://你的域名/api/payment/notify
PAYMENT_RETURN_URL=https://你的域名/payment/success
EOF

npm ci
npx prisma migrate deploy
npm run build
npm start                      # 前台跑，确认没问题再交给 systemd
```

## nginx 反代（配域名时）

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host              $host;
        proxy_set_header X-Real-IP         $remote_addr;
        proxy_set_header X-Forwarded-For   $proxy_add_x_forwarded_for;
        # 关键：不传这个头，登录 cookie 的 Secure 判定会出错
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header Upgrade           $http_upgrade;
        proxy_set_header Connection        "upgrade";
    }
}
```

HTTPS 用 certbot：

```bash
apt-get install -y certbot python3-certbot-nginx
certbot --nginx -d your-domain.com
```

## 常见问题

| 现象 | 原因 | 处理 |
|---|---|---|
| 注册/登录返回 503 `NO_DB` | `.env.local` 里 `DATABASE_URL` 为空 | 填上后 `npx prisma migrate deploy` 再重启 |
| 登录成功但刷新又变未登录 | 反代没传 `X-Forwarded-Proto`，Secure cookie 被丢弃 | 按上面的 nginx 配置补上 |
| 构建时 `prisma generate` 失败 | 网络拉不到引擎 | `export PRISMA_ENGINES_MIRROR=https://registry.npmmirror.com/-/binary/prisma` |
| 页面能开但样式全乱 | 构建产物不完整 | 删掉 `.next` 重新 `npm run build` |

## 更新流程

```bash
cd /var/www/gujie
git pull
npm ci
npx prisma migrate deploy
npm run build
systemctl restart gujie
```
