# 开发待办（当前阶段）

> 生成依据：`参考站数据/` 里的 75 轮对话规格 + 根目录 17 份审计报告 + 对 `src/` 的源码核对。
> 状态随时更新；完成一项删一项或标 ✅。

---

## 已完成（第二轮 · 公开资料库与 SEO）

- [x] **登录守卫开放资料库**：`/wan-gu-tu-lu`（含详情/分类）、`/tian-di-mi-jing`、`/sha-zhao`、`/zun-zhe-lu`、`/wu-yu`、`/shi-li` 未登录可看；游戏内页仍需登录
- [x] **图录首屏 SSR**：移除 `ssr: false`，192 张卡片以真实 `<a href>` 进入首屏 HTML
- [x] **卡片可抓取**：`div + onClick` 改为 `next/link`，补 `aria-label`
- [x] **转数聚合页**：`/wan-gu-tu-lu/zhuan-shu/[1-9]` 静态生成 9 页
- [x] **流派聚合页**：`/wan-gu-tu-lu/liu-pai/[slug]` 拼音 slug，静态生成 37 页
- [x] **分类总览页**：`/wan-gu-tu-lu/fen-lei`
- [x] **sitemap.xml**：248 条公开 URL；**robots.txt**：公开放行、内页禁止、声明 sitemap
- [x] **metadataBase / canonical / OpenGraph / JSON-LD**：站点级 + 图录 + 详情 + 分类
- [x] **内链三角**：列表 → 详情、详情 → 转数/流派/同类、分类 → 彼此
- [x] **公开资料页独立 metadata**：秘境/杀招/尊者/五域/势力/关于
- [x] **顺手修复**：两处黑客绿徽章改暗金；详情页 React 19 `setState` effect lint 错误；未使用变量
- [x] 验证：`tsc` 0 错误、改动文件 ESLint 0 告警、`next build` 成功（108 静态页）、sitemap 248 条 URL 逐条 200、路由 curl 冒烟通过
- [x] 决策记录：`NEXT_ROUND_DECISION.md`
- [ ] 已知限制：`cacheComponents` 禁止 `dynamicParams=false`，不存在的分类/蛊虫 URL 返回 200 错误壳（已加 `noindex`）；要真 404 需关 PPR 或反代层白名单

---

## 第三轮 · 公开资料详情页（已完成 2026-11-25）

### 本轮范围

- [x] 秘境详情 `/tian-di-mi-jing/[id]`：19 条，服务端组件 + metadata/canonical/JSON-LD
- [x] 杀招详情 `/sha-zhao/[id]`：30 条，蛊虫→图鉴、流派→分类页内链
- [x] 尊者详情 `/zun-zhe-lu/[id]`：10 条，九转仙蛊→图鉴（仅同名九转才出链接）
- [x] 三个列表页卡片改真实 `<a href>`，保留筛选/搜索/动效
- [x] sitemap 增补 59 条详情 URL，全站 1114 条
- [x] 缺字段降级：`shaZhao.miaoShu` 缺失不展示；秘境无主显示「无主」；推导文案标「游戏化补全」

### 已登记、暂不开工（按优先级）

- [ ] **社区闭环**：配方共创（玩家提交 → 他人复现/投票 → 达阈值标「社区已验证」）；需接口、审核与反滥用，单独排期
- [ ] **真 404**：关闭 PPR 或在反代层做 URL 白名单；现状为 200 错误壳 + `noindex`
- [ ] **站内支付恢复**：需合规商户通道，当前 `SHI_SHE_ZHI_FU_KAI_QI = false` 保持关闭
- [ ] **地灵对话接真实大模型**：现为 `src/lib/diLingAI.ts` 确定性规则引擎
- [ ] **公开页继续深挖**：势力关系网、章节志 ↔ 图鉴互链、搜索分页与空结果引导
- [x] **IndexNow（Bing/Yandex 等）**：2026-11-25 已推送全站 1114 条 URL，HTTP 200；密钥文件 `public/c8f6530172bea94d.txt`
- [x] **正式域名**：`NEXT_PUBLIC_SITE_URL` 已指向 `https://gujie.online`，canonical 已抽查正确
- [x] **百度站点验证**：2026-11-26 已上线 `<meta name="baidu-site-verification" content="codeva-bS3L3t6SUn">`
- [ ] **百度 sitemap 提交**：在百度站长平台点「验证」通过后，于「普通收录 → sitemap」提交 `https://gujie.online/sitemap.xml`
- [ ] **Google Search Console**：校园网打不开，待换网络后用「HTML 标记」验证并提交 sitemap

