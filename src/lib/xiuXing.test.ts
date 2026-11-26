import assert from "node:assert/strict";
import test from "node:test";
import type { XiuShi } from "@/types/xiuShi";
import { GuShiXiaoJingJie } from "@/types/guXiu";
import {
  DA_ZUO_PEI_ZHI,
  MEI_DANG_SUO_XU_LUN,
  daZuoYiLun,
  daZuoXiuXingGuiZe,
  jiBenJinDu,
  qingLingXiuXingJinDu,
} from "@/lib/xiuXing";
import { tuiJinFanJingShiJian } from "@/lib/shiJieShiJian";
import { duQuKongQiaoYaLi } from "@/lib/kongQiaoYaLi";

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
    xianYuanShi: 0,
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
    yiZhiLianGuFang: [],
    yiZhiShaZhao: [],
    ...partial,
  };
}

test("旧档缺 xiuXingJinDu / 非法 xiaoJingJie 按 0/初阶读，不写回", () => {
  // 缺 xiuXingJinDu
  const old1 = fixture({ xiuXingJinDu: undefined });
  const r1 = daZuoYiLun(old1, false);
  assert.equal(r1.bianHua, true);
  assert.equal(r1.xiuShi.xiuXingJinDu, 1); // 乙 +1
  assert.equal(r1.xiuShi.xiaoJingJie, "初阶");

  // 非法 xiaoJingJie 归一为初阶后再推进，不把非法值写回
  const old2 = fixture({ xiaoJingJie: "不存在的境界" as XiuShi["xiaoJingJie"], xiuXingJinDu: undefined });
  const r2 = daZuoYiLun(old2, false);
  assert.equal(r2.xiuShi.xiaoJingJie, "初阶");
  assert.equal(r2.xiuShi.xiuXingJinDu, 1);

  // 非法进度（NaN / 负数 / 超大）按 0 或 clamp 归一，不崩溃、不越界
  for (const bad of [Number.NaN, -5, 9999]) {
    const r = daZuoYiLun(fixture({ xiuXingJinDu: bad as unknown as number }), false);
    assert.ok(r.xiuShi.xiuXingJinDu! >= 0);
    assert.ok(r.xiuShi.xiuXingJinDu! < MEI_DANG_SUO_XU_LUN[1]);
  }
});

test("非十绝体（1–5）也能推进小境界", () => {
  for (const zhuan of [1, 2, 3, 4, 5]) {
    const r = daZuoXiuXingGuiZe(
      fixture({ zhuanShu: zhuan, shiJueTi: "无", zhenYuanYuLiang: 10 }),
      false
    );
    assert.equal(r.ok, true, `${zhuan} 转应可打坐`);
    assert.equal(r.xiuShi.xiuXingJinDu, 1);
    assert.equal(r.yaLiShiJian.length, 0); // 非十绝体无压力事件
  }
  // 六转以上不可打坐且不改写（返回同一引用）
  const input6 = fixture({ zhuanShu: 6 });
  const r6 = daZuoXiuXingGuiZe(input6, false);
  assert.equal(r6.ok, false);
  assert.equal(r6.xiuShi, input6);
});

test("每轮进度累加、满档升一阶、单轮不连跳、溢出归零", () => {
  // 一转所需 3，乙 +1/轮
  let cur = fixture();
  const r1 = daZuoXiuXingGuiZe(cur, false);
  assert.equal(r1.xiuShi.xiuXingJinDu, 1);
  assert.equal(r1.xiuShi.xiaoJingJie, "初阶");
  cur = r1.xiuShi;

  const r2 = daZuoXiuXingGuiZe(cur, false);
  assert.equal(r2.xiuShi.xiuXingJinDu, 2);
  cur = r2.xiuShi;

  const r3 = daZuoXiuXingGuiZe(cur, false); // 2+1=3 升中阶，归零
  assert.equal(r3.xiuShi.xiaoJingJie, "中阶");
  assert.equal(r3.xiuShi.xiuXingJinDu, 0);
  assert.ok(r3.msg.includes("中阶"));

  // 单轮不连跳：甲等 +2，从高阶满档溢出也只升一档且归零
  const gaoJia = fixture({
    zhuanShu: 1,
    xiaoJingJie: "高阶",
    xiuXingJinDu: 2, // clamp 后为 2（所需 3，上界 2）
    ziZhi: "甲等" as XiuShi["ziZhi"],
  });
  const sheng = daZuoYiLun(gaoJia, false);
  assert.equal(sheng.xiuShi.xiaoJingJie, "巅峰");
  assert.equal(sheng.xiuShi.xiuXingJinDu, 0); // 溢出归零，不残留 1
  assert.equal(sheng.daoDaDianFeng, true);
});

