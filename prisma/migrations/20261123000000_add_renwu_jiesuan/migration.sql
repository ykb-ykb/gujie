-- 天道敕令方案一：接令/提交/确认/放弃 + 7 天自动结算
-- 仅新增可空列，不回填、不改写既有行；jieQuZhe 复用存接取者道号。

ALTER TABLE "fa_bu_ren_wu"
  ADD COLUMN IF NOT EXISTS "faBuZheDaoHao" TEXT,
  ADD COLUMN IF NOT EXISTS "tiJiaoShiJian" TIMESTAMP(3),
  ADD COLUMN IF NOT EXISTS "shenHeJieZhi" TIMESTAMP(3),
  ADD COLUMN IF NOT EXISTS "wanChengShiJian" TIMESTAMP(3);
