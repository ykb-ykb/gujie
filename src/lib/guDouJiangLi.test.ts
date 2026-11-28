import assert from "node:assert/strict";
import test from "node:test";
import { guChongList } from "@/data/mock";
import { getGuDouDuiShou, guDouDuiShouList } from "@/data/mock/guDouData";
import {
  duQuGuDouShengLiCiShu,
  duQuGuDouDaoHenMeiRi,
  jieSuanGuDouShengLiGuiZe,
  jiSuanGuDouYuanShi,
} from "@/lib/guDouJiangLi";
import { getNengLiangShangXian, getNengLiangYuLiang } from "@/constants/zhenYuan";
import type { ChiYouGuChong } from "@/types/guChong";
import type { GuDouDiShou } from "@/types/guDou";
import type { XiuShi } from "@/types/xiuShi";

const NOW = "2026/1/1 00:00:00";

/** 仅内存测试数据，不读取或写入任何真实用户存档。 */
function fixture(partial: Partial<XiuShi> = {}): XiuShi {
  return {
    xianJiBianHao: "TEST-FIXTURE", mingCheng: "内存测试", chuShen: "散修",
    suoShuShiLi: "散修联盟", zhuanShu: 1, xiaoJingJie: "初阶", ziZhi: "乙等" as XiuShi["ziZhi"],
    shiJueTi: "无", zhuXiuLiuPai: "力道", fuXiuLiuPai: [], xianYuanShi: 7,
    yuanShi: 20, zhenYuanYuLiang: 10, shouYuanShengYu: 200,
    dangQianWeiZhi: "测试空间", zhuangTai: "待命", shengWangZhi: 0,
    kongQiaoFanGu: [], xianQiaoXianGu: [], daoHenLieBiao: [], chouHenLieBiao: [],
    zaiBanChiLing: [], xiangHuoYuanLi: 0, xiangHuoChengHao: "无",
    leiJiGongFengJinE: 0, qiYun: 0, qiYunShangXian: 0, beiBao: [],
    qianDao: { zuiHouRiQi: "2025-01-01", lianXuTianShu: 2, zongTianShu: 3 },
    ...partial,
  };
}

function duiShou(id: string): GuDouDiShou {
  const result = getGuDouDuiShou(id);
  assert.ok(result);
  return result;
}

function aliveGu(guChongId: string, xian = false): ChiYouGuChong {
  return { guChongId, zhuangTai: "存活", baoShiDu: 80, shiBenMingGu: false,
    jiTuoWeiZhi: xian ? "仙窍" : "空窍", huoDeShiJian: NOW, shangCiWeiYangShiJian: NOW };
}

test("旧档缺字段、非法根值与单键均按 0 只读，不 materialize", () => {
  for (const map of [undefined, [], "坏值", null]) {
    const old = fixture({ guDouShengLiCiShu: map as unknown as Record<string, number> });
    assert.equal(duQuGuDouShengLiCiShu(old, "gd-02"), 0);
    assert.equal(old.guDouShengLiCiShu, map);
  }
  for (const value of [-1, NaN, Infinity, "2"]) {
    assert.equal(duQuGuDouShengLiCiShu(fixture({
      guDouShengLiCiShu: { "gd-02": value as number },
    }), "gd-02"), 0);
  }
  assert.equal(duQuGuDouShengLiCiShu(fixture({ guDouShengLiCiShu: { "gd-02": 2.9 } }), "gd-02"), 2);
});

test("元石按第 1/2/3+ 胜衰减且最低一枚", () => {
  assert.deepEqual([0, 1, 2, 9].map((n) => jiSuanGuDouYuanShi(8, n)), [8, 4, 2, 2]);
  assert.deepEqual([0, 1, 2, 9].map((n) => jiSuanGuDouYuanShi(15, n)), [15, 8, 4, 4]);
  assert.equal(jiSuanGuDouYuanShi(1, 9), 1);
  assert.equal(jiSuanGuDouYuanShi(15, NaN), 15);
  assert.equal(jiSuanGuDouYuanShi(15, Infinity), 15);
  assert.equal(jiSuanGuDouYuanShi(15, 1.8), 8);
});