test("巅峰后无变化", () => {
  const peak = fixture({ xiaoJingJie: "巅峰", xiuXingJinDu: 0 });
  const r = daZuoXiuXingGuiZe(peak, false);
  assert.equal(r.ok, false);
  assert.equal(r.xiuShi, peak);
  assert.equal(r.msg.includes("巅峰"), true);

  const yi = daZuoYiLun(peak, false);
  assert.equal(yi.bianHua, false);
  assert.equal(yi.daoDaDianFeng, true);
});

test("巅峰真元未满可静修回元（防升仙失败卡死）", () => {
  const peak = fixture({
    xiaoJingJie: "巅峰",
    xiuXingJinDu: 0,
    zhenYuanYuLiang: 2,
  });
  const r = daZuoXiuXingGuiZe(peak, false);
  assert.equal(r.ok, true);
  assert.equal(r.msg.includes("静修"), true);
  assert.equal(r.xiuShi.xiaoJingJie, "巅峰");
  assert.equal(r.xiuShi.xiuXingJinDu, 0);
  assert.ok((r.xiuShi.zhenYuanYuLiang ?? 0) > 2);
});

test("甲等 +2 / 乙丙丁 +1", () => {
  assert.equal(jiBenJinDu("甲等" as XiuShi["ziZhi"]), 2);
  assert.equal(jiBenJinDu("乙等" as XiuShi["ziZhi"]), 1);
  assert.equal(jiBenJinDu("丙等" as XiuShi["ziZhi"]), 1);
  assert.equal(jiBenJinDu("丁等" as XiuShi["ziZhi"]), 1);

  const jia = daZuoYiLun(
    fixture({ ziZhi: "甲等" as XiuShi["ziZhi"] }),
    false
  );
  assert.equal(jia.xiuShi.xiuXingJinDu, 2);

  const yi = daZuoYiLun(fixture({ ziZhi: "乙等" as XiuShi["ziZhi"] }), false);
  assert.equal(yi.xiuShi.xiuXingJinDu, 1);
});

test("真元辅助：足则消耗 5 再回气 3；不足不消耗不加成不阻断；旧档缺字段不 NaN", () => {
  // 足：乙 +1 +1 = 2，消耗真元 5、回气 3，净 -2
  const enough = daZuoXiuXingGuiZe(
    fixture({ zhenYuanYuLiang: 10, ziZhi: "乙等" as XiuShi["ziZhi"] }),
    true
  );
  assert.equal(enough.ok, true);
  assert.equal(enough.xiuShi.xiuXingJinDu, 2);
  assert.equal(enough.xiuShi.zhenYuanYuLiang, 8);

  // 不足（< 5）：不扣辅助、不加成，但打坐回气 +3
  const insufficient = daZuoXiuXingGuiZe(
    fixture({ zhenYuanYuLiang: 3, ziZhi: "乙等" as XiuShi["ziZhi"] }),
    true
  );
  assert.equal(insufficient.ok, true);
  assert.equal(insufficient.xiuShi.xiuXingJinDu, 1);
  assert.equal(insufficient.xiuShi.zhenYuanYuLiang, 6);

  // daZuoYiLun 层：不足时 kouZhenYuan 为 0
  const yiLun = daZuoYiLun(fixture({ zhenYuanYuLiang: 3 }), true);
  assert.equal(yiLun.kouZhenYuan, 0);

  // 旧档缺 zhenYuanYuLiang：读满值 10，辅助 -5 回气 +3 且不 NaN
  const oldSave = fixture({ zhenYuanYuLiang: undefined });
  const r = daZuoXiuXingGuiZe(oldSave, true);
  assert.equal(r.ok, true);
  assert.equal(Number.isFinite(r.xiuShi.zhenYuanYuLiang!), true);
  assert.equal(r.xiuShi.zhenYuanYuLiang, 8);
});

