# 审计报告修复规范 (AUDIT_FIX_SPEC)

## 核实结论

经逐条核实，审计报告中约 40% 为快照简化导致的误报。以下为**确认存在**的问题及修复方案。

---

## P0 · 致命漏洞

### P0-1: useXiuShiStore 无持久化 → 刷新回档
**现状**：`useXiuShiStore` 是裸 `create()`，无 `persist`。`authStore` 只在注册/登录瞬间把 `xiuShiData` 写入 users 表，之后任何修为/货币变动都不回写。刷新后 `dengLu` 拉回的是建号那天的数据。

**修复**：
1. 新建 `src/lib/userStorage.ts`，导出 `readAllUsers / writeAllUsers / readCurrentDaoHao / writeCurrentDaoHao`，消除 `authStore` 与 `useXiuShiStore` 间的循环依赖。
2. `authStore.ts` 改为从 `userStorage` 导入。
3. `useXiuShiStore.ts` 末尾添加 `subscribe`：每当 `xiuShi` 变化，按 `currentDaoHao` 回写到 users 表。

**涉及文件**：`src/lib/userStorage.ts`(新)、`src/store/authStore.ts`、`src/store/useXiuShiStore.ts`

### P0-2: 宝黄天出价不托管 → 一份钱押全场
**现状**：`baoHuangTianChuJia` 只校验余额够不够，不冻结资金；同一份元石可押 20 个拍品。

**修复**：
1. 新增 `baoHuangTianDongJieJiLu: Record<string, number>`（itemId → 冻结金额）。
2. `baoHuangTianChuJia`：出价 = 冻结，从可用余额扣除（可用余额 = 总额 − Σ冻结），记录冻结额。
3. `baoHuangTianChengJia`：从冻结额扣款，退还差额（若实际成交价 < 冻结额）。
4. `baoHuangTianChengJiao` 加幂等：成交后把 itemId 加入 `baoHuangTianYiGouMai`，重复调用直接返回。

**涉及文件**：`src/store/useXiuShiStore.ts`

### P0-3: NaN 穿透 + TOCTOU
**现状**：`consumeHuoBi` 的 `amount <= 0` 不拦 NaN；校验用 `get().xiuShi`，扣减用 `set((s) => ...)` 新快照（TOCTOU）。

**修复**：所有金额入口统一 `Number.isFinite(amount) && Number.isInteger(amount) && amount > 0`；校验与扣减放在同一个 `set` updater 内部，返回 `{ ok: boolean }`。

**涉及函数**：`consumeHuoBi`、`consumeXianYuan`、`addXianYuanShi`、`xiaoHaoYuanLi`、`faBuRenWu`(baoChouShuLiang)、`baoHuangTianChuJia`(chuJia)、`baoHuangTianChengJiao`(chengJiaoJia)

**涉及文件**：`src/store/useXiuShiStore.ts`

### P0-4: 突破扣费返回值丢弃 + 费用表缺 key
**现状**：`fanJingXiaoHao = {1:1,2:3,3:10,4:50}` 缺 key 5；`consumeHuoBi` 返回值不看，余额 0 也突破成功。

**修复**：
1. 凡境费用表补 key 5。
2. `XIAN_JING_TU_PO_XIAN_YUAN_SHI` 确认含 6/7/8（九转为尊者，不可突破）。
3. `consumeHuoBi` 返回 false 时，中止突破并提示。

**涉及文件**：`src/app/jing-jie-tu-po/page.tsx`

### P0-5: 支付接口服务端定价
**现状**：`userId`、`amount` 全从 body 拿。

**修复**（mock 架构下的务实方案）：
1. `create/route.ts`：金额必须匹配预设档位（1/6/18/66/200）或被 `jieDuanJinE` 钳制；`userId` 非空校验。
2. 回调 `notify/route.ts`：确认已做验签 + 幂等（已核实），补充 `pid`/`money` 与订单一致校验。

**涉及文件**：`src/app/api/payment/create/route.ts`、`src/app/api/payment/notify/route.ts`

---

## P1 · 逻辑漏洞

### P1-1: 匿名任务仍写 faBuZheId
**修复**：`faBuRenWu` 中 `niMing=true` 时 `faBuZheId` 置为空字符串或 "匿名修士"。

### P1-2: addCaiLiao/removeCaiLiao 忽略数量
**修复**：为 `beiBao` 物品增加 `shuLiang` 字段。`addCaiLiao` 叠加数量；`removeCaiLiao` 按数量扣减，归零时移除。

**涉及**：`src/types/materials.ts`（加 BeiBaoCaiLiao 类型）、`src/types/xiuShi.ts`（beiBao 改类型）、`src/store/useXiuShiStore.ts`

---

## P2 · 性能（低优先，先做 P0/P1）

### P2-1: Zustand 无选择器订阅
**修复**：各页面 `useXiuShiStore()` 改为精确选择器订阅。

**涉及**：`src/app/fa-bu-ren-wu/page.tsx`、`src/app/bao-huang-tian/page.tsx` 等

---

## 验证
1. `npm run build` 无错误。
2. 手动验证：登录 → 修改数据 → 刷新 → 数据仍在。
3. 手动验证：出价 10 元石 → 再出价另一拍品，余额应扣减冻结额。
4. 手动验证：余额 0 时点突破，应失败。
