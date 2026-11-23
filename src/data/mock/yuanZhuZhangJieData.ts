/**
 * 原著章节志数据
 *
 * 先做青茅山篇开篇八章，作为「逐章推进」的第一段切片。
 * 每章只放原著实有的人物、地点与蛊虫；梗概为转述，不摘原文。
 * 后续章节按同一结构继续追加即可，页面会自动分组排序。
 */

import type { YuanZhuZhangJie } from "@/types";
import { YUAN_ZHU_JUAN_QING_MAO_SHAN } from "@/types";

const JUAN = YUAN_ZHU_JUAN_QING_MAO_SHAN;

export const yuanZhuZhangJieList: YuanZhuZhangJie[] = [
  {
    id: "zhang-001",
    zhangHao: 1,
    juan: JUAN,
    tiYao: "五百年后的终局",
    yuanZhuHuiMu: "纵身亡魔心不悔",
    gaiYao: [
      "五百年后，方源已是魔道巨擘。正道诸派合围他的洞府，为的是他耗费无数性命才炼成的春秋蝉。",
      "面对天罗地网，他不求饶，也不辩解，只以一首诗答对落日，随后祭出尚未真正功成的春秋蝉。",
      "红光吞没山巅，光阴倒卷。再睁眼时，他已回到五百年前的青茅山，落在春雨里。",
    ],
    chaTu: {
      src: "/images/yuan-zhu/chun-qiu-chan.jpg",
      alt: "春秋蝉：琥珀色蝉身，翅脉如年轮，透出金红微光",
      caption: "春秋蝉为全书开篇的枢纽。蝉翼年轮纹为本站据「时光倒流」意象所作的原创设计。",
    },
    diDian: ["方源洞府", "光阴长河（意象）"],
    renWu: ["方源"],
    guChong: [
      {
        id: "chun-qiu-chan",
        mingCheng: "春秋蝉",
        zaiCiZhang: "方源以命炼成的六转宙道仙蛊，也是他重生的凭依。",
      },
    ],
    guanJianCi: ["重生", "春秋蝉", "正道围剿"],
    yuanZhuChuChu: "《蛊真人》第一章「纵身亡魔心不悔」",
    kaoJu:
      "洞府形制、围剿者阵容，原著开篇未逐一细述；插图只取「黄昏、红光、蝉翼」三样原文落点，不作具体人物描绘。",
  },
  {
    id: "zhang-002",
    zhangHao: 2,
    juan: JUAN,
    tiYao: "春雨落回五百年前",
    gaiYao: [
      "方源立在窗前听雨，盘点这次重来的代价：春秋蝉没能随他一同回来，但五百年的记忆一分不少。宝物、人物、将发生的事，他都记得。",
      "眼下他仍是未开窍的凡人。开窍大典就在明晨，先成为蛊师、修到三转，才能安稳离开青茅山——这是当下最要紧的一步。",
      "堂弟方正进来替他关窗，言语间担心伯父伯母责怪。方源想起前世：父母早亡，伯父伯母吞了遗产，对他们兄弟并不宽厚；开窍之后，方正甲等、自己丙等，兄弟由此反目。",
      "这一世，他看着惶恐的弟弟，心里没有恨，也无意报复，只淡淡把人打发走了。",
    ],
    chaTu: {
      src: "/images/yuan-zhu/qing-mao-shan.jpg",
      alt: "春雨中的青茅山：峰峦叠翠，云雾漫过山寨吊脚楼，石径湿亮",
      caption: "青茅山春雨。山寨依山而建、梯田绕坡，为本站据原著地理所作的原创画面。",
    },
    diDian: ["青茅山", "古月山寨", "方源居所"],
    renWu: ["方源", "方正", "伯父伯母（提及）"],
    guChong: [
      {
        id: "chun-qiu-chan",
        mingCheng: "春秋蝉",
        zaiCiZhang: "本章只在回忆里出现：它留在了五百年后，没有跟回来。",
      },
    ],
    guanJianCi: ["五百年记忆", "开窍大典前夜", "兄弟"],
    yuanZhuChuChu: "《蛊真人》第二章（回目未在本站收录）",
    kaoJu:
      "山寨屋舍的具体样式原著未细描，画面取南疆山地常见的吊脚木楼与梯田，属场景推断。",
  },
  {
    id: "zhang-003",
    zhangHao: 3,
    juan: JUAN,
    tiYao: "开窍前的清晨",
    gaiYao: [
      "天未亮，方源便起身。五百年养成的习惯让他只睡两个时辰也不觉困顿。",
      "侍女沈翠端水伺候梳洗，举止比差事所需的更亲近。方源记得她：前世她奉伯父伯母之命看住自己，自己一失势，她转身就冷。这一世他待她平平，不亲近，也不为难。",
      "方正身边只有一名老仆。兄弟二人赴典途中，少年们窃窃议论那位「会作诗的方源」。方源明白，伯父伯母一厚一薄，本就是要挑得兄弟相争。",
      "前世这裂痕确实生根了。如今他看得清楚，却已懒得计较谁挡了谁的路。",
    ],
    chaTu: {
      src: "/images/yuan-zhu/fang-yuan-shao-nian.jpg",
      alt: "少年方源：深灰布衣，短发束起，立于檐下夜雨中，神色平静",
      caption: "十五岁的方源。衣色与发式取原著「朴素少年」的描写，人物面貌为原创绘制。",
    },
    diDian: ["方源居所", "山寨石径"],
    renWu: ["方源", "沈翠", "方正", "沈妈妈"],
    guChong: [],
    guanJianCi: ["侍女沈翠", "兄弟之别", "冷眼"],
    yuanZhuChuChu: "《蛊真人》第三章（回目未在本站收录）",
    kaoJu: "人物容貌原著未作具体刻画，插图为原创形象，仅保留年龄、衣着与神态基调。",
  },
  {
    id: "zhang-004",
    zhangHao: 4,
    juan: JUAN,
    tiYao: "家主阁前的百名少年",
    yuanZhuHuiMu: "古月方源",
    gaiYao: [
      "一百多名十五岁少年聚在家主阁前。阁高五层，飞檐翘角，是古月山寨的权力中枢。学堂家老领他们入阁，沿石阶下到地下溶洞。",
      "洞中一条地下河，河对岸是成片月兰花海，花海深处藏着灵泉。灵泉产元石，是古月一族扎根青茅山的根基。",
      "开窍的规矩很简单：涉水入花海，凭灵泉元气压迫往前走，走得越远，资质越高。",
      "古月漠北走出三十六步，得乙等，其祖古月漠尘大喜；古月赤练的孙子古月赤城同样三十六步，方源却凭前世记忆知道，赤城本是丙等，这一手是赤练做的假。轮到他时，全场目光都压了过来。",
    ],
    chaTu: {
      src: "/images/yuan-zhu/kai-qiao-da-dian.jpg",
      alt: "地下溶洞中的开窍大典：地下河、月兰花海、灵泉青光与漫天希望蛊光点",
      caption: "开窍大典。溶洞、地下河与月兰花海均为原著明载；花海规模与光线为画面推断。",
    },
    diDian: ["家主阁", "地下溶洞", "地下河", "月兰花海", "灵泉"],
    renWu: [
      "方源",
      "古月博",
      "学堂家老",
      "古月漠北",
      "古月漠尘",
      "古月赤练",
      "古月赤城",
    ],
    guChong: [
      {
        id: "xi-wang-gu",
        mingCheng: "希望蛊",
        zaiCiZhang: "花海中升起的光点即是希望蛊，本章尚未正式入体。",
      },
    ],
    guanJianCi: ["开窍大典", "三十六步", "乙等", "作假"],
    yuanZhuChuChu: "《蛊真人》第四章「古月方源」",
    kaoJu: "洞窟顶部的钟乳与花海面积原著未量化，插图作了视觉扩展。",
  },
  {
    id: "zhang-005",
    zhangHao: 5,
    juan: JUAN,
    tiYao: "人祖三蛊，二十七步",
    yuanZhuHuiMu: "人祖三蛊，希望开窍",
    gaiYao: [
      "方源踏入冰冷的地下河，灵泉的元气压力像一堵看不见的墙。花海中升起点点微光，那是希望蛊。每一点光没入身体，压力便短暂一松。",
      "他想起人祖的传说：人祖先用青春向一只蛊换来力量，又用中年换来智慧；到了晚年两手空空，力量蛊与智慧蛊都弃他而去。",
      "第三只蛊生得卑微，只求他的心。人祖把心交了出去，那一点光便驱散了名为「困境」的怪兽——困境最怕希望。此后人遇困境，便以心向希望。",
      "方源一边走一边数着步数。二十七步，脐下三寸的光团轰然炸开，空窍凭空成形。开窍成了。",
    ],
    chaTu: {
      src: "/images/yuan-zhu/kai-qiao-da-dian.jpg",
      alt: "少年涉水走向灵泉，四周月兰花海浮起无数希望蛊光点",
      caption: "二十七步处开窍。画面取「微光入体、压力如山」的原文意象。",
    },
    diDian: ["地下河", "月兰花海", "灵泉"],
    renWu: ["方源", "人祖（传说）"],
    guChong: [
      {
        id: "xi-wang-gu",
        mingCheng: "希望蛊",
        zaiCiZhang: "希望蛊入体，托住空窍，助他走完二十七步。",
      },
    ],
    guanJianCi: ["人祖三蛊", "二十七步", "开窍", "希望"],
    yuanZhuChuChu: "《蛊真人》第五章「人祖三蛊，希望开窍」",
    kaoJu: "人祖寓言按原著转述；希望蛊的形态原著未细写，图录与插图为通行设定下的再创作。",
  },
  {
    id: "zhang-006",
    zhangHao: 6,
    juan: JUAN,
    tiYao: "丙等，与甲等的弟弟",
    gaiYao: [
      "空窍里的真元之海呈青铜色，水位只到四成四——这是丙等资质的上限。二十七步，确确实实只是丙等。",
      "人群哗然。曾经的「天才」竟只有丙等，族长大骂，家老们甚至怀疑量错了。方正愣在原地，不敢相信哥哥不是甲等。",
      "轮到方正。他跌进河里，被方源一把拎起。方源只说了一句：前面的路会有意思。方正懵懵懂懂走进花海，停在四十三步，甲等——古月一族三年来第一个甲等。",
      "赤练与漠尘当场争抢抚养之权，族长古月博喝止二人，把人要到了自己名下。",
    ],
    chaTu: {
      src: "/images/yuan-zhu/kai-qiao-da-dian.jpg",
      alt: "花海深处灵泉泛光，少年们立在河边注视开窍结果",
      caption: "丙等与甲等在同一场大典上分开。画面取花海与灵泉的空间关系。",
    },
    diDian: ["月兰花海", "地下河"],
    renWu: ["方源", "方正", "古月博", "古月赤练", "古月漠尘", "学堂家老"],
    guChong: [
      {
        id: "xi-wang-gu",
        mingCheng: "希望蛊",
        zaiCiZhang: "方正四十三步入体，甲等之资震动全族。",
      },
    ],
    guanJianCi: ["丙等", "甲等", "四十三步", "族长古月博"],
    yuanZhuChuChu: "《蛊真人》第六章（回目未在本站收录）",
    kaoJu: "真元之海「四成四」为原著明载数值，未作改动。",
  },
  {
    id: "zhang-007",
    zhangHao: 7,
    juan: JUAN,
    tiYao: "学堂、花酒行者与酒虫",
    gaiYao: [
      "七日后开学，五十七名开窍少年坐进学堂。家老讲蛊师九转、每转四阶，资质高低决定真元之海能填多满、能修到几转。",
      "方正坐前排，受尽艳羡；方源缩在后窗边睡觉，被同学当作废材议论，家老也在心里把他划掉了。",
      "家老讲族史：古月一族出过两位五转，一是开族祖先，一是第四代族长。那位族长本有望更进一步，却死于花酒行者的偷袭。花酒行者是魔道神偷，尸骨与宝藏至今下落不明。",
      "方源记得，前世有个族人醉后在寨外引来一只酒虫，循着它找到花酒行者的遗骨与秘藏。这些天他夜夜买酒在寨边游走，却一无所获。",
      "散学前，家老布置下来：各去蛊室选一只本命蛊，带回家炼化，最先炼成者赏二十元石。",
    ],
    chaTu: {
      src: "/images/yuan-zhu/jiu-chong.jpg",
      alt: "酒虫：酒红色半透明虫身悬在陶坛上方，酒气成缕",
      caption: "酒虫是方源此刻最想要的本命蛊。虫形为原创设计，取「酒中精气所化」的设定。",
    },
    diDian: ["学堂", "山寨边缘", "酒肆"],
    renWu: ["方源", "方正", "学堂家老", "花酒行者（述及）"],
    guChong: [
      {
        id: "jiu-chong",
        mingCheng: "酒虫",
        zaiCiZhang: "能提纯一转真元的奇蛊，也是花酒行者遗藏的关键线索。",
      },
      {
        id: "yue-guang-gu",
        mingCheng: "月光蛊",
        zaiCiZhang: "家老提及的族传蛊虫，为下一章选蛊埋下伏笔。",
      },
    ],
    guanJianCi: ["学堂", "花酒行者", "酒虫", "本命蛊"],
    yuanZhuChuChu: "《蛊真人》第七章（回目未在本站收录）",
    kaoJu: "花酒行者生平细节按原著转述，未添加原著之外的身世。",
  },
  {
    id: "zhang-008",
    zhangHao: 8,
    juan: JUAN,
    tiYao: "月光蛊与两坛酒",
    gaiYao: [
      "学堂蛊室里的蛊虫按九转封存，新生只能取一转。方源本想选花酒行者的酒虫，遍寻无果，只好改取古月一族以秘法培育的月光蛊。",
      "月光蛊形如蓝晶月牙。他没有多挑，随手取了一只收好。",
      "出了蛊室，他直奔酒肆又买两坛酒。七日来夜夜如此，元石眼看要见底，酒虫却始终没有出现。",
      "方正拦在酒肆外，说伯父伯母要见他，又忍不住数落他喝酒。兄弟二人对视，地位已经掉了个：一个从族人的期盼里跌出来，一个正被捧上去。",
      "方正被哥哥平静的目光看得先移开眼。方源只丢下一句「走吧」，从他身边过去；方正抬起头，跟在后面。",
    ],
    chaTu: {
      src: "/images/yuan-zhu/yue-guang-gu.jpg",
      alt: "月光蛊：月白色玉蚕伏在月长石上，背覆霜晶，透出清冷月华",
      caption: "月光蛊。原著写其形如蓝晶月牙，插图画成月白蚕身与月牙状薄翼，属形象再创作。",
    },
    diDian: ["学堂蛊室", "酒肆", "山寨街巷"],
    renWu: ["方源", "方正"],
    guChong: [
      {
        id: "yue-guang-gu",
        mingCheng: "月光蛊",
        zaiCiZhang: "方源选定的本命蛊，也是古月一族少年起步的常用蛊。",
      },
      {
        id: "jiu-chong",
        mingCheng: "酒虫",
        zaiCiZhang: "方源仍在诱捕，本章依旧没有现身。",
      },
    ],
    guanJianCi: ["本命蛊", "月光蛊", "两坛酒", "兄弟易位"],
    yuanZhuChuChu: "《蛊真人》第八章（回目未在本站收录）",
    kaoJu: "月光蛊「蓝晶月牙」为原著明载；插图在其基础上补充了蚕身与霜晶细节。",
  },
];

