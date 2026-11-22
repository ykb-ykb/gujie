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
