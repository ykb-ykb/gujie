import assert from "node:assert/strict";
import test from "node:test";
import {
  CHI_LING_TI_JIAO_ZHAN_DOU_MEN_JIAN,
  duQuChiLingZhanDouJiLu,
  panDuanChiLingKeTiJiao,
  jiSuanJieQuChiLingPatch,
  jiSuanGuDouShengLiChiLingPatch,
} from "@/lib/chiLingZhanDou";
import type { XiuShi } from "@/types/xiuShi";

const NOW = "2026/1/1 00:00:00";

/** 仅内存测试数据，不读取或写入任何真实用户存档。 */
function fixture(partial: Partial<XiuShi> = {}): XiuShi {
  return {
    xianJiBianHao: "TEST-FIXTURE",
    mingCheng: "内存测试",
    chuShen: "散修",
    suoShuShiLi: "散修联盟",
    zhuanShu: 1,
    xiaoJingJie: "初阶",
    ziZhi: "乙等" as XiuShi["ziZhi"],
    shiJueTi: "无",
    zhuXiuLiuPai: "力道",
    fuXiuLiuPai: [],
    xianYuanShi: 7,
    yuanShi: 20,
    zhenYuanYuLiang: 10,
    shouYuanShengYu: 200,
    dangQianWeiZhi: "测试空间",
    zhuangTai: "待命",
    shengWangZhi: 0,
    kongQiaoFanGu: [],
    xianQiaoXianGu: [],
    daoHenLieBiao: [],
    chouHenLieBiao: [],
    zaiBanChiLing: [],
    xiangHuoYuanLi: 0,
    xiangHuoChengHao: "无",
    leiJiGongFengJinE: 0,
    qiYun: 0,
    qiYunShangXian: 0,
    beiBao: [],
    qianDao: { zuiHouRiQi: "2025-01-01", lianXuTianShu: 2, zongTianShu: 3 },
    ...partial,
  };
}

test("旧档缺 chiLingZhanDouJiLu、非法根值与单键坏值均按 0 只读，不 materialize", () => {
  for (const map of [undefined, [], "坏值", null]) {
    const old = fixture({ chiLingZhanDouJiLu: map as unknown as Record<string, number> });
    assert.equal(duQuChiLingZhanDouJiLu(old, "cl-01"), 0);
    assert.equal(old.chiLingZhanDouJiLu, map);
  }
  for (const value of [-1, NaN, Infinity, "2"]) {
    assert.equal(
      duQuChiLingZhanDouJiLu(
        fixture({ chiLingZhanDouJiLu: { "cl-01": value as number } }),
        "cl-01",
      ),
      0,
    );
  }
  assert.equal(
    duQuChiLingZhanDouJiLu(fixture({ chiLingZhanDouJiLu: { "cl-01": 2.9 } }), "cl-01"),
    2,
  );
});

test("接取后该敕令计数重置为 0，保留其它条目与无关字段", () => {
  const old = fixture({
    chiLingZhanDouJiLu: { "cl-01": 3, "cl-02": 1 },
    zaiBanChiLing: ["cl-02"],
    yuanShi: 50,
  });
  const patch = jiSuanJieQuChiLingPatch(old, "cl-01");
  assert.equal(patch.chiLingZhanDouJiLu?.["cl-01"], 0);
  assert.equal(patch.chiLingZhanDouJiLu?.["cl-02"], 1);
  // 原引用不被改写
  assert.equal(old.chiLingZhanDouJiLu?.["cl-01"], 3);
  assert.equal(old.yuanShi, 50);
});

test("旧档缺字段时接取也能生成新 map 并置 0", () => {
  const patch = jiSuanJieQuChiLingPatch(fixture(), "cl-01");
  assert.deepEqual(patch.chiLingZhanDouJiLu, { "cl-01": 0 });
});

test("蛊斗胜利：在办敕令各 +1，保留已有条目与无关字段", () => {
  const old = fixture({
    chiLingZhanDouJiLu: { "cl-01": 0, "cl-99": 5 },
    zaiBanChiLing: ["cl-01", "cl-02"],
    yuanShi: 33,
  });
  const patch = jiSuanGuDouShengLiChiLingPatch(old, old.zaiBanChiLing);
  assert.equal(patch.chiLingZhanDouJiLu?.["cl-01"], 1);
  assert.equal(patch.chiLingZhanDouJiLu?.["cl-02"], 1);
  // 未在办的旧条目原样保留
  assert.equal(patch.chiLingZhanDouJiLu?.["cl-99"], 5);
  // 原引用不被改写、无关字段不动
  assert.equal(old.chiLingZhanDouJiLu?.["cl-01"], 0);
  assert.equal(old.yuanShi, 33);
});

test("蛊斗胜利：无在办敕令时返回空 patch，不生成字段", () => {
  const patch = jiSuanGuDouShengLiChiLingPatch(fixture(), []);
  assert.deepEqual(patch, {});
});

test("蛊斗胜利：旧档缺字段时按 0 起步累加", () => {
  const patch = jiSuanGuDouShengLiChiLingPatch(fixture(), ["cl-01"]);
  assert.deepEqual(patch.chiLingZhanDouJiLu, { "cl-01": 1 });
});

test("判定可提交：胜场 ≥ 门槛可提交，否则不可，进度如实返回", () => {
  assert.equal(panDuanChiLingKeTiJiao(fixture({ chiLingZhanDouJiLu: { "cl-01": 0 } }), "cl-01").keTiJiao, false);
  assert.equal(panDuanChiLingKeTiJiao(fixture({ chiLingZhanDouJiLu: { "cl-01": 1 } }), "cl-01").keTiJiao, true);
  const r = panDuanChiLingKeTiJiao(fixture({ chiLingZhanDouJiLu: { "cl-01": 2 } }), "cl-01");
  assert.deepEqual({ keTiJiao: r.keTiJiao, yiDa: r.yiDa }, { keTiJiao: true, yiDa: 2 });
  assert.equal(r.menJian, CHI_LING_TI_JIAO_ZHAN_DOU_MEN_JIAN);
  // 旧档缺字段按 0 → 不可提交
  assert.equal(panDuanChiLingKeTiJiao(fixture(), "cl-01").keTiJiao, false);
});

test("自定义门槛：胜场未达自定义门槛不可提交", () => {
  const r = panDuanChiLingKeTiJiao(fixture({ chiLingZhanDouJiLu: { "cl-01": 1 } }), "cl-01", 3);
  assert.equal(r.keTiJiao, false);
  assert.equal(r.yiDa, 1);
  assert.equal(r.menJian, 3);
});
