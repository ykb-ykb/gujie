import type { DiLingTianLing } from "@/types";
import {
  DI_LING_JU_JUE_BU_ZHI,
  DI_LING_JU_JUE_MIN_GAN_CI,
  DI_LING_JU_JUE_ZAN_WEI,
  getKuaYuJuJueWenAn,
  getFeiBenPaiJuJueWenAn,
} from "@/types";
import { FAN_SU_XIN_XI_GUAN_JIAN_CI, jianCeFanSuXinXi } from "@/lib/riskControl";

/**
 * 地灵/天灵受限AI对话引擎（纯函数）
 * 严格遵循《蛊真人》原著第五十章 50.2 的五条约束：
 *   1 知识边界  2 禁止跨域知识  3 禁止编造  4 策略建议边界  5 执念机制
 * 不调用任何外部大模型，全部为确定性规则判定。
 *
 * 安全校验顺序（从高到低）：
 *   1 占位符地灵拦截  2 敏感词/凡俗信息  3 超出原著设定
 *   4 跨域知识        5 非本流派知识    6 正常回答
 */

/** 拒绝原因 */
export type JuJueYuanYin = "跨域" | "非本流派" | "超出认知" | "敏感词" | "占位符" | null;

/** 知识范围校验结果 */
export interface ZhiShiFanWeiJianYan {
  /** 是否在认知范围内 */
  zaiFanWeiNei: boolean;
  /** 拒绝原因（在范围内时为 null） */
  juJueYuanYin: JuJueYuanYin;
  /** 拒绝文案（在范围内时为空字符串） */
  juJueWenAn: string;
  /** 检测到的地域关键词 */
  tiJiQuYu: string | null;
  /** 检测到的流派关键词 */
  tiJiLiuPai: string | null;
  /** 是否涉及福地内部事务 */
  shiFuDiNeiWu: boolean;
  /** 是否为策略建议类问题 */
  shiCeLueJianYi: boolean;
  /** 是否为寒暄问候 */
  shiHanXuan: boolean;
}

export interface DiLingHuiFu {
  /** 是否在认知范围内（false 表示触发了拒绝约束） */
  zhengChang: boolean;
  /** 回复文案 */
  wenAn: string;
  /** 拒绝原因（zhengChang 为 true 时为 null） */
  juJueYuanYin: JuJueYuanYin;
}

/** 五域两天及常见地域关键词（用于跨域检测） */
const QU_YU_GUAN_JIAN_CI = [
  "南疆", "东海", "西漠", "北原", "中洲", "白天", "黑天",
  "天庭", "影宗", "长生天", "义天山", "商家城", "青茅山",
  "万兽群岛", "龙鱼海域", "王庭", "圣贤界壁",
];

/** 流派关键词（用于知识边界检测） */
export const LIU_PAI_GUAN_JIAN_CI = [
  "炼道", "火道", "力道", "魂道", "运道", "血道", "月道", "光道",
  "智道", "气道", "宙道", "宇道", "律道", "信道", "奴道", "骨道",
  "土道", "暗道", "食道", "毒道", "剑道", "画道", "医道", "偷道",
  "水道", "冰道", "金道", "木道", "雷道", "风道", "沙道", "人道",
  "影道", "阵道", "丹道", "梦道", "兵道", "杀道",
];

/** 福地内部事务关键词（地灵可以回答其福地内的事务） */
const FU_DI_NEI_WU_GUAN_JIAN_CI = [
  "福地", "洞天", "地灵", "天灵", "传承", "炼蛊", "蛊材",
  "蛊虫", "真元", "仙窍", "传承", "考验", "试炼",
];

/** 策略建议类问题关键词 */
const CE_LUE_JIAN_YI_GUAN_JIAN_CI = [
  "如何", "怎么", "怎样", "方法", "办法", "建议", "教我",
  "指点", "请教", "指导", "技巧", "窍门", "秘诀",
];

