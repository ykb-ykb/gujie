import assert from "node:assert/strict";
import test from "node:test";
import {
  DANG_QIAN_BAN_BEN,
  GU_JU_PEI_ZHI,
  GU_JU_SHA_ZHAO,
  GU_JU_SHI_XING,
  GU_JU_JIAO_XUE_SHUN_XU,
  GU_JU_JIAO_XUE_WEN_AN,
  GU_JU_MEI_RI_SHOU_SHENG_DAO_HEN,
  panDuanJiaoXueDuan,
  chuShiYunZhuan,
  cuiGu,
  duQuGuJuDaoHenMeiRi,
  fenPeiWeiShi,
  jiSuanBinEGuShu,
  jiSuanCaiShiFenShu,
  jiSuanDiRenYiTu,
  jiSuanGuJuMeiRiShouShengDaoHen,
  jiSuanKeZhiXiShu,
  jiSuanKeYangGuShu,
  jiSuanMeiXunXuYaoFen,
  jiSuanRongLiang,
  jiSuanShaZhaoBaoShiZongHaoFei,
  jiSuanShaZhaoShangHai,
  jiSuanShiXing,
  jiSuanYaEJiaShang,
  jieShaZhao,
  jieSuanKeTongGuan,
  jieXiYunZhuan,
  jinRuXiaYiXun,
  lieChuShiKongFengXian,
  qianYiV1ToV2,
  kaiZhan,
  quDeBenDiRiQi,
  quZaiJieDiRen,
  shiFouZaiJieDiRen,
  shengChengJuZhongZhiShi,
  siWangHuiSu,
  taoPao,
  tiaoXi,
  tongJiShiLiao,
  tuPo,
  yuCeShaZhao,
  zhiXingDong,
} from "@/lib/guJu";
import type { GuJuDiRen, GuJuJiaoXueDuan, GuJuYunZhuan } from "@/lib/guJu";
import type { XiuShi } from "@/types/xiuShi";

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

test("旬末：每只蛊掉 20 饱食，归零进入濒死而非当场死（P0-c）", () => {
  const state = chuShiYunZhuan();
  state.guList = state.guList.map((gu, i) =>
    i === 0 ? { ...gu, baoShiDu: 20 } : gu,
  );
  const { state: next } = jinRuXiaYiXun(state);
  assert.equal(next.xun, 2);
  assert.equal(next.guList[0].baoShiDu, 0);
  assert.equal(next.guList[0].binSi, 1, "第 1 旬归零只进濒死");
  assert.equal(next.guList[1].baoShiDu, 50);
  assert.equal(next.guList[1].binSi, 0);
});

test("断粮濒死边界：0→1 濒死可再撑一旬、1→2 才陨落、终局不提前（P0-c）", () => {
  const state = chuShiYunZhuan();
  state.guList = state.guList.map((gu, i) =>
    i === 0 ? { ...gu, baoShiDu: 20 } : gu,
  );
  // 第 1 旬归零：binSi 0 → 1，局仍继续
  const yi = jinRuXiaYiXun(state);
  assert.equal(yi.state.guList[0].binSi, 1);
  assert.notEqual(yi.state.jieDuan, "zhongJu");
  assert.match(yi.msg, /濒死/);
  // 濒死蛊不可出战（催蛊无效、不参战）
  const diRen = quZaiJieDiRen(4);
  assert.ok(diRen);
  const zhan = kaiZhan(yi.state, diRen);
  const blocked = cuiGu(zhan, yi.state.guList[0].guChongId);
  assert.equal(blocked.state.diRenXueLiang, zhan.diRenXueLiang, "濒死蛊催不动");
  // 第 2 旬仍为 0：binSi 1 → 2，陨落
  const er = jinRuXiaYiXun(yi.state);
  assert.equal(er.state.guList[0].binSi, 2);
  assert.match(er.msg, /断粮陨落/);
});

test("濒死喂回可恢复：喂食后 binSi 归零，下旬不再致死（P0-c）", () => {
  const state = chuShiYunZhuan();
  const gu = state.guList[1];
  const binSiTai = {
    ...state,
    guList: state.guList.map((g, i) =>
      i === 1 ? { ...g, baoShiDu: 0, binSi: 1 as const } : g,
    ),
  };
  const wei = fenPeiWeiShi(binSiTai, [{ guChongId: gu.guChongId, fenShu: 2 }]);
  const weiHou = wei.state.guList[1];
  assert.ok(weiHou.baoShiDu > 0, "喂回后饱食恢复");
  assert.equal(weiHou.binSi, 0, "喂回即脱离濒死");
  assert.match(wei.msg, /脱离濒死/);
  const xia = jinRuXiaYiXun(wei.state);
  assert.notEqual(xia.state.guList[1].binSi, 2, "已喂回，不会因上旬归零致死");
});

test("全员断粮：第 1 旬全濒死不终局，第 2 旬全死才终局（P0-c）", () => {
  const state = chuShiYunZhuan();
  state.guList = state.guList.map((gu) => ({ ...gu, baoShiDu: 20 }));
  const yi = jinRuXiaYiXun(state);
  assert.ok(yi.state.guList.every((gu) => gu.binSi === 1));
  assert.notEqual(yi.state.jieDuan, "zhongJu", "濒死不等于死，不能提前终局");
  const er = jinRuXiaYiXun(yi.state);
  assert.equal(er.state.jieDuan, "zhongJu");
  assert.equal(er.state.jieJuLeiXing, "shiBai");
  assert.match(er.msg, /蛊尽人亡/);
});

test("旧档缺 binSi 按 0 兼容：饱食 0 的老蛊补濒死而非直接判死（P0-c）", () => {
  const jiChu = chuShiYunZhuan();
  const jiuDang = JSON.parse(JSON.stringify(jiChu)) as Record<string, unknown>;
  jiuDang.guList = (jiChu.guList as unknown as Array<Record<string, unknown>>).map(
    (g, i) => {
      const copy = { ...g };
      delete copy.binSi;
      if (i === 0) copy.baoShiDu = 0;
      return copy;
    },
  );
  const parsed = jieXiYunZhuan(jiuDang);
  assert.ok(parsed);
  assert.equal(parsed.guList[0].binSi, 0, "旧档缺字段按 0");
  const { state: next, msg } = jinRuXiaYiXun(parsed);
  assert.equal(next.guList[0].binSi, 1, "补一旬濒死缓冲");
  assert.match(msg, /濒死/);
});

test("食物账口径：每只每旬 0.5 份，2/5/8/10 只分别为 1/2.5/4/5 份（P0-b）", () => {
  assert.equal(GU_JU_PEI_ZHI.MEI_FEN_HUI_FU, 40);
  assert.equal(GU_JU_PEI_ZHI.MEI_XUN_XIAO_HAO, 20);
  assert.equal(jiSuanMeiXunXuYaoFen(2), 1);
  assert.equal(jiSuanMeiXunXuYaoFen(5), 2.5);
  assert.equal(jiSuanMeiXunXuYaoFen(8), 4);
  assert.equal(jiSuanMeiXunXuYaoFen(10), 5);
  assert.equal(jiSuanMeiXunXuYaoFen(0), 0);
  // 逆运算：这些份数正好养得起对应只数
  assert.equal(jiSuanKeYangGuShu(1), 2);
  assert.equal(jiSuanKeYangGuShu(2.5), 5);
  assert.equal(jiSuanKeYangGuShu(4), 8);
  assert.equal(jiSuanKeYangGuShu(5), 10);
});

