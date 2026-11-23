import type { TianDaoChiLing } from "@/types";
import { ChiLingDengJi, ChiLingZhuangTai } from "@/types";
import { shiLiList } from "./shiLiData";

/** 公开天道敕令 - 10条（3凡道+4仙道+3生死杀局） */
const gongKaiChiLingList: TianDaoChiLing[] = [
  // ===== 凡道杂役 =====
  {
    id: "cl-001",
    daiHao: "凡道-C-101",
    fengXianDengJi: ChiLingDengJi.FAN_DAO,
    biaoTi: "镇压夜间倒流的太阴河",
    weiTuoRen: "青茅山古月一族",
    weiTuoShiLi: "古月一族",
    muBiaoQuYu: "南疆",
    baoChou: "300块元石",
    qingBaoTiShi: "夜间太阴河倒流时会有魂道异音，建议携带隔音蛊虫。",
    wanChengMuBiao: "于太阴河倒流之夜镇守河道三更，驱散魂道异音（游戏化补全）",
    tiJiaoTiaoJian: "确认河道异音平息，向古月一族外务执事复命（游戏化补全）",
    tuiJianJingJie: "二转初阶以上",
    zhuangTai: ChiLingZhuangTai.DAI_LING_QU,
    jieZhiShiJian: "七日后",
    faBuRen: "NJ-GY-001234",
    faBuShiJian: "三日前",
    tuoGuanYaJin: 300,
  },
  {
    id: "cl-002",
    daiHao: "凡道-C-102",
    fengXianDengJi: ChiLingDengJi.FAN_DAO,
    biaoTi: "种植元石草",
    weiTuoRen: "商队",
    weiTuoShiLi: "散商联盟",
    muBiaoQuYu: "北原",
    baoChou: "200块元石",
    qingBaoTiShi: "元石草生长区域有野狼出没，请注意安全。",
    wanChengMuBiao: "在北原荒田种下并照料元石草至成熟（游戏化补全）",
    tiJiaoTiaoJian: "交回成熟元石草并清点数量（游戏化补全）",
    tuiJianJingJie: "一转高阶以上",
    zhuangTai: ChiLingZhuangTai.DAI_LING_QU,
    jieZhiShiJian: "十五日后",
    faBuRen: "BY-SS-005678",
    faBuShiJian: "五日前",
    tuoGuanYaJin: 200,
  },
  {
    id: "cl-003",
    daiHao: "凡道-C-103",
    fengXianDengJi: ChiLingDengJi.FAN_DAO,
    biaoTi: "喂养月光蛊",
    weiTuoRen: "古月药堂",
    weiTuoShiLi: "古月一族",
    muBiaoQuYu: "南疆",
    baoChou: "150块元石",
    qingBaoTiShi: "月光蛊性情温和，但在满月之夜会躁动不安。",
    wanChengMuBiao: "按日喂养月光蛊，记录满月之夜的躁动情况（游戏化补全）",
    tiJiaoTiaoJian: "提交喂养记录并交还月光蛊（游戏化补全）",
    tuiJianJingJie: "一转中阶以上",
    zhuangTai: ChiLingZhuangTai.DAI_LING_QU,
    jieZhiShiJian: "十日后",
    faBuRen: "NJ-GY-001235",
    faBuShiJian: "两日前",
    tuoGuanYaJin: 150,
  },

  // ===== 仙道悬赏 =====
  {
    id: "cl-004",
    daiHao: "仙道-E-111",
    fengXianDengJi: ChiLingDengJi.XIAN_DAO,
    biaoTi: "处理泄露的云霞毒雾福地",
    weiTuoRen: "正道联盟",
    weiTuoShiLi: "正道联盟",
    muBiaoQuYu: "东海",
    baoChou: "30块仙元石",
    qingBaoTiShi: "毒雾福地内部有未知禁制，进入前请备好解毒蛊虫。",
    wanChengMuBiao: "进入云霞毒雾福地，封堵毒雾泄漏源（游戏化补全）",
    tiJiaoTiaoJian: "带回封堵凭证与福地残图（游戏化补全）",
    tuiJianJingJie: "五转巅峰",
    zhuangTai: ChiLingZhuangTai.DAI_LING_QU,
    jieZhiShiJian: "一月后",
    faBuRen: "DH-ZD-000001",
    faBuShiJian: "七日前",
    tuoGuanYaJin: 30,
  },
  {
    id: "cl-005",
    daiHao: "仙道-E-112",
    fengXianDengJi: ChiLingDengJi.XIAN_DAO,
    biaoTi: "护送商队穿越黄昏平原",
    weiTuoRen: "宝聚斋",
    weiTuoShiLi: "宝聚斋",
    muBiaoQuYu: "西漠",
    baoChou: "20块仙元石",
    qingBaoTiShi: "黄昏平原近期有沙匪活动，商队雇佣了三名四转供奉。",
    wanChengMuBiao: "护送商队穿越黄昏平原，抵达西漠边市（游戏化补全）",
    tiJiaoTiaoJian: "商队全员抵达且货单签押齐全（游戏化补全）",
    tuiJianJingJie: "四转高阶以上",
    zhuangTai: ChiLingZhuangTai.DAI_LING_QU,
    jieZhiShiJian: "二十日后",
    faBuRen: "XM-BJ-000888",
    faBuShiJian: "四日前",
    tuoGuanYaJin: 20,
  },
  {
    id: "cl-006",
    daiHao: "仙道-E-113",
    fengXianDengJi: ChiLingDengJi.XIAN_DAO,
    biaoTi: "潜入福地探索上古传承",
    weiTuoRen: "神秘散修",
    weiTuoShiLi: "未知",
    muBiaoQuYu: "北原",
    baoChou: "50块仙元石",
    qingBaoTiShi: "雇主身份不明，任务完成后有一定概率被灭口。",
    wanChengMuBiao: "潜入北原福地，取得上古传承线索（游戏化补全）",
    tiJiaoTiaoJian: "带回传承信物或拓印，不得私藏（游戏化补全）",
    tuiJianJingJie: "五转初阶以上",
    zhuangTai: ChiLingZhuangTai.DAI_LING_QU,
    jieZhiShiJian: "无截止",
    faBuRen: "BY-MM-000666",
    faBuShiJian: "十日前",
    tuoGuanYaJin: 50,
  },
  {
    id: "cl-007",
    daiHao: "仙道-E-114",
    fengXianDengJi: ChiLingDengJi.XIAN_DAO,
    biaoTi: "剿灭邪道蛊师据点",
    weiTuoRen: "正道联盟",
    weiTuoShiLi: "正道联盟",
    muBiaoQuYu: "南疆",
    baoChou: "25块仙元石",
    qingBaoTiShi: "据点头目为四转血道蛊师，持有血道杀招，建议携带克制蛊虫。",
    wanChengMuBiao: "剿灭南疆邪道蛊师据点，击破据点头目（游戏化补全）",
    tiJiaoTiaoJian: "提交据点旗号与首级凭证（游戏化补全）",
    tuiJianJingJie: "四转巅峰以上",
    zhuangTai: ChiLingZhuangTai.DAI_LING_QU,
    jieZhiShiJian: "半月后",
    faBuRen: "NJ-ZD-000002",
    faBuShiJian: "六日前",
    tuoGuanYaJin: 25,
  },

  // ===== 生死杀局 =====
  {
    id: "cl-008",
    daiHao: "生死局-S-001",
    fengXianDengJi: ChiLingDengJi.SHENG_SI_JU,
    biaoTi: "抢夺定仙游",
    weiTuoRen: "匿名",
    weiTuoShiLi: "未知",
    muBiaoQuYu: "中洲",
    baoChou: "一只六转仙蛊",
    qingBaoTiShi: "目标为六转仙蛊定仙游，持有者为七转蛊仙，极度危险。",
    wanChengMuBiao: "从七转蛊仙手中夺取定仙游（游戏化补全，生死自负）",
    tiJiaoTiaoJian: "交付定仙游本体，验明真伪（游戏化补全）",
    tuiJianJingJie: "六转蛊仙",
    zhuangTai: ChiLingZhuangTai.DAI_LING_QU,
    jieZhiShiJian: "无截止",
    faBuRen: "ZZ-AN-000001",
    faBuShiJian: "十五日前",
    tuoGuanYaJin: 100,
  },
  {
    id: "cl-009",
    daiHao: "生死局-S-002",
    fengXianDengJi: ChiLingDengJi.SHENG_SI_JU,
    biaoTi: "参与王庭之争",
    weiTuoRen: "黄金家族",
    weiTuoShiLi: "黄金家族",
    muBiaoQuYu: "北原",
    baoChou: "福地一座",
    qingBaoTiShi: "王庭之争涉及多方势力，长生天已介入，局势复杂。",
    wanChengMuBiao: "代表委托方参与王庭之争并存活至终局（游戏化补全）",
    tiJiaoTiaoJian: "王庭之争结束后回禀战果与见证（游戏化补全）",
    tuiJianJingJie: "六转蛊仙",
    zhuangTai: ChiLingZhuangTai.DAI_LING_QU,
    jieZhiShiJian: "三月后",
    faBuRen: "BY-HJ-000001",
    faBuShiJian: "一月前",
    tuoGuanYaJin: 200,
  },
  {
    id: "cl-010",
    daiHao: "生死局-S-003",
    fengXianDengJi: ChiLingDengJi.SHENG_SI_JU,
    biaoTi: "攻防仙蛊屋赤河车",
    weiTuoRen: "董家敌对势力",
    weiTuoShiLi: "未知",
    muBiaoQuYu: "南疆",
    baoChou: "八转仙材一份",
    qingBaoTiShi: "赤河车为七转炎道仙蛊屋，可抗衡八转蛊仙，攻防一体，极难对付。",
    wanChengMuBiao: "参与赤河车攻防，夺取或守住仙蛊屋（游戏化补全）",
    tiJiaoTiaoJian: "交付仙蛊屋控制权凭证（游戏化补全）",
    tuiJianJingJie: "七转蛊仙",
    zhuangTai: ChiLingZhuangTai.DAI_LING_QU,
    jieZhiShiJian: "无截止",
    faBuRen: "NJ-DJ-000099",
    faBuShiJian: "二十日前",
    tuoGuanYaJin: 300,
  },
];

