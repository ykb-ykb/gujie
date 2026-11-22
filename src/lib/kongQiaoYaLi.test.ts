import assert from "node:assert/strict";
import test from "node:test";
import type { XiuShi } from "@/types/xiuShi";
import {
  duQuKongQiaoFengXian,
  duQuKongQiaoYaLi,
  jiSuanKongQiaoHuanJie,
  jieSuanDangQianKongQiaoFengXian,
  tuiJinKongQiaoYaLi,
} from "@/lib/kongQiaoYaLi";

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
    shiJueTi: "北冥冰魄体",
    zhuXiuLiuPai: "冰雪道",
    fuXiuLiuPai: [],
    xianYuanShi: 0,
    yuanShi: 20,
    zhenYuanYuLiang: 10,
    shouYuanShengYu: 200,
    dangQianWeiZhi: "测试空间",
    zhuangTai: "待命",
    shengWangZhi: 0,
    kongQiaoFanGu: [],
    xianQiaoXianGu: [],
    daoHenLieBiao: [
      { liuPaiId: "冰雪道", leiXing: "冰雪道", shuLiang: 100 },
    ],
    chouHenLieBiao: [],
    zaiBanChiLing: [],
    xiangHuoYuanLi: 0,
    xiangHuoChengHao: "无",
    leiJiGongFengJinE: 0,
    qiYun: 0,
    qiYunShangXian: 0,
    beiBao: [],
    yiZhiLianGuFang: [],
    yiZhiShaZhao: [],
    ...partial,
  };
}

test("旧档缺字段按 0/无读取，非法或零 delta 不写入", () => {
  const oldSave = fixture({ zhenYuanYuLiang: undefined });
  assert.equal(duQuKongQiaoYaLi(oldSave), 0);
  assert.equal(duQuKongQiaoFengXian(oldSave), "无");
  assert.equal(tuiJinKongQiaoYaLi(oldSave, [0]).xiuShi, oldSave);
  assert.equal(tuiJinKongQiaoYaLi(oldSave, [Number.NaN]).xiuShi, oldSave);
  assert.equal("kongQiaoYaLi" in oldSave, false);
  assert.equal("kongQiaoFengXianZhuangTai" in oldSave, false);
});

test("非十绝体与六转以上不增长、不结算", () => {
  for (const oldSave of [
    fixture({ shiJueTi: "无" }),
    fixture({ zhuanShu: 6, kongQiaoYaLi: 80, kongQiaoFengXianZhuangTai: "走火" }),
  ]) {
    const result = tuiJinKongQiaoYaLi(oldSave, [100]);
    assert.equal(result.xiuShi, oldSave);
    assert.deepEqual(result.shiJian, []);
    assert.equal(result.xiuShi.shouYuanShengYu, 200);
    assert.equal(result.xiuShi.daoHenLieBiao[0].shuLiang, 100);
    assert.equal(duQuKongQiaoYaLi(oldSave), 0);
    assert.equal(duQuKongQiaoFengXian(oldSave), "无");
  }
});

test("59→60 只走火一次，同状态继续增长与手动结算不重复扣", () => {
  const result = tuiJinKongQiaoYaLi(fixture({ kongQiaoYaLi: 59 }), [1]);
  assert.equal(duQuKongQiaoYaLi(result.xiuShi), 60);
  assert.equal(duQuKongQiaoFengXian(result.xiuShi), "走火");
  assert.deepEqual(result.shiJian, ["走火"]);
  assert.equal(result.xiuShi.shouYuanShengYu, 150);
  assert.equal(result.xiuShi.daoHenLieBiao[0].shuLiang, 90);

  const repeated = tuiJinKongQiaoYaLi(result.xiuShi, [1]);
  assert.deepEqual(repeated.shiJian, []);
  assert.equal(repeated.xiuShi.shouYuanShengYu, 150);
  assert.equal(repeated.xiuShi.daoHenLieBiao[0].shuLiang, 90);
  assert.equal(jieSuanDangQianKongQiaoFengXian(repeated.xiuShi).bianHua, false);
});

test("99→100 与 59→100 均只结算爆体一次，不叠加走火", () => {
  for (const start of [59, 99]) {
    const result = tuiJinKongQiaoYaLi(
      fixture({ kongQiaoYaLi: start }),
      [100 - start]
    );
    assert.equal(duQuKongQiaoYaLi(result.xiuShi), 100);
    assert.equal(duQuKongQiaoFengXian(result.xiuShi), "爆体");
    assert.deepEqual(result.shiJian, ["爆体"]);
    assert.equal(result.xiuShi.shouYuanShengYu, 150);
    assert.equal(result.xiuShi.daoHenLieBiao[0].shuLiang, 90);
  }
});

test("四个现实年逐步结算：59 + 4×12 为走火、爆体两次", () => {
  const result = tuiJinKongQiaoYaLi(
    fixture({ kongQiaoYaLi: 59 }),
    Array(4).fill(12)
  );
  assert.deepEqual(result.shiJian, ["走火", "爆体"]);
  assert.equal(duQuKongQiaoYaLi(result.xiuShi), 100);
  assert.equal(result.xiuShi.shouYuanShengYu, 100);
  assert.equal(result.xiuShi.daoHenLieBiao[0].shuLiang, 81);
});

