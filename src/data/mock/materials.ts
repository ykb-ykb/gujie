/**
 * 蛊材/仙材 mock 数据
 * 严格遵循《蛊真人》原著设定
 *
 * 凡材（1-5转）：12 种
 * 仙材（6-9转）：8 种
 * 共计 20 种材料
 */

import type { CaiLiao } from "@/types";

/** 材料列表 */
export const materialsList: CaiLiao[] = [
  // ========== 凡材（1-5转） ==========
  {
    id: "cai-yue-guang-shi",
    name: "月光石",
    type: "凡材",
    rank: 1,
    description: "月华凝结而成的晶石，温润如玉，在夜间会散发淡淡银辉。是月光蛊最喜爱的食物。",
    usage: ["喂养", "炼蛊"],
    guChongId: "yue-guang-gu",
  },
  {
    id: "cai-yuan-shi-cao",
    name: "元石草",
    type: "凡材",
    rank: 1,
    description: "生长于元石矿脉附近的低矮草本，根茎能缓慢吸纳天地元力。炼蛊常用辅料。",
    usage: ["炼蛊"],
  },
  {
    id: "cai-yue-lan-hua",
    name: "月兰花",
    type: "凡材",
    rank: 2,
    description: "南疆月兰花海所产，蓝粉色花蕊，花瓣如弯月。是炼制月道蛊虫的常见材料。",
    usage: ["炼蛊"],
  },
  {
    id: "cai-jiu-nang-hua",
    name: "酒囊花",
    type: "凡材",
    rank: 2,
    description: "一种形如酒囊的奇花，花中能酝酿花蜜酒。是食道、酒道炼蛊的辅料。",
    usage: ["炼蛊"],
  },
  {
    id: "cai-qing-zhu",
    name: "青竹",
    type: "凡材",
    rank: 2,
    description: "青翠欲滴的竹子，质地坚韧，蕴含木气。是炼制木道、辅助类蛊虫的常用材料。",
    usage: ["炼蛊"],
  },
  {
    id: "cai-huo-mang-zhi-xue",
    name: "火蟒之血",
    type: "凡材",
    rank: 3,
    description: "西漠火蟒体内提炼之血，殷红如岩浆，蕴含浓郁炎性精华。是炎道蛊虫合炼的主材料。",
    usage: ["炼蛊"],
  },
  {
    id: "cai-tong-jing",
    name: "铜精",
    type: "凡材",
    rank: 3,
    description: "铜矿石中淬炼出的精华，色泽金黄，质地沉重。是炼制金道、防御类蛊虫的材料。",
    usage: ["炼蛊"],
  },
  {
    id: "cai-long-lin-cao",
    name: "龙鳞草",
    type: "凡材",
    rank: 3,
    description: "叶片形似龙鳞的奇异药草，生长于龙气浓郁之地。可用于喂养鳞甲类蛊虫，亦是炼蛊辅料。",
    usage: ["喂养", "炼蛊"],
  },
  {
    id: "cai-du-chan-su",
    name: "毒蟾酥",
    type: "凡材",
    rank: 3,
    description: "剧毒蟾蜍耳后腺分泌的白色浆液，毒性猛烈，触之即腐。是毒道炼蛊的核心材料。",
    usage: ["炼蛊"],
  },
  {
    id: "cai-xuan-tie",
    name: "玄铁",
    type: "凡材",
    rank: 4,
    description: "深黑色的神秘铁矿，沉重无比，坚不可摧。是炼制高阶金道、防御蛊虫的珍贵材料。",
    usage: ["炼蛊"],
  },
  {
    id: "cai-bai-nian-zhu-guo",
    name: "百年朱果",
    type: "凡材",
    rank: 4,
    description: "生长百年方能成熟的朱红色灵果，果香四溢，蕴含磅礴精气。是炼蛊辅料，亦可直接服用增益气力。",
    usage: ["炼蛊", "其他"],
  },
  {
    id: "cai-qian-nian-xue-lian",
    name: "千年雪莲",
    type: "凡材",
    rank: 5,
    description: "生长于极寒之巅的千年雪莲，花瓣晶莹剔透如冰晶。是炼制冰雪道、治疗类高阶蛊虫的珍稀材料。",
    usage: ["炼蛊"],
  },

  // ========== 仙材（6-9转） ==========
  {
    id: "cai-xing-chen-jin",
    name: "星辰金",
    type: "仙材",
    rank: 7,
    description: "自九天星辰坠落的奇异金属，璀璨如繁星，蕴含浩瀚星力。是炼制七转星道仙蛊的核心材料。",
    usage: ["炼蛊", "炼制杀招"],
  },
  {
    id: "cai-san-qiu-ye",
    name: "三秋叶",
    type: "仙材",
    rank: 7,
    description: "一叶知三秋的宇道仙材，叶片薄如蝉翼，却能纳须弥于芥子。是炼制宇道仙蛊、布置传送阵的珍稀材料。",
    usage: ["炼蛊", "炼制杀招"],
  },
  {
    id: "cai-ba-zhuan-huo-mang-zhi-xue",
    name: "八转火蟒之血",
    type: "仙材",
    rank: 8,
    description: "取自八转荒兽火蟒的本命精血，殷红似熔岩，触之可焚山煮海。是炼制八转炎道仙蛊的主材料。",
    usage: ["炼蛊"],
  },
  {
    id: "cai-tai-gu-huang-shou-can-hai",
    name: "太古荒兽残骸",
    type: "仙材",
    rank: 8,
    description: "上古时代陨落的太古荒兽遗骨，历经亿万年岁月而不腐，骨中蕴含太古凶威。是炼蛊的至尊材料，极为罕见。",
    usage: ["炼蛊", "炼制仙材"],
  },
  {
    id: "cai-wan-wu-tu",
    name: "万物土",
    type: "仙材",
    rank: 8,
    description: "土道真谛所凝的神土，一捧之中蕴含万物生机，可培育任何灵植。是炼制土道仙蛊、开辟福地的至宝。",
    usage: ["炼蛊", "其他"],
  },
  {
    id: "cai-you-hun-zhen-shui",
    name: "幽魂真水",
    type: "仙材",
    rank: 8,
    description: "魂道本源所化的幽蓝真水，水能直接洗涤魂魄，淬炼魂体。是炼制魂道仙蛊、滋养分魂的无上材料。",
    usage: ["炼蛊", "炼制杀招"],
  },
  {
    id: "cai-guang-yin-chang-he-de-shui-di",
    name: "光阴长河的水滴",
    type: "仙材",
    rank: 9,
    description: "自光阴长河中汲取的一滴水，蕴含时间法则的碎片。是炼制九转宙道仙蛊的绝世材料，可遇而不可求。",
    usage: ["炼蛊", "炼制仙材"],
  },
  {
    id: "cai-hun-dun-zhi-qi",
    name: "混沌之气",
    type: "仙材",
    rank: 9,
    description: "天地初开前的混沌本源之气，能化生万物，亦能吞噬一切。是炼道仙材之最，可用于炼制任何流派的九转仙蛊。",
    usage: ["炼蛊", "炼制仙材", "炼制杀招"],
  },
];

/**
 * 根据ID获取材料
 */
export function getCaiLiaoById(id: string): CaiLiao | undefined {
  return materialsList.find((m) => m.id === id);
}

/**
 * 根据类型筛选材料
 */
export function getCaiLiaoByType(type: "凡材" | "仙材"): CaiLiao[] {
  return materialsList.filter((m) => m.type === type);
}

/**
 * 根据转数范围筛选材料
 */
export function getCaiLiaoByRankRange(minRank: number, maxRank: number): CaiLiao[] {
  return materialsList.filter((m) => m.rank >= minRank && m.rank <= maxRank);
}

/**
 * 根据用途筛选材料
 */
export function getCaiLiaoByYongTu(yongTu: string): CaiLiao[] {
  return materialsList.filter((m) => m.usage.includes(yongTu as any));
}
