import assert from "node:assert/strict";
import test from "node:test";
import {
  GU_JU_PEI_ZHI,
  chuShiYunZhuan,
  cuiGu,
  fenPeiWeiShi,
  jiSuanShiXing,
  jieShaZhao,
  jieSuanKeTongGuan,
  jieXiYunZhuan,
  jinRuXiaYiXun,
  kaiZhan,
  quZaiJieDiRen,
  siWangHuiSu,
  zhiXingDong,
} from "@/lib/guJu";

test("开局：三蛊、食料各两份、春秋蝉三次、第一旬", () => {
  const state = chuShiYunZhuan();
  assert.equal(state.guList.length, 3);
  assert.equal(state.xun, 1);
  assert.equal(state.jieDuan, "xuanZe");
  assert.equal(state.chunQiuChan, 3);
  // 三只蛊各配两份同食性食料；同食性会合并计数，按总量断言
  const shiLiaoZong = Object.values(state.shiLiao).reduce((a, b) => a + b, 0);
  assert.equal(shiLiaoZong, 6);
  for (const gu of state.guList) {
    assert.ok(state.shiLiao[gu.shiXing] >= 2);
    assert.equal(gu.baoShiDu, 70);
  }
});

test("食性映射：关键词优先，流派兜底", () => {
  assert.equal(jiSuanShiXing({ shiWu: "兽肉", liuPai: "力道" }), "血食");
  assert.equal(jiSuanShiXing({ shiWu: "月光石", liuPai: "月道" }), "月华");
  assert.equal(jiSuanShiXing({ shiWu: "", liuPai: "木道" }), "草木");
  assert.equal(jiSuanShiXing({ shiWu: "", liuPai: "魂道" }), "灵气");
});

test("喂食：只扣对应食性，不溢出上限", () => {
  const state = chuShiYunZhuan();
  const gu = state.guList[0];
  const before = state.shiLiao[gu.shiXing];
  const result = fenPeiWeiShi(state, [{ guChongId: gu.guChongId, fenShu: 5 }]);
  const fed = result.state.guList.find((g) => g.guChongId === gu.guChongId);
  assert.ok(fed);
  // 70 → 100 只需 1 份；剩余食料保留
  assert.equal(fed.baoShiDu, 100);
  assert.equal(result.state.shiLiao[gu.shiXing], before - 1);
  assert.equal(state.shiLiao[gu.shiXing], before, "原状态不被改写");
});

test("旬末：每只蛊掉 20 饱食，归零陨落", () => {
  const state = chuShiYunZhuan();
  state.guList = state.guList.map((gu, i) =>
    i === 0 ? { ...gu, baoShiDu: 20 } : gu,
  );
  const { state: next } = jinRuXiaYiXun(state);
  assert.equal(next.xun, 2);
  assert.equal(next.guList[0].baoShiDu, 0);
  assert.equal(next.guList[1].baoShiDu, 50);
});

test("觅食加食料；劫掠必入战斗", () => {
  const state = chuShiYunZhuan();
  const miShi = zhiXingDong(state, "miShi", 0.9);
  assert.equal(miShi.state.jieDuan, "xuanZe");
  const jieLue = zhiXingDong(state, "jieLue", 0.9);
  assert.equal(jieLue.state.jieDuan, "zhanDou");
  assert.ok(jieLue.state.diRen);
});

test("催蛊：扣真元与该蛊饱食，敌人掉血；真元不足时拒绝", () => {
  const diRen = quZaiJieDiRen(4);
  assert.ok(diRen);
  const state = kaiZhan(chuShiYunZhuan(), diRen);
  const gu = state.guList[0];
  const result = cuiGu(state, gu.guChongId);
  assert.ok(result.state.diRenXueLiang < state.diRenXueLiang);
  // 催蛊 -2 后敌人回合回 3，且不超过上限
  assert.equal(
    result.state.zhenYuan,
    Math.min(state.zhenYuanShangXian, state.zhenYuan - gu.zhuanShu * 2 + 3),
  );
  assert.equal(result.state.guList[0].baoShiDu, gu.baoShiDu - 5);

  const noZhenYuan = { ...state, zhenYuan: 0 };
  const blocked = cuiGu(noZhenYuan, gu.guChongId);
  assert.equal(blocked.state.diRenXueLiang, state.diRenXueLiang);
});

test("杀招：配方齐时成功伤敌，失败则反噬自身", () => {
  const diRen = quZaiJieDiRen(4);
  assert.ok(diRen);
  const state = kaiZhan(chuShiYunZhuan(), diRen);
  const cheng = jieShaZhao(state, "sj-yue-shi", 0);
  assert.ok(cheng.state.diRenXueLiang < state.diRenXueLiang);

  const bai = jieShaZhao(state, "sj-yue-shi", 0.99);
  assert.equal(bai.state.diRenXueLiang, state.diRenXueLiang);
  assert.ok(bai.state.xueLiang < state.xueLiang);
});

test("春秋蝉：死亡回溯保留蛊并扣饱食，充能归零即局终", () => {
  const state = chuShiYunZhuan();
  state.benXunKuaiZhao = {
    xun: 1,
    guList: state.guList.map((gu) => ({ ...gu })),
    shiLiao: { ...state.shiLiao },
    xueLiang: state.xueLiang,
    zhenYuan: state.zhenYuan,
    chunQiuChan: state.chunQiuChan,
  };
  const back = siWangHuiSu(state, 0.99);
  assert.equal(back.jieDuan, "siWang");
  assert.equal(back.chunQiuChan, 2);
  assert.equal(back.guList.length, 3);
  assert.equal(back.guList[0].baoShiDu, 70 - GU_JU_PEI_ZHI.HUI_SU_DIAO_BAO_SHI);
  assert.equal(back.xueLiang, back.xueLiangShangXian);

  const exhausted = siWangHuiSu({ ...state, chunQiuChan: 0 }, 0.99);
  assert.equal(exhausted.jieDuan, "zhongJu");
});

test("第十二旬喂食后通关，并标记通关类型", () => {
  const state = chuShiYunZhuan();
  state.xun = 12;
  state.jieDuan = "weiShi";
  const { state: next } = jinRuXiaYiXun(state);
  assert.equal(next.jieDuan, "zhongJu");
  assert.equal(next.jieJuLeiXing, "tongGuan");
  assert.equal(jieSuanKeTongGuan(next), true);
});

test("安全读档：坏档返回 null", () => {
  assert.equal(jieXiYunZhuan(null), null);
  assert.equal(jieXiYunZhuan({}), null);
  assert.equal(jieXiYunZhuan({ banBen: 2, guList: [], xun: 1 }), null);
  assert.equal(
    jieXiYunZhuan({ banBen: 1, guList: [], xun: 1 }),
    null,
  );
  const good = chuShiYunZhuan();
  assert.ok(jieXiYunZhuan(JSON.parse(JSON.stringify(good))));
});
