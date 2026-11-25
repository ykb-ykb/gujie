import assert from "node:assert/strict";
import test from "node:test";
import { guChongList } from "@/data/mock";
import {
  SHI_JUE_TI_KONG_QIAO_CHENG_SHU,
  ZI_ZHI_KONG_QIAO_CHENG_SHU,
  getKongQiaoChengShu,
  getKongQiaoRongLiang,
  getKongQiaoZhanYong,
  jianChaKeHuoDeXianGu,
  jianChaKongQiaoRongNa,
  suiJiKongQiaoChengShu,
} from "@/lib/kongQiaoRongLiang";
import type { ChiYouGuChong } from "@/types/guChong";
import type { XiuShi } from "@/types/xiuShi";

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
    yuanShi: 0,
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
    ...partial,
  };
}

function gu(
  guChongId: string,
  zhuangTai: ChiYouGuChong["zhuangTai"] = "存活",
): ChiYouGuChong {
  return {
    guChongId,
    zhuangTai,
    baoShiDu: 70,
    shiBenMingGu: false,
    jiTuoWeiZhi: "空窍",
    huoDeShiJian: "旧时间",
    shangCiWeiYangShiJian: "旧时间",
  };
}

const YI_ZHUAN_GU = guChongList.find(
  (item) => !item.shiXianGu && item.zhuanShu === 1,
)!;
const ER_ZHUAN_GU = guChongList.find(
  (item) => !item.shiXianGu && item.zhuanShu === 2,
)!;

test("原著第七节：四等资质对应空窍成数区间", () => {
  assert.deepEqual(ZI_ZHI_KONG_QIAO_CHENG_SHU["丁等"], [2, 3]);
  assert.deepEqual(ZI_ZHI_KONG_QIAO_CHENG_SHU["丙等"], [4, 5]);
  assert.deepEqual(ZI_ZHI_KONG_QIAO_CHENG_SHU["乙等"], [6, 7]);
  assert.deepEqual(ZI_ZHI_KONG_QIAO_CHENG_SHU["甲等"], [8, 9]);
  assert.equal(SHI_JUE_TI_KONG_QIAO_CHENG_SHU, 10);
});

test("旧档缺成数字段：按资质区间下限推导，不写回", () => {
  assert.equal(getKongQiaoChengShu(fixture({ ziZhi: "丁等" as XiuShi["ziZhi"] })), 2);
  assert.equal(getKongQiaoChengShu(fixture({ ziZhi: "丙等" as XiuShi["ziZhi"] })), 4);
  assert.equal(getKongQiaoChengShu(fixture({ ziZhi: "乙等" as XiuShi["ziZhi"] })), 6);
  assert.equal(getKongQiaoChengShu(fixture({ ziZhi: "甲等" as XiuShi["ziZhi"] })), 8);
  const laoDang = fixture({ ziZhi: "甲等" as XiuShi["ziZhi"] });
  getKongQiaoChengShu(laoDang);
  assert.equal(laoDang.kongQiaoChengShu, undefined);
});

test("十绝体恒为十成；存档值越界时归一", () => {
  assert.equal(
    getKongQiaoChengShu(
      fixture({ ziZhi: "甲等" as XiuShi["ziZhi"], shiJueTi: "太日阳莽体" }),
    ),
    10,
  );
  assert.equal(getKongQiaoChengShu(fixture({ kongQiaoChengShu: 5 })), 5);
  assert.equal(getKongQiaoChengShu(fixture({ kongQiaoChengShu: 99 })), 10);
  assert.equal(getKongQiaoChengShu(fixture({ kongQiaoChengShu: 0 })), 1);
});

test("新档开窍成数落在原著区间内；十绝体固定十成", () => {
  for (let i = 0; i < 200; i += 1) {
    const bing = suiJiKongQiaoChengShu("丙等" as XiuShi["ziZhi"]);
    assert.ok(bing >= 4 && bing <= 5);
    const jia = suiJiKongQiaoChengShu("甲等" as XiuShi["ziZhi"]);
    assert.ok(jia >= 8 && jia <= 9);
  }
  assert.equal(suiJiKongQiaoChengShu("甲等" as XiuShi["ziZhi"], "古月阴荒体"), 10);
});

