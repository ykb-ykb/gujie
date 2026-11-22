import assert from "node:assert/strict";
import test from "node:test";
import { jiSuanKeYongShaZhao, jiSuanShaZhao } from "@/lib/guDou";
import type { ChiYouGuChong } from "@/types/guChong";
import type { XiuShi } from "@/types/xiuShi";

const WAN_WO_IDS = [
  "quan-li-yi-fu-gu",
  "zi-li-geng-sheng-gu",
  "li-qi-gu",
  "xiong-li-gu",
];

function gu(
  guChongId: string,
  zhuangTai: ChiYouGuChong["zhuangTai"] = "存活",
): ChiYouGuChong {
  return {
    guChongId, zhuangTai, baoShiDu: 80, shiBenMingGu: false,
    jiTuoWeiZhi: "空窍", huoDeShiJian: "测试", shangCiWeiYangShiJian: "测试",
  };
}

function fixture(
  zhuanShu: number,
  ids: string[] = WAN_WO_IDS,
  yiZhiShaZhao: string[] = ["sz-002"],
): Pick<XiuShi, "zhuanShu" | "yiZhiShaZhao" | "kongQiaoFanGu"> {
  return { zhuanShu, yiZhiShaZhao, kongQiaoFanGu: ids.map((id) => gu(id)) };
}

test("一转即使四蛊齐全且已悟，也不能把三转蛊带入蛊斗", () => {
  const result = jiSuanKeYongShaZhao(fixture(1));
  assert.equal(result.some((item) => item.id === "sz-002"), false);
});

test("二转与三转四蛊齐全且已悟时可施展万我", () => {
  for (const zhuanShu of [2, 3]) {
    const result = jiSuanKeYongShaZhao(fixture(zhuanShu));
    assert.equal(result.some((item) => item.id === "sz-002"), true);
  }
});

test("未悟、缺蛊或所需蛊陨落时万我不可用", () => {
  assert.equal(jiSuanKeYongShaZhao(fixture(2, WAN_WO_IDS, [])).length, 0);
  assert.equal(
    jiSuanKeYongShaZhao(fixture(2, WAN_WO_IDS.slice(1))).length,
    0,
  );
  const dead = fixture(2);
  dead.kongQiaoFanGu[0] = gu(WAN_WO_IDS[0], "陨落");
  assert.equal(jiSuanKeYongShaZhao(dead).length, 0);
});

test("万我注入随机数 0 时成功，伤害 120、耗真元 12、无反噬", () => {
  const result = jiSuanShaZhao("sz-002", WAN_WO_IDS, 20, 0.12, 0);
  assert.equal(result.chengGong, true);
  assert.equal(result.shangHai, 120);
  assert.equal(result.haoFei, 12);
  assert.equal(result.fanShi, 0);
});

test("万我注入随机数 0.99 时失败，耗真元 12、反噬 25", () => {
  const result = jiSuanShaZhao("sz-002", WAN_WO_IDS, 20, 0.12, 0.99);
  assert.equal(result.chengGong, false);
  assert.equal(result.shangHai, 0);
  assert.equal(result.haoFei, 12);
  assert.equal(result.fanShi, 25);
});

test("缺蛊与真元不足都在成功判定前失败，不消耗真元", () => {
  const missing = jiSuanShaZhao("sz-002", WAN_WO_IDS.slice(1), 20, 0.12, 0);
  assert.equal(missing.chengGong, false);
  assert.equal(missing.haoFei, 0);
  assert.match(missing.wenAn, /空窍中缺/);

  const noEnergy = jiSuanShaZhao("sz-002", WAN_WO_IDS, 11, 0.12, 0);
  assert.equal(noEnergy.chengGong, false);
  assert.equal(noEnergy.haoFei, 0);
  assert.match(noEnergy.wenAn, /真元不足/);
});