test("偷蛊贼首通小光蛊仅发一次，连续使用返回状态也不会重发", () => {
  const first = jieSuanGuDouShengLiGuiZe(fixture(), duiShou("gd-02"), 0.9, NOW);
  assert.equal(first.shiShouTong, true);
  assert.equal(first.xiuShi.kongQiaoFanGu.filter((g) => g.guChongId === "xiao-guang-gu").length, 2);
  const second = jieSuanGuDouShengLiGuiZe(first.xiuShi, duiShou("gd-02"), 0.9, NOW);
  assert.equal(second.shiShouTong, false);
  assert.equal(second.xiuShi.kongQiaoFanGu.filter((g) => g.guChongId === "xiao-guang-gu").length, 2);
});

test("铜皮蛊 35% 边界保留，首通与随机可同场获得", () => {
  const hit = jieSuanGuDouShengLiGuiZe(fixture(), duiShou("gd-02"), 0.34, NOW);
  assert.equal(hit.xiuShi.kongQiaoFanGu.filter((g) => g.guChongId === "tong-pi-gu").length, 1);
  assert.equal(hit.xiuShi.kongQiaoFanGu.filter((g) => g.guChongId === "xiao-guang-gu").length, 2);
  assert.ok(hit.jiangLi.some((text) => text.includes("随机掉落")));
  const miss = jieSuanGuDouShengLiGuiZe(fixture(), duiShou("gd-02"), 0.35, NOW);
  assert.equal(miss.xiuShi.kongQiaoFanGu.some((g) => g.guChongId === "tong-pi-gu"), false);
});

test("只有偷蛊贼配置恰两只已存在的小光蛊", () => {
  for (const item of guDouDuiShouList) {
    const ids = item.jiangLi.shouTongGuChongIds;
    if (item.id === "gd-02") assert.deepEqual(ids, ["xiao-guang-gu", "xiao-guang-gu"]);
    else assert.equal(ids, undefined);
    for (const id of ids ?? []) assert.ok(guChongList.some((gu) => gu.id === id));
  }
});

test("跨对手胜场保留，当前对手只加一", () => {
  const old = fixture({ guDouShengLiCiShu: { "gd-01": 3, "gd-02": 1.8 } });
  const result = jieSuanGuDouShengLiGuiZe(old, duiShou("gd-02"), 0.9, NOW);
  assert.deepEqual(result.xiuShi.guDouShengLiCiShu, { "gd-01": 3, "gd-02": 2 });
  assert.deepEqual(old.guDouShengLiCiShu, { "gd-01": 3, "gd-02": 1.8 });
});

test("同一返回状态同步元石声望蛊材蛊虫胜场，无关字段不变", () => {
  const old = fixture({ kongQiaoFanGu: [aliveGu("yue-guang-gu")] });
  const result = jieSuanGuDouShengLiGuiZe(old, duiShou("gd-01"), 0.9, NOW);
  assert.equal(result.xiuShi.yuanShi, 28);
  assert.equal(result.xiuShi.shengWangZhi, 1);
  assert.equal(result.xiuShi.beiBao.find((item) => item.id === "cai-du-chan-su")?.shuLiang, 1);
  assert.deepEqual(result.xiuShi.guDouShengLiCiShu, { "gd-01": 1 });
  // 道痕现属每日产出（每日前 3 胜 +1 主修），不再是不变字段，单独验证增量
  assert.deepEqual(result.xiuShi.daoHenLieBiao, [
    { liuPaiId: "力道", leiXing: "力道", shuLiang: 1 },
  ]);
  assert.deepEqual(result.xiuShi.guDouDaoHenMeiRi, { riQi: "2026-01-01", yiLing: 1 });
  for (const key of ["xianYuanShi", "zhenYuanYuLiang", "qianDao"] as const) {
    assert.equal(result.xiuShi[key], old[key]);
  }
  assert.equal(result.xiuShi.kongQiaoFanGu[0], old.kongQiaoFanGu[0]);
  // 同日第 2 胜：道痕累计到 2，计数到 2
  const stacked = jieSuanGuDouShengLiGuiZe(result.xiuShi, duiShou("gd-01"), 0.9, NOW);
  assert.equal(stacked.xiuShi.beiBao.find((item) => item.id === "cai-du-chan-su")?.shuLiang, 2);
  assert.deepEqual(stacked.xiuShi.daoHenLieBiao, [
    { liuPaiId: "力道", leiXing: "力道", shuLiang: 2 },
  ]);
  assert.deepEqual(stacked.xiuShi.guDouDaoHenMeiRi, { riQi: "2026-01-01", yiLing: 2 });
});

