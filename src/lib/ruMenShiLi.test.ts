import assert from "node:assert/strict";
import test from "node:test";
import {
  quKeRuMenShiLi,
  jieXiRuMenShiLi,
} from "@/lib/ruMenShiLi";
import { guiFanHuaCunDang } from "@/lib/cunDang";
import { chiLingList } from "@/data/mock/tianDaoChiLingData";

/** 仅内存数据，不读取或写入任何真实用户存档。 */

test("散修无势力，归入散修联盟", () => {
  assert.deepEqual(quKeRuMenShiLi("南疆", "sanXiu"), []);
  const jieGuo = jieXiRuMenShiLi("南疆", "sanXiu", null);
  assert.equal(jieGuo.ok, true);
  assert.equal(jieGuo.mingCheng, "散修联盟");
  assert.equal(jieGuo.shiLiId, undefined);
});

test("缺籍贯时入门校验失败", () => {
  const jieGuo = jieXiRuMenShiLi(null, "zhengDao", null);
  assert.equal(jieGuo.ok, false);
  assert.ok(jieGuo.cuoWu);
});

test("南疆家族子弟可选古月一族、商家", () => {
  const ids = quKeRuMenShiLi("南疆", "jiaZu").map((s) => s.id);
  assert.ok(ids.includes("shi-li-gu-yue-yi-zu"));
  assert.ok(ids.includes("shi-li-shang-jia"));
});

test("中洲正道排除天庭与五德门，保留十大古派", () => {
  const ids = quKeRuMenShiLi("中洲", "zhengDao").map((s) => s.id);
  assert.ok(!ids.includes("tian-ting"));
  assert.ok(!ids.includes("shi-li-wu-de-men"));
  assert.ok(ids.includes("shi-li-ling-yuan-zhai"));
});

test("魔道传人仅可选影宗、僵盟（跨五域）", () => {
  const ids = quKeRuMenShiLi("北原", "moDao").map((s) => s.id);
  assert.deepEqual(ids.sort(), ["jiang-meng", "ying-zong"]);
});

test("西漠新增房家，东海新增沈家/宋家", () => {
  assert.ok(
    quKeRuMenShiLi("西漠", "zhengDao").some((s) => s.id === "shi-li-fang-jia"),
  );
  const dongHai = quKeRuMenShiLi("东海", "zhengDao").map((s) => s.id);
  assert.ok(dongHai.includes("shi-li-shen-jia"));
  assert.ok(dongHai.includes("shi-li-song-jia"));
});

test("家族子弟在无家族之域可送读宗门", () => {
  const jieGuo = jieXiRuMenShiLi("中洲", "jiaZu", "shi-li-ling-yuan-zhai");
  assert.equal(jieGuo.ok, true);
  assert.equal(jieGuo.mingCheng, "灵缘斋");
});

test("跨域与非法势力均被拒绝", () => {
  assert.equal(
    jieXiRuMenShiLi("北原", "jiaZu", "shi-li-gu-yue-yi-zu").ok,
    false,
  );
  assert.equal(
    jieXiRuMenShiLi("南疆", "jiaZu", "shi-li-not-exist").ok,
    false,
  );
});

test("旧档负声望不被归一化抹平，数组字段补空", () => {
  const guiFan = guiFanHuaCunDang({
    zhuanShu: 1,
    shengWangZhi: -20,
    xianJiBianHao: "NZ-LD-047291",
  });
  assert.ok(guiFan);
  assert.equal(guiFan!.shengWangZhi, -20);
  assert.deepEqual(guiFan!.yiWanChengChiLing, []);
  assert.deepEqual(guiFan!.zaiBanChiLing, []);
  assert.deepEqual(guiFan!.xiangHuoJiNian, []);
});

test("每条天庭常驻敕令都有任务目标与提交条件", () => {
  assert.ok(chiLingList.length > 0);
  for (const chiLing of chiLingList) {
    assert.ok(chiLing.wanChengMuBiao, `${chiLing.id} 缺少任务目标`);
    assert.ok(chiLing.tiJiaoTiaoJian, `${chiLing.id} 缺少提交条件`);
  }
});
