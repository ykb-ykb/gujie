import assert from "node:assert/strict";
import test from "node:test";
import { jiSuanHeLianXiaoHao } from "@/lib/heLian";
import type { ChiYouGuChong } from "@/types/guChong";
import type { XiuShi } from "@/types/xiuShi";

const NOW = "2026/1/1 00:00:00";
const PEI_FANG = ["yue-guang-gu", "xiao-guang-gu", "xiao-guang-gu"];

/** 仅内存测试数据，不读取或写入任何真实用户存档。 */
function fixture(partial: Partial<XiuShi> = {}): XiuShi {
  return {
    xianJiBianHao: "TEST-FIXTURE", mingCheng: "内存测试", chuShen: "散修",
    suoShuShiLi: "散修联盟", zhuanShu: 1, xiaoJingJie: "初阶", ziZhi: "乙等" as XiuShi["ziZhi"],
    shiJueTi: "无", zhuXiuLiuPai: "力道", fuXiuLiuPai: [], xianYuanShi: 0,
    yuanShi: 20, zhenYuanYuLiang: 10, shouYuanShengYu: 200,
    dangQianWeiZhi: "测试空间", zhuangTai: "待命", shengWangZhi: 0,
    kongQiaoFanGu: [], xianQiaoXianGu: [], daoHenLieBiao: [], chouHenLieBiao: [],
    zaiBanChiLing: [], xiangHuoYuanLi: 0, xiangHuoChengHao: "无",
    leiJiGongFengJinE: 0, qiYun: 0, qiYunShangXian: 0, beiBao: [], ...partial,
  };
}

function gu(guChongId: string, zhuangTai: ChiYouGuChong["zhuangTai"] = "存活"): ChiYouGuChong {
  return { guChongId, zhuangTai, baoShiDu: 70, shiBenMingGu: false,
    jiTuoWeiZhi: "空窍", huoDeShiJian: "旧时间", shangCiWeiYangShiJian: "旧时间" };
}

function yueMangCaiLiao(): ChiYouGuChong[] {
  return [gu("yue-guang-gu"), gu("xiao-guang-gu"), gu("xiao-guang-gu"),
    gu("xiao-guang-gu"), gu("tong-pi-gu"), gu("xiao-guang-gu", "陨落")];
}

/**
 * 固定掷骰为「必炼成」：本文件断言炼成产物，而成功率是随机的，
 * 不固定会偶发失败（约五成）。只在包住的调用期间替换 Math.random，结束后还原。
 */
function biChengGong<T>(fn: () => T): T {
  const yuanShi = Math.random;
  Math.random = () => 0;
  try {
    return fn();
  } finally {
    Math.random = yuanShi;
  }
}

test("月芒合炼只消耗配方所需存活蛊，额外、历史与无关字段保留", () => {
  const old = fixture({ kongQiaoFanGu: yueMangCaiLiao() });
  const result = biChengGong(() =>
    jiSuanHeLianXiaoHao(old, "yue-mang-gu", PEI_FANG, NOW),
  );
  assert.equal(result.ok, true);
  assert.equal(result.xiuShi.kongQiaoFanGu[0].zhuangTai, "陨落");
  assert.equal(result.xiuShi.kongQiaoFanGu[1].zhuangTai, "陨落");
  assert.equal(result.xiuShi.kongQiaoFanGu[2].zhuangTai, "陨落");
  assert.equal(result.xiuShi.kongQiaoFanGu[3], old.kongQiaoFanGu[3]);
  assert.equal(result.xiuShi.kongQiaoFanGu[4], old.kongQiaoFanGu[4]);
  assert.equal(result.xiuShi.kongQiaoFanGu[5], old.kongQiaoFanGu[5]);
  assert.equal(result.xiuShi.kongQiaoFanGu.at(-1)?.guChongId, "yue-mang-gu");
  assert.equal(result.xiuShi.kongQiaoFanGu.at(-1)?.huoDeShiJian, NOW);
  assert.deepEqual(result.xiuShi.xianQiaoXianGu, old.xianQiaoXianGu);
  assert.equal(result.xiuShi.qiYun, old.qiYun);
  assert.equal(old.kongQiaoFanGu[0].zhuangTai, "存活");
});