test("唯一仙蛊不重复获取，凡蛊可重复获取", () => {
  const immortal = { ...duiShou("gd-02"), jiangLi: {
    ...duiShou("gd-02").jiangLi, guChongId: "chun-qiu-chan", guChongGaiLv: 1,
  } };
  const owned = fixture({ zhuanShu: 6, xianQiaoLeiXing: "福地", xianQiaoXianGu: [aliveGu("chun-qiu-chan", true)] });
  const blocked = jieSuanGuDouShengLiGuiZe(owned, immortal, 0, NOW);
  assert.equal(blocked.xiuShi.xianQiaoXianGu.length, 1);
  const mortal = fixture({ kongQiaoFanGu: [aliveGu("tong-pi-gu")] });
  const repeated = jieSuanGuDouShengLiGuiZe(mortal, duiShou("gd-02"), 0, NOW);
  assert.equal(repeated.xiuShi.kongQiaoFanGu.filter((g) => g.guChongId === "tong-pi-gu").length, 2);
});

test("凡境（未达六转/未辟仙窍）仙蛊掉落被门槛跳过，给出提示且不写入", () => {
  const immortal = { ...duiShou("gd-02"), jiangLi: {
    ...duiShou("gd-02").jiangLi, guChongId: "chun-qiu-chan", guChongGaiLv: 1,
  } };
  const old = fixture(); // 默认 zhuanShu 1，未辟仙窍
  const result = jieSuanGuDouShengLiGuiZe(old, immortal, 0, NOW);
  assert.equal(result.xiuShi.xianQiaoXianGu.length, 0);
  assert.ok(result.jiangLi.some((t) => t.includes("未得") && t.includes("修为不足")));
});

test("首通：已巅峰玩家剩余轮数转真元，回真元至少 3（与调息下限一致）", () => {
  const old = fixture({ xiaoJingJie: "巅峰", zhuanShu: 1, zhenYuanYuLiang: 0 });
  const result = jieSuanGuDouShengLiGuiZe(old, duiShou("gd-02"), 0.9, NOW);
  assert.equal(result.shiShouTong, true);
  assert.ok(result.jiangLi.some((t) => t.includes("首通回真元")));
  const shangXian = getNengLiangShangXian(1, old.ziZhi, old.kongQiaoChengShu);
  const yuLiang = getNengLiangYuLiang(old);
  const expected = Math.min(
    shangXian,
    yuLiang + Math.max(3, Math.ceil(shangXian * 0.25)),
  );
  assert.equal(result.xiuShi.zhenYuanYuLiang, expected);
  // 余量为 0、上限足够时，至少回 3，验证 max(3,…) 下限未被丢
  if (shangXian >= 3) {
    assert.ok((result.xiuShi.zhenYuanYuLiang ?? 0) - yuLiang >= 3);
  }
});

