<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## 用户数据红线

- **不准动用户的数据**：不得删除、覆盖、重置或批量改写玩家的存档、账号、仙籍、香火供奉、愿力、背包、蛊虫、势力、任务、公告等任何真实用户数据。
- 禁止执行会清空或重置用户数据的操作，包括但不限于：`DELETE`/`TRUNCATE`/`DROP` 生产表、重置 localStorage/IndexedDB、清库迁移、批量覆盖存档。
- 数据结构变更只允许新增可选字段，并保证旧存档缺字段时按空值兼容；不得借迁移之名重写既有数据。
- 测试与验证优先只读；需要登录时不得点击签到、消耗、领取、出售等会写入真实数据的操作。发现数据异常只排查、报告，不擅自修复或删除。

## 产品底层原则（用户拍板）

1. **遵循原著**：世界观、人物、术语、蛊虫、流派、境界、势力、事件以《蛊真人》原著为准；不以「游戏性」为由魔改原著核心设定。原著没有量化数值的机制，必须标注「游戏化补全」，不得编造章节引用或伪装成原著设定。
2. **用户体验**：每个新功能/数值改动先回答三件事——玩家 30 秒内做什么、得到什么反馈、为什么想做下一次；不允许只增加重复点击、等待或无反馈损耗；失败必须留下可见进度或明确的下一步；新系统必须接入现有成长/资源循环，不做孤立页面。
3. **冲突裁决**：原著与体验冲突时，保留原著骨架（世界观、设定边界、人物逻辑），用「游戏化补全」补玩法与反馈；既不拿「原著没有」当借口砍掉基础体验，也不拿「好玩」当借口扭曲原著内核。
4. **落地验证**：涉及玩法/数值/文案的改动，交付说明里必须写清「原著依据或游戏化补全」与「玩家动作→反馈→下一步」；UI 改动必须保证入口可发现、状态可读。