---

## 已完成（上一轮）

- [x] `tsconfig.json` 把 `参考站数据/` 排除出类型检查（此前 `tsc --noEmit` 因导出的代码块报 8 个语法错误）
- [x] `.gitignore` 排除 `参考站数据/`，避免 23 MB 对话数据进仓库
- [x] **站名改为「蛊界」**：metadata、登录页主标题、副标题 `GU JIE PROTOCOL`、关于页、README
- [x] **注册测两次资质**：加互斥锁 + 骨相只测一次（原「重测骨相」按钮可无限刷新资质，违反「天赋由天定」）
- [x] **真元 / 仙元按境界切换**：新增 `src/constants/zhenYuan.ts`；六转以下真元、六转以上仙元，上限按转数翻倍 × 资质系数；仙籍／神识中枢／突破页三处原本写死的假百分比（65/72）全部换成真实数值
- [x] **时间流速**：新增 `src/lib/shiJieShiJian.ts` + `ShiJieShiJianZhuShou`，现实 1 天 = 蛊界 1 年，逐整年扣寿元；仙籍页显示「蛊界历 X 年」
- [x] **支付环境变量**：新增 `src/lib/zhiFuPeiZhi.ts` 兼容新旧两套命名；`create`/`notify` 全部改走它；README、DEPLOYMENT_READY、.env.example 三处文档统一
- [x] **天庭功勋闭环**：页面改读 store（不再写死 680）；兑换真实扣减 + 记录 + 提示；功勋随存档持久化；完成天道敕令可获功勋（杂役 10 / 悬赏 50 / 杀局 200）
- [x] **登录守卫**：新增 `DengLuShouWei`，未登录访问内页打回登录页（公开：`/`、`/register`、`/payment/success`、`/guan-yu`）
- [x] **春秋蝉**：宝黄天「七转仙蛊·春秋蝉」→ 六转，与图鉴一致
- [x] **宝黄天关联图鉴**：`BaoHuangTianItem` 新增 `guChongId`，7 个蛊虫类商品已挂上图鉴 ID，不再靠名称模糊匹配
- [x] **突破道痕**：改走 `zengJiaDaoHen`，恢复互斥与爆体检测
- [x] **辅修上限**：`FU_XIU_SHANG_XIAN = 3`
- [x] **百年木魅**：描述改写，不再与「寿蛊不可合炼」冲突
- [x] 构建验证：`next build` 通过，37 路由 0 错误；`tsc --noEmit` 0 错误

---

## 待办

### P1

- [x] 论坛帖子 / 传讯私信已落库（`/api/lun-dao`、`/api/chuan-xun`；无库时本地降级）
- [x] 势力专属任务池：已为 26 个可结缘势力各生成 1 道专属外务，接取/完成双重复核
- [x] 任务提交即完成，缺「待审核」态（已实现：提交→待审核→发布者确认/驳回、事务行锁+自动结算俱全，2026-11-27 复核确认）
- [x] 仙蛊持有追踪：`/api/xian-gu/chi-you` 全服登记 + 唯一性校验

### P2

- [ ] 天灵 / 各福地地灵数据缺失；38 流派建议文案已补全（2026-11-28，diLingAI LIU_PAI_JIAN_YI 4→38，含覆盖一致性测试）
- [ ] 五域资源未联动掉落与任务池；界壁系数只用于 UI，未进仙元消耗
- [ ] 十绝体走火入魔不自动触发；杀招无释放校验；空窍无容量上限
- [ ] 192 条蛊虫里约 185 条描述是纯功能描述，缺原著考据
- [ ] 寿元归零后的死亡/转世处理（现在只是数字归零，没有后果）

### 结构性

