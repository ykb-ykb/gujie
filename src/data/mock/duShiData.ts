/**
 * 赌石坊数据
 *
 * 原著依据：第四十章，方源曾在商队赌石坊切紫金化石，
 * 石中可藏蛊虫（如泥皮蟾），也可能空无一物。
 * 赌石以元石下注，是凡俗坊市的营生。
 */

export type DuShiJieGuoLeiXing = "空石" | "凡材" | "凡蛊" | "元石";

export interface DuShiJieGuo {
  leiXing: DuShiJieGuoLeiXing;
  /** 权重百分比，同一石料内合计为 100 */
  gaiLv: number;
  /** 凡材/凡蛊的转数（1-4） */
  zhuanShu?: 1 | 2 | 3 | 4;
  /** 元石奖励数量 */
  yuanShi?: number;
  /** 切石结果文案 */
  miaoShu: string;
}

export interface DuShiShiLiao {
  key: string;
  mingCheng: string;
  /** 价格，单位元石 */
  jiaGe: number;
  miaoShu: string;
  jieGuoChi: DuShiJieGuo[];
}

export const DU_SHI_SHI_LIAO: DuShiShiLiao[] = [
  {
    key: "qingWenShi",
    mingCheng: "青纹石",
    jiaGe: 10,
    miaoShu: "商队自山溪边收来的粗石，石皮泛青，纹路浅淡，十块里难见一只活物。",
    jieGuoChi: [
      {
        leiXing: "空石",
        gaiLv: 50,
        miaoShu: "石皮剥落，内里空空如也，只余一捧石粉。",
      },
      {
        leiXing: "凡材",
        gaiLv: 30,
        zhuanShu: 1,
        miaoShu: "石中裹着一枚一转凡材，灵气尚未散尽。",
      },
      {
        leiXing: "凡蛊",
        gaiLv: 12,
        zhuanShu: 1,
        miaoShu: "石心忽动，一只一转凡蛊破石而出。",
      },
      {
        leiXing: "元石",
        gaiLv: 8,
        yuanShi: 20,
        miaoShu: "石中嵌着一小袋元石，约有二十枚。",
      },
    ],
  },
  {
    key: "ziJinHuaShi",
    mingCheng: "紫金化石",
    jiaGe: 50,
    miaoShu: "石皮间透出紫金光泽，是赌石坊里最叫座的石料，泥皮蟾便出自此石。",
    jieGuoChi: [
      {
        leiXing: "空石",
        gaiLv: 42,
        miaoShu: "紫金纹路散尽，石心却空，围观者一阵叹息。",
      },
      {
        leiXing: "凡材",
        gaiLv: 28,
        zhuanShu: 2,
        miaoShu: "石中卧着二转凡材，品相尚可。",
      },
      {
        leiXing: "凡蛊",
        gaiLv: 20,
        zhuanShu: 2,
        miaoShu: "石壳裂开，一只二转凡蛊蜷伏其中，气息微弱却未死。",
      },
      {
        leiXing: "元石",
        gaiLv: 7,
        yuanShi: 120,
        miaoShu: "石中藏着一只旧钱囊，倒出一百二十枚元石。",
      },
      {
        leiXing: "凡蛊",
        gaiLv: 3,
        zhuanShu: 3,
        miaoShu: "紫金纹路骤然汇聚，竟藏一只三转凡蛊，满坊哗然。",
      },
    ],
  },
  {
    key: "guHuangShiDan",
    mingCheng: "古荒石胆",
    jiaGe: 100,
    miaoShu: "自古荒地层采出的石胆，石质沉黑，沉甸甸压手，老赌客也只敢偶尔下一注。",
    jieGuoChi: [
      {
        leiXing: "空石",
        gaiLv: 30,
        miaoShu: "石胆剖开，唯有一缕陈年浊气散出，什么也无。",
      },
      {
        leiXing: "凡材",
        gaiLv: 24,
        zhuanShu: 3,
        miaoShu: "石中封着三转凡材，药性仍存。",
      },
      {
        leiXing: "凡蛊",
        gaiLv: 22,
        zhuanShu: 3,
        miaoShu: "石胆中传来细响，一只三转凡蛊挣开石壳。",
      },
      {
        leiXing: "凡蛊",
        gaiLv: 8,
        zhuanShu: 4,
        miaoShu: "石心忽亮，一只四转凡蛊破胆而出，气机惊动四座。",
      },
      {
        leiXing: "元石",
        gaiLv: 10,
        yuanShi: 300,
        miaoShu: "石胆深处嵌满元石，足足三百枚。",
      },
      {
        leiXing: "凡材",
        gaiLv: 6,
        zhuanShu: 4,
        miaoShu: "石中藏着一份四转凡材，是炼蛊的上好材料。",
      },
    ],
  },
];

export const DU_SHI_CHANG_XU_ZHI =
  "石中或有蛊，或空无一物，全凭眼力与天意。下注离手，切石不悔；凡石只收元石，仙家之物不入此坊。";