test("四十八个主动月逐步结算：59 + 48×1 为走火、爆体两次", () => {
  const result = tuiJinKongQiaoYaLi(
    fixture({ kongQiaoYaLi: 59 }),
    Array(48).fill(1)
  );
  assert.deepEqual(result.shiJian, ["走火", "爆体"]);
  assert.equal(duQuKongQiaoYaLi(result.xiuShi), 100);
  assert.equal(result.xiuShi.shouYuanShengYu, 100);
  assert.equal(result.xiuShi.daoHenLieBiao[0].shuLiang, 81);
});

test("爆体须降至 60 以下才解除并重新武装", () => {
  const exploded = fixture({
    kongQiaoYaLi: 100,
    kongQiaoFengXianZhuangTai: "爆体",
  });
  const at80 = tuiJinKongQiaoYaLi(exploded, [-20]);
  assert.equal(duQuKongQiaoFengXian(at80.xiuShi), "爆体");
  const again100 = tuiJinKongQiaoYaLi(at80.xiuShi, [20]);
  assert.deepEqual(again100.shiJian, []);
  assert.equal(again100.xiuShi.shouYuanShengYu, 200);

  const at59 = tuiJinKongQiaoYaLi(again100.xiuShi, [-41]);
  assert.equal(duQuKongQiaoFengXian(at59.xiuShi), "无");
  const rearmed = tuiJinKongQiaoYaLi(at59.xiuShi, [1]);
  assert.deepEqual(rearmed.shiJian, ["走火"]);
  assert.equal(rearmed.xiuShi.shouYuanShengYu, 150);
});

test("风险损失不为负，道痕按剩余量 floor(×0.9)", () => {
  const result = tuiJinKongQiaoYaLi(
    fixture({
      kongQiaoYaLi: 59,
      shouYuanShengYu: 20,
      daoHenLieBiao: [1, 9, 10, 19, 20].map((shuLiang) => ({
        liuPaiId: "冰雪道",
        leiXing: "冰雪道",
        shuLiang,
      })),
    }),
    [1]
  );
  assert.equal(result.xiuShi.shouYuanShengYu, 0);
  assert.deepEqual(
    result.xiuShi.daoHenLieBiao.map((item) => item.shuLiang),
    [0, 8, 9, 17, 18]
  );
});

test("手动入口结算当前最高风险，序列化往返后仍幂等", () => {
  const first = jieSuanDangQianKongQiaoFengXian(
    fixture({ kongQiaoYaLi: 100 })
  );
  assert.deepEqual(first.shiJian, ["爆体"]);
  const restored = JSON.parse(JSON.stringify(first.xiuShi)) as XiuShi;
  assert.equal(duQuKongQiaoYaLi(restored), 100);
  assert.equal(duQuKongQiaoFengXian(restored), "爆体");
  const second = jieSuanDangQianKongQiaoFengXian(restored);
  assert.equal(second.xiuShi, restored);
  assert.equal(second.xiuShi.shouYuanShengYu, 150);
  assert.equal(second.xiuShi.daoHenLieBiao[0].shuLiang, 90);
});

test("元石缓解原子扣费减压，低于 60 后解除风险", () => {
  const result = jiSuanKongQiaoHuanJie(
    fixture({
      kongQiaoYaLi: 65,
      kongQiaoFengXianZhuangTai: "走火",
      yuanShi: 20,
    }),
    "元石"
  );
  assert.equal(result.ok, true);
  assert.equal(result.xiuShi.yuanShi, 15);
  assert.equal(duQuKongQiaoYaLi(result.xiuShi), 55);
  assert.equal(duQuKongQiaoFengXian(result.xiuShi), "无");
});

test("元石不足与零压力不扣费、不写字段", () => {
  const insufficient = fixture({ kongQiaoYaLi: 50, yuanShi: 4 });
  const failed = jiSuanKongQiaoHuanJie(insufficient, "元石");
  assert.equal(failed.ok, false);
  assert.equal(failed.xiuShi, insufficient);
  assert.equal(failed.xiuShi.yuanShi, 4);

  const zero = fixture({ yuanShi: 20 });
  const noOp = jiSuanKongQiaoHuanJie(zero, "元石");
  assert.equal(noOp.ok, false);
  assert.equal(noOp.xiuShi, zero);
  assert.equal("kongQiaoYaLi" in noOp.xiuShi, false);
});

test("真元缓解兼容旧档满值读取，不足时不白扣", () => {
  const oldSave = fixture({
    kongQiaoYaLi: 20,
    zhenYuanYuLiang: undefined,
  });
  const result = jiSuanKongQiaoHuanJie(oldSave, "真元");
  assert.equal(result.ok, true);
  assert.equal(result.xiuShi.zhenYuanYuLiang, 5);
  assert.equal(duQuKongQiaoYaLi(result.xiuShi), 17);

  const insufficient = fixture({ kongQiaoYaLi: 20, zhenYuanYuLiang: 4 });
  const failed = jiSuanKongQiaoHuanJie(insufficient, "真元");
  assert.equal(failed.ok, false);
  assert.equal(failed.xiuShi, insufficient);
  assert.equal(failed.xiuShi.zhenYuanYuLiang, 4);
});