/**
 * 势力专属外务标题。
 * 以下任务、难度与奖励均为游戏化补全，不冒充原著情节；中立及散修势力不设专属池。
 */
const ZHUAN_SHU_REN_WU_BIAO_TI: Record<string, string> = {
  "tian-ting": "校验监天塔外围阵旗",
  "ying-zong": "追缴失散的魂道线索",
  "chang-sheng-tian": "巡查长生天外围驿路",
  "jiang-meng": "护送仙僵穿过失控辖地",
  "shi-li-ling-yuan-zhai": "守护灵缘斋外事灵境",
  "shi-li-zhan-xian-zong": "参与战仙宗演武巡防",
  "shi-li-ling-die-gu": "追查灵蝶谷失联灵蝶",
  "shi-li-hei-tian-si": "镇守黑天寺外围禅阵",
  "shi-li-feng-yun-fu": "平定风云府辖地风灾",
  "shi-li-xian-he-men": "护送仙鹤门灵鹤迁徙",
  "shi-li-wan-long-wu": "清剿万龙坞周边荒兽",
  "shi-li-tian-du-lou": "查探天妒楼辖地异常灾气",
  "shi-li-tian-lian-pai": "守护天莲派灵莲产地",
  "shi-li-gu-hun-men": "净化古魂门外务魂域",
  "shi-li-dian-yu-zong": "修复电语宗传讯阵台",
  "shi-li-zhong-sheng-shu-yuan": "护送众生书院典籍",
  "shi-li-wu-de-men": "巡查五德门五德阵眼",
  "shi-li-gu-yue-yi-zu": "清剿青茅山外围兽群",
  "shi-li-bai-jia-zhai": "驻守白家寨后山哨卡",
  "shi-li-xiong-jia-zhai": "驱逐熊家寨附近荒熊",
  "shi-li-jia-jia": "追缴贾家寨失窃物资",
  "shi-li-chai-jia": "护送柴家薪火资源",
  "shi-li-tie-jia": "缉拿铁家通缉魔修",
  "shi-li-wu-jia": "清缴武家辖地魔修据点",
  "shi-li-luo-jia": "巡视罗家山石防线",
  "shi-li-huang-jin-jia-zu": "护送黄金家族王庭商队",
  "shi-li-hei-jia": "巡查黑家黑牢外围",
  "shi-li-liu-jia": "护送刘家部族商队",
  "shi-li-ye-lv-jia": "巡视耶律家牧地",
  "shi-li-fang-jia": "守护天露绿洲水源",
  "shi-li-shen-jia": "清查沈家海域暗流",
  "shi-li-song-jia": "护送宋家东海船队",
};