/** 超出原著设定的问题关键词（现代/科幻/穿越/系统等） */
const CHAO_CHU_YUAN_ZHU_GUAN_JIAN_CI = [
  "系统", "穿越", "重生", "现代", "科技", "电脑", "手机",
  "网络", "游戏", "攻略", "外挂", "金手指", "修仙", "修真",
  "魔法", "斗气", "武魂", "忍术", "海贼", "火影",
];

/** 各流派的策略建议库（仅限原主人流派范围内的策略建议） */
export const LIU_PAI_JIAN_YI: Record<string, string> = {
  炼道: "炼蛊之道，重在蛊材次序与火候。合炼之时差之毫厘则谬以千里，须以真元细细温养，切忌心急。",
  火道: "火道贵在炽烈与克制并存。火候过旺则蛊虫焚毁，过弱则难以成型。",
  力道: "力道之道，一力降十会。然力有尽时，须以巧劲辅之，方不至于力竭受制。",
  魂道: "魂道凶险，壮大魂魄之法虽妙，稍有不慎便会魂飞魄散。",
  运道: "运道玄妙，气运无形。气运可借不可夺，可引不可强，强夺他人气运必遭反噬。",
  血道: "血道以自身血气为薪。燃血催蛊威力倍增，然血竭则命危，须留三分本源。",
  月道: "月道借太阴月华而修。月圆则盈，月缺则亏，月道蛊师须择时而动。",
  光道: "光道明耀正大。光可育人亦可惑人，然光道与暗道相冲，兼修两难。",
  智道: "智道攻心为上。谋定而后动，一念可抵千军；然思虑过重，最易伤神。",
  气道: "气道至广至大，充盈天地。御气而行，则万蛊皆可为用。",
  宙道: "宙道掌时光流转。岁月一去不返，宙道之能多以寿元为价，入道者须惜时如金。",
  宇道: "宇道通达空间。挪移千里只在一念，然空间之力最忌乱用，一步踏错便困于虚空。",
  律道: "律道定万物之律。律之所至，井然有序；破律而行，反受其制。",
  信道: "信道传讯千里。讯息即力量，然信道最易被人窥听，须防隔墙有耳。",
  奴道: "奴道驱使万蛊。奴蛊在手，如臂使指；然主弱奴强则生变故，须常以自身修为压之。",
  骨道: "骨道淬炼己身。以身为炉、骨骼为蛊材，痛楚换强横，非心志坚定者不能修。",
  土道: "土道厚重载物。守御之道以静制动，厚土在手，立于不败之地。",
  暗道: "暗道藏于无形。暗中所为最忌人知，然暗道与光道相斥，兼修必遭道痕相冲。",
  食道: "食道以食入道。天下万物皆可入馔，食之所化，皆可为修为。",
  毒道: "毒道伤人于无形。用毒者先防毒，解毒之法须烂熟于心，方可立于不败。",
  剑道: "剑道锋锐无匹。一剑既出，有进无退；剑势用老则危，须常留后手。",
  画道: "画道以画载道。画中自有乾坤，笔落之处，蛊成境生。",
  医道: "医道救人亦自救。医者难自医，平日多储药蛊疗伤之物，临阵方能从容。",
  偷道: "偷道巧取万物，偷天偷地偷造化。然此道最损阴德，沾惹是非也最多。",
  水道: "水道至柔至韧。水善利万物而不争，滴水穿石，以久制胜。",
  冰道: "冰道凛寒封冻。寒气所至，生机俱寂；冰道与火相克，最忌近火而修。",
  金道: "金道肃杀坚锐。金气伤人利落干脆，然金道蛊材难得，多藏于矿脉深处。",
  木道: "木道主生机。木能生发，亦可缠绕绞杀，生生不息方是木道真意。",
  雷道: "雷道威猛迅疾。雷霆一击势不可挡，然真元耗损极大，务求一击定胜负。",
  风道: "风道轻灵迅捷。御风而行来去自如，然风势无常，须顺势而为。",
  沙道: "沙道困杀于无形。流沙能陷万物，困敌杀敌皆在指掌之间。",
  人道: "人道观照众生。人心即天道，人情世故皆是学问，得人心者得助力。",
  影道: "影道潜行匿踪。影随形生，形不动则影不现；藏得住，才杀得出。",
  阵道: "阵道布设天地。阵成则困杀一方，然布阵耗时，宜为先手，不宜临阵。",
  丹道: "丹道炼药成丹。一炉丹成败难料，火候分寸皆是学问，急不得。",
  梦道: "梦道入人梦境。梦中可杀人于无形，然梦道虚幻，最忌沉迷不自拔。",
  兵道: "兵道驱使蛊兵。兵贵精不贵多，蛊兵成阵，可当千军。",
  杀道: "杀道纯粹凶戾。杀气凝炼，一往无前；然杀道伤己亦伤人，入道须慎。",
};

