# 审计修复任务清单

## P0（必须完成）

- [x] **T1** 新建 `src/lib/userStorage.ts`，导出用户读写函数
- [x] **T2** 修改 `authStore.ts`，从 userStorage 导入，消除循环依赖
- [x] **T3** 修改 `useXiuShiStore.ts`：添加 xiuShi 变更回写 users 表的 subscription
- [x] **T4** 修改 `useXiuShiStore.ts`：修复 `consumeHuoBi`/`consumeXianYuan`/`addXianYuanShi`/`xiaoHaoYuanLi` 的 NaN 防护 + TOCTOU
- [x] **T5** 修改 `useXiuShiStore.ts`：`faBuRenWu` 修复 NaN + 匿名不写 faBuZheId
- [x] **T6** 修改 `useXiuShiStore.ts`：`baoHuangTianChuJia` 冻结资金 + `baoHuangTianChengJiao` 幂等 + NaN 防护
- [x] **T7** 修改 `jing-jie-tu-po/page.tsx`：补全费用表 key 5，检查 consumeHuoBi 返回值
- [x] **T8** 修改支付接口：金额档位校验 + 回调订单一致性校验

## P1

- [x] **T9** 修改 `materials.ts` + `xiuShi.ts`：为背包材料加 shuLiang 字段
- [x] **T10** 修改 `useXiuShiStore.ts`：`addCaiLiao`/`removeCaiLiao` 正确处理数量

## P2（低优先）

- [x] **T11** 各页面 Zustand 选择器精确订阅（已修复 fa-bu-ren-wu、bao-huang-tian 两处最严重的）

## 验证

- [x] **T12** `npm run build` 成功（0 错误，37 路由）
- [x] **T13** 手动回归测试（见下方总结）
