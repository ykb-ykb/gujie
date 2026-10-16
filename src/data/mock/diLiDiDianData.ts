/**
 * 五域地理地点数据
 * 扩展包八·第六十六章
 * 山脉、江河、城镇等重要地理坐标
 * 多层级结构：主地点 → 子地点 → 小子地点
 */

import type { DiLiDiDian, DiDianLeiXing } from "@/types";

/** 南疆地理地点（扩展包八·66.2） */
export const nanJiangDiDianList: DiLiDiDian[] = [
  {
    id: "di-dian-qing-mao-shan",
    mingCheng: "青茅山",
    leiXing: "山脉",
    suoZaiQuYu: "南疆",
    suoShuShiLi: "古月一族",
    miaoShu: "方源起始地点，山中三大家族鼎立（古月、白家、熊家），古月一族为传统霸主。",
    teChan: ["月光蛊", "月兰花"],
    weiXianDengJi: 3,
    xiangGuanMiJing: [],
    ziDiDian: [
      {
        id: "di-dian-gu-yue-shan-zhai",
        mingCheng: "古月山寨",
        leiXing: "山寨",
        suoZaiQuYu: "南疆",
        suoShuShiLi: "古月一族",
        miaoShu: "青茅山第一大家族，世代镇守青茅山，以月光蛊闻名。方源重生之初所在之地。",
        teChan: ["月光蛊", "月兰花", "石泉"],
        weiXianDengJi: 2,
        ziDiDian: [
          {
            id: "di-dian-gu-yue-yi-xi-tang",
            mingCheng: "古月议悉堂",
            leiXing: "遗址",
            suoZaiQuYu: "南疆",
            suoShuShiLi: "古月一族",
            miaoShu: "古月山寨议事之堂，族中重大决策皆在此处定下。",
            teChan: [],
            weiXianDengJi: 1,
          },
          {
            id: "di-dian-gu-yue-ku-cang",
            mingCheng: "古月库藏阁",
            leiXing: "遗址",
            suoZaiQuYu: "南疆",
            suoShuShiLi: "古月一族",
            miaoShu: "古月一族珍藏蛊虫与资源之地，守卫森严。",
            teChan: ["蛊虫储备", "元石"],
            weiXianDengJi: 1,
          },
        ],
      },
      {
        id: "di-dian-bai-jia-zhai",
        mingCheng: "白家寨",
        leiXing: "山寨",
        suoZaiQuYu: "南疆",
        suoShuShiLi: "白家",
        miaoShu: "青茅山三大家族之一，与古月一族常年明争暗斗。",
        teChan: ["白针蛊", "白桦木"],
        weiXianDengJi: 2,
      },
      {
        id: "di-dian-xiong-jia-zhai",
        mingCheng: "熊家寨",
        leiXing: "山寨",
        suoZaiQuYu: "南疆",
        suoShuShiLi: "熊家",
        miaoShu: "青茅山三大家族之一，势力稍弱，常于古月、白家之间左右逢源。",
        teChan: ["熊力蛊", "黑熊胆"],
        weiXianDengJi: 2,
      },
      {
        id: "di-dian-qing-mao-shan-dong-kou",
        mingCheng: "青茅山洞口",
        leiXing: "遗址",
        suoZaiQuYu: "南疆",
        suoShuShiLi: "",
        miaoShu: "青茅山深处的神秘洞口，传闻通向山腹秘境，内有未知机缘与危险。",
        teChan: ["未知蛊材"],
        weiXianDengJi: 4,
      },
    ],
  },
  {
    id: "di-dian-shang-jia-cheng",
    mingCheng: "商家城",
    leiXing: "城市",
    suoZaiQuYu: "南疆",
    suoShuShiLi: "商家",
    miaoShu: "商家大本营，南疆最繁华的贸易城市之一。方源从三转战四转的关键地点。",
    teChan: ["商贸", "拍卖", "各类蛊材"],
    weiXianDengJi: 2,
    ziDiDian: [
      {
        id: "di-dian-shang-jia-pai-mai-hui",
        mingCheng: "商家拍卖会",
        leiXing: "坊市",
        suoZaiQuYu: "南疆",
        suoShuShiLi: "商家",
        miaoShu: "商家城定期举办的大型拍卖会，珍稀蛊虫、蛊材层出不穷。",
        teChan: ["珍稀蛊虫", "高阶蛊材"],
        weiXianDengJi: 1,
      },
      {
        id: "di-dian-shang-jia-lian-ge",
        mingCheng: "商家炼阁",
        leiXing: "遗址",
        suoZaiQuYu: "南疆",
        suoShuShiLi: "商家",
        miaoShu: "商家炼道圣地，汇聚众多炼道蛊师，可定制合炼各类蛊虫。",
        teChan: ["炼道服务", "合炼蛊虫"],
        weiXianDengJi: 1,
      },
    ],
  },
  {
    id: "di-dian-bai-gu-shan",
    mingCheng: "白骨山",
    leiXing: "山峰",
    suoZaiQuYu: "南疆",
    suoShuShiLi: "",
    miaoShu: "南疆坊市所在地，黄龙江流经此处，白骨皑皑，山道险峻，是南疆有名的交易之地。",
    teChan: ["骨道蛊材", "坊市交易"],
    weiXianDengJi: 4,
    ziDiDian: [
      {
        id: "di-dian-bai-gu-fang-shi",
        mingCheng: "白骨坊市",
        leiXing: "坊市",
        suoZaiQuYu: "南疆",
        suoShuShiLi: "",
        miaoShu: "白骨山上的散修交易市场，鱼龙混杂，正邪两道皆有出没。",
        teChan: ["骨道蛊材", "黑市交易"],
        weiXianDengJi: 3,
      },
    ],
  },
  {
    id: "di-dian-yi-tian-shan",
    mingCheng: "义天山",
    leiXing: "山峰",
    suoZaiQuYu: "南疆",
    suoShuShiLi: "影宗",
    miaoShu:
      "影宗被镇压之地，武斗天王大荔（大力真武体）被镇压于此山下。义天山大战是原著关键转折点。",
    teChan: ["影宗遗迹", "大力真武体传承线索"],
    weiXianDengJi: 7,
    xiangGuanMiJing: [],
  },
  {
    id: "di-dian-huang-long-jiang",
    mingCheng: "黄龙江",
    leiXing: "江河",
    suoZaiQuYu: "南疆",
    suoShuShiLi: "",
    miaoShu:
      "南疆第一大江，全长五千多公里，发源于苦寒高原天芒山，自南向北流经青山、罗浮山、飞虹山、白骨山、翡翠山等，最后流入翡翠海。",
    teChan: ["江鱼", "水属性蛊材", "水汽道痕"],
    weiXianDengJi: 4,
  },
  {
    id: "di-dian-yun-zhu-shan-mai",
    mingCheng: "云竹山脉",
    leiXing: "山脉",
    suoZaiQuYu: "南疆",
    suoShuShiLi: "",
    miaoShu:
      "南疆大型资源点，山上长满枪尖竹（竹叶锋锐坚硬，有云道道痕），生活着大量云狸（雪白皮毛，能在空中短暂漂浮）。",
    teChan: ["枪尖竹", "云狸", "云道资源"],
    weiXianDengJi: 3,
  },
  {
    id: "di-dian-qi-huang-ding",
    mingCheng: "栖凰顶",
    leiXing: "山峰",
    suoZaiQuYu: "南疆",
    suoShuShiLi: "",
    miaoShu: "南疆险峰，每年各类凰鸟前往繁衍下蛋，是凰道蛊师必争之地。",
    teChan: ["凰蛋", "凰羽", "凰血"],
    weiXianDengJi: 6,
  },
  {
    id: "di-dian-chan-ming-shan",
    mingCheng: "蟾鸣山",
    leiXing: "山峰",
    suoZaiQuYu: "南疆",
    suoShuShiLi: "贾家寨",
    miaoShu:
      "位于黄龙江附近，地形多沼泽山地，盛产蟾蛊、蛙蛊、蛤蟆蛊。贾家寨盘踞于此，族长豢养五转吞江蟾。",
    teChan: ["癞土蛤蟆", "吞火蟾", "宝气黄铜蟾", "葬魂蛙", "大气蛤蟆", "吞江蟾"],
    weiXianDengJi: 4,
    ziDiDian: [
      {
        id: "di-dian-jia-jia-zhai",
        mingCheng: "贾家寨",
        leiXing: "山寨",
        suoZaiQuYu: "南疆",
        suoShuShiLi: "贾家寨",
        miaoShu: "蟾鸣山的统治势力，以蟾蛊闻名，族长贾富拥有五转吞江蟾。",
        teChan: ["蟾蛊", "蛙蛊"],
        weiXianDengJi: 3,
      },
    ],
  },
  {
    id: "di-dian-ren-yan-shan",
    mingCheng: "人烟山",
    leiXing: "山峰",
    suoZaiQuYu: "南疆",
    suoShuShiLi: "柴家",
    miaoShu: "柴家大本营，周围是人烟山脉——南疆凡人最多的区域，烟火气最盛，人道道痕浓郁。",
    teChan: ["人道资源", "凡人人口"],
    weiXianDengJi: 2,
  },
  {
    id: "di-dian-wan-cheng-shan",
    mingCheng: "万程山",
    leiXing: "山峰",
    suoZaiQuYu: "南疆",
    suoShuShiLi: "铁家",
    miaoShu:
      "铁家大本营所在地，铁家城建于万程山，黑石城墙延绵数千里，山巅有镇魔塔（高达上百丈，近百层）。",
    teChan: ["铁矿", "金道资源", "镇魔塔"],
    weiXianDengJi: 4,
  },
  {
    id: "di-dian-wu-yi-shan",
    mingCheng: "武仪山",
    leiXing: "山峰",
    suoZaiQuYu: "南疆",
    suoShuShiLi: "武家",
    miaoShu: "武家大本营，武道传承之地，山中多武斗场。",
    teChan: ["武道资源", "武斗场"],
    weiXianDengJi: 3,
  },
  {
    id: "di-dian-tian-lan-shan",
    mingCheng: "天蓝山",
    leiXing: "山峰",
    suoZaiQuYu: "南疆",
    suoShuShiLi: "罗家",
    miaoShu: "罗家所在地，天蓝花盛开满山，风景如画。",
    teChan: ["天蓝花", "蓝道资源"],
    weiXianDengJi: 2,
  },
];