/** 执念回应库（执念机制：对话须持续体现执念主题） */
const ZHI_NIAN_HUI_YING: Record<string, string[]> = {
  传授炼蛊之术: [
    "炼蛊之术，吾愿授之。有缘者可在吾福地炼蛊三次，成则得吾炼道真传。",
    "吾毕生钻研炼道，只盼后继有人。你若有心学炼蛊，便是吾之有缘人。",
    "炼蛊之道，博大精深。吾守在此地，便是为了将此术传与有缘之人。",
  ],
  "让毛民当家做主，制霸天下": [
    "毛民一族，当有出头之日！这天下，终有一日要由毛民当家做主！",
    "我毛民聪慧勤奋，凭什么要低人一等？迟早有一日，毛民要制霸天下！",
    "吾之执念，便是看到毛民一族扬眉吐气。凡有助毛民者，吾皆助之！",
  ],
};

/** 寒暄/问候词 */
const HAN_XUAN_CI = ["你好", "请问", "前辈", "道友", "阁下", "在吗", "你好啊", "打扰了", "敢问"];

/**
 * 知识范围校验函数
 * 严格检查用户问题是否在地灵/天灵认知范围内
 * @param diLing 地灵/天灵实体
 * @param wenTi 用户提问
 * @returns 校验结果详情
 */