/** 按章节序号排序后的列表 */
export const zhangJieAnXu = [...yuanZhuZhangJieList].sort(
  (a, b) => a.zhangHao - b.zhangHao
);

/** 按 id 查询 */
export function getZhangJieById(id: string): YuanZhuZhangJie | undefined {
  return yuanZhuZhangJieList.find((z) => z.id === id);
}

/** 取上一章 / 下一章 */
export function getLinZhang(id: string): {
  shang: YuanZhuZhangJie | null;
  xia: YuanZhuZhangJie | null;
} {
  const index = zhangJieAnXu.findIndex((z) => z.id === id);
  if (index < 0) return { shang: null, xia: null };
  return {
    shang: index > 0 ? zhangJieAnXu[index - 1] : null,
    xia: index < zhangJieAnXu.length - 1 ? zhangJieAnXu[index + 1] : null,
  };
}

/** 按卷分组 */
export function getZhangJieFenJuan(): {
  juan: string;
  zhangJie: YuanZhuZhangJie[];
}[] {
  const map = new Map<string, YuanZhuZhangJie[]>();
  for (const z of zhangJieAnXu) {
    const list = map.get(z.juan) ?? [];
    list.push(z);
    map.set(z.juan, list);
  }
  return Array.from(map, ([juan, zhangJie]) => ({ juan, zhangJie }));
}
