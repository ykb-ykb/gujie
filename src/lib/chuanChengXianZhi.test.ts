import assert from "node:assert/strict";
import test from "node:test";
import { chuanChengList } from "@/data/mock";
import { TIAN_WAI_ZHI_MO_GAI_LV, shiFouTianWaiZhiMo } from "@/constants/shenFen";
import { getNengLiangShangXian } from "@/constants/zhenYuan";
import {
  chuanChengXianZhiTiShi,
  keJinRuChuanCheng,
} from "@/lib/chuanChengXianZhi";
import type { ZiZhiDengJi } from "@/types";

const DAO_TIAN = chuanChengList.find((item) => item.id === "dao-tian-zhen-chuan")!;

test("盗天真传存在，且限定天外之魔", () => {
  assert.ok(DAO_TIAN);
  assert.equal(DAO_TIAN.xianZhiShenFen, "天外之魔");
  assert.equal(DAO_TIAN.sheLiZhe, "盗天仙尊");
  assert.equal(DAO_TIAN.daoTu, "偷道");
});

test("天外之魔可入盗天真传，寻常蛊师不可入", () => {
  assert.equal(keJinRuChuanCheng(DAO_TIAN, { tianWaiZhiMo: true }), true);
  assert.equal(keJinRuChuanCheng(DAO_TIAN, { tianWaiZhiMo: false }), false);
  assert.equal(keJinRuChuanCheng(DAO_TIAN, {}), false);
  assert.match(chuanChengXianZhiTiShi(DAO_TIAN), /天外之魔/);
});

test("无身份限制的传承对所有人开放", () => {
  const wuXianZhi = chuanChengList.find((item) => !item.xianZhiShenFen)!;
  assert.equal(keJinRuChuanCheng(wuXianZhi, { tianWaiZhiMo: false }), true);
});

test("天外之魔觉醒概率判定", () => {
  assert.equal(TIAN_WAI_ZHI_MO_GAI_LV, 0.01);
  assert.equal(shiFouTianWaiZhiMo(0.005), true);
  assert.equal(shiFouTianWaiZhiMo(0.02), false);
});

test("真元上限按八/六/四/二成折算，乙等一转仍为 10", () => {
  const jia = getNengLiangShangXian(1, "甲等" as ZiZhiDengJi);
  const yi = getNengLiangShangXian(1, "乙等" as ZiZhiDengJi);
  const bing = getNengLiangShangXian(1, "丙等" as ZiZhiDengJi);
  const ding = getNengLiangShangXian(1, "丁等" as ZiZhiDengJi);
  assert.deepEqual([jia, yi, bing, ding], [13, 10, 7, 3]);

  const jiaEr = getNengLiangShangXian(2, "甲等" as ZiZhiDengJi);
  const dingEr = getNengLiangShangXian(2, "丁等" as ZiZhiDengJi);
  assert.deepEqual([jiaEr, dingEr], [27, 7]);
  assert.ok(getNengLiangShangXian(1, "丁等" as ZiZhiDengJi) >= 1);
});