export function jianYanZhiShiFanWei(
  diLing: DiLingTianLing,
  wenTi: string,
): ZhiShiFanWeiJianYan {
  const ti = wenTi.trim();

  // 空提问
  if (!ti) {
    return {
      zaiFanWeiNei: false,
      juJueYuanYin: "超出认知",
      juJueWenAn: "……（沉默不语）",
      tiJiQuYu: null,
      tiJiLiuPai: null,
      shiFuDiNeiWu: false,
      shiCeLueJianYi: false,
      shiHanXuan: false,
    };
  }

  // 约束0：敏感词/凡俗信息拦截（最高优先级，防止任何形式的夹带）
  const minGanCi = jianCeFanSuXinXi(ti);
  if (minGanCi) {
    return {
      zaiFanWeiNei: false,
      juJueYuanYin: "敏感词",
      juJueWenAn: DI_LING_JU_JUE_MIN_GAN_CI,
      tiJiQuYu: null,
      tiJiLiuPai: null,
      shiFuDiNeiWu: false,
      shiCeLueJianYi: false,
      shiHanXuan: false,
    };
  }

  // 检测是否涉及超出原著设定的内容
  const chaoChuYuanZhu = CHAO_CHU_YUAN_ZHU_GUAN_JIAN_CI.find((c) => ti.includes(c));
  if (chaoChuYuanZhu) {
    return {
      zaiFanWeiNei: false,
      juJueYuanYin: "超出认知",
      juJueWenAn: DI_LING_JU_JUE_BU_ZHI,
      tiJiQuYu: null,
      tiJiLiuPai: null,
      shiFuDiNeiWu: false,
      shiCeLueJianYi: false,
      shiHanXuan: false,
    };
  }

  // 检测地域关键词
  const tiJiQuYu = QU_YU_GUAN_JIAN_CI.find((q) => ti.includes(q)) || null;

  // 约束2：禁止跨域知识 —— 提及的地域不在认知范围内则拒绝
  if (tiJiQuYu) {
    const zaiZhi =
      diLing.keZhiQuYu.some((q) => q.includes(tiJiQuYu) || tiJiQuYu.includes(q));
    if (!zaiZhi) {
      return {
        zaiFanWeiNei: false,
        juJueYuanYin: "跨域",
        juJueWenAn: getKuaYuJuJueWenAn(tiJiQuYu),
        tiJiQuYu,
        tiJiLiuPai: null,
        shiFuDiNeiWu: false,
        shiCeLueJianYi: false,
        shiHanXuan: false,
      };
    }
  }

  // 检测流派关键词
  const tiJiLiuPai = LIU_PAI_GUAN_JIAN_CI.find((l) => ti.includes(l)) || null;

  // 约束1：知识边界 —— 提及的流派不在认知范围内则拒绝
  if (tiJiLiuPai && !diLing.keZhiLiuPai.includes(tiJiLiuPai)) {
    return {
      zaiFanWeiNei: false,
      juJueYuanYin: "非本流派",
      juJueWenAn: getFeiBenPaiJuJueWenAn(diLing.yuanZhuLiuPai),
      tiJiQuYu,
      tiJiLiuPai,
      shiFuDiNeiWu: false,
      shiCeLueJianYi: false,
      shiHanXuan: false,
    };
  }

  // 检测是否为福地内部事务
  const shiFuDiNeiWu = FU_DI_NEI_WU_GUAN_JIAN_CI.some((c) => ti.includes(c));

  // 检测是否为策略建议类问题
  const shiCeLueJianYi = CE_LUE_JIAN_YI_GUAN_JIAN_CI.some((c) => ti.includes(c));

  // 检测是否为寒暄问候
  const shiHanXuan = HAN_XUAN_CI.some((h) => ti.includes(h));

  return {
    zaiFanWeiNei: true,
    juJueYuanYin: null,
    juJueWenAn: "",
    tiJiQuYu,
    tiJiLiuPai,
    shiFuDiNeiWu,
    shiCeLueJianYi,
    shiHanXuan,
  };
}

/**
 * 根据执念主题获取执念回应（随机选择一条，增加对话多样性）
 */
function getZhiNianHuiYing(diLing: DiLingTianLing): string {
  const huiYingList = ZHI_NIAN_HUI_YING[diLing.zhiNianZhuTi];
  if (huiYingList && huiYingList.length > 0) {
    // 基于提问内容的简单哈希，保证同一问题得到相同回应（确定性）
    const idx = 0;
    return huiYingList[idx];
  }
  return `吾之执念，唯「${diLing.zhiNianZhuTi}」而已。`;
}

/**
 * 获取执念后缀（用于在正常回答末尾追加执念体现）
 */
function getZhiNianHouZhui(diLing: DiLingTianLing): string {
  const huiYingList = ZHI_NIAN_HUI_YING[diLing.zhiNianZhuTi];
  if (huiYingList && huiYingList.length > 1) {
    return huiYingList[1];
  }
  return `吾之执念，唯「${diLing.zhiNianZhuTi}」而已。`;
}

/**
 * 白毛地灵专属回应（炼道专家）
 * 只能回答炼道、火道相关问题，以及琅琊福地内部事务
 */
