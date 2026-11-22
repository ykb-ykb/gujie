import assert from "node:assert/strict";
import test from "node:test";
import { guChongList, shaZhaoList } from "@/data/mock";
import {
  FAN_JING_FANG_SHI_SHANG_PIN,
  jiSuanFangShiHeJi,
} from "@/data/mock/fanJingFangShiData";
import { gouMaiFanGuGuiZe } from "@/lib/fanJingFangShi";
import type { ChiYouGuChong } from "@/types/guChong";
import type { XiuShi } from "@/types/xiuShi";

const NOW = "2026/1/1 00:00:00";

/** 仅内存测试数据，不读取或写入任何真实用户存档。 */
function fixture(partial: Partial<XiuShi> = {}): XiuShi {
  return {
    xianJiBianHao: "TEST-FIXTURE", mingCheng: "内存测试", chuShen: "散修",
    suoShuShiLi: "散修联盟", zhuanShu: 2, xiaoJingJie: "初阶", ziZhi: "乙等" as XiuShi["ziZhi"],
    shiJueTi: "无", zhuXiuLiuPai: "力道", fuXiuLiuPai: [], xianYuanShi: 0,
    yuanShi: 104, zhenYuanYuLiang: 20, shouYuanShengYu: 200,
    dangQianWeiZhi: "测试空间", zhuangTai: "待命", shengWangZhi: 0,
    kongQiaoFanGu: [], xianQiaoXianGu: [], daoHenLieBiao: [], chouHenLieBiao: [],
    zaiBanChiLing: [], xiangHuoYuanLi: 0, xiangHuoChengHao: "无",
    leiJiGongFengJinE: 0, qiYun: 0, qiYunShangXian: 0, beiBao: [], ...partial,
  };
}

function gu(
  guChongId: string,
  zhuangTai: ChiYouGuChong["zhuangTai"] = "存活",
): ChiYouGuChong {
  return {
    guChongId, zhuangTai, baoShiDu: 70, shiBenMingGu: false,
    jiTuoWeiZhi: "空窍", huoDeShiJian: "旧时间", shangCiWeiYangShiJian: "旧时间",
  };
}

test("货单恰为万我四只真实凡蛊，价格合法且总价为 76", () => {
  const ids = FAN_JING_FANG_SHI_SHANG_PIN.map((item) => item.guChongId);
  assert.equal(new Set(ids).size, 4);
  assert.equal(jiSuanFangShiHeJi(), 76);
  for (const shangPin of FAN_JING_FANG_SHI_SHANG_PIN) {
    const gu = guChongList.find((item) => item.id === shangPin.guChongId);
    assert.ok(gu);
    assert.equal(gu.shiXianGu, false);
    assert.equal(Number.isSafeInteger(shangPin.jiaGe), true);
    assert.ok(shangPin.jiaGe > 0);
  }
  const wanWo = shaZhaoList.find((item) => item.id === "sz-002");
  assert.ok(wanWo);
  const peiFangIds = wanWo.suoXuGuChong.map((mingCheng) =>
    guChongList.find((item) => item.mingCheng === mingCheng)?.id,
  );
  assert.deepEqual([...ids].sort(), [...peiFangIds].sort());
});

test("二转逐只购齐四蛊，逐次静态扣价并保留无关字段", () => {
  let current = fixture();
  for (const shangPin of FAN_JING_FANG_SHI_SHANG_PIN) {
    const before = current;
    const result = gouMaiFanGuGuiZe(current, shangPin.guChongId, NOW);
    assert.equal(result.ok, true);
    assert.equal(result.xiuShi.yuanShi, before.yuanShi - shangPin.jiaGe);
    const xinGu = result.xiuShi.kongQiaoFanGu.at(-1);
    assert.equal(xinGu?.guChongId, shangPin.guChongId);
    assert.equal(xinGu?.zhuangTai, "存活");
    assert.equal(xinGu?.baoShiDu, 80);
    assert.equal(xinGu?.huoDeShiJian, NOW);
    assert.equal(xinGu?.shangCiWeiYangShiJian, NOW);
    assert.equal(result.xiuShi.qiYun, before.qiYun);
    assert.equal(result.xiuShi.xianQiaoXianGu, before.xianQiaoXianGu);
    assert.equal(
      before.kongQiaoFanGu.length,
      result.xiuShi.kongQiaoFanGu.length - 1,
    );
    current = result.xiuShi;
  }
  assert.equal(current.yuanShi, 28);
  assert.equal(current.kongQiaoFanGu.length, 4);
});