/** 东海地理地点 */
export const dongHaiDiDianList: DiLiDiDian[] = [
  {
    id: "di-dian-long-yu-hai-yu",
    mingCheng: "龙鱼海域",
    leiXing: "海域",
    suoZaiQuYu: "东海",
    suoShuShiLi: "",
    miaoShu:
      "东海六大美人之一尤婵所在海域，尤婵为万金妙华体，修行水道。海域中龙鱼成群，是水道修行圣地。",
    teChan: ["龙鱼", "水道资源"],
    weiXianDengJi: 4,
  },
  {
    id: "di-dian-wan-shou-qun-dao",
    mingCheng: "万兽群岛",
    leiXing: "岛屿群",
    suoZaiQuYu: "东海",
    suoShuShiLi: "",
    miaoShu: "东海岛屿群，万兽栖息，荒兽遍布，危险与机遇并存。",
    teChan: ["荒兽", "兽道资源"],
    weiXianDengJi: 6,
  },
];

/** 北原地理地点 */
export const beiYuanDiDianList: DiLiDiDian[] = [
  {
    id: "di-dian-wang-ting-yi-zhi",
    mingCheng: "王庭遗址",
    leiXing: "遗址",
    suoZaiQuYu: "北原",
    suoShuShiLi: "长生天",
    miaoShu: "北原王庭大战的战场遗址，每百年开启一次，黄金家族角逐王庭之位。",
    teChan: ["运道资源", "王庭传承"],
    weiXianDengJi: 7,
  },
];

