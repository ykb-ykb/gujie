/**
 * 野外遇袭机制类型定义
 * 严格遵循《仙网中枢》扩展包六·第五十四章 54.4
 *
 * 用户在野外探索时有概率遭遇突袭：太古荒兽 / 魔道蛊师 / 正道修士 / 散修 / 秘境守卫
 * 遇袭后可选择「迎战」「逃跑」「投降」
 */

/** 遇袭类型 */
export type YuXiLeiXing =
  | "太古荒兽"
  | "上古荒兽"
  | "魔道蛊师"
  | "正道修士"
  | "散修"
  | "秘境守卫";

/** 遇袭事件 */
export interface YeWaiYuXiShiJian {
  /** 遇袭类型 */
  leiXing: YuXiLeiXing;
  /** 来犯者名称 */
  mingCheng: string;
  /** 威胁等级（对应转数） */
  weiXieZhuanShu: number;
  /** 遭遇描述 */
  miaoShu: string;
  /** 战利品（迎战胜利时的可能收获，按类型分类） */
  zhanLiPin?: string[];
  /** 掉落物描述模板 */
  shouHuoWenAn?: string;
  /** 失败损失描述模板 */
  sunShiWenAn?: string;
}

/** 应对选择 */
export type YuXiXuanZe = "迎战" | "逃跑" | "投降";

/** 遇袭结算结果 */
export interface YuXiJieGuo {
  /** 用户选择 */
  xuanZe: YuXiXuanZe;
  /** 是否成功（迎战胜利 / 逃跑脱身） */
  chengGong: boolean;
  /** 结算文案 */
  wenAn: string;
  /** 收获（迎战胜利时） */
  shouHuo?: string;
  /** 损失（失败或投降时） */
  sunShi?: string;
  /** 声望变化 */
  shengWangBianHua?: number;
}

/** 野外遇袭触发概率（硬编码） */
export const YE_WAI_YU_XI_GAI_LV = 0.6;

/** 遇袭界面固定文案 */
export const YE_WAI_YU_XI_BIAO_TI = "荒野突袭";

/** 投降固定提示 */
export const TOU_XIANG_TI_SHI = "献出随身蛊材以求活命，必保性命无虞。";

/** 迎战 / 逃跑 / 投降 三选项 */
export const YU_XI_XUAN_XIANG: YuXiXuanZe[] = ["迎战", "逃跑", "投降"];

/** 各类型遇袭事件权重（用于随机生成） */
export const YU_XI_LEI_XING_QUAN_ZHONG: Record<YuXiLeiXing, number> = {
  太古荒兽: 10,
  上古荒兽: 15,
  魔道蛊师: 20,
  正道修士: 15,
  散修: 25,
  秘境守卫: 15,
};

