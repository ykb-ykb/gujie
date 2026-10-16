/**
 * 福地数据
 * 扩展包八·第六十五章
 * 六至七转仙窍所化
 */

import { FuDiDengJi } from "@/types/fuDi";
import type { FuDi } from "@/types/fuDi";

export const fuDiList: FuDi[] = [
  {
    id: "fu-di-hu-xian",
    mingCheng: "狐仙福地",
    dengJi: FuDiDengJi.ZHONG_DENG,
    suoShuGuXian: "方源",
    yuanZhuYunLuo: true,
    shiJianLiuSuBi: "10:1",
    mianJi: 5000,
    teChanZiYuan: ["狐兽", "月兰", "星萤草"],
    shiFouKaiFang: true,
    kaiFangTiaoJian: "方源直接控制",
    shiFouBeiTunBing: false,
    miaoShu: "方源的核心福地之一，原为狐仙所有，后被方源夺取。中等福地，内有狐兽群与月兰花海，是方源早期发展的根基。",
    suoZaiQuYu: "南疆",
  },
  {
    id: "fu-di-lang-ya",
    mingCheng: "琅琊福地",
    dengJi: FuDiDengJi.TE_DENG,
    suoShuGuXian: "长毛老祖",
    yuanZhuYunLuo: true,
    shiJianLiuSuBi: "20:1",
    mianJi: 30000,
    teChanZiYuan: ["毛民", "炼道资源", "炼炉"],
    shiFouKaiFang: true,
    kaiFangTiaoJian: "通过炼道考验",
    shiFouBeiTunBing: false,
    miaoShu:
      "原洞天级数，后跌落为福地。内有白毛地灵（炼道执念）与黑毛地灵（种族执念）。长毛老祖所创，炼道圣地，藏有无数炼道传承与珍稀蛊材。",
    suoZaiQuYu: "北原",
  },
  {
    id: "fu-di-wang-ting",
    mingCheng: "王庭福地",
    dengJi: FuDiDengJi.SHANG_DENG,
    suoShuGuXian: "巨阳仙尊",
    yuanZhuYunLuo: true,
    shiJianLiuSuBi: "15:1",
    mianJi: 15000,
    teChanZiYuan: ["运道资源", "黄金血脉", "王庭秘境"],
    shiFouKaiFang: false,
    kaiFangTiaoJian: "王庭之争获胜者可入",
    shiFouBeiTunBing: false,
    miaoShu:
      "巨阳仙尊遗留的上等福地，北原王庭大战的最终战场与奖励。每百年开启一次，北原黄金家族角逐王庭之位。",
    suoZaiQuYu: "北原",
  },
  {
    id: "fu-di-tie-ying",
    mingCheng: "铁鹰福地",
    dengJi: FuDiDengJi.XIA_DENG,
    suoShuGuXian: "铁鹰蛊仙",
    yuanZhuYunLuo: false,
    shiJianLiuSuBi: "5:1",
    mianJi: 2000,
    teChanZiYuan: ["铁鹰", "铁矿", "金精"],
    shiFouKaiFang: false,
    shiFouBeiTunBing: true,
    tunBingZhe: "攻打者",
    miaoShu: "原著中被攻打的下等福地，以铁鹰与铁矿闻名。后被外力攻破，福地受损。",
    suoZaiQuYu: "北原",
  },
  {
    id: "fu-di-qi-gong-tie-ying",
    mingCheng: "齐攻铁鹰福地",
    dengJi: FuDiDengJi.XIA_DENG,
    suoShuGuXian: "铁鹰蛊仙",
    yuanZhuYunLuo: false,
    shiJianLiuSuBi: "5:1",
    mianJi: 2000,
    teChanZiYuan: ["铁鹰", "铁矿"],
    shiFouKaiFang: false,
    shiFouBeiTunBing: true,
    miaoShu: "原著中多方势力联手攻打铁鹰福地的著名事件，是北原势力博弈的经典战例。",
    suoZaiQuYu: "北原",
  },
];
