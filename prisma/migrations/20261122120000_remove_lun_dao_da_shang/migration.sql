-- 移除论道元石打赏：香火供奉为纯现实货币施舍，不消耗游戏货币、不影响游戏平衡

DROP TABLE IF EXISTS "lun_dao_da_shang";

ALTER TABLE "lun_dao_tie" DROP COLUMN IF EXISTS "daShangZongE";