/** 遇袭事件池（严格遵循原著语境，不使用现实世界词汇） */
export const YU_XI_SHI_JIAN_CHI: YeWaiYuXiShiJian[] = [
  // ===== 太古荒兽 =====
  {
    leiXing: "太古荒兽",
    mingCheng: "铁背荒兽",
    weiXieZhuanShu: 6,
    miaoShu:
      "地动山摇，一头铁背荒兽自地脉裂口冲出，鳞甲如铁，双目赤红，直奔你而来。",
    zhanLiPin: ["铁背鳞甲", "荒兽精血", "兽骨"],
    shouHuoWenAn: "斩获荒兽残躯，得高阶蛊材一份。",
    sunShiWenAn: "身受重创，真元损失三成，需静养数日。",
  },
  {
    leiXing: "太古荒兽",
    mingCheng: "寒潭蛟蟒",
    weiXieZhuanShu: 7,
    miaoShu:
      "寒潭翻涌，一条寒潭蛟蟒破水而出，寒气弥漫，方圆十丈草木尽皆结霜。",
    zhanLiPin: ["蛟蟒内丹", "寒蛟皮", "冰道蛊材"],
    shouHuoWenAn: "斩蛟蟒取其内丹，冰道蛊材颇丰。",
    sunShiWenAn: "被寒毒侵体，真元损失四成，道行微损。",
  },
  {
    leiXing: "太古荒兽",
    mingCheng: "石牙巨象",
    weiXieZhuanShu: 6,
    miaoShu:
      "密林深处一声咆哮，一头石牙巨象冲撞而来，象牙如玉，皮甲坚若磐石。",
    zhanLiPin: ["石牙", "象皮", "象血"],
    shouHuoWenAn: "猎杀石牙巨象，得其象牙与厚皮。",
    sunShiWenAn: "被巨象撞击，筋骨受损，真元溃散。",
  },

  // ===== 上古荒兽 =====
  {
    leiXing: "上古荒兽",
    mingCheng: "蚀骨荒蝶",
    weiXieZhuanShu: 5,
    miaoShu:
      "密林深处忽然涌出成片蚀骨荒蝶，翅上磷粉沾之即腐，其势如潮水般席卷而来。",
    zhanLiPin: ["蚀骨磷粉", "荒蝶残翅"],
    shouHuoWenAn: "驱散荒蝶群，收集得蚀骨磷粉若干。",
    sunShiWenAn: "被磷粉灼伤，皮肉溃烂，损失部分蛊材。",
  },
  {
    leiXing: "上古荒兽",
    mingCheng: "赤焰天狼",
    weiXieZhuanShu: 5,
    miaoShu:
      "山岗之上，一匹赤焰天狼俯视于你，周身火焰缭绕，一声狼嚎震彻山谷。",
    zhanLiPin: ["狼火晶", "天狼皮", "炎道精血"],
    shouHuoWenAn: "斩杀赤焰天狼，得其狼火晶与兽皮。",
    sunShiWenAn: "被狼火灼伤，真元紊乱，伤势不轻。",
  },
  {
    leiXing: "上古荒兽",
    mingCheng: "千足毒蜈",
    weiXieZhuanShu: 4,
    miaoShu:
      "地面忽然塌陷，一条千足毒蜈破土而出，毒牙滴液，所过之处草木枯败。",
    zhanLiPin: ["毒蜈毒液", "蜈足", "毒道蛊材"],
    shouHuoWenAn: "诛杀毒蜈，取其毒液与蜈足。",
    sunShiWenAn: "身中剧毒，真元受损，需解毒疗伤。",
  },

  // ===== 魔道蛊师 =====
  {
    leiXing: "魔道蛊师",
    mingCheng: "魔道蛊师·血手",
    weiXieZhuanShu: 5,
    miaoShu:
      "一袭血袍自树影后走出，来人掌心血纹翻涌，冷笑一声：识相的，留下空窍。",
    zhanLiPin: ["元石", "残缺杀招", "魔道蛊虫"],
    shouHuoWenAn: "自其尸身搜得元石若干，另有一门残缺杀招。",
    sunShiWenAn: "空窍受创，损失随身元石半数。",
  },
  {
    leiXing: "魔道蛊师",
    mingCheng: "魔道蛊师·夺舍客",
    weiXieZhuanShu: 6,
    miaoShu:
      "一名散修模样的蛊师拦住去路，其眼神空洞，神魂外溢，显然修的是夺舍邪功。",
    zhanLiPin: ["魂道蛊材", "夺舍秘法残卷", "元石"],
    shouHuoWenAn: "灭杀夺舍客，搜得魂道蛊材与夺舍秘法残卷。",
    sunShiWenAn: "神魂受创，几被夺舍，损失元石大半。",
  },
  {
    leiXing: "魔道蛊师",
    mingCheng: "魔道蛊师·骨老",
    weiXieZhuanShu: 5,
    miaoShu:
      "一道枯瘦身影挡于道前，白骨森森，周身骨道蛊虫嗡鸣：小娃娃，留下你的骨头。",
    zhanLiPin: ["骨道蛊材", "骨蛊", "元石"],
    shouHuoWenAn: "击溃骨老，得其骨道蛊虫与元石。",
    sunShiWenAn: "被骨道蛊虫侵蚀，肉身受损，元石尽失。",
  },
  {
    leiXing: "魔道蛊师",
    mingCheng: "魔道蛊师·毒娘子",
    weiXieZhuanShu: 4,
    miaoShu:
      "一阵香风袭来，一名妖娆女子款款走出，指尖五彩毒光闪烁：小哥哥，陪奴家玩玩？",
    zhanLiPin: ["毒道蛊材", "毒蛊", "元石"],
    shouHuoWenAn: "击退毒娘子，获得毒道蛊材若干。",
    sunShiWenAn: "身中奇毒，损失随身元石与部分蛊材。",
  },

  // ===== 正道修士 =====
  {
    leiXing: "正道修士",
    mingCheng: "正道修士·执法弟子",
    weiXieZhuanShu: 5,
    miaoShu:
      "一名正道执法弟子御剑而来，正气凛然：你这邪魔歪道，竟敢在此地作祟，还不束手就擒！",
    zhanLiPin: ["正道功法残页", "元石", "疗伤丹药"],
    shouHuoWenAn: "击退执法弟子，夺得其随身丹药与元石。",
    sunShiWenAn: "被正道功法所伤，声名狼藉，损失惨重。",
  },
  {
    leiXing: "正道修士",
    mingCheng: "正道修士·除魔卫道",
    weiXieZhuanShu: 6,
    miaoShu:
      "三两名正道修士结阵而来，为首者高声喝道：魔道妖邪，人人得而诛之，布阵！",
    zhanLiPin: ["正道传承玉简", "灵石", "正道蛊虫"],
    shouHuoWenAn: "破阵斩敌，搜得正道传承玉简与灵石。",
    sunShiWenAn: "被正道大阵所困，损失蛊虫与元石大半。",
  },
  {
    leiXing: "正道修士",
    mingCheng: "正道修士·游历剑修",
    weiXieZhuanShu: 5,
    miaoShu:
      "一名背负长剑的青年修士拦路，目光锐利：我观你气息不正，必有魔道手段，且吃我一剑！",
    zhanLiPin: ["飞剑", "剑道心得", "元石"],
    shouHuoWenAn: "力克剑修，得其飞剑与剑道心得。",
    sunShiWenAn: "被剑气所伤，元胎受损，损失元石。",
  },

  // ===== 散修 =====
  {
    leiXing: "散修",
    mingCheng: "散修·独行客",
    weiXieZhuanShu: 4,
    miaoShu:
      "一名灰衣散修从暗处走出，神色警惕：此山是我开，此树是我栽，要想从此过，留下买路财！",
    zhanLiPin: ["元石", "杂项蛊材", "散修心得"],
    shouHuoWenAn: "击退散修，搜得元石与杂项蛊材。",
    sunShiWenAn: "被散修纠缠，损失部分元石与蛊材。",
  },
  {
    leiXing: "散修",
    mingCheng: "散修·寻宝者",
    weiXieZhuanShu: 3,
    miaoShu:
      "一名寻宝散修误以为你发现了秘境入口，两眼放光：道友留步！这秘境见者有份！",
    zhanLiPin: ["寻宝图残片", "杂项蛊材"],
    shouHuoWenAn: "打发了寻宝散修，得其寻宝图残片。",
    sunShiWenAn: "被其纠缠不休，损失少许元石脱身。",
  },
  {
    leiXing: "散修",
    mingCheng: "散修·落魄老怪",
    weiXieZhuanShu: 5,
    miaoShu:
      "一名气息紊乱的老怪拦住去路，时而清醒时而疯癫：我的……都是我的……谁也别想抢走！",
    zhanLiPin: ["古旧蛊虫", "残缺功法", "未知蛊材"],
    shouHuoWenAn: "制服落魄老怪，搜得古旧蛊虫与残缺功法。",
    sunShiWenAn: "被其疯招所伤，损失部分蛊材。",
  },
  {
    leiXing: "散修",
    mingCheng: "散修·商队护卫",
    weiXieZhuanShu: 4,
    miaoShu:
      "一支散修商队路过，护卫头目目光不善：小子，看你孤身一人，身上油水不少嘛。",
    zhanLiPin: ["元石", "商货蛊材", "商路情报"],
    shouHuoWenAn: "击溃护卫，夺得商货蛊材与商路情报。",
    sunShiWenAn: "被商队围攻，损失元石与随身蛊材。",
  },

  // ===== 秘境守卫 =====
  {
    leiXing: "秘境守卫",
    mingCheng: "秘境守卫·地灵残念",
    weiXieZhuanShu: 6,
    miaoShu:
      "秘境深处雾霭翻腾，一道半透明的地灵残念显化，执念深重，不辨敌友。",
    zhanLiPin: ["地灵残片", "道痕感悟", "秘境线索"],
    shouHuoWenAn: "地灵残念消散，留下一缕道痕感悟与秘境线索。",
    sunShiWenAn: "被地灵残念冲击神魂，心神受损。",
  },
  {
    leiXing: "秘境守卫",
    mingCheng: "秘境守卫·守碑傀儡",
    weiXieZhuanShu: 5,
    miaoShu:
      "一座上古石碑前，青石傀儡骤然睁眼，机关咬合之声咔咔作响，缓缓举拳。",
    zhanLiPin: ["机关碎片", "碑刻拓本", "金道蛊材"],
    shouHuoWenAn: "击碎守碑傀儡，得机关碎片与碑刻拓本。",
    sunShiWenAn: "被傀儡重拳击中，肉身受损，真元溃散。",
  },
  {
    leiXing: "秘境守卫",
    mingCheng: "秘境守卫·幻境心魔",
    weiXieZhuanShu: 5,
    miaoShu:
      "踏入秘境入口，忽然心神失守，无数幻象丛生，一道心魔之影自你心中显化。",
    zhanLiPin: ["心魔碎片", "智道感悟"],
    shouHuoWenAn: "斩杀心魔，道心精进，得智道感悟一缕。",
    sunShiWenAn: "被幻象所迷，神魂受创，元石消耗甚巨。",
  },
];