test("首通按点推进：甲等与乙等首通后小境界与进度完全一致（不吃资质）", () => {
  const jia = jieSuanGuDouShengLiGuiZe(
    fixture({ ziZhi: "甲等" as XiuShi["ziZhi"] }),
    duiShou("gd-02"),
    0.9,
    NOW,
  );
  const yi = jieSuanGuDouShengLiGuiZe(
    fixture({ ziZhi: "乙等" as XiuShi["ziZhi"] }),
    duiShou("gd-02"),
    0.9,
    NOW,
  );
  assert.equal(jia.xiuShi.zhuanShu, yi.xiuShi.zhuanShu);
  assert.equal(jia.xiuShi.xiaoJingJie, yi.xiuShi.xiaoJingJie);
  assert.equal(jia.xiuShi.xiuXingJinDu, yi.xiuShi.xiuXingJinDu);
});

test("首通：已巅峰且真元已满仍给可见提示，并明示需先突破（P3 零成长不静默）", () => {
  const shangXian = getNengLiangShangXian(1, "乙等" as XiuShi["ziZhi"], undefined);
  const old = fixture({
    xiaoJingJie: "巅峰",
    zhuanShu: 1,
    zhenYuanYuLiang: shangXian,
  });
  const result = jieSuanGuDouShengLiGuiZe(old, duiShou("gd-02"), 0.9, NOW);
  assert.equal(result.xiuShi.zhenYuanYuLiang, shangXian);
  // 满池剩余轮数不静默蒸发：文案明示「需先突破境界」给玩家下一步
  assert.ok(
    result.jiangLi.some((t) => t.includes("剩余") && t.includes("先突破")),
  );
});

test("首通：临近巅峰时部分修为推进，剩余轮数转真元不蒸发", () => {
  // 一转高阶、进度 2/3：首轮升巅峰（tuiJin=1），后续轮无法再修 → 剩余转真元
  const old = fixture({
    xiaoJingJie: "高阶",
    zhuanShu: 1,
    xiuXingJinDu: 2,
    zhenYuanYuLiang: 0,
  });
  const result = jieSuanGuDouShengLiGuiZe(old, duiShou("gd-02"), 0.9, NOW);
  assert.equal(result.xiuShi.xiaoJingJie, "巅峰");
  assert.ok(result.jiangLi.some((t) => t.includes("首通修为")));
  assert.ok(result.jiangLi.some((t) => t.includes("首通回真元")));
  assert.ok((result.xiuShi.zhenYuanYuLiang ?? 0) > (old.zhenYuanYuLiang ?? 0));
});

test("首通：中途触顶且真元已满，修为与「需先突破」提示并存，真元不虚增", () => {
  // 一转高阶、进度 2/3、真元已满：首轮升巅峰（tuiJin=1），剩余轮满池转不出真元
  const shangXian = getNengLiangShangXian(1, "乙等" as XiuShi["ziZhi"], undefined);
  const old = fixture({
    xiaoJingJie: "高阶",
    zhuanShu: 1,
    xiuXingJinDu: 2,
    zhenYuanYuLiang: shangXian,
  });
  const result = jieSuanGuDouShengLiGuiZe(old, duiShou("gd-02"), 0.9, NOW);
  assert.equal(result.xiuShi.xiaoJingJie, "巅峰");
  assert.ok(result.jiangLi.some((t) => t.includes("首通修为")));
  assert.ok(
    result.jiangLi.some((t) => t.includes("剩余") && t.includes("先突破")),
  );
  assert.equal(result.xiuShi.zhenYuanYuLiang, shangXian);
});

