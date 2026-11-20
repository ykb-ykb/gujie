-- 支付订单补充供奉者道号：回调结算时据此把香火愿力加进用户存档
-- 前置：20261120120000_bao_huang_tian_auction

ALTER TABLE "real_world_payment" ADD COLUMN "daoHao" TEXT;