function baiMaoDiLingHuiFu(
  diLing: DiLingTianLing,
  jianYan: ZhiShiFanWeiJianYan,
  wenTi: string,
): DiLingHuiFu {
  // 寒暄：以执念回应
  if (jianYan.shiHanXuan && !jianYan.tiJiLiuPai && !jianYan.shiCeLueJianYi) {
    return {
      zhengChang: true,
      wenAn: getZhiNianHuiYing(diLing),
      juJueYuanYin: null,
    };
  }

  // 炼道/火道策略建议类问题
  if (jianYan.tiJiLiuPai && jianYan.shiCeLueJianYi) {
    const jianYi =
      LIU_PAI_JIAN_YI[jianYan.tiJiLiuPai] ??
      `${jianYan.tiJiLiuPai}之道，吾所知亦有限，仅可言其皮毛。你若有心，可从基础蛊虫炼起，循序渐进。`;
    return {
      zhengChang: true,
      wenAn: `${jianYi}……${getZhiNianHouZhui(diLing)}`,
      juJueYuanYin: null,
    };
  }

  // 炼道/火道相关问题（非策略类）
  if (jianYan.tiJiLiuPai) {
    const jianYi =
      LIU_PAI_JIAN_YI[jianYan.tiJiLiuPai] ??
      `${jianYan.tiJiLiuPai}之道，博大精深，非一言可尽。你若有具体问题，可细细问来。`;
    return {
      zhengChang: true,
      wenAn: `${jianYi}（${getZhiNianHuiYing(diLing)}）`,
      juJueYuanYin: null,
    };
  }

  // 福地内部事务
  if (jianYan.shiFuDiNeiWu) {
    return {
      zhengChang: true,
      wenAn: `此乃${diLing.suoZaiFuDi}内部之事，吾自然知晓。${getZhiNianHuiYing(diLing)}`,
      juJueYuanYin: null,
    };
  }

  // 其余无法归类的问题：超出认知
  return {
    zhengChang: false,
    wenAn: DI_LING_JU_JUE_BU_ZHI,
    juJueYuanYin: "超出认知",
  };
}

/**
 * 黑毛地灵专属回应（种族执念）
 * 精通炼道、力道，执念于让毛民当家做主
 */
function heiMaoDiLingHuiFu(
  diLing: DiLingTianLing,
  jianYan: ZhiShiFanWeiJianYan,
  wenTi: string,
): DiLingHuiFu {
  // 涉及毛民相关的问题，重点回应
  if (wenTi.includes("毛民")) {
    return {
      zhengChang: true,
      wenAn: getZhiNianHuiYing(diLing),
      juJueYuanYin: null,
    };
  }

  // 寒暄：以执念回应
  if (jianYan.shiHanXuan && !jianYan.tiJiLiuPai && !jianYan.shiCeLueJianYi) {
    return {
      zhengChang: true,
      wenAn: getZhiNianHuiYing(diLing),
      juJueYuanYin: null,
    };
  }

  // 炼道/力道策略建议类问题
  if (jianYan.tiJiLiuPai && jianYan.shiCeLueJianYi) {
    const jianYi =
      LIU_PAI_JIAN_YI[jianYan.tiJiLiuPai] ??
      `${jianYan.tiJiLiuPai}之道，吾所知亦有限。你若助毛民一族，吾便指点于你。`;
    return {
      zhengChang: true,
      wenAn: `${jianYi}……${getZhiNianHouZhui(diLing)}`,
      juJueYuanYin: null,
    };
  }

  // 炼道/力道相关问题（非策略类）
  if (jianYan.tiJiLiuPai) {
    const jianYi =
      LIU_PAI_JIAN_YI[jianYan.tiJiLiuPai] ??
      `${jianYan.tiJiLiuPai}之道，吾略知一二。然吾心中所念，唯毛民之崛起。`;
    return {
      zhengChang: true,
      wenAn: `${jianYi}（${getZhiNianHuiYing(diLing)}）`,
      juJueYuanYin: null,
    };
  }

  // 福地内部事务
  if (jianYan.shiFuDiNeiWu) {
    return {
      zhengChang: true,
      wenAn: `此乃${diLing.suoZaiFuDi}之事。此地乃是毛民之根基，终有一日要从此出发，制霸天下！`,
      juJueYuanYin: null,
    };
  }

  // 其余无法归类的问题：超出认知
  return {
    zhengChang: false,
    wenAn: DI_LING_JU_JUE_BU_ZHI,
    juJueYuanYin: "超出认知",
  };
}