test("打坐回气：空真元 +3、上限内不溢出、提示含回气", () => {
  // 0 → 3
  const kong = daZuoXiuXingGuiZe(
    fixture({ zhenYuanYuLiang: 0 }),
    false
  );
  assert.equal(kong.ok, true);
  assert.equal(kong.xiuShi.zhenYuanYuLiang, 3);
  assert.ok(kong.msg.includes("回气"));

  // 9 → 上限 10
  const man = daZuoXiuXingGuiZe(fixture({ zhenYuanYuLiang: 9 }), false);
  assert.equal(man.xiuShi.zhenYuanYuLiang, 10);

  // 满真元不超出上限
  const full = daZuoXiuXingGuiZe(fixture({ zhenYuanYuLiang: 10 }), false);
  assert.equal(full.xiuShi.zhenYuanYuLiang, 10);
});

test("qingLingXiuXingJinDu 返回初阶且进度归零（partial，不覆盖转数）", () => {
  const cleared = qingLingXiuXingJinDu();
  assert.deepEqual(cleared, {
    xiaoJingJie: GuShiXiaoJingJie.CHU_JIE,
    xiuXingJinDu: 0,
  });
  // 展开进 partial 不影响其它字段
  const merged: Partial<XiuShi> = { zhuanShu: 2, ...cleared };
  assert.equal(merged.zhuanShu, 2);
  assert.equal(merged.xiaoJingJie, "初阶");
});

test("单次调用：时间/压力/真元各结算一次，不重复；十绝体事件透传且同状态不重复扣", () => {
  // 十绝体：一轮 = 时间 +3 月、压力 +3、真元不扣、进度 +1（乙）
  const start = fixture({
    shiJueTi: "北冥冰魄体",
    kongQiaoYaLi: 50,
    zhenYuanYuLiang: 10,
    shouYuanShengYu: 200,
    shiJieKuaiJinYue: 0,
  });
  const r = daZuoXiuXingGuiZe(start, false);
  assert.equal(r.ok, true);
  // 时间：3 个月未凑整年 → 寿元不减，月余数 +3
  assert.equal(r.xiuShi.shouYuanShengYu, 200);
  assert.equal(r.xiuShi.shiJieKuaiJinYue, 3);
  // 压力：50 + 3 = 53（未达走火阈值 60），无事件
  assert.equal(duQuKongQiaoYaLi(r.xiuShi), 53);
  assert.deepEqual(r.yaLiShiJian, []);
  // 进度 +1
  assert.equal(r.xiuShi.xiuXingJinDu, 1);
  // 真元不动（未开辅助）
  assert.equal(r.xiuShi.zhenYuanYuLiang, 10);

  // 触发走火：59 +3 → 62 走火一次，寿元 -50（SHI_JUE_TI_ZOU_HUO_RU_MO.SHOU_YUAN_KOU_CHU）
  const zouHuoStart = fixture({
    shiJueTi: "北冥冰魄体",
    kongQiaoYaLi: 59,
    daoHenLieBiao: [{ liuPaiId: "冰雪道", leiXing: "冰雪道", shuLiang: 100 }],
    shouYuanShengYu: 200,
  });
  const zou = daZuoXiuXingGuiZe(zouHuoStart, false);
  assert.deepEqual(zou.yaLiShiJian, ["走火"]);
  assert.equal(zou.xiuShi.shouYuanShengYu, 150);
  assert.equal(zou.xiuShi.daoHenLieBiao[0].shuLiang, 90);

  // 同状态继续：不再触发走火，不重复扣减
  const again = daZuoXiuXingGuiZe(zou.xiuShi, false);
  assert.deepEqual(again.yaLiShiJian, []);
  assert.equal(again.xiuShi.shouYuanShengYu, 150);
  assert.equal(again.xiuShi.daoHenLieBiao[0].shuLiang, 90);

  // 真元辅助：一次调用只消耗一次（-5 回气 +3 = 8）
  const fuZhu = daZuoXiuXingGuiZe(
    fixture({ zhenYuanYuLiang: 10, ziZhi: "乙等" as XiuShi["ziZhi"] }),
    true
  );
  assert.equal(fuZhu.xiuShi.zhenYuanYuLiang, 8);
  assert.equal(fuZhu.xiuShi.xiuXingJinDu, 2);
});