test("同名蛊数量不足拒绝，返回原引用且不修改 fixture", () => {
  const old = fixture({ kongQiaoFanGu: [gu("yue-guang-gu"), gu("xiao-guang-gu")] });
  const result = jiSuanHeLianXiaoHao(old, "yue-mang-gu", PEI_FANG, NOW);
  assert.equal(result.ok, false);
  assert.equal(result.xiuShi, old);
  assert.equal(old.kongQiaoFanGu[0].zhuangTai, "存活");
});

test("入参多、少、非配方与无匹配目标全部拒绝且不消耗", () => {
  for (const [target, ids] of ([
    ["yue-mang-gu", [...PEI_FANG, "xiao-guang-gu"]],
    ["yue-mang-gu", PEI_FANG.slice(0, 2)],
    ["yue-mang-gu", ["yue-guang-gu", "tong-pi-gu", "tong-pi-gu"]],
    ["jiu-chong", PEI_FANG],
  ] as Array<[string, string[]]>)) {
    const old = fixture({ kongQiaoFanGu: yueMangCaiLiao() });
    const result = jiSuanHeLianXiaoHao(old, target, ids, NOW);
    assert.equal(result.ok, false);
    assert.equal(result.xiuShi, old);
  }
});

test("源蛊顺序不影响多重集匹配，目标凡蛊进入空窍", () => {
  const old = fixture({ kongQiaoFanGu: yueMangCaiLiao() });
  const result = biChengGong(() =>
    jiSuanHeLianXiaoHao(old, "yue-mang-gu",
      ["xiao-guang-gu", "yue-guang-gu", "xiao-guang-gu"], NOW),
  );
  assert.equal(result.ok, true);
  assert.equal(result.xiuShi.kongQiaoFanGu.at(-1)?.jiTuoWeiZhi, "空窍");
  assert.equal(result.xiuShi.xianQiaoXianGu.some((item) => item.guChongId === "yue-mang-gu"), false);
});

test("历史陨落蛊不计入存活蛊材，也不被再次改写", () => {
  const dead = gu("xiao-guang-gu", "陨落");
  const old = fixture({ kongQiaoFanGu: [gu("yue-guang-gu"), gu("xiao-guang-gu"), dead] });
  const result = jiSuanHeLianXiaoHao(old, "yue-mang-gu", PEI_FANG, NOW);
  assert.equal(result.ok, false);
  assert.equal(result.xiuShi.kongQiaoFanGu[2], dead);
});

test("空窍材料不足时继续按顺序消耗仙窍中的存活源蛊", () => {
  const xianYuan = { ...gu("yue-guang-gu"), jiTuoWeiZhi: "仙窍" };
  const old = fixture({
    kongQiaoFanGu: [gu("xiao-guang-gu"), gu("xiao-guang-gu")],
    xianQiaoXianGu: [xianYuan],
  });
  const result = biChengGong(() =>
    jiSuanHeLianXiaoHao(old, "yue-mang-gu", PEI_FANG, NOW),
  );
  assert.equal(result.ok, true);
  assert.equal(result.xiuShi.xianQiaoXianGu[0].zhuangTai, "陨落");
  assert.equal(result.xiuShi.kongQiaoFanGu.at(-1)?.guChongId, "yue-mang-gu");
  assert.equal(old.xianQiaoXianGu[0], xianYuan);
});

test("唯一仙蛊重复目标拒绝且不修改 fixture", () => {
  const owned = { ...gu("chun-qiu-chan"), jiTuoWeiZhi: "仙窍" };
  const old = fixture({ zhuanShu: 6, xianQiaoLeiXing: "福地", xianQiaoXianGu: [owned], kongQiaoFanGu: yueMangCaiLiao() });
  const result = jiSuanHeLianXiaoHao(old, "chun-qiu-chan", PEI_FANG, NOW);
  assert.equal(result.ok, false);
  assert.match(result.msg, /仙蛊唯一/);
  assert.equal(result.xiuShi, old);
});

test("凡境（未达六转/未辟仙窍）合炼仙蛊目标被门槛拒绝，不消耗蛊材", () => {
  const old = fixture({ kongQiaoFanGu: yueMangCaiLiao() });
  const result = jiSuanHeLianXiaoHao(old, "chun-qiu-chan", PEI_FANG, NOW);
  assert.equal(result.ok, false);
  assert.match(result.msg, /修为不足/);
  assert.equal(result.xiuShi, old);
  assert.equal(old.kongQiaoFanGu[0].zhuangTai, "存活");
});
