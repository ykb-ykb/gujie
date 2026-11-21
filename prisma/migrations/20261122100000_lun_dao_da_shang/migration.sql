-- 论道打赏：帖文累计打赏额 + 打赏流水

ALTER TABLE "lun_dao_tie" ADD COLUMN "daShangZongE" INTEGER NOT NULL DEFAULT 0;

CREATE TABLE "lun_dao_da_shang" (
    "id" TEXT NOT NULL,
    "tieId" TEXT NOT NULL,
    "daoHao" TEXT NOT NULL,
    "jinE" INTEGER NOT NULL,
    "chuangJianShiJian" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "lun_dao_da_shang_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "lun_dao_da_shang_tieId_chuangJianShiJian_idx" ON "lun_dao_da_shang"("tieId", "chuangJianShiJian");
CREATE INDEX "lun_dao_da_shang_daoHao_idx" ON "lun_dao_da_shang"("daoHao");
