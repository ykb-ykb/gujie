// Prisma 7 配置
// v7 起连接串不再写在 schema.prisma 里，改由这里提供；
// 运行时的 PrismaClient 则需要显式传入 adapter（见 src/lib/db.ts）。
import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url: process.env["DATABASE_URL"],
  },
});