const ZHUAN_SHU_WEN_ZI: Record<number, string> = {
  1: "一", 2: "二", 3: "三", 4: "四", 5: "五", 6: "六",
  7: "七", 8: "八", 9: "九",
};

/** 每个正、魔道势力一道常驻专属外务，共 26 道（游戏化补全）。 */
const zhuanShuChiLingList: TianDaoChiLing[] = shiLiList
  .filter((shiLi) =>
    shiLi.jieYuan &&
    !shiLi.jieYuan.sanXiuShiLi &&
    shiLi.jieYuan.zhenYing !== "中立"
  )
  .map((shiLi, index) => {
    const zuiDiJingJie = shiLi.jieYuan!.zuiDiJingJie;
    const fengXianDengJi = zuiDiJingJie >= 6
      ? ChiLingDengJi.SHENG_SI_JU
      : zuiDiJingJie >= 4
        ? ChiLingDengJi.XIAN_DAO
        : ChiLingDengJi.FAN_DAO;
    const huoBi = zuiDiJingJie >= 4 ? "仙元石" : "元石";
    const baoChouShuLiang = zuiDiJingJie >= 6
      ? zuiDiJingJie * 10
      : zuiDiJingJie >= 4
        ? zuiDiJingJie * 8
        : 160 + zuiDiJingJie * 80;
    const zhuanShuWenZi = ZHUAN_SHU_WEN_ZI[zuiDiJingJie] ?? String(zuiDiJingJie);
    const biaoTi = ZHUAN_SHU_REN_WU_BIAO_TI[shiLi.id] ?? `处理${shiLi.mingCheng}外务急报`;

    return {
      id: `cl-zs-${shiLi.id}`,
      daiHao: `势力-Z-${String(index + 1).padStart(3, "0")}`,
      fengXianDengJi,
      biaoTi,
      weiTuoRen: `${shiLi.mingCheng}外务执事`,
      weiTuoShiLi: shiLi.mingCheng,
      xianDingShiLi: shiLi.id,
      muBiaoQuYu: shiLi.suoZaiQuYu,
      baoChou: `${baoChouShuLiang}块${huoBi}`,
      shengWangJiangLi: zuiDiJingJie >= 6 ? 30 : zuiDiJingJie >= 4 ? 20 : 8 + zuiDiJingJie * 2,
      qingBaoTiShi:
        "【游戏化补全】外务区域可能出现埋伏，建议备齐侦察、治疗与遁逃手段；任务内容、难度和奖励数值均为玩法扩展。",
      wanChengMuBiao: `完成「${biaoTi}」，确保${shiLi.mingCheng}外务不出纰漏（游戏化补全）`,
      tiJiaoTiaoJian: "返回敕令台提交外务回执，由势力外务执事核验（游戏化补全）",
      tuiJianJingJie: zuiDiJingJie >= 6
        ? `${zhuanShuWenZi}转蛊仙`
        : `${zhuanShuWenZi}转初阶以上`,
      zhuangTai: ChiLingZhuangTai.DAI_LING_QU,
      jieZhiShiJian: "无截止",
      faBuRen: `${shiLi.id.toUpperCase()}-WAI-WU`,
      faBuShiJian: "结缘后常驻",
      tuoGuanYaJin: baoChouShuLiang,
    };
  });

export const chiLingList: TianDaoChiLing[] = [
  ...gongKaiChiLingList,
  ...zhuanShuChiLingList,
];