test("每日前 3 胜各 +1 主修道痕，第 4 胜起当日不再给", () => {
  let s = fixture();
  const wenAnYou = (jiangLi: string[]) =>
    jiangLi.some((t) => t.includes("主修道痕"));
  for (let i = 1; i <= 3; i += 1) {
    const r = jieSuanGuDouShengLiGuiZe(s, duiShou("gd-01"), 0.9, NOW);
    assert.ok(wenAnYou(r.jiangLi), `第 ${i} 胜应有道痕文案`);
    assert.equal(
      r.xiuShi.daoHenLieBiao.find((d) => d.leiXing === "力道")?.shuLiang,
      i,
    );
    assert.equal(r.xiuShi.guDouDaoHenMeiRi?.yiLing, i);
    // 第 3 胜当次即告知已领满，避免玩家回选对手页才知明日再来
    assert.equal(
      r.jiangLi.some((t) => t.includes("明日再来")),
      i === 3,
      `第 ${i} 胜的「明日再来」提示应仅在第 3 胜出现`,
    );
    s = r.xiuShi;
  }
  // 第 4 胜：当日已满 3，不再给道痕、无文案、计数与道痕量均不增
  const forth = jieSuanGuDouShengLiGuiZe(s, duiShou("gd-01"), 0.9, NOW);
  assert.ok(!wenAnYou(forth.jiangLi), "第 4 胜应无道痕文案");
  assert.equal(
    forth.xiuShi.daoHenLieBiao.find((d) => d.leiXing === "力道")?.shuLiang,
    3,
  );
  assert.equal(forth.xiuShi.guDouDaoHenMeiRi?.yiLing, 3);
  assert.equal(forth.xiuShi.guDouDaoHenMeiRi?.riQi, "2026-01-01");
});

test("跨天自动重置每日道痕计数，旧档缺字段按今日 0 且不回填", () => {
  // 前一日已领满 3：今日首胜应重置为 0 后再 +1
  const yesterday = fixture({
    guDouDaoHenMeiRi: { riQi: "2025-12-31", yiLing: 3 },
    daoHenLieBiao: [{ liuPaiId: "力道", leiXing: "力道", shuLiang: 5 }],
  });
  const r = jieSuanGuDouShengLiGuiZe(yesterday, duiShou("gd-01"), 0.9, NOW);
  assert.equal(
    r.xiuShi.daoHenLieBiao.find((d) => d.leiXing === "力道")?.shuLiang,
    6,
  );
  assert.deepEqual(r.xiuShi.guDouDaoHenMeiRi, { riQi: "2026-01-01", yiLing: 1 });
  assert.ok(r.jiangLi.some((t) => t.includes("主修道痕")));
  // 输入不被改写
  assert.equal(yesterday.guDouDaoHenMeiRi?.yiLing, 3);

  // 旧档完全缺字段：首胜按 0 给 +1，不触发对旧档的批量回填
  const old = fixture();
  assert.equal(old.guDouDaoHenMeiRi, undefined);
  const r2 = jieSuanGuDouShengLiGuiZe(old, duiShou("gd-01"), 0.9, NOW);
  assert.equal(
    r2.xiuShi.daoHenLieBiao.find((d) => d.leiXing === "力道")?.shuLiang,
    1,
  );
  assert.deepEqual(r2.xiuShi.guDouDaoHenMeiRi, { riQi: "2026-01-01", yiLing: 1 });
});