test("容量为成数两倍：丁四、丙八、乙十二、甲十六、十绝二十", () => {
  assert.equal(getKongQiaoRongLiang(fixture({ ziZhi: "丁等" as XiuShi["ziZhi"] })), 4);
  assert.equal(getKongQiaoRongLiang(fixture({ ziZhi: "丙等" as XiuShi["ziZhi"] })), 8);
  assert.equal(getKongQiaoRongLiang(fixture({ ziZhi: "乙等" as XiuShi["ziZhi"] })), 12);
  assert.equal(getKongQiaoRongLiang(fixture({ ziZhi: "甲等" as XiuShi["ziZhi"] })), 16);
  assert.equal(
    getKongQiaoRongLiang(
      fixture({ ziZhi: "甲等" as XiuShi["ziZhi"], shiJueTi: "太日阳莽体" }),
    ),
    20,
  );
});

test("占用按存活蛊计数，陨落蛊不占位", () => {
  const xiuShi = fixture({
    kongQiaoFanGu: [
      gu(YI_ZHUAN_GU.id),
      gu(ER_ZHUAN_GU.id),
      gu(YI_ZHUAN_GU.id, "陨落"),
    ],
  });
  assert.equal(getKongQiaoZhanYong(xiuShi.kongQiaoFanGu), 2);
});

test("丁等最低四位仍可容纳基础四蛊，满位后拒绝新蛊", () => {
  const ding = fixture({
    ziZhi: "丁等" as XiuShi["ziZhi"],
    kongQiaoFanGu: [
      gu(YI_ZHUAN_GU.id),
      gu(YI_ZHUAN_GU.id),
      gu(YI_ZHUAN_GU.id),
      gu(YI_ZHUAN_GU.id),
    ],
  });
  assert.equal(jianChaKongQiaoRongNa(ding, YI_ZHUAN_GU.id).ok, false);

  const man = jianChaKongQiaoRongNa(ding, YI_ZHUAN_GU.id);
  assert.match(man.msg, /空窍蛊位已满（4\/4）/);

  const bing = fixture({
    ziZhi: "丙等" as XiuShi["ziZhi"],
    kongQiaoFanGu: Array.from({ length: 7 }, () => gu(YI_ZHUAN_GU.id)),
  });
  assert.equal(jianChaKongQiaoRongNa(bing, ER_ZHUAN_GU.id).ok, true);
});

test("合炼后按炼化结果校验：炼材陨落后腾出的蛊位可容纳新蛊", () => {
  const guLie = [
    gu(YI_ZHUAN_GU.id, "陨落"),
    gu(YI_ZHUAN_GU.id, "陨落"),
    gu(ER_ZHUAN_GU.id),
  ];
  const xiuShi = fixture({
    ziZhi: "丁等" as XiuShi["ziZhi"],
    kongQiaoFanGu: guLie,
  });
  // 丁等四位，炼化两只后仅占一位，新蛊可入
  assert.equal(jianChaKongQiaoRongNa(xiuShi, ER_ZHUAN_GU.id, guLie).ok, true);
});

test("仙蛊豢养门槛：须六转且已辟仙窍，既存旧档不涉及本校验", () => {
  assert.equal(jianChaKeHuoDeXianGu(fixture({ zhuanShu: 5 })).ok, false);
  assert.match(jianChaKeHuoDeXianGu(fixture({ zhuanShu: 5 })).msg, /修为不足/);
  assert.equal(jianChaKeHuoDeXianGu(fixture({ zhuanShu: 6 })).ok, false);
  assert.match(jianChaKeHuoDeXianGu(fixture({ zhuanShu: 6 })).msg, /尚未开辟仙窍/);
  assert.equal(
    jianChaKeHuoDeXianGu(fixture({ zhuanShu: 6, xianQiaoLeiXing: "福地" })).ok,
    true,
  );
  assert.equal(
    jianChaKeHuoDeXianGu(fixture({ zhuanShu: 9, xianQiaoLeiXing: "洞天" })).ok,
    true,
  );
});
