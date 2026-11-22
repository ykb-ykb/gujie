-- 天道敕令：接令、提交审核、发布者确认与现实 7 天懒结算。
-- 仅新增可空列与普通索引；不回填、不更新、不删除任何既有数据。

ALTER TABLE "fa_bu_ren_wu"
  ADD COLUMN IF NOT EXISTS "dangQianJieQuZhe" TEXT,
  ADD COLUMN IF NOT EXISTS "jieQuShiJian" TIMESTAMP(3),
  ADD COLUMN IF NOT EXISTS "baoChouShuLiang" INTEGER,
  ADD COLUMN IF NOT EXISTS "huoBiLeiXing" TEXT,
  ADD COLUMN IF NOT EXISTS "tiJiaoShuoMing" TEXT,
  ADD COLUMN IF NOT EXISTS "faBuZheDaoHao" TEXT,
  ADD COLUMN IF NOT EXISTS "tiJiaoShiJian" TIMESTAMP(3),
  ADD COLUMN IF NOT EXISTS "shenHeJieZhi" TIMESTAMP(3),
  ADD COLUMN IF NOT EXISTS "wanChengShiJian" TIMESTAMP(3);

CREATE INDEX IF NOT EXISTS "fa_bu_ren_wu_dangQianJieQuZhe_idx"
  ON "fa_bu_ren_wu" ("dangQianJieQuZhe");

CREATE INDEX IF NOT EXISTS "fa_bu_ren_wu_shenHeJieZhi_idx"
  ON "fa_bu_ren_wu" ("shenHeJieZhi");