- [x] **B 类：接 Prisma 后端（阶段一：账号与存档上云）**
  - Prisma 7 + PostgreSQL，driver adapter（`@prisma/adapter-pg`）模式
  - 新增 `YongHu` 模型（道号唯一 + scrypt 密码哈希 + JSON 存档 + 功勋）
  - 接口：`POST /api/auth/register|login|logout`、`GET /api/auth/me`、`GET|PUT /api/cun-dang`
  - 前端：`authStore` 改双模式（server 优先，503/网络失败回落 localStorage），`CunDangTongBu` 1.5s 防抖上传
  - 端到端验证 8/8 通过（含中文道号、重复注册 409、错误密钥 401、存档读写、登出）
  - 未配 `DATABASE_URL` 时全站照常可用，只是回到单机存档
- [ ] **B 类阶段二（进行中）**：论坛帖、传讯私信、宝黄天交易、天道敕令搬上服务端（需要规范化表结构，不再用 JSON 存档）
  - [x] 论坛 `/api/lun-dao`、传讯 `/api/chuan-xun`、拍卖 `/api/auction/*`、颁布任务 `/api/ren-wu` 已有服务端接口
  - [x] 仍需逐项复核无库降级路径、旧 JSON 存档字段与规范化表结构的一致性（2026-11-27 审计通过：论道/传讯/宝黄天/敕令/登录存档 9 条路径均 503→本地回落；XiuShi 已不含论坛/私信/敕令字段）
  - [x] 无库模式可选优化：宝黄天 local 模式停 20s 空转轮询；传讯页注明本地私信仅本次会话有效（2026-11-28）
- [ ] 地灵对话接真实大模型（现在是 `src/lib/diLingAI.ts` 的确定性规则引擎）

---

## 第二轮改动涉及的文件

新增：`src/lib/siteUrl.ts`、`src/constants/wanGuFenLei.ts`、`src/components/GuChongLianJieKa.tsx`、
`src/components/GuChongSuoYin.tsx`、`src/app/sitemap.ts`、`src/app/robots.ts`、
`src/app/wan-gu-tu-lu/zhuan-shu/[zhuanShu]/page.tsx`、`src/app/wan-gu-tu-lu/liu-pai/[liuPai]/page.tsx`、
`src/app/wan-gu-tu-lu/fen-lei/page.tsx`、`src/app/{tian-di-mi-jing,sha-zhao,zun-zhe-lu,wu-yu,shi-li,guan-yu}/layout.tsx`、
`NEXT_ROUND_DECISION.md`

修改：`src/app/layout.tsx`、`src/app/wan-gu-tu-lu/page.tsx`、`src/app/wan-gu-tu-lu/WanGuTuLuClient.tsx`、
`src/app/wan-gu-tu-lu/[guChongId]/page.tsx`、`src/app/wan-gu-tu-lu/[guChongId]/GuChongDetailClient.tsx`、
`src/components/DengLuShouWei.tsx`、`next.config.ts`、`.env.example`

---

## 上一轮改动涉及的文件

新增：`src/constants/zhenYuan.ts`、`src/lib/shiJieShiJian.ts`、`src/lib/zhiFuPeiZhi.ts`、
`src/components/ShiJieShiJianZhuShou.tsx`、`src/components/DengLuShouWei.tsx`

修改：`layout.tsx`、`page.tsx`（登录）、`guan-yu/page.tsx`、`register/page.tsx`、`xian-ji/page.tsx`、
`shen-shi-zhong-shu/page.tsx`、`jing-jie-tu-po/JingJieTuPoClient.tsx`、`tian-ting-gong-xun/page.tsx`、
`api/payment/create|notify/route.ts`、`store/useXiuShiStore.ts`、`store/authStore.ts`、
`lib/userStorage.ts`、`types/xiuShi.ts`、`types/baoHuangTian.ts`、
`data/mock/baoHuangTianData.ts`、`data/mock/guChongData.ts`、`README.md`、`DEPLOYMENT_READY.md`、
`tsconfig.json`、`.gitignore`

---

## P0 · 线上会直接坏掉的

