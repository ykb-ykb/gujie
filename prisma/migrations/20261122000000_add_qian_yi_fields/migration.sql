-- 本机离线账号自动上云：来源标记、迁入时间、迁移幂等键
-- 只新增可空列，不回填旧行；旧数据 laiYuan/qianYiShiJian/qianYiId 保持 NULL
ALTER TABLE "yong_hu"
  ADD COLUMN IF NOT EXISTS "laiYuan" TEXT,
  ADD COLUMN IF NOT EXISTS "qianYiShiJian" TIMESTAMP(3),
  ADD COLUMN IF NOT EXISTS "qianYiId" TEXT;

CREATE UNIQUE INDEX IF NOT EXISTS "yong_hu_qianYiId_key" ON "yong_hu"("qianYiId");
