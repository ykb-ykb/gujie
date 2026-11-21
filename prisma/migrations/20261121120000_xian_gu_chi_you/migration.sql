-- 仙蛊全服唯一持有登记
-- guChongId 作为主键，一只仙蛊全服只能有一行，并发认领由主键冲突裁决。

CREATE TABLE "xian_gu_chi_you" (
    "guChongId" TEXT NOT NULL,
    "daoHao" TEXT NOT NULL,
    "huoDeShiJian" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "xian_gu_chi_you_pkey" PRIMARY KEY ("guChongId")
);

CREATE INDEX "xian_gu_chi_you_daoHao_idx" ON "xian_gu_chi_you"("daoHao");
