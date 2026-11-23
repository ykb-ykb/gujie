import assert from "node:assert/strict";
import test from "node:test";
import { guChongList } from "@/data/mock/guChongData";
import { shaZhaoList } from "@/data/mock/shaZhaoData";

/** 杀招谱引用的每一只蛊都必须能在图录里找到 */
test("杀招所需蛊虫均在蛊虫图录中", () => {
  const mingCheng = new Set(guChongList.map((gu) => gu.mingCheng));
  for (const shaZhao of shaZhaoList) {
    for (const name of [
      ...shaZhao.heXinGuChong,
      ...shaZhao.fuZhuGuChong,
      ...shaZhao.suoXuGuChong,
    ]) {
      assert.ok(
        mingCheng.has(name),
        `${shaZhao.mingCheng} 引用了未收录的蛊虫：${name}`,
      );
    }
  }
});

/** 核心蛊与辅助蛊必须同时出现在「所需蛊虫」中，页面才不会前后矛盾 */
test("杀招核心与辅助蛊都列入所需蛊虫", () => {
  for (const shaZhao of shaZhaoList) {
    const suoXu = new Set(shaZhao.suoXuGuChong);
    for (const name of [...shaZhao.heXinGuChong, ...shaZhao.fuZhuGuChong]) {
      assert.ok(suoXu.has(name), `${shaZhao.mingCheng} 的所需蛊虫缺 ${name}`);
    }
  }
});

test("蛊虫与杀招 id 均唯一", () => {
  for (const list of [guChongList, shaZhaoList]) {
    const ids = list.map((item) => item.id);
    assert.equal(new Set(ids).size, ids.length);
  }
});
