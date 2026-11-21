-- 仙网论道（帖子/回复）与传讯（私信）

CREATE TABLE "lun_dao_tie" (
    "id" TEXT NOT NULL,
    "daoHao" TEXT NOT NULL,
    "biaoTi" TEXT NOT NULL,
    "neiRong" TEXT NOT NULL,
    "fenQu" TEXT NOT NULL DEFAULT '杂谈',
    "dianZanShu" INTEGER NOT NULL DEFAULT 0,
    "huiFuShu" INTEGER NOT NULL DEFAULT 0,
    "chuangJianShiJian" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "zuiHouHuiFuShiJian" TIMESTAMP(3),

    CONSTRAINT "lun_dao_tie_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "lun_dao_tie_fenQu_chuangJianShiJian_idx" ON "lun_dao_tie"("fenQu", "chuangJianShiJian");
CREATE INDEX "lun_dao_tie_daoHao_idx" ON "lun_dao_tie"("daoHao");

CREATE TABLE "lun_dao_hui_fu" (
    "id" TEXT NOT NULL,
    "tieId" TEXT NOT NULL,
    "daoHao" TEXT NOT NULL,
    "neiRong" TEXT NOT NULL,
    "chuangJianShiJian" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "lun_dao_hui_fu_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "lun_dao_hui_fu_tieId_chuangJianShiJian_idx" ON "lun_dao_hui_fu"("tieId", "chuangJianShiJian");

CREATE TABLE "chuan_xun_xiao_xi" (
    "id" TEXT NOT NULL,
    "faSongZhe" TEXT NOT NULL,
    "jieShouZhe" TEXT NOT NULL,
    "neiRong" TEXT NOT NULL,
    "yiDu" BOOLEAN NOT NULL DEFAULT false,
    "chuangJianShiJian" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "chuan_xun_xiao_xi_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "chuan_xun_xiao_xi_jieShouZhe_chuangJianShiJian_idx" ON "chuan_xun_xiao_xi"("jieShouZhe", "chuangJianShiJian");
CREATE INDEX "chuan_xun_xiao_xi_faSongZhe_idx" ON "chuan_xun_xiao_xi"("faSongZhe");
