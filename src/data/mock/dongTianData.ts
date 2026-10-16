/**
 * 洞天数据
 * 扩展包八·第六十五章
 * 八至九转仙窍所化
 */

import type { DongTian } from "@/types/dongTian";
import { TIAN_TING_DONG_TIAN } from "@/types/dongTian";

export const dongTianList: DongTian[] = [
  {
    id: "dong-tian-chang-sheng-tian",
    mingCheng: "长生天",
    dengJi: "八转洞天",
    suoShuGuXian: "巨阳仙尊",
    suoZaiQuYu: "北原",
    neiBuGeJu: "四荒八极",
    teChanZiYuan: ["运道资源", "黄金血脉", "八转仙元石"],
    xianGuWu: ["镇运天宫"],
    diLingTianLing: "巨阳仙尊（化为仙僵坐镇）",
    miaoShu:
      "北原最强大的超级势力，巨阳仙尊仙窍所化。巨阳仙尊以运道成尊，怀有「家天下」的野望，死后化为仙僵坐镇镇运天宫。",
    shiFouKaiFang: false,
  },
  {
    id: "dong-tian-fan-xing",
    mingCheng: "繁星洞天",
    dengJi: "八转洞天",
    suoShuGuXian: "未知",
    suoZaiQuYu: "五域",
    neiBuGeJu: "星辰密布，形如星空",
    teChanZiYuan: ["星道资源", "太古星辰碎片"],
    xianGuWu: [],
    diLingTianLing: "",
    miaoShu: "原著中方源与黑楼兰共同进入的八转洞天，内有无数星辰与星道传承，危险与机遇并存。",
    shiFouKaiFang: true,
  },
  {
    id: "dong-tian-hei-fan",
    mingCheng: "黑凡洞天",
    dengJi: "八转洞天",
    suoShuGuXian: "黑凡",
    suoZaiQuYu: "北原",
    neiBuGeJu: "黑暗与炎火交织",
    teChanZiYuan: ["炎道资源", "暗道资源"],
    xianGuWu: [],
    diLingTianLing: "",
    miaoShu: "八转蛊仙黑凡所留洞天，炎暗双修，内有黑凡毕生所藏传承与资源。",
    shiFouKaiFang: false,
  },
  {
    id: "dong-tian-zhi-zun",
    mingCheng: "至尊洞天",
    dengJi: "九转洞天",
    suoShuGuXian: "方源",
    suoZaiQuYu: "五域两天",
    neiBuGeJu: "小型五域九天",
    teChanZiYuan: ["万道资源", "九转仙元", "至尊仙胎蛊相关"],
    xianGuWu: [],
    diLingTianLing: "待诞生",
    miaoShu:
      "方源以至尊仙胎蛊重生后所拥有的九转洞天，内部自成小型五域九天，容纳万道，是成就九转的根基。",
    shiFouKaiFang: false,
  },
  {
    id: "dong-tian-tian-ting",
    mingCheng: "天庭洞天",
    dengJi: "合并洞天",
    suoShuGuXian: TIAN_TING_DONG_TIAN.suoShuGuXian,
    suoZaiQuYu: "中洲",
    neiBuGeJu: TIAN_TING_DONG_TIAN.neiBuGeJu,
    teChanZiYuan: ["宿命道资源", "智道资源", "星道资源", "万道汇流"],
    xianGuWu: [...TIAN_TING_DONG_TIAN.xianGuWu],
    diLingTianLing: "星宿仙尊（意志残魂）",
    miaoShu:
      "元始、星宿、元莲三代仙尊以及无数八转蛊仙的仙窍洞天归并而成。天庭成员加入时需将自身仙窍洞天奉献，彻底归并到天庭洞天中。外出时获得「虚窍」用于装填仙元和蛊虫。",
    shiFouKaiFang: false,
  },
];