test("觅食 2~3 份只够 4~6 只；7 只以上必须劫掠（P0-b）", () => {
  assert.equal(jiSuanKeYangGuShu(2), 4);
  assert.equal(jiSuanKeYangGuShu(3), 6);
  // 7 只一旬需 3.5 份，已超过觅食上限 3 份
  assert.equal(jiSuanMeiXunXuYaoFen(7), 3.5);
  assert.ok(jiSuanMeiXunXuYaoFen(7) > 3);
  // 劫掠的 5 份下限已能养 10 只
  assert.ok(jiSuanKeYangGuShu(5) >= 10);
});

test("稀缺食性按钮标注与实际产量同源：觅食恒 1 份、劫掠 3~4 份（P0-b）", () => {
  const state = chuShiYunZhuan();
  // 石食无活蛊需要 → 稀缺
  assert.equal(jiSuanCaiShiFenShu(state, 2, "石食"), 1);
  assert.equal(jiSuanCaiShiFenShu(state, 3, "石食"), 1);
  assert.equal(jiSuanCaiShiFenShu(state, 5, "石食"), 3);
  assert.equal(jiSuanCaiShiFenShu(state, 8, "石食"), 4);
  // 月华有月光蛊需要 → 正常足量
  assert.equal(jiSuanCaiShiFenShu(state, 2, "月华"), 2);
  assert.equal(jiSuanCaiShiFenShu(state, 8, "月华"), 8);
});

test("空窍容量：1 转容 3 只、5 转容 7 只，开局三蛊放得下（P0-b）", () => {
  assert.equal(jiSuanRongLiang(1), 3);
  assert.equal(jiSuanRongLiang(5), 7);
  for (let z = 1; z < 5; z++) {
    assert.ok(jiSuanRongLiang(z + 1) > jiSuanRongLiang(z), "容量随转数递增");
  }
  const state = chuShiYunZhuan();
  assert.ok(state.guList.length <= jiSuanRongLiang(state.zhuanShu));
});

test("觅食加食料；劫掠必入战斗", () => {
  const state = chuShiYunZhuan();
  const miShi = zhiXingDong(state, "miShi", undefined, 0.9);
  assert.equal(miShi.state.jieDuan, "xuanZe");
  const jieLue = zhiXingDong(state, "jieLue", undefined, 0.9);
  assert.equal(jieLue.state.jieDuan, "zhanDou");
  assert.ok(jieLue.state.diRen);
});

test("食性选择：觅食/劫掠落在指定食性，月华可由玩家主动补充（P0-a）", () => {
  const state = chuShiYunZhuan();
  const before = state.shiLiao.月华;

  const miShi = zhiXingDong(state, "miShi", "月华", 0.1);
  assert.ok(miShi.state.shiLiao.月华 > before, "觅食可选月华");
  for (const xing of GU_JU_SHI_XING) {
    if (xing === "月华") continue;
    assert.equal(miShi.state.shiLiao[xing], state.shiLiao[xing], `其它食性不应变动：${xing}`);
  }

  const jieLue = zhiXingDong(state, "jieLue", "月华", 0.1);
  assert.ok(jieLue.state.shiLiao.月华 > before, "劫掠可选月华");
  assert.equal(jieLue.state.jieDuan, "zhanDou");
});

test("食性选择：未指定时从活蛊食性随机兜底，旧两参调用不崩（P0-a）", () => {
  const state = chuShiYunZhuan();
  const huoShiXing = new Set(
    state.guList.filter((g) => g.baoShiDu > 0).map((g) => g.shiXing),
  );
  for (const s of [0, 0.3, 0.7, 0.99]) {
    const r = zhiXingDong(state, "miShi", undefined, s);
    const zengJia = GU_JU_SHI_XING.filter(
      (xing) => r.state.shiLiao[xing] > state.shiLiao[xing],
    );
    assert.equal(zengJia.length, 1, "只增加一种食性");
    assert.ok(huoShiXing.has(zengJia[0]), "兜底食性必须来自活蛊");
  }
  // 旧的两参调用（不传食性、不传随机数）照常可用
  const old = zhiXingDong(state, "miShi");
  assert.equal(old.state.jieDuan, "xuanZe");
});

test("稀缺食性产量更低：无活蛊所需的食性打折、仍至少 1 份（P0-a）", () => {
  const state = chuShiYunZhuan();
  // 月光蛊吃月华 → 正常；石食无任何活蛊需要 → 稀缺
  const you = zhiXingDong(state, "miShi", "月华", 0.9);
  const que = zhiXingDong(state, "miShi", "石食", 0.9);
  const youFen = you.state.shiLiao.月华 - state.shiLiao.月华;
  const queFen = que.state.shiLiao.石食 - state.shiLiao.石食;
  assert.ok(queFen < youFen, `稀缺(${queFen}) 应少于正常(${youFen})`);
  assert.ok(queFen >= 1);
});