/** 中洲地理地点 */
export const zhongZhouDiDianList: DiLiDiDian[] = [
  {
    id: "di-dian-tian-ting",
    mingCheng: "天庭",
    leiXing: "遗址",
    suoZaiQuYu: "中洲",
    suoShuShiLi: "天庭",
    miaoShu: "中洲核心，正道最高权力机构，星宿仙尊所创，俯瞰五域，维护天下秩序。",
    teChan: ["正道传承", "仙道资源"],
    weiXianDengJi: 9,
  },
  {
    id: "di-dian-sheng-xian-shan",
    mingCheng: "圣贤山",
    leiXing: "山峰",
    suoZaiQuYu: "中洲",
    suoShuShiLi: "十大古派",
    miaoShu: "中洲圣贤界壁所在，十大古派多坐落于此山脉，正道底蕴深厚。",
    teChan: ["正道传承", "圣贤道痕"],
    weiXianDengJi: 5,
  },
];

/** 西漠地理地点 */
export const xiMoDiDianList: DiLiDiDian[] = [
  {
    id: "di-dian-huo-yun-shan",
    mingCheng: "火云山脉",
    leiXing: "山脉",
    suoZaiQuYu: "西漠",
    suoShuShiLi: "",
    miaoShu: "西漠著名火山带，地火喷涌，炎道资源丰富，是炎道蛊师的修行圣地。",
    teChan: ["炎道蛊材", "地火液", "火晶石"],
    weiXianDengJi: 6,
  },
  {
    id: "di-dian-sha-mo-lu-zhou",
    mingCheng: "沙漠绿洲",
    leiXing: "城市",
    suoZaiQuYu: "西漠",
    suoShuShiLi: "沙漠部族",
    miaoShu: "西漠散修与部族的交易据点，沙漠中难得的水源之地，鱼龙混杂。",
    teChan: ["水源", "沙漠特产"],
    weiXianDengJi: 3,
  },
];