### 1. 支付环境变量文档与代码不一致
- 代码读的是 `PAYMENT_API_URL / PAYMENT_PID / PAYMENT_MD5_KEY`（`src/app/api/payment/create/route.ts:70-77`）
- `DEPLOYMENT_READY.md` 却让人配 `PAYMENT_GATEWAY / PAYMENT_MERCHANT_ID / PAYMENT_API_KEY`
- 后果：照文档配环境变量 → 接口 503「支付网关未配置」
- 修法：代码兼容两套命名（`A ?? B`），文档与 `.env.example` 统一到 `.env.example` 的 5 个键

---

## P1 · 功能断头 / 逻辑漏洞

### 2. 天庭功勋整套是死的
- `src/app/tian-ting-gong-xun/page.tsx:590` 写死 `const gongXunZhi = 680`
- 同文件 `:423` 的 `handleQueRenDuiHuan` 是 `// TODO: 实际兑换逻辑`，点确认什么都不发生
- 而 store 里明明有 `gongXunZhi / gongXunDengJi / updateGongXun`（`useXiuShiStore.ts:123-129`, `:530-543`），但没人用
- 且 `gongXunZhi` 挂在 store 根部，不在 `xiuShi` 里 → 刷新即归零（回写只存 `xiuShi`）
- 修法：功勋并入 `xiuShi`（随存档持久化）；页面读 store；兑换真正扣减 + 写记录 + 提示

### 3. 除登录/注册/出生地外，没有任何路由守卫
- 全项目只有 3 个文件引用 `useAuthStore`；其它 28 个页面未登录也能直接进
- 后果：直接访问 `/xian-ji` 看到的是一份默认修士数据，刷新后与真实账号脱节
- 修法：统一 `AuthGate`（公开路径：`/`、`/register`、`/payment/success`、`/guan-yu`），其余未登录重定向

### 4. 春秋蝉转数自相矛盾
- 图鉴：`guChongData.ts` → `zhuanShu: 6`
- 宝黄天：`baoHuangTianData.ts` → `"七转仙蛊·春秋蝉"`（`bht-012`）
- 修法：统一为原著六转（红莲魔尊所创），宝黄天商品名改回六转

### 5. 宝黄天商品与图鉴是两套 ID
- `bht-001…` 与图鉴 `chun-qiu-chan` 毫无关联，仙蛊唯一性只能靠名称模糊匹配
- 修法：`BaoHuangTianShangPin` 增加 `guChongId`，有蛊虫商品的强制引用图鉴 ID

### 6. 突破得道痕绕过了爆体检测
- `JingJieTuPoClient.tsx:2748 / :2876` 直接 `updateXiuShi({ daoHenLieBiao })` 写道痕
- 而 `zengJiaDaoHen` 里才有判体/爆体/互斥逻辑
- 修法：改为走 `zengJiaDaoHen`

### 7. 辅修没有数量上限
- `tianJiaFuXiuLiuPai` 不校验数量，可以全流派精通
- 修法：上限 3（主修 1 + 辅修 3 的上限需与设定确认）

### 8. 「百年木魅」描述与寿蛊铁律冲突
- `guChongData.ts:1499` 写「由木魅蛊与百年寿蛊合炼而成」，而寿蛊是天地生成、不可合炼
- 修法：改写描述

### 9. 论坛 / 传讯不持久化
- `lun-dao`、`chuan-xun` 全用组件内 `useState`，切页或刷新即丢
- 修法：帖子与私信进 store 并随存档持久化

---

## P2 · 内容与体验

- 势力专属任务池只有字段（`zhuanShuRenWuBiao`），无数据、无筛选、无 UI
- 任务提交即完成，缺「待审核」态
- 天灵 / 各福地地灵数据缺失；38 个流派里只有 4 个有建议文案
- 五域资源未联动掉落与任务池；界壁系数只用于 UI，未进仙元消耗
- 十绝体走火入魔不自动触发；杀招无释放校验；空窍无容量上限
- 192 条蛊虫里约 185 条描述是纯功能描述，缺原著考据

---

## 结构性选择（需要拍板）

1. **继续单机 mock**：一切存 localStorage，一个人玩，改动小
2. **上真实后端**：`prisma/schema.prisma` 里 24 个 model 已经写好，但 `@prisma/client` 根本没装、代码零引用。接上之后注册登录、论坛、交易才有多人意义
3. **接真实大模型**：地灵目前是纯规则引擎（`src/lib/diLingAI.ts`，确定性判定，不调任何模型）