test("余额不足、非货单、不存在及仙蛊 ID 均失败并返回原引用", () => {
  const cases: Array<[XiuShi, string]> = [
    [fixture({ yuanShi: 7 }), "xiong-li-gu"],
    [fixture(), "xiao-guang-gu"],
    [fixture(), "bu-cun-zai-gu"],
    [fixture(), "chun-qiu-chan"],
  ];
  for (const [old, id] of cases) {
    const result = gouMaiFanGuGuiZe(old, id, NOW);
    assert.equal(result.ok, false);
    assert.equal(result.xiuShi, old);
  }
});

test("一转不能购买三转蛊，但能购买一转熊力蛊", () => {
  const locked = fixture({ zhuanShu: 1 });
  const result = gouMaiFanGuGuiZe(locked, "li-qi-gu", NOW);
  assert.equal(result.ok, false);
  assert.match(result.msg, /需2转/);
  assert.equal(result.xiuShi, locked);

  const allowed = gouMaiFanGuGuiZe(locked, "xiong-li-gu", NOW);
  assert.equal(allowed.ok, true);
  assert.equal(allowed.xiuShi.yuanShi, 96);
});

test("空窍已有非陨落同蛊时拒绝重复购买", () => {
  for (const zhuangTai of ["存活", "沉眠", "饥饿"] as const) {
    const old = fixture({ kongQiaoFanGu: [gu("xiong-li-gu", zhuangTai)] });
    const result = gouMaiFanGuGuiZe(old, "xiong-li-gu", NOW);
    assert.equal(result.ok, false);
    assert.equal(result.xiuShi, old);
    assert.equal(old.kongQiaoFanGu.length, 1);
  }
});

test("仅有陨落同蛊时可再购，旧陨落条目原样保留", () => {
  const dead = gu("xiong-li-gu", "陨落");
  const old = fixture({ kongQiaoFanGu: [dead] });
  const result = gouMaiFanGuGuiZe(old, "xiong-li-gu", NOW);
  assert.equal(result.ok, true);
  assert.equal(result.xiuShi.kongQiaoFanGu[0], dead);
  assert.equal(result.xiuShi.kongQiaoFanGu[1].zhuangTai, "存活");
  assert.equal(old.kongQiaoFanGu.length, 1);
});

test("非法元石按零处理，失败不写也不修改 fixture", () => {
  for (const yuanShi of [Number.NaN, -1, 1.5, Number.POSITIVE_INFINITY]) {
    const old = fixture({ yuanShi });
    const result = gouMaiFanGuGuiZe(old, "xiong-li-gu", NOW);
    assert.equal(result.ok, false);
    assert.equal(result.xiuShi, old);
    assert.match(result.msg, /尚缺 8 枚/);
  }
});

test("旧档缺空窍数组按空数组读取，成功时才生成新数组", () => {
  const old = { ...fixture({ yuanShi: 8 }), kongQiaoFanGu: undefined } as unknown as XiuShi;
  const result = gouMaiFanGuGuiZe(old, "xiong-li-gu", NOW);
  assert.equal(result.ok, true);
  assert.equal(result.xiuShi.yuanShi, 0);
  assert.equal(result.xiuShi.kongQiaoFanGu.length, 1);
  assert.equal(old.kongQiaoFanGu, undefined);
});

test("非法境界与缺元石旧档不抛错、不写入", () => {
  for (const old of [
    fixture({ zhuanShu: 0 }),
    fixture({ zhuanShu: 1.5 }),
    { ...fixture(), yuanShi: undefined } as unknown as XiuShi,
  ]) {
    const result = gouMaiFanGuGuiZe(old, "xiong-li-gu", NOW);
    assert.equal(result.ok, false);
    assert.equal(result.xiuShi, old);
  }
});

test("同 ID 连续购买只成功一次，余额与蛊数不重复变化", () => {
  const old = fixture({ yuanShi: 100 });
  const first = gouMaiFanGuGuiZe(old, "xiong-li-gu", NOW);
  assert.equal(first.ok, true);
  const second = gouMaiFanGuGuiZe(first.xiuShi, "xiong-li-gu", NOW);
  assert.equal(second.ok, false);
  assert.equal(second.xiuShi, first.xiuShi);
  assert.equal(second.xiuShi.yuanShi, 92);
  assert.equal(second.xiuShi.kongQiaoFanGu.length, 1);
  assert.equal(old.kongQiaoFanGu.length, 0);
});