test("tuiJinFanJingShiJian：累计满 12 扣 1 年、字段正确累加、寿元不足不改写（含旧档缺字段）", () => {
  // 旧档缺 shiJieKuaiJinNian / shiJieKuaiJinYue（键不存在）：按 0 读，满 12 扣 1 年
  const oldSave = fixture();
  assert.equal("shiJieKuaiJinNian" in oldSave, false);
  assert.equal("shiJieKuaiJinYue" in oldSave, false);
  const r = tuiJinFanJingShiJian(oldSave, 12);
  assert.equal(r.ok, true);
  assert.equal(r.kouNian, 1);
  assert.equal(r.xiuShi.shouYuanShengYu, 199);
  assert.equal(r.xiuShi.shiJieKuaiJinNian, 1);
  assert.equal(r.xiuShi.shiJieKuaiJinYue, 0);

  // 累计：余数 10 + 3 = 13 → 扣 1 年，余 1
  const carry = tuiJinFanJingShiJian(
    fixture({ shiJieKuaiJinYue: 10, shiJieKuaiJinNian: 5 }),
    3
  );
  assert.equal(carry.kouNian, 1);
  assert.equal(carry.xiuShi.shiJieKuaiJinNian, 6);
  assert.equal(carry.xiuShi.shiJieKuaiJinYue, 1);

  // 不足 12 个月不扣年
  const noYear = tuiJinFanJingShiJian(fixture(), 3);
  assert.equal(noYear.kouNian, 0);
  assert.equal(noYear.xiuShi.shouYuanShengYu, 200);
  assert.equal(noYear.xiuShi.shiJieKuaiJinYue, 3);

  // 寿元不足：扣后 < 1 → ok false，不改写
  const poor = fixture({ shouYuanShengYu: 1, shiJieKuaiJinYue: 0 });
  const fail = tuiJinFanJingShiJian(poor, 12);
  assert.equal(fail.ok, false);
  assert.equal(fail.xiuShi, poor);
  assert.equal(fail.xiuShi.shouYuanShengYu, 1);

  // 非法/零月数：ok false 不改写（返回同一引用）
  const zeroInput = fixture();
  const zero = tuiJinFanJingShiJian(zeroInput, 0);
  assert.equal(zero.ok, false);
  assert.equal(zero.xiuShi, zeroInput);
});

test("配置常量与推导一致（UI +3 压力 / 每轮 3 个月）", () => {
  assert.equal(DA_ZUO_PEI_ZHI.MEI_LUN_GU_JIE_YUE, 3);
  assert.equal(DA_ZUO_PEI_ZHI.SHI_JUE_TI_YA_LI_MEI_YUE, 1);
  // UI 显示的「+3」压力由这两个常量推导
  const meiLunYaLi =
    DA_ZUO_PEI_ZHI.MEI_LUN_GU_JIE_YUE * DA_ZUO_PEI_ZHI.SHI_JUE_TI_YA_LI_MEI_YUE;
  assert.equal(meiLunYaLi, 3);
  assert.equal(DA_ZUO_PEI_ZHI.ZHEN_YUAN_FU_ZHU_XIAO_HAO, 5);
  assert.equal(DA_ZUO_PEI_ZHI.ZHEN_YUAN_FU_ZHU_JIN_DU, 1);
  assert.equal(DA_ZUO_PEI_ZHI.MEI_LUN_HUI_ZHEN_YUAN, 3);
});