test("静修：固定给主蛊食性 1 份，指定食性不生效（P0-a）", () => {
  const state = chuShiYunZhuan();
  const zhu = state.guList[0].shiXing;
  const r = zhiXingDong(state, "jingXiu", "月华", 0.5);
  assert.equal(r.state.shiLiao[zhu] - state.shiLiao[zhu], 1);
  assert.equal(r.state.shiLiao.月华, state.shiLiao.月华);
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

test("濒饿加伤边界：<15 才 ×1.3，15 不算濒饿（P0-d）", () => {
  assert.equal(GU_JU_PEI_ZHI.BIN_E_BAO_SHI_MEN, 15);
  assert.equal(GU_JU_PEI_ZHI.BIN_E_JIA_SHANG_SHANG_XIAN, 1.3);
  assert.equal(jiSuanYaEJiaShang([]), 1);
  assert.equal(jiSuanYaEJiaShang([100]), 1);
  assert.equal(jiSuanYaEJiaShang([15]), 1, "15 是边界，不算濒饿");
  assert.equal(jiSuanYaEJiaShang([14]), 1.3);
  assert.equal(jiSuanYaEJiaShang([90, 10]), 1.3, "取最饿的一只");
  assert.equal(jiSuanBinEGuShu([15, 14, 30]), 1);
  assert.equal(jiSuanBinEGuShu([0, 1, 14]), 3);
});

test("催蛊濒饿换爆发：同蛊饱食 10 比 100 打得更重，战报明示倍率（P0-d）", () => {
  const diRen = quZaiJieDiRen(4);
  assert.ok(diRen);
  const base = kaiZhan(chuShiYunZhuan(), diRen);
  const gu = base.guList[0];
  const man = cuiGu(
    { ...base, guList: base.guList.map((g, i) => (i === 0 ? { ...g, baoShiDu: 100 } : g)) },
    gu.guChongId,
  );
  const e = cuiGu(
    { ...base, guList: base.guList.map((g, i) => (i === 0 ? { ...g, baoShiDu: 10 } : g)) },
    gu.guChongId,
  );
  const manShang = base.diRenXueLiang - man.state.diRenXueLiang;
  const eShang = base.diRenXueLiang - e.state.diRenXueLiang;
  assert.ok(eShang > manShang, `濒饿伤害 ${eShang} 应高于满食 ${manShang}`);
  assert.ok(man.state.zhanBao.some((line) => /伤敌/.test(line)));
  assert.ok(e.state.zhanBao.some((line) => /×1\.30/.test(line)));
});

test("杀招预测与结算同源：濒饿两只成功率 5%、反噬 30、伤害 ×1.3（P0-d）", () => {
  const diRen = quZaiJieDiRen(4);
  assert.ok(diRen);
  const base = kaiZhan(chuShiYunZhuan(), diRen);
  const binE = {
    ...base,
    guList: base.guList.map((g) =>
      g.guChongId === "yue-guang-gu" || g.guChongId === "jiu-chong"
        ? { ...g, baoShiDu: 10 }
        : g,
    ),
  };
  const yuCe = yuCeShaZhao(binE, "sj-yue-shi");
  assert.ok(yuCe);
  assert.equal(yuCe.binEGuShu, 2);
  assert.equal(Math.round(yuCe.chengGongLv * 100), 5, "0.62 − 0.2 − 0.4 触底 0.05");
  assert.equal(yuCe.fanShiShangHai, 30);
  assert.equal(yuCe.jiaShang, 1.3);

  // 比预测值小的随机数成功；等于预测值失败（结算与按钮同源）
  const cheng = jieShaZhao(binE, "sj-yue-shi", yuCe.chengGongLv - 0.001);
  assert.ok(cheng.state.diRenXueLiang < binE.diRenXueLiang);
  const bai = jieShaZhao(binE, "sj-yue-shi", yuCe.chengGongLv);
  assert.equal(bai.state.diRenXueLiang, binE.diRenXueLiang);
  assert.ok(bai.state.zhanBao.some((line) => /30 点伤/.test(line)));

  // 满食对照：成功率回到基础值，反噬回到 10，伤害不吃 ×1.3
  const man = kaiZhan(chuShiYunZhuan(), diRen);
  const manYuCe = yuCeShaZhao(man, "sj-yue-shi");
  assert.ok(manYuCe);
  assert.equal(Math.round(manYuCe.chengGongLv * 100), 62);
  assert.equal(manYuCe.fanShiShangHai, 10);
  assert.equal(manYuCe.jiaShang, 1);
  const manHit = jieShaZhao(man, "sj-yue-shi", 0);
  assert.ok(
    binE.diRenXueLiang - cheng.state.diRenXueLiang >
      man.diRenXueLiang - manHit.state.diRenXueLiang,
  );
});

test("杀招预测：缺活蛊返回 null，UI 据此标「蛊方不齐」（P0-d）", () => {
  const diRen = quZaiJieDiRen(4);
  assert.ok(diRen);
  const base = kaiZhan(chuShiYunZhuan(), diRen);
  const queGu = {
    ...base,
    guList: base.guList.map((g) =>
      g.guChongId === "yue-guang-gu" ? { ...g, baoShiDu: 0, binSi: 1 as const } : g,
    ),
  };
  assert.equal(yuCeShaZhao(queGu, "sj-yue-shi"), null);
  assert.equal(yuCeShaZhao(base, "bu-cun-zai"), null);
});

test("杀招饱食口径：每只参与蛊各扣，总成本=单只×参与数（月噬 50、铜牙裂 44）（P1）", () => {
  const yueShi = GU_JU_SHA_ZHAO.find((s) => s.id === "sj-yue-shi");
  const tongYa = GU_JU_SHA_ZHAO.find((s) => s.id === "sj-tong-ya");
  assert.ok(yueShi && tongYa);
  assert.equal(yueShi.baoShiHaoFei, 25, "月噬每只 25");
  assert.equal(yueShi.suoXuGuChongIds.length, 2);
  assert.equal(jiSuanShaZhaoBaoShiZongHaoFei(yueShi), 50, "月噬总成本 50");
  assert.equal(tongYa.baoShiHaoFei, 22, "铜牙裂每只 22");
  assert.equal(jiSuanShaZhaoBaoShiZongHaoFei(tongYa), 44, "铜牙裂总成本 44");

  // 结算按「每只」扣，不是把总额摊到每只：两只参与蛊各掉 25，未参与者不动
  const diRen = quZaiJieDiRen(4);
  assert.ok(diRen);
  const base = kaiZhan(
    { ...chuShiYunZhuan(), guList: chuShiYunZhuan().guList.map((g) => ({ ...g, baoShiDu: 100 })) },
    diRen,
  );
  const cheng = jieShaZhao(base, "sj-yue-shi", 0);
  for (const g of cheng.state.guList) {
    if (yueShi.suoXuGuChongIds.includes(g.guChongId)) {
      assert.equal(g.baoShiDu, 75, `${g.mingCheng}应各掉 25`);
    } else {
      assert.equal(g.baoShiDu, 100, `${g.mingCheng}未参与，不应扣饱食`);
    }
  }
});

test("杀招公式加转数项：基础伤害 + 转数 × 12，1~5 转维持单蛊 3~5 倍（P2）", () => {
  assert.equal(GU_JU_PEI_ZHI.SHA_ZHAO_ZHUAN_SHU_XI_SHU, 12);
  // 单蛊催蛊伤害口径：转数 × 6 + 8（与 guShangHai 同源）
  const danGuShangHai = (zhuan: number) => zhuan * 6 + 8;
  for (const shaZhao of GU_JU_SHA_ZHAO) {
    for (let zhuan = 1; zhuan <= GU_JU_PEI_ZHI.ZUI_GAO_ZHUAN; zhuan++) {
      const shang = jiSuanShaZhaoShangHai(shaZhao, zhuan);
      assert.equal(
        shang,
        shaZhao.jiChuShangHai + zhuan * 12,
        "伤害 = 基础伤害 + 转数 × 12",
      );
      const bei = shang / danGuShangHai(zhuan);
      assert.ok(
        bei >= 3 && bei <= 5,
        `${shaZhao.mingCheng} ${zhuan} 转为 ${bei.toFixed(2)}×，应落在 3~5 倍`,
      );
    }
  }
  // 濒饿加伤照常叠乘（预测与结算同源）
  const yueShi = GU_JU_SHA_ZHAO.find((s) => s.id === "sj-yue-shi");
  assert.ok(yueShi);
  assert.equal(
    jiSuanShaZhaoShangHai(yueShi, 1, 1.3),
    Math.round((yueShi.jiChuShangHai + 12) * 1.3),
  );
});

test("杀招结算与公式同源：命中扣血 = 公式伤害（含转数项）− 敌防（P2）", () => {
  const diRen = quZaiJieDiRen(4);
  assert.ok(diRen);
  const state = kaiZhan(chuShiYunZhuan(), diRen);
  const yueShi = GU_JU_SHA_ZHAO.find((s) => s.id === "sj-yue-shi");
  assert.ok(yueShi);
  const cheng = jieShaZhao(state, "sj-yue-shi", 0);
  assert.equal(
    state.diRenXueLiang - cheng.state.diRenXueLiang,
    jiSuanShaZhaoShangHai(yueShi, state.zhuanShu) - diRen.fangYu,
  );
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

test("旧档回放：v1 档缺可选/新增字段时归一化补齐，且不改写原档（B4）", () => {
  const jiChu = chuShiYunZhuan();
  // 模拟早期 v1 存档：只保留校验必需字段，缺失后加的可选/新增字段
  const jiuDang: Record<string, unknown> = {
    banBen: 1,
    xun: 3,
    jieDuan: "xuanZe",
    guList: jiChu.guList.map((g) => ({ ...g })),
    shiLiao: { 月华: 2 }, // 只存了用到的食性，其余键缺失
    zhuanShu: 1,
    xueLiang: 100,
    xueLiangShangXian: 100,
    zhenYuan: 8,
    zhenYuanShangXian: 8,
    chunQiuChan: 3,
    diRenXueLiang: 0,
    // 故意缺：diRen / zhanBao / benXunKuaiZhao / jieJu / jieJuLeiXing
  };
  const jieGuo = jieXiYunZhuan(jiuDang);
  assert.ok(jieGuo);
  assert.equal(jieGuo.banBen, 1);
  assert.equal(jieGuo.xun, 3);
  assert.equal(jieGuo.jieDuan, "xuanZe");
  assert.equal(jieGuo.jieJuLeiXing, undefined); // 缺省视为失败，兼容旧档
  assert.equal(jieGuo.diRen, null);
  assert.deepEqual(jieGuo.zhanBao, []);
  assert.equal(jieGuo.benXunKuaiZhao, null);
  assert.equal(jieGuo.jieJu, "");
  // 食料五键齐全，缺键补 0，不产生 NaN
  for (const xing of GU_JU_SHI_XING) {
    assert.equal(typeof jieGuo.shiLiao[xing], "number");
    assert.ok(Number.isFinite(jieGuo.shiLiao[xing]));
  }
  assert.equal(jieGuo.shiLiao.月华, 2);
  assert.equal(jieGuo.shiLiao.血食, 0);
  assert.equal(jieGuo.shiLiao.草木, 0);
  assert.equal(jieGuo.yiTuPoXun, 0, "P3 新增可选字段缺省按 0");
  // 下游纯函数可安全消费
  assert.equal(tongJiShiLiao(jieGuo), 2);
  // 只读：原档对象未被写入/改写
  assert.equal("zhanBao" in jiuDang, false);
  assert.deepEqual(Object.keys(jiuDang.shiLiao as object), ["月华"]);
});

test("版本迁移骨架：当前仅 v1，未来/非法版本一律拒绝、绝不猜结构（B4）", () => {
  assert.equal(DANG_QIAN_BAN_BEN, 1);
  const good = chuShiYunZhuan();
  // 未来版本档（v2）不得被旧代码误读
  assert.equal(jieXiYunZhuan({ ...good, banBen: 2 }), null);
  // 缺版本 / 非法版本 / 小数版本
  assert.equal(jieXiYunZhuan({ ...good, banBen: undefined }), null);
  assert.equal(jieXiYunZhuan({ ...good, banBen: 0 }), null);
  assert.equal(jieXiYunZhuan({ ...good, banBen: "1" }), null);
  assert.equal(jieXiYunZhuan({ ...good, banBen: 1.5 }), null);
  // 完整 v1 档 JSON 往返后核心状态不丢失，且食料总量不变
  const back = jieXiYunZhuan(JSON.parse(JSON.stringify(good)));
  assert.ok(back);
  assert.equal(back.xun, good.xun);
  assert.equal(back.guList.length, good.guList.length);
  assert.equal(tongJiShiLiao(back), tongJiShiLiao(good));
  // 归一化幂等：读回再读回一致
  const twice = jieXiYunZhuan(JSON.parse(JSON.stringify(back)));
  assert.ok(twice);
  assert.deepEqual(twice.shiLiao, back.shiLiao);
  assert.equal(twice.jieJuLeiXing, back.jieJuLeiXing);
});

test("v1→v2 迁移器：最小 v1 档归一化为完整 v2 形，banBen=2，缺字段补默认（B4）", () => {
  const jiChu = chuShiYunZhuan();
  // 模拟一份残缺的早期 v1 档：只存校验必需字段，其余键/字段全缺
  const jiuDang: Record<string, unknown> = {
    banBen: 1,
    xun: 5,
    jieDuan: "weiShi",
    guList: jiChu.guList.map((g) => ({ ...g })),
    shiLiao: { 灵气: 1 }, // 仅存用到的食性
    zhuanShu: 1,
    xueLiang: 80,
    xueLiangShangXian: 100,
    zhenYuan: 6,
    zhenYuanShangXian: 8,
    chunQiuChan: 2,
    diRenXueLiang: 0,
    // 故意缺：diRen / zhanBao / benXunKuaiZhao / jieJu / jieJuLeiXing
  };
  const v2 = qianYiV1ToV2(jiuDang) as unknown as {
    banBen: number;
    xun: number;
    shiLiao: Record<string, number>;
    jieDuan: string;
    diRen: unknown;
    zhanBao: unknown;
  };
  // 迁移后版本升到 2，既有字段值保留
  assert.equal(v2.banBen, 2);
  assert.equal(v2.xun, 5);
  assert.equal(v2.jieDuan, "weiShi");
  // 缺字段归一化：食料五键齐全且为有限数，缺键补 0
  for (const xing of GU_JU_SHI_XING) {
    assert.equal(typeof v2.shiLiao[xing], "number");
    assert.ok(Number.isFinite(v2.shiLiao[xing]));
  }
  assert.equal(v2.shiLiao.灵气, 1);
  assert.equal(v2.shiLiao.月华, 0);
  // 当前版本仍为 1，故 jieXiYunZhuan 不会激活该迁移器，也不会把 banBen 写成 2（不碰玩家存档）
  assert.equal(DANG_QIAN_BAN_BEN, 1);
  assert.equal(jieXiYunZhuan(jiuDang)?.banBen, 1);
  // 只读：原档未被改写
  assert.deepEqual(Object.keys(jiuDang.shiLiao as object), ["灵气"]);
});

test("灾劫不可遁走：遁走原地无效，普通敌人仍可脱身（P3）", () => {
  const state = chuShiYunZhuan();
  const zaiJie = quZaiJieDiRen(4);
  assert.ok(zaiJie);
  assert.equal(shiFouZaiJieDiRen(zaiJie), true);
  const zhan = kaiZhan(state, zaiJie);
  // 随机数必成也走不掉：灾劫是墙，既有口径「死在本旬灾劫手里要重打」
  const tao = taoPao(zhan, 0);
  assert.equal(tao.state.jieDuan, "zhanDou");
  assert.equal(tao.state.diRen?.id, zaiJie.id);
  assert.equal(tao.state.diRenXueLiang, zhan.diRenXueLiang);
  assert.match(tao.msg, /退无可退/);
  assert.ok(tao.state.zhanBao[0].includes("灾劫临身"));

  // 旧档灾劫敌人缺 zaiJie 字段：按固定灾劫表 id 兜底识别
  const jiuDiRen: GuJuDiRen = { ...zaiJie };
  delete jiuDiRen.zaiJie;
  assert.equal(shiFouZaiJieDiRen(jiuDiRen), true);

  // 普通敌人仍可遁走（六成脱身，随机数 0 必成）
  const xiaoBing: GuJuDiRen = {
    id: "dd-test",
    mingCheng: "测试小敌",
    xueLiang: 30,
    gongJi: 5,
    fangYu: 0,
    liuPai: "兽",
    yiTu: "试探。",
  };
  assert.equal(shiFouZaiJieDiRen(xiaoBing), false);
  const zou = taoPao(kaiZhan(state, xiaoBing), 0);
  assert.equal(zou.state.jieDuan, "weiShi");
  assert.equal(zou.state.diRen, null);
});

test("突破每旬一次：同旬连按不叠加，下个灾劫旬可再突破（P3）", () => {
  const base = { ...chuShiYunZhuan(), xun: 4 };
  const yi = tuPo(base);
  assert.equal(yi.state.zhuanShu, 2);
  assert.equal(yi.state.yiTuPoXun, 4);
  const er = tuPo(yi.state);
  assert.equal(er.state.zhuanShu, 2, "同旬第二次不生效");
  assert.match(er.msg, /本旬已/);
  const ba = tuPo({ ...er.state, xun: 8 });
  assert.equal(ba.state.zhuanShu, 3, "下一个灾劫旬可再突破");
});

test("旧档缺 yiTuPoXun：归一化补 0，不阻塞本旬首次突破（P3）", () => {
  const jiChu = chuShiYunZhuan();
  const raw: Record<string, unknown> = JSON.parse(
    JSON.stringify({ ...jiChu, xun: 4 }),
  );
  delete raw.yiTuPoXun;
  const jieGuo = jieXiYunZhuan(raw);
  assert.ok(jieGuo);
  assert.equal(jieGuo.yiTuPoXun, 0);
  const tu = tuPo(jieGuo);
  assert.equal(tu.state.zhuanShu, 2);
});

test("饥饿失控风险提示与旬末同源：扣完 20 后剩 1~29 才提示（P4）", () => {
  const base = chuShiYunZhuan();
  const pai = (a: number, b: number, c: number) => ({
    ...base,
    guList: base.guList.map((g, i) => ({ ...g, baoShiDu: [a, b, c][i] })),
  });
  // 当前 30 → 旬末剩 10，入风险
  assert.deepEqual(
    lieChuShiKongFengXian(pai(30, 100, 100)).map((g) => g.guChongId),
    [base.guList[0].guChongId],
  );
  // 当前 50 → 旬末剩 30，刚到阈值，不提示（边界）
  assert.equal(lieChuShiKongFengXian(pai(50, 100, 100)).length, 0);
  // 当前 20 → 旬末归零走濒死，不算失控
  assert.equal(lieChuShiKongFengXian(pai(20, 100, 100)).length, 0);
  // 已濒死的蛊不叠加失控
  const binSiZhong = pai(30, 100, 100);
  binSiZhong.guList[0] = { ...binSiZhong.guList[0], binSi: 1 as const };
  assert.equal(lieChuShiKongFengXian(binSiZhong).length, 0);
});

test("饥饿失控：15% 掷中后噬主扣气血，战报与旬提示可见（P4）", () => {
  assert.equal(GU_JU_PEI_ZHI.JI_E_SHI_KONG_BAO_SHI_MEN, 30);
  assert.equal(GU_JU_PEI_ZHI.JI_E_SHI_KONG_GAI_LV, 0.15);
  const base = chuShiYunZhuan();
  const state = {
    ...base,
    guList: base.guList.map((g, i) => ({ ...g, baoShiDu: i === 2 ? 40 : 100 })),
  };
  const xu = [0.1, 0.2]; // 掷中 + 噬主
  let k = 0;
  const { state: next, msg } = jinRuXiaYiXun(state, () => xu[k++] ?? 0.9);
  assert.equal(
    next.xueLiang,
    state.xueLiang - GU_JU_PEI_ZHI.SHI_KONG_SHI_ZHU_SHANG_HAI,
  );
  assert.ok(next.zhanBao.some((line) => /噬主/.test(line)));
  assert.match(msg, /饥饿失控/);
});

test("饥饿失控：未掷中（≥15%）不扣气血、不留失控痕迹（P4）", () => {
  const base = chuShiYunZhuan();
  const state = {
    ...base,
    guList: base.guList.map((g, i) => ({ ...g, baoShiDu: i === 2 ? 40 : 100 })),
  };
  const { state: next, msg } = jinRuXiaYiXun(state, () => 0.16);
  assert.equal(next.xueLiang, state.xueLiang);
  assert.ok(!next.zhanBao.some((line) => /噬主|自伤/.test(line)));
  assert.doesNotMatch(msg, /饥饿失控/);
});

test("饥饿失控：自伤再掉 10 饱食，跌到 0 即入濒死而非直接死（P4）", () => {
  const base = chuShiYunZhuan();
  const state = {
    ...base,
    guList: base.guList.map((g, i) => ({ ...g, baoShiDu: i === 2 ? 25 : 100 })),
  };
  const xu = [0.1, 0.8]; // 掷中 + 自伤
  let k = 0;
  const { state: next, msg } = jinRuXiaYiXun(state, () => xu[k++] ?? 0.9);
  assert.equal(next.guList[2].baoShiDu, 0);
  assert.equal(next.guList[2].binSi, 1);
  assert.ok(next.zhanBao.some((line) => /自伤/.test(line)));
  assert.match(msg, /濒死/);
  assert.equal(next.xueLiang, state.xueLiang);
});

test("饥饿失控噬主致死：气血耗尽走春秋蝉回溯，充能 −1（P4）", () => {
  const base = chuShiYunZhuan();
  const state = {
    ...base,
    xueLiang: 5,
    guList: base.guList.map((g, i) => ({ ...g, baoShiDu: i === 2 ? 40 : 100 })),
  };
  const xu = [0.1, 0.2, 0.99]; // 掷中 + 噬主 + 回溯道伤骰
  let k = 0;
  const { state: next, msg } = jinRuXiaYiXun(state, () => xu[k++] ?? 0.9);
  assert.equal(next.jieDuan, "siWang");
  assert.equal(next.chunQiuChan, state.chunQiuChan - 1);
  assert.match(msg, /噬主/);
  assert.ok(next.zhanBao.some((line) => /气血耗尽/.test(line)));
});

// ── P5 前 10 分钟教学：按触发时机分段的 headless 判定内核（纯派生，零迁移） ──

function jiaoXueJiChu(): GuJuYunZhuan {
  const s = chuShiYunZhuan();
  return {
    ...s,
    xun: 2,
    jieDuan: "xuanZe",
    diRen: null,
    diRenXueLiang: 0,
    chunQiuChan: GU_JU_PEI_ZHI.CHUN_QIU_CHAN_CHONG_NENG,
    guList: s.guList.map((g) => ({ ...g, baoShiDu: 100, binSi: 0 as const })),
  };
}

test("P5 教学：稳定中局无任何教学命中（不误触发）", () => {
  assert.equal(panDuanJiaoXueDuan(jiaoXueJiChu()), null);
});

test("P5 教学：首旬行动选择触发「开局取舍」段", () => {
  const s = { ...jiaoXueJiChu(), xun: 1, jieDuan: "xuanZe" as const };
  assert.equal(panDuanJiaoXueDuan(s), "kaiJuQuShe");
});

test("P5 教学：已展示段去重，全部展示后返回 null", () => {
  const s = { ...jiaoXueJiChu(), xun: 1, jieDuan: "xuanZe" as const };
  assert.equal(panDuanJiaoXueDuan(s, ["kaiJuQuShe"]), null);
  const yi: GuJuJiaoXueDuan[] = ["kaiJuQuShe"];
  assert.equal(panDuanJiaoXueDuan(s, yi), null);
  assert.deepEqual(yi, ["kaiJuQuShe"]); // 不改入参
});

test("P5 教学：饱食低于压饿门槛（同源常量）触发濒饿段，边界与陨落排除", () => {
  const men = GU_JU_PEI_ZHI.SHA_ZHAO_YA_E_BAO_SHI_MEN;
  const di = jiaoXueJiChu();
  di.guList[0].baoShiDu = men - 1;
  assert.equal(panDuanJiaoXueDuan(di), "yaEHuanBaoFa");
  const deng = jiaoXueJiChu();
  deng.guList[0].baoShiDu = men;
  assert.equal(panDuanJiaoXueDuan(deng), null); // 恰好等于门槛不触发
  const ling = jiaoXueJiChu();
  ling.guList[0].baoShiDu = 0;
  assert.equal(panDuanJiaoXueDuan(ling), null); // 饱食 0 不算濒饿（避免与濒死重复）
  const si = jiaoXueJiChu();
  si.guList[0].baoShiDu = men - 1;
  si.guList[0].binSi = 2; // 已陨落不进入濒饿段
  assert.equal(panDuanJiaoXueDuan(si), "qiYangZhiSun");
});

test("P5 教学：濒死 / 死亡回溯阶段触发「弃养止损」段", () => {
  const si1 = jiaoXueJiChu();
  si1.guList[1].binSi = 1;
  assert.equal(panDuanJiaoXueDuan(si1), "qiYangZhiSun");
  const si2 = { ...jiaoXueJiChu(), jieDuan: "siWang" as const };
  assert.equal(panDuanJiaoXueDuan(si2), "qiYangZhiSun");
});

test("P5 教学：回溯充能减少触发「回溯代价」段（仅该段命中时）", () => {
  const s = jiaoXueJiChu();
  s.chunQiuChan = GU_JU_PEI_ZHI.CHUN_QIU_CHAN_CHONG_NENG - 1;
  assert.equal(panDuanJiaoXueDuan(s), "huiSuJia");
});

test("P5 教学：劫掠遇小敌战触发「结仇」段，灾劫战不误判", () => {
  const xiaoDi: GuJuDiRen = {
    id: "p5-xiao-di-ce-shi",
    mingCheng: "测试用截路小敌",
    xueLiang: 30,
    gongJi: 8,
    fangYu: 2,
    liuPai: "测试",
    yiTu: "意图文本",
  };
  const jieLue = kaiZhan(jiaoXueJiChu(), xiaoDi);
  assert.equal(panDuanJiaoXueDuan(jieLue), "jieLueJieChou");
  const zaiJie = quZaiJieDiRen(4) as GuJuDiRen;
  const zaiJieZhan = kaiZhan(jiaoXueJiChu(), zaiJie);
  assert.equal(shiFouZaiJieDiRen(zaiJie), true);
  assert.equal(panDuanJiaoXueDuan(zaiJieZhan), null); // 灾劫不算劫掠结仇
});

test("P5 教学：多段同时命中按优先级只返回最前一条", () => {
  const s = jiaoXueJiChu();
  s.xun = 1;
  s.chunQiuChan = GU_JU_PEI_ZHI.CHUN_QIU_CHAN_CHONG_NENG - 1;
  s.guList[0].baoShiDu = GU_JU_PEI_ZHI.SHA_ZHAO_YA_E_BAO_SHI_MEN - 1;
  s.guList[1].binSi = 1;
  assert.equal(panDuanJiaoXueDuan(s), "kaiJuQuShe");
  assert.equal(panDuanJiaoXueDuan(s, ["kaiJuQuShe"]), "yaEHuanBaoFa");
  assert.equal(
    panDuanJiaoXueDuan(s, ["kaiJuQuShe", "yaEHuanBaoFa"]),
    "qiYangZhiSun",
  );
});

test("P5 教学：顺序常量完整、无重复，且与全部段标识一一对应", () => {
  assert.equal(GU_JU_JIAO_XUE_SHUN_XU.length, 5);
  assert.equal(new Set(GU_JU_JIAO_XUE_SHUN_XU).size, 5);
});

test("P5 教学文案：五段齐全非空，键与顺序常量一一对应", () => {
  const jian = Object.keys(GU_JU_JIAO_XUE_WEN_AN).sort();
  assert.deepEqual(jian, [...GU_JU_JIAO_XUE_SHUN_XU].sort());
  for (const duan of GU_JU_JIAO_XUE_SHUN_XU) {
    const wen = GU_JU_JIAO_XUE_WEN_AN[duan];
    assert.ok(wen.biaoTi.length > 0, `${duan} 缺标题`);
    assert.ok(wen.zhengWen.length > 0, `${duan} 缺正文`);
  }
});

test("P5 教学文案：合规冻结期不含原著专名/人物/蛊虫/杀招/势力/引文", () => {
  // 只做呈现层中性机制描述；命中任一原著专名即视为违例（IP_VERIFIED=false）
  const jinYong =
    /春秋蝉|月噬|铜牙裂|月光蛊|九虫蛊|铜皮蛊|青茅山|白家|血手|狼王|方源|古月|白凝冰/;
  for (const duan of GU_JU_JIAO_XUE_SHUN_XU) {
    const wen = GU_JU_JIAO_XUE_WEN_AN[duan];
    assert.doesNotMatch(`${wen.biaoTi}${wen.zhengWen}`, jinYong, duan);
  }
});

test("P5 教学：纯派生不改入参 state，旧档缺可选字段 binSi 亦兼容", () => {
  const s = jiaoXueJiChu();
  delete (s.guList[0] as Partial<GuJuYunZhuan["guList"][number]>).binSi;
  s.guList[0].baoShiDu = 10;
  const qian = JSON.stringify(s);
  assert.equal(panDuanJiaoXueDuan(s), "yaEHuanBaoFa");
  assert.equal(JSON.stringify(s), qian); // 判定不写回状态
  assert.equal(s.guList[0].binSi, undefined); // 不回填旧档缺字段
});

/** P6 蛊识：构造一个已局终的状态 */
function zhiShiJiChu(): GuJuYunZhuan {
  const state = chuShiYunZhuan();
  return {
    ...state,
    jieDuan: "zhongJu",
    jieJuLeiXing: "shiBai",
    jieJu: "测试局终",
  };
}

test("P6 蛊识：非局终不生成，纯派生不改入参", () => {
  const state = chuShiYunZhuan();
  const qian = JSON.stringify(state);
  assert.equal(shengChengJuZhongZhiShi(state), null);
  assert.equal(JSON.stringify(state), qian, "不改写入参");
});

test("P6 蛊识：局终遭遇灾劫强敌生成敌情认知（含不可遁走提示）", () => {
  const di = quZaiJieDiRen(4) as GuJuDiRen;
  const zhi = shengChengJuZhongZhiShi({ ...zhiShiJiChu(), diRen: di });
  assert.ok(zhi);
  assert.equal(zhi.leiXing, "diRen");
  assert.equal(zhi.jian, "diRen:zj-lang");
  assert.match(zhi.biaoTi, /饿狼王/);
  assert.match(zhi.zhengWen, /不可遁走/);
  assert.match(zhi.zhengWen, /意图/);
});

test("P6 蛊识：无敌人且蛊方齐全时记蛊方实战口径（数值同源）", () => {
  const zhi = shengChengJuZhongZhiShi(zhiShiJiChu());
  assert.ok(zhi);
  assert.equal(zhi.leiXing, "guFang");
  assert.equal(zhi.jian, "guFang:sj-yue-shi");
  assert.match(zhi.zhengWen, /已集齐/);
  // 费用/伤害直接取杀招字段与派生函数，防止文案与结算漂移
  assert.match(zhi.zhengWen, /每只参与蛊各扣 25 饱食（共 50）/);
  assert.match(zhi.zhengWen, /真元 5/);
  assert.match(zhi.zhengWen, /1 转时约 68 伤/);
});

test("P6 蛊识：有蛊饿死后改为「缺活的」并点名缺哪只", () => {
  const ji = zhiShiJiChu();
  const state = {
    ...ji,
    guList: ji.guList.map((gu) =>
      gu.guChongId === "jiu-chong"
        ? { ...gu, baoShiDu: 0, binSi: 2 as const }
        : gu,
    ),
  };
  const zhi = shengChengJuZhongZhiShi(state);
  assert.ok(zhi);
  assert.equal(zhi.leiXing, "guFang");
  assert.match(zhi.zhengWen, /缺活的 酒虫/);
  assert.match(zhi.zhengWen, /先养活再谈合练/);
});

test("P6 蛊识：同一状态重复生成一致（去重键稳定）", () => {
  const state = { ...zhiShiJiChu(), diRen: quZaiJieDiRen(8) };
  const yi = shengChengJuZhongZhiShi(state);
  const er = shengChengJuZhongZhiShi(state);
  assert.deepEqual(yi, er);
  assert.equal(yi?.jian, "diRen:zj-bai");
});

test("P6 蛊识：旧档缺 binSi 的蛊按活蛊处理，不误报缺蛊", () => {
  const ji = zhiShiJiChu();
  const state = {
    ...ji,
    guList: ji.guList.map((gu) => {
      const g = { ...gu };
      delete g.binSi;
      return g;
    }),
  };
  const zhi = shengChengJuZhongZhiShi(state);
  assert.ok(zhi);
  assert.match(zhi.zhengWen, /已集齐/);
});

// ── P7 敌人意图与克制：0.85 / 1.0 / 1.15，意图与实际动作一致 ──

function yiTuCeShiDiRen(over: Partial<GuJuDiRen> = {}): GuJuDiRen {
  return {
    id: "p7-ce-shi-di-ren",
    mingCheng: "测试意图敌",
    xueLiang: 100,
    gongJi: 20,
    fangYu: 0,
    liuPai: "测试",
    yiTu: "测试意图。",
    ...over,
  };
}

test("P7 意图阈值：≥60% 猛攻、≥30% 缠斗、<30% 噬血，纯派生不改入参", () => {
  const di = yiTuCeShiDiRen();
  const qian = JSON.stringify(di);
  assert.equal(jiSuanDiRenYiTu(di, 100).leiXing, "mengGong");
  assert.equal(jiSuanDiRenYiTu(di, 60).leiXing, "mengGong");
  assert.equal(jiSuanDiRenYiTu(di, 59).leiXing, "chanDou");
  assert.equal(jiSuanDiRenYiTu(di, 30).leiXing, "chanDou");
  assert.equal(jiSuanDiRenYiTu(di, 29).leiXing, "shiXue");
  assert.equal(JSON.stringify(di), qian, "意图派生不改写入参");
});

test("P7 克制系数：反制 0.85、常规 1.0、被克 1.15，三种意图齐全", () => {
  const di = yiTuCeShiDiRen();
  const meng = jiSuanDiRenYiTu(di, 100);
  assert.equal(jiSuanKeZhiXiShu(meng, "cuiGu"), 0.85);
  assert.equal(jiSuanKeZhiXiShu(meng, "tiaoXi"), 1.15);
  assert.equal(jiSuanKeZhiXiShu(meng, "shaZhao"), 1);
  assert.equal(jiSuanKeZhiXiShu(meng, "taoPao"), 1);

  const chan = jiSuanDiRenYiTu(di, 50);
  assert.equal(jiSuanKeZhiXiShu(chan, "tiaoXi"), 0.85);
  assert.equal(jiSuanKeZhiXiShu(chan, "shaZhao"), 1.15);
  assert.equal(jiSuanKeZhiXiShu(chan, "cuiGu"), 1);

  const shi = jiSuanDiRenYiTu(di, 20);
  assert.equal(jiSuanKeZhiXiShu(shi, "shaZhao"), 0.85);
  assert.equal(jiSuanKeZhiXiShu(shi, "cuiGu"), 1.15);
  assert.equal(jiSuanKeZhiXiShu(shi, "tiaoXi"), 1);
});

test("P7 猛攻：催蛊反制受伤 16，调息失策受伤 22（基础 19）", () => {
  const di = yiTuCeShiDiRen({ xueLiang: 100, gongJi: 20 });
  const base = kaiZhan(chuShiYunZhuan(), di);
  assert.equal(jiSuanDiRenYiTu(di, base.diRenXueLiang).leiXing, "mengGong");

  const cui = cuiGu(base, base.guList[0].guChongId);
  assert.equal(base.xueLiang - cui.state.xueLiang, 16);
  assert.ok(cui.state.zhanBao.some((line) => /猛攻/.test(line)));
  assert.ok(cui.state.zhanBao.some((line) => /反制 ×0\.85/.test(line)));

  const tiao = tiaoXi(base);
  assert.equal(base.xueLiang - tiao.state.xueLiang, 22);
  assert.ok(tiao.state.zhanBao.some((line) => /被克 ×1\.15/.test(line)));
});

test("P7 缠斗：调息反制受伤 16 且扰真元 −2；杀招失策受伤 22", () => {
  const di = yiTuCeShiDiRen({ xueLiang: 400, gongJi: 20 });
  const zhan = { ...kaiZhan(chuShiYunZhuan(), di), diRenXueLiang: 200 };
  assert.equal(jiSuanDiRenYiTu(di, 200).leiXing, "chanDou");

  const tiao = tiaoXi(zhan);
  assert.equal(zhan.xueLiang - tiao.state.xueLiang, 16);
  assert.equal(tiao.state.zhenYuan, 6);
  assert.ok(tiao.state.zhanBao.some((line) => /缠手扰元/.test(line)));
  assert.ok(tiao.state.zhanBao.some((line) => /反制 ×0\.85/.test(line)));

  const sha = jieShaZhao(zhan, "sj-yue-shi", 0);
  assert.equal(zhan.xueLiang - sha.state.xueLiang, 22);
  assert.equal(sha.state.zhenYuan, 4);
  assert.ok(sha.state.zhanBao.some((line) => /被克 ×1\.15/.test(line)));
});

test("P7 噬血：杀招反制受伤 16 且敌回 2 气血；催蛊失策受伤 22", () => {
  const di = yiTuCeShiDiRen({ xueLiang: 400, gongJi: 20 });
  const zhan = { ...kaiZhan(chuShiYunZhuan(), di), diRenXueLiang: 100 };
  assert.equal(jiSuanDiRenYiTu(di, 100).leiXing, "shiXue");

  const sha = jieShaZhao(zhan, "sj-yue-shi", 0);
  assert.equal(zhan.xueLiang - sha.state.xueLiang, 16);
  assert.equal(sha.state.diRenXueLiang, 34, "68 伤后 32，再回 2");
  assert.ok(sha.state.zhanBao.some((line) => /噬血回气/.test(line)));
  assert.ok(sha.state.zhanBao.some((line) => /反制 ×0\.85/.test(line)));

  const cui = cuiGu(zhan, zhan.guList[0].guChongId);
  assert.equal(zhan.xueLiang - cui.state.xueLiang, 22);
  assert.equal(cui.state.diRenXueLiang, 88, "100 − 14 伤后 86，再回 2");
  assert.ok(cui.state.zhanBao.some((line) => /被克 ×1\.15/.test(line)));
});

test("P7 意图按出手前状态结算：伤害跨阈值也不改变本回合敌人动作", () => {
  const di = yiTuCeShiDiRen({ xueLiang: 1000, gongJi: 20 });
  const zhan = { ...kaiZhan(chuShiYunZhuan(), di), diRenXueLiang: 610 };
  // 出手前 61% → 猛攻；催蛊是反制动作 → 0.85
  const next = cuiGu(zhan, zhan.guList[0].guChongId);
  assert.equal(zhan.xueLiang - next.state.xueLiang, 16);
  assert.ok(next.state.zhanBao.some((line) => /猛攻/.test(line)));
  assert.equal(next.state.diRenXueLiang, 596);
  // 打完 59.6% → 下一次意图才切到缠斗
  assert.equal(jiSuanDiRenYiTu(di, next.state.diRenXueLiang).leiXing, "chanDou");
});

// ── P8 每日首胜道痕：可选字段日限、旧档兼容、只加主修 ──

const P8_NOW = new Date(2026, 11, 6, 20, 0, 0).toLocaleString("zh-CN", {
  hour12: false,
});

function p8XiuShi(over: Partial<XiuShi> = {}): XiuShi {
  return {
    zhuanShu: 1,
    zhuXiuLiuPai: "力道",
    daoHenLieBiao: [],
    ...over,
  } as XiuShi;
}

test("P8 日限：本地日期格式化补零，跨天比对稳定", () => {
  assert.equal(quDeBenDiRiQi(new Date(2026, 0, 5)), "2026-01-05");
  assert.equal(quDeBenDiRiQi(new Date(2026, 11, 6)), "2026-12-06");
  assert.equal(quDeBenDiRiQi("坏日期"), "1970-01-01");
});

test("P8 每日首胜：凡境首通 +1 主修道痕并记日，纯函数不改入参、不回填旧档", () => {
  const s = p8XiuShi();
  const qian = JSON.stringify(s);
  const r = jiSuanGuJuMeiRiShouShengDaoHen(s, P8_NOW);
  assert.equal(GU_JU_MEI_RI_SHOU_SHENG_DAO_HEN, 1);
  assert.ok(r.wenAn);
  assert.match(r.wenAn, /每日首胜/);
  assert.deepEqual(r.patch.guJuDaoHenMeiRi, { riQi: "2026-12-06", yiLing: 1 });
  assert.equal(
    r.patch.daoHenLieBiao?.find((d) => d.leiXing === "力道")?.shuLiang,
    1,
  );
  assert.equal(JSON.stringify(s), qian, "不改写入参");
  assert.equal(s.guJuDaoHenMeiRi, undefined, "旧档缺字段不回填");
});

test("P8 每日首胜：同日再次通关不再发放，已有道痕按流派累加不重复建行", () => {
  const chong = p8XiuShi({
    daoHenLieBiao: [{ liuPaiId: "力道", leiXing: "力道", shuLiang: 5 }],
  });
  const yi = jiSuanGuJuMeiRiShouShengDaoHen(chong, P8_NOW);
  const s2 = { ...chong, ...yi.patch } as XiuShi;
  assert.equal(
    s2.daoHenLieBiao.find((d) => d.leiXing === "力道")?.shuLiang,
    6,
    "5 → 6，不新增第二行",
  );
  assert.equal(s2.daoHenLieBiao.length, 1);

  const er = jiSuanGuJuMeiRiShouShengDaoHen(s2, P8_NOW);
  assert.equal(er.wenAn, null);
  assert.deepEqual(er.patch, {});
  assert.equal(duQuGuJuDaoHenMeiRi(s2, P8_NOW), 1);
});

test("P8 每日首胜：跨天自动重置，次日首通再 +1", () => {
  const s = p8XiuShi({
    guJuDaoHenMeiRi: { riQi: "2026-12-05", yiLing: 1 },
    daoHenLieBiao: [{ liuPaiId: "力道", leiXing: "力道", shuLiang: 3 }],
  });
  const ming = jiSuanGuJuMeiRiShouShengDaoHen(
    s,
    new Date(2026, 11, 6, 9, 0, 0).toLocaleString("zh-CN", { hour12: false }),
  );
  assert.ok(ming.wenAn);
  assert.equal(ming.patch.guJuDaoHenMeiRi?.riQi, "2026-12-06");
  assert.equal(
    ming.patch.daoHenLieBiao?.find((d) => d.leiXing === "力道")?.shuLiang,
    4,
  );
});

test("P8 每日首胜：六转以上与坏计数不发道痕（旧档坏值按 0 只读兼容）", () => {
  const gao = jiSuanGuJuMeiRiShouShengDaoHen(p8XiuShi({ zhuanShu: 6 }), P8_NOW);
  assert.equal(gao.wenAn, null);
  assert.deepEqual(gao.patch, {});

  const huai = p8XiuShi({
    guJuDaoHenMeiRi: { riQi: "2026-12-06", yiLing: Number.NaN },
  });
  assert.equal(duQuGuJuDaoHenMeiRi(huai, P8_NOW), 0);
  assert.equal(duQuGuJuDaoHenMeiRi(p8XiuShi(), P8_NOW), 0);
});
