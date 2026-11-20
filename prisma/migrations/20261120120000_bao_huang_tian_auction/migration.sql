-- 宝黄天服务端拍卖状态机：拍品状态字段 + 出价冻结账本
-- 前置：20261120101136_init

-- 1. 拍品表补充状态机字段
ALTER TABLE "bao_huang_tian_shang_pin" ADD COLUMN "qiPaiJia" DOUBLE PRECISION NOT NULL DEFAULT 0;
ALTER TABLE "bao_huang_tian_shang_pin" ADD COLUMN "laiYuanQuYu" TEXT NOT NULL DEFAULT '';
ALTER TABLE "bao_huang_tian_shang_pin" ADD COLUMN "liuPai" TEXT;
ALTER TABLE "bao_huang_tian_shang_pin" ADD COLUMN "shiFouXianGu" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "bao_huang_tian_shang_pin" ADD COLUMN "qingBaoKeXinDu" TEXT;
ALTER TABLE "bao_huang_tian_shang_pin" ADD COLUMN "sheJiGuXianDaiHao" TEXT;
ALTER TABLE "bao_huang_tian_shang_pin" ADD COLUMN "guChongId" TEXT;
ALTER TABLE "bao_huang_tian_shang_pin" ADD COLUMN "zhuangTai" TEXT NOT NULL DEFAULT 'OPEN';
ALTER TABLE "bao_huang_tian_shang_pin" ADD COLUMN "jieShuShiJian" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE "bao_huang_tian_shang_pin" ADD COLUMN "maiJiaBianHao" TEXT;
ALTER TABLE "bao_huang_tian_shang_pin" ADD COLUMN "shangJiaFei" DOUBLE PRECISION NOT NULL DEFAULT 0;

-- 2. 出价冻结账本
CREATE TABLE "bao_huang_tian_chu_jia" (
    "id" TEXT NOT NULL,
    "shangPinId" TEXT NOT NULL,
    "chuJiaZheBianHao" TEXT NOT NULL,
    "jinE" DOUBLE PRECISION NOT NULL,
    "huoBiLeiXing" TEXT NOT NULL,
    "zhuangTai" TEXT NOT NULL DEFAULT 'FROZEN',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "bao_huang_tian_chu_jia_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "bao_huang_tian_chu_jia_shangPinId_zhuangTai_idx" ON "bao_huang_tian_chu_jia"("shangPinId", "zhuangTai");
CREATE INDEX "bao_huang_tian_chu_jia_chuJiaZheBianHao_zhuangTai_idx" ON "bao_huang_tian_chu_jia"("chuJiaZheBianHao", "zhuangTai");
CREATE INDEX "bao_huang_tian_shang_pin_zhuangTai_idx" ON "bao_huang_tian_shang_pin"("zhuangTai");
CREATE INDEX "bao_huang_tian_shang_pin_jieShuShiJian_idx" ON "bao_huang_tian_shang_pin"("jieShuShiJian");

ALTER TABLE "bao_huang_tian_chu_jia" ADD CONSTRAINT "bao_huang_tian_chu_jia_shangPinId_fkey" FOREIGN KEY ("shangPinId") REFERENCES "bao_huang_tian_shang_pin"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