test("每日道痕 +1 踏进千道临界时追加可见爆体警告，但不写压力、不判失败", () => {
  // 主修光道 999、暗道已 1000：本胜 +1 → 光道 1000，正踩重度冲突临界
  const linJie = fixture({
    zhuXiuLiuPai: "光道",
    daoHenLieBiao: [
      { liuPaiId: "光道", leiXing: "光道", shuLiang: 999 },
      { liuPaiId: "暗道", leiXing: "暗道", shuLiang: 1000 },
    ],
    kongQiaoYaLi: 10,
    kongQiaoFengXianZhuangTai: "无",
  });
  const r = jieSuanGuDouShengLiGuiZe(linJie, duiShou("gd-01"), 0.9, NOW);
  assert.equal(
    r.xiuShi.daoHenLieBiao.find((d) => d.leiXing === "光道")?.shuLiang,
    1000,
  );
  assert.ok(r.jiangLi.some((t) => t.includes("主修道痕")));
  assert.ok(
    r.jiangLi.some((t) => t.includes("道痕临界") && t.includes("爆体")),
    "踩线必须给可见警告",
  );
  // 实验期单变量豁免：压力与风险状态原样保留，不因蛊斗结算被改写
  assert.equal(r.xiuShi.kongQiaoYaLi, 10);
  assert.equal(r.xiuShi.kongQiaoFengXianZhuangTai, "无");
  assert.equal(r.xiuShi.guDouDaoHenMeiRi?.yiLing, 1);

  // 未踩线（光道 998→999，暗道 999）不预警，避免噪音
  const anQuan = fixture({
    zhuXiuLiuPai: "光道",
    daoHenLieBiao: [
      { liuPaiId: "光道", leiXing: "光道", shuLiang: 998 },
      { liuPaiId: "暗道", leiXing: "暗道", shuLiang: 999 },
    ],
  });
  const r2 = jieSuanGuDouShengLiGuiZe(anQuan, duiShou("gd-01"), 0.9, NOW);
  assert.ok(!r2.jiangLi.some((t) => t.includes("道痕临界")));

  // 已临界玩家（光 1000 / 暗 1000）再胜：属于存量风险，不重复刷同款警告
  const yiLinJie = fixture({
    zhuXiuLiuPai: "光道",
    daoHenLieBiao: [
      { liuPaiId: "光道", leiXing: "光道", shuLiang: 1000 },
      { liuPaiId: "暗道", leiXing: "暗道", shuLiang: 1000 },
    ],
  });
  const r3 = jieSuanGuDouShengLiGuiZe(yiLinJie, duiShou("gd-01"), 0.9, NOW);
  assert.equal(
    r3.xiuShi.daoHenLieBiao.find((d) => d.leiXing === "光道")?.shuLiang,
    1001,
  );
  assert.ok(
    !r3.jiangLi.some((t) => t.includes("道痕临界")),
    "存量临界不重复警告，避免每胜刷同一段话",
  );
});

test("六转及以上蛊斗胜利不发道痕（仙境道痕另由渡劫/炼化产出）", () => {
  const xian = fixture({ zhuanShu: 6, xianQiaoLeiXing: "福地" });
  const r = jieSuanGuDouShengLiGuiZe(xian, duiShou("gd-01"), 0.9, NOW);
  assert.equal(r.xiuShi.daoHenLieBiao.length, 0);
  assert.equal(r.xiuShi.guDouDaoHenMeiRi, undefined);
  assert.ok(!r.jiangLi.some((t) => t.includes("主修道痕")));
});

test("只读今日蛊斗道痕次数：今日如实、跨天/缺字段/坏值按 0 且不改存档", () => {
  const jinRi = fixture({ guDouDaoHenMeiRi: { riQi: "2026-01-01", yiLing: 2 } });
  assert.equal(duQuGuDouDaoHenMeiRi(jinRi, NOW), 2);
  assert.deepEqual(jinRi.guDouDaoHenMeiRi, { riQi: "2026-01-01", yiLing: 2 });

  const zuoRi = fixture({ guDouDaoHenMeiRi: { riQi: "2025-12-31", yiLing: 3 } });
  assert.equal(duQuGuDouDaoHenMeiRi(zuoRi, NOW), 0);
  assert.deepEqual(zuoRi.guDouDaoHenMeiRi, { riQi: "2025-12-31", yiLing: 3 });

  assert.equal(duQuGuDouDaoHenMeiRi(fixture(), NOW), 0);
  assert.equal(
    duQuGuDouDaoHenMeiRi(
      fixture({ guDouDaoHenMeiRi: { riQi: "2026-01-01", yiLing: NaN } }),
      NOW,
    ),
    0,
  );
  assert.equal(
    duQuGuDouDaoHenMeiRi(
      fixture({ guDouDaoHenMeiRi: { riQi: "2026-01-01", yiLing: -1 } }),
      NOW,
    ),
    0,
  );
});
