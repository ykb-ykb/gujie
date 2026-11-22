-- 管理员：日活统计与账号封禁
ALTER TABLE "yong_hu"
  ADD COLUMN "zuiHouHuoYue" TIMESTAMP(3),
  ADD COLUMN "fengJin" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN "fengJinYuanYin" TEXT,
  ADD COLUMN "fengJinShiJian" TIMESTAMP(3);

CREATE TABLE "huo_yue_ri_zhi" (
  "id" TEXT NOT NULL,
  "daoHao" TEXT NOT NULL,
  "riQi" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "huo_yue_ri_zhi_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "huo_yue_ri_zhi_daoHao_riQi_key" ON "huo_yue_ri_zhi" ("daoHao", "riQi");
CREATE INDEX "huo_yue_ri_zhi_riQi_idx" ON "huo_yue_ri_zhi" ("riQi");
