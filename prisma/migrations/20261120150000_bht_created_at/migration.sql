-- 宝黄天拍品表补齐 createdAt 与列默认值（对齐 schema）
-- 前置：20261120120000_bao_huang_tian_auction

DROP INDEX IF EXISTS "bao_huang_tian_shang_pin_daoJiShi_idx";

ALTER TABLE "bao_huang_tian_shang_pin"
    ADD COLUMN "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    ALTER COLUMN "dangQianZuiGaoChuJia" SET DEFAULT 0,
    ALTER COLUMN "chuJiaZheDaiHao" SET DEFAULT '',
    ALTER COLUMN "daoJiShi" SET DEFAULT 86400,
    ALTER COLUMN "jieShuShiJian" DROP DEFAULT;