/** 白天地理地点 */
export const baiTianDiDianList: DiLiDiDian[] = [
  {
    id: "di-dian-bai-tian-guang-cheng",
    mingCheng: "光明白昼城",
    leiXing: "城市",
    suoZaiQuYu: "白天",
    suoShuShiLi: "白天一脉",
    miaoShu: "白天核心地带，光明普照，昼道蛊师聚集之地。城郭皆由光晶筑成，璀璨夺目。",
    teChan: ["昼道资源", "光晶"],
    weiXianDengJi: 5,
  },
];

/** 黑天地理地点 */
export const heiTianDiDianList: DiLiDiDian[] = [
  {
    id: "di-dian-xing-xiu-gong",
    mingCheng: "星宿宫",
    leiXing: "遗址",
    suoZaiQuYu: "黑天",
    suoShuShiLi: "黑天一脉",
    miaoShu: "黑天深处的星道圣地，传闻为星宿仙尊遗留的道统，星斗环绕，奥妙无穷。",
    teChan: ["星道传承", "星砂"],
    weiXianDengJi: 7,
  },
  {
    id: "di-dian-you-hun-gu",
    mingCheng: "幽魂谷",
    leiXing: "山脉",
    suoZaiQuYu: "黑天",
    suoShuShiLi: "",
    miaoShu: "幽魂魔尊曾修炼之地，魂道道痕浓郁，危险异常，常有厉鬼游魂出没。",
    teChan: ["魂道资源", "幽魂道痕"],
    weiXianDengJi: 8,
  },
];

/** 全部地理地点汇总 */
export const diLiDiDianList: DiLiDiDian[] = [
  ...nanJiangDiDianList,
  ...dongHaiDiDianList,
  ...beiYuanDiDianList,
  ...zhongZhouDiDianList,
  ...xiMoDiDianList,
  ...baiTianDiDianList,
  ...heiTianDiDianList,
];

/**
 * 根据区域获取主地点列表
 */
export function getDiDianByQuYu(quYu: string): DiLiDiDian[] {
  return diLiDiDianList.filter((d) => d.suoZaiQuYu === quYu);
}

/**
 * 根据 ID 查找地点（递归查找子地点）
 */
export function findDiDianById(id: string): DiLiDiDian | null {
  for (const diDian of diLiDiDianList) {
    if (diDian.id === id) return diDian;
    if (diDian.ziDiDian) {
      const found = findDiDianInList(diDian.ziDiDian, id);
      if (found) return found;
    }
  }
  return null;
}

function findDiDianInList(list: DiLiDiDian[], id: string): DiLiDiDian | null {
  for (const diDian of list) {
    if (diDian.id === id) return diDian;
    if (diDian.ziDiDian) {
      const found = findDiDianInList(diDian.ziDiDian, id);
      if (found) return found;
    }
  }
  return null;
}

/**
 * 获取地点的完整路径（面包屑）
 * 返回从顶层到该地点的所有地点
 */
export function getDiDianPath(id: string): DiLiDiDian[] {
  const path: DiLiDiDian[] = [];
  for (const diDian of diLiDiDianList) {
    if (diDian.id === id) {
      return [diDian];
    }
    if (diDian.ziDiDian) {
      const subPath = findDiDianPath(diDian.ziDiDian, id, [diDian]);
      if (subPath.length > 0) return subPath;
    }
  }
  return path;
}

function findDiDianPath(
  list: DiLiDiDian[],
  id: string,
  parentPath: DiLiDiDian[]
): DiLiDiDian[] {
  for (const diDian of list) {
    const currentPath = [...parentPath, diDian];
    if (diDian.id === id) {
      return currentPath;
    }
    if (diDian.ziDiDian) {
      const subPath = findDiDianPath(diDian.ziDiDian, id, currentPath);
      if (subPath.length > 0) return subPath;
    }
  }
  return [];
}