/**
 * 通用地灵/天灵回应（白毛/黑毛之外的地灵使用）
 */
function tongYongDiLingHuiFu(
  diLing: DiLingTianLing,
  jianYan: ZhiShiFanWeiJianYan,
): DiLingHuiFu {
  // 寒暄：以执念回应
  if (jianYan.shiHanXuan && !jianYan.tiJiLiuPai && !jianYan.shiCeLueJianYi) {
    return {
      zhengChang: true,
      wenAn: getZhiNianHuiYing(diLing),
      juJueYuanYin: null,
    };
  }

  // 本流派策略建议
  if (jianYan.tiJiLiuPai && jianYan.shiCeLueJianYi) {
    const jianYi =
      LIU_PAI_JIAN_YI[jianYan.tiJiLiuPai] ??
      `${jianYan.tiJiLiuPai}之道，吾所知亦有限，仅可言其皮毛。`;
    return {
      zhengChang: true,
      wenAn: `${jianYi}（${getZhiNianHuiYing(diLing)}）`,
      juJueYuanYin: null,
    };
  }

  // 本流派相关问题
  if (jianYan.tiJiLiuPai) {
    const jianYi =
      LIU_PAI_JIAN_YI[jianYan.tiJiLiuPai] ??
      `${jianYan.tiJiLiuPai}之道，博大精深，非一言可尽。`;
    return {
      zhengChang: true,
      wenAn: `${jianYi}（${getZhiNianHuiYing(diLing)}）`,
      juJueYuanYin: null,
    };
  }

  // 福地内部事务
  if (jianYan.shiFuDiNeiWu) {
    return {
      zhengChang: true,
      wenAn: `此乃${diLing.suoZaiFuDi}内部之事。${getZhiNianHuiYing(diLing)}`,
      juJueYuanYin: null,
    };
  }

  // 约束3：禁止编造（无法归入任何已知范畴，一律不予作答）
  return {
    zhengChang: false,
    wenAn: DI_LING_JU_JUE_BU_ZHI,
    juJueYuanYin: "超出认知",
  };
}

/**
 * 生成地灵/天灵回复
 * 入口函数：先做知识范围校验，再根据地灵类型分派专属回应逻辑
 * @param diLing 地灵/天灵实体
 * @param wenTi 用户提问
 */
export function diLingHuiFu(
  diLing: DiLingTianLing,
  wenTi: string,
): DiLingHuiFu {
  // 第0步：占位符地灵直接拦截（防止未配置的地灵产生不可控的回复）
  if (
    diLing.keZhiLiuPai.includes("待补充") ||
    diLing.keZhiQuYu.includes("待补充") ||
    diLing.yuanZhuRen === "待补充"
  ) {
    return {
      zhengChang: false,
      wenAn: DI_LING_JU_JUE_ZAN_WEI,
      juJueYuanYin: "占位符",
    };
  }

  // 第一步：知识范围强校验
  const jianYan = jianYanZhiShiFanWei(diLing, wenTi);

  // 校验不通过：直接返回拒绝
  if (!jianYan.zaiFanWeiNei) {
    return {
      zhengChang: false,
      wenAn: jianYan.juJueWenAn,
      juJueYuanYin: jianYan.juJueYuanYin,
    };
  }

  // 第二步：根据地灵类型分派回应
  if (diLing.id === "bai-mao-di-ling") {
    return baiMaoDiLingHuiFu(diLing, jianYan, wenTi);
  }

  if (diLing.id === "hei-mao-di-ling") {
    return heiMaoDiLingHuiFu(diLing, jianYan, wenTi);
  }

  // 通用地灵/天灵回应
  return tongYongDiLingHuiFu(diLing, jianYan);
}
