-- 给 yong_hu 增加存档版本号，用于 PUT /api/cun-dang 的乐观并发控制：
-- 客户端写入时携带所持 banBen，服务端仅在版本匹配时更新并自增，
-- 不匹配则返回 409 + 最新存档，由玩家选择载入云端或以本机覆盖。
ALTER TABLE "yong_hu" ADD COLUMN "banBen" INTEGER NOT NULL DEFAULT 0;
