/**
 * 青茅山自由行数据
 *
 * 以原著第 1—23 章已出现的地点与事件为边界，玩家可自由选择去处与举动。
 * 每一条行动结果都注明原著章节；原著未写、为玩法补出的举动标「游戏化补全」。
 * 不改变原著人物命运，也不替玩家篡改主线。
 */

export interface TanSuoJianWen {
  id: string;
  mingCheng: string;
  miaoShu: string;
  chuChu: string;
}

export interface TanSuoDongZuo {
  id: string;
  mingCheng: string;
  zhangHao: number;
  jieGuo: string;
  jianWen?: TanSuoJianWen;
  /** 玩法补全说明 */
  buQuan?: string;
}

export interface TanSuoDiDian {
  id: string;
  mingCheng: string;
  fuHao: string;
  tuPian: string;
  jianJie: string;
  yinJu: string;
  dongZuo: TanSuoDongZuo[];
}

export const qingMaoTanSuoDiDian: TanSuoDiDian[] = [
  {
    id: "zhai-men",
    mingCheng: "山寨寨门",
    fuHao: "门",
    tuPian: "/images/yuan-zhu/qing-mao-shan.jpg",
    jianJie:
      "古月山寨依青茅山而建，寨门是出入深山的要道。春雨落在石阶上，雾从峰间漫下来。",
    yinJu: "原著第二章：方源重生后落在青茅山春雨里；山寨据此山而立。",
    dongZuo: [
      {
        id: "zhai-men-kan-shan",
        mingCheng: "俯瞰青茅山",
        zhangHao: 2,
        jieGuo:
          "峰峦层叠，云雾从谷底升起。山寨的吊脚楼贴着山势排开，梯田绕坡，石径湿亮。五百年前的青茅山，与记忆里分毫不差。",
        jianWen: {
          id: "jw-qing-mao-shan",
          mingCheng: "青茅山形胜",
          miaoShu: "南疆青茅山，古月一族聚居之地；山寨依山而建，山下有灵泉，是家族根基。",
          chuChu: "原著第二章、第四章",
        },
      },
      {
        id: "zhai-men-ting-chuan-wen",
        mingCheng: "向守寨人打听传闻",
        zhangHao: 7,
        jieGuo:
          "守寨的老族人说，寨外夜里偶有酒香不散，循着找过去却什么也没有。他压低声音：那是花酒行者留下的酒虫在作怪。",
        jianWen: {
          id: "jw-jiu-chong-chuan-wen",
          mingCheng: "酒虫的传闻",
          miaoShu: "寨外时有酒香，老族人认为是花酒行者遗下的酒虫；与方源前世记忆相合。",
          chuChu: "原著第七章",
        },
        buQuan: "守寨人的对话为游戏化补全，传闻内容取自原著第七章。",
      },
    ],
  },
  {
    id: "jia-zhu-ge",
    mingCheng: "家主阁",
    fuHao: "阁",
    tuPian: "/images/yuan-zhu/qing-mao-shan.jpg",
    jianJie:
      "五层高楼立在山寨正中，飞檐翘角，重兵把守。阁前是广场，阁内供奉古月先人牌位，是山寨的权力中枢。",
    yinJu: "原著第四章：一百多名十五岁少年聚于家主阁前，由学堂家老领入地下。",
    dongZuo: [
      {
        id: "jia-zhu-ge-da-dian",
        mingCheng: "旁观开窍大典",
        zhangHao: 4,
        jieGuo:
          "少年们在家主阁前集合。学堂家老点过名，领众人入阁，沿石阶下到溶洞。广场上，各家老人都在看谁家的孩子能走出更远的步数。",
        jianWen: {
          id: "jw-kai-qiao-da-dian",
          mingCheng: "开窍大典",
          miaoShu:
            "古月一族十五岁少年开窍的仪式：涉地下河入月兰花海，走得越远资质越高。不到十步为无资，十至二十步丁等，二十至三十步丙等，三十至四十步乙等，四十至五十步甲等。",
          chuChu: "原著第四至第六章",
        },
      },
      {
        id: "jia-zhu-ge-zu-shi",
        mingCheng: "旁听族史",
        zhangHao: 7,
        jieGuo:
          "家老讲起古月一族的两位五转：一位是开族祖先，血脉让后辈资质胜过往常；另一位是第四代族长，本有望更进一步，却死于花酒行者的偷袭。",
        jianWen: {
          id: "jw-gu-yue-zu-shi",
          mingCheng: "古月族史",
          miaoShu:
            "古月一族史上出过两位五转蛊师；第四代族长被魔道神偷花酒行者偷袭致死，花酒行者的尸骨与宝藏至今下落不明。",
          chuChu: "原著第七章",
        },
      },
    ],
  },
  {
    id: "di-xia-rong-dong",
    mingCheng: "地下溶洞",
    fuHao: "泉",
    tuPian: "/images/yuan-zhu/kai-qiao-da-dian.jpg",
    jianJie:
      "石阶尽头是巨大的溶洞，一条地下河横在面前，对岸是成片月兰花海，花海深处藏着灵泉。",
    yinJu: "原著第四章：灵泉产元石，是古月山寨的根基；月兰是族中主要养蛊作物。",
    dongZuo: [
      {
        id: "rong-dong-ru-hua-hai",
        mingCheng: "涉水走入花海",
        zhangHao: 5,
        jieGuo:
          "河水冰冷。越往花海深处，灵泉散出的元气压力越重，像一堵看不见的墙。花间浮起点点微光，那是希望蛊；每一点光没入体内，压力便短暂一松。",
        jianWen: {
          id: "jw-yue-lan-hua-hai",
          mingCheng: "月兰花海与灵泉",
          miaoShu:
            "溶洞中的月兰花海由古月一族栽育，是养蛊的主要作物；花海深处灵泉产元石，被视作山寨根基。",
          chuChu: "原著第四章",
        },
      },
      {
        id: "rong-dong-cai-lan",
        mingCheng: "采一株月兰",
        zhangHao: 4,
        jieGuo:
          "月兰花瓣厚实，带着淡淡月白。家老说过，这是喂养月光蛊的食料；私采要记过，你只摘了一瓣收进袖中。",
        jianWen: {
          id: "jw-yue-lan-yang-gu",
          mingCheng: "月兰养蛊",
          miaoShu: "月兰是古月一族主要培育的养蛊作物，与族传月光蛊相配。",
          chuChu: "原著第四章、第八章",
        },
        buQuan: "「采一瓣」为游戏化补全；月兰的用途取自原著。",
      },
      {
        id: "rong-dong-ren-zu",
        mingCheng: "静观希望蛊",
        zhangHao: 5,
        jieGuo:
          "光点从花心升起，缓慢聚向涉水者。你想起人祖的传说：力量蛊要走他的青春，智慧蛊要走他的中年，唯有最卑微的那只蛊只要他的心。人祖给了，光便驱散了名为「困境」的怪兽。",
        jianWen: {
          id: "jw-ren-zu-san-gu",
          mingCheng: "人祖三蛊",
          miaoShu:
            "人祖以青春换力量、以中年换智慧，晚年被二者抛弃；第三只蛊只要他的心，他给了，希望之光驱散困境。此后人遇困境，便以心向希望。",
          chuChu: "原著第五章",
        },
      },
    ],
  },
  {
    id: "xue-tang",
    mingCheng: "学堂",
    fuHao: "学",
    tuPian: "/images/yuan-zhu/xue-tang.jpg",
    jianJie:
      "开窍七日之后，少年们坐进学堂。前排是甲等的方正，后排窗边常有人趴着睡觉。",
    yinJu: "原著第七、二十、二十一章：五十七名开窍少年入堂；方源炼成月光蛊后与家老对答；放榜后方源居首、方正次之。",
    dongZuo: [
      {
        id: "xue-tang-jiu-zhuan",
        mingCheng: "听九转四阶",
        zhangHao: 7,
        jieGuo:
          "家老说，蛊师分九转，每转四阶。资质决定真元之海能填多满：丁等止步二转，丙等多半停在二转、少数能到三转，乙等可到三、四转，甲等有望五转。六转以上，对族人只是传说。",
        jianWen: {
          id: "jw-jiu-zhuan-si-jie",
          mingCheng: "蛊师九转与资质上限",
          miaoShu:
            "蛊师九转、每转四阶；资质越高，真元之海填得越满、能修到的转数越高。古月一族史上只出过四转、五转。",
          chuChu: "原著第七章",
        },
      },
      {
        id: "xue-tang-hua-jiu",
        mingCheng: "听花酒行者旧事",
        zhangHao: 7,
        jieGuo:
          "家老讲到第四代族长之死，堂中少年义愤填膺。花酒行者是五转魔道神偷，来青茅山被族长打败后假意投降，又趁隙偷袭，留下的尸骨与宝藏至今无人找到。",
        jianWen: {
          id: "jw-hua-jiu-xing-zhe",
          mingCheng: "花酒行者",
          miaoShu:
            "五转魔道蛊师，以偷盗闻名；曾在青茅山被古月第四代族长击败，假降后偷袭致族长重伤而死。其遗骨与秘藏下落不明。",
          chuChu: "原著第七章",
        },
      },
      {
        id: "xue-tang-jia-lao",
        mingCheng: "让家老验蛊",
        zhangHao: 20,
        jieGuo:
          "一刻钟后，家老被叫醒。他看见你额前的月牙印记，先唤你方正；你纠正说自己叫方源，方正才是弟弟。家老怔住，指着月牙问你可是自己炼成、可拔了头筹。你只答：看来是，如果没人比我更快。",
        jianWen: {
          id: "jw-yue-ya-yin-ji",
          mingCheng: "月牙印记",
          miaoShu:
            "月光蛊炼成后不入空窍，化为一枚淡青月牙印记落在额前；家老误把方源认成甲等的方正。",
          chuChu: "原著第二十章",
        },
      },
      {
        id: "xue-tang-bang-dan",
        mingCheng: "在榜前看名次",
        zhangHao: 21,
        jieGuo:
          "天还没亮透，榜单已经贴上墙。榜首墨字是「方源」，其下才是「方正」。你在榜前站了一会儿，听见陆续赶来的少年低声念出这两个名字，又各自散去。",
        jianWen: {
          id: "jw-xue-tang-bang-dan",
          mingCheng: "学堂榜单",
          miaoShu:
            "炼蛊比试放榜：方源第一，方正第二。消息传遍每一个在家炼蛊的学生。",
          chuChu: "原著第二十一章",
        },
      },
      {
        id: "xue-tang-fang-zheng-lai-chi",
        mingCheng: "看方正赶来领第一",
        zhangHao: 21,
        jieGuo:
          "守卫远远就迎上去，唤他「古月方源」，问他怎么又回来了。那少年涨红了脸纠正：我是方正，来领第一。守卫摇头说迟了——你哥哥昨夜已经见过家老。他站在原地，怎么也咽不下「丙等赢了甲等」这句话。",
        jianWen: {
          id: "jw-fang-zheng-lai-chi",
          mingCheng: "头名已失",
          miaoShu:
            "方正连熬数日、耗两块元石炼成月光蛊，天亮赶来领赏，方知头名已被丙等的兄长取走。",
          chuChu: "原著第二十一章",
        },
      },
    ],
  },
  {
    id: "gu-shi",
    mingCheng: "蛊室",
    fuHao: "蛊",
    tuPian: "/images/yuan-zhu/gu-shi.jpg",
    jianJie:
      "学堂后进的蛊室，蛊虫按九转封存。新生只能取一转，先炼成者赏二十块元石。",
    yinJu: "原著第八章：蛊室中的蛊虫按九转分藏，方源在此取走一只月光蛊。",
    dongZuo: [
      {
        id: "gu-shi-qu-yue-guang",
        mingCheng: "取一只月光蛊",
        zhangHao: 8,
        jieGuo:
          "月光蛊形如蓝晶月牙，是古月一族以秘法培育的族传蛊虫。你没有多挑，随手取了一只收好。",
        jianWen: {
          id: "jw-yue-guang-gu",
          mingCheng: "月光蛊",
          miaoShu:
            "古月一族秘法培育的一转蛊，形如蓝晶月牙；是族中少年常用的本命蛊。",
          chuChu: "原著第八章",
        },
      },
      {
        id: "gu-shi-zhao-jiu-chong",
        mingCheng: "翻找酒虫",
        zhangHao: 8,
        jieGuo:
          "你把封存的蛊匣逐一查看，没有酒虫的踪迹。看来花酒行者那只酒虫并不在族中蛊室里。",
        jianWen: {
          id: "jw-gu-shi-wu-jiu-chong",
          mingCheng: "蛊室无酒虫",
          miaoShu: "蛊室只存族中培育的一转蛊，花酒行者的酒虫不在其中。",
          chuChu: "原著第八章",
        },
      },
      {
        id: "gu-shi-mai-lan-hua",
        mingCheng: "买月兰花瓣",
        zhangHao: 23,
        jieGuo:
          "你放下一块元石，换来十片月兰花瓣，当着伙计的面数清才走。月光蛊一日要喂两次、每次两片——这一小块元石，只够它两天半的口粮。",
        jianWen: {
          id: "jw-yang-gu-ri-hao",
          mingCheng: "养蛊日耗",
          miaoShu:
            "月光蛊每日两餐、每餐两片月兰花瓣；酒虫四日一坛青竹酒；春秋蝉不食凡物，只饮光阴长河。",
          chuChu: "原著第二十三章",
        },
      },
      {
        id: "gu-shi-mai-cao-ren",
        mingCheng: "问姜牙的稻草人蛊",
        zhangHao: 23,
        jieGuo:
          "姜牙卖最后七只稻草人蛊，开口三块元石一只。你心里估价不过一块半，那只是稻草人蛊的手工。七只售罄，他又从柜台下摸出藏着的第八只，你摆手不要。",
        jianWen: {
          id: "jw-cao-ren-gu",
          mingCheng: "稻草人蛊",
          miaoShu:
            "姜牙出售稻草人蛊，三块元石一只；方源估其成本至多一块半，且柜台下还私藏一只。",
          chuChu: "原著第二十三章",
        },
      },
    ],
  },
  {
    id: "fang-yuan-ju-suo",
    mingCheng: "方源居所",
    fuHao: "居",
    tuPian: "/images/yuan-zhu/fang-yuan-shao-nian.jpg",
    jianJie:
      "伯父伯母名下的老屋，兄弟二人各住一间。方源的屋子陈设简单，窗外就是雨。",
    yinJu: "原著第二、三、十章：方源在此听雨、开窍后内视、炼化月光蛊。",
    dongZuo: [
      {
        id: "ju-suo-nei-shi",
        mingCheng: "内视空窍",
        zhangHao: 6,
        jieGuo:
          "你收束心神，向内看去：空窍中一片青铜色的真元之海，水位停在四成四。这是丙等资质的天花板，多一点也装不下。",
        jianWen: {
          id: "jw-bing-deng-kong-qiao",
          mingCheng: "丙等空窍",
          miaoShu: "方源开窍得丙等，真元之海为青铜色，最高只填到四成四。",
          chuChu: "原著第六章",
        },
      },
      {
        id: "ju-suo-lian-gu",
        mingCheng: "炼化月光蛊",
        zhangHao: 10,
        jieGuo:
          "真元灌入月牙，蛊身泛蓝抗拒。十分钟耗去一成真元，只染出薄薄一层青；半个时辰后真元见底，蛊才炼化十二分之一。你取出一块元石补元，心里明白：这是场消耗战。",
        jianWen: {
          id: "jw-lian-gu-xiao-hao",
          mingCheng: "炼蛊是消耗战",
          miaoShu:
            "炼化蛊虫要持续灌入真元；丙等每时辰自然恢复约百分之四，用元石可快速补满。方正甲等恢复约百分之八，不花元石也能赢下比试。",
          chuChu: "原著第十章",
        },
      },
      {
        id: "ju-suo-shen-cui",
        mingCheng: "应对沈翠",
        zhangHao: 11,
        jieGuo:
          "沈翠端来酒菜，坐近身来，说倾心于你。你看见楼下晃过的人影，也看穿这局：勾引、哭喊、坐实非礼。你掐住她的喉咙点破，又松手放她走。这屋子，住不得了。",
        jianWen: {
          id: "jw-mei-ren-ji",
          mingCheng: "伯父伯母的美人计",
          miaoShu:
            "伯父伯母为夺方源继承的家产，命侍女沈翠勾引他再诬告非礼；方源识破反制，当夜改住客栈。",
          chuChu: "原著第九章、第十一章",
        },
      },
    ],
  },
  {
    id: "jiu-si",
    mingCheng: "酒肆",
    fuHao: "酒",
    tuPian: "/images/yuan-zhu/ke-zhan.jpg",
    jianJie:
      "寨中的酒肆兼卖吃食，猎户与散修都在这里落脚。青竹酒是近来最贵的一坛。",
    yinJu: "原著第八、十二章：方源连日买酒诱虫；姜牙在客栈大堂因青竹酒发难。",
    dongZuo: [
      {
        id: "jiu-si-mai-jiu",
        mingCheng: "买两坛酒",
        zhangHao: 8,
        jieGuo:
          "你放下元石，提走两坛。连着七日，你夜夜买酒在寨边游走，酒香散在风里，酒虫却始终没有出现。",
        jianWen: {
          id: "jw-mai-jiu-you-chong",
          mingCheng: "买酒诱虫",
          miaoShu:
            "方源得知酒虫循酒香而来，连日买酒在寨外引诱，旬日无果，元石将尽。",
          chuChu: "原著第七、八、十二章",
        },
      },
      {
        id: "jiu-si-qing-zhu",
        mingCheng: "听猎户争青竹酒",
        zhangHao: 12,
        jieGuo:
          "六个猎户围着一坛青竹酒争执，谁也不肯先掏钱。角落里有人冷笑激了一句，一名猎户赌气把酒买下，随后才看见出声者腰间的一转徽记。",
        jianWen: {
          id: "jw-qing-zhu-jiu",
          mingCheng: "青竹酒",
          miaoShu: "青竹酒价格不菲，猎户为一坛酒争执，引出蛊师姜牙发难。",
          chuChu: "原著第十二章",
        },
      },
      {
        id: "jiu-si-zui-hou-yi-tan",
        mingCheng: "买最后一坛青竹酒",
        zhangHao: 13,
        jieGuo:
          "你数了数钱袋，买下这坛青竹酒，就只剩两块元石。伙计把酒递过来时，你已经把今夜当成最后一次赌注。",
        jianWen: {
          id: "jw-zui-hou-yi-tan",
          mingCheng: "最后的赌注",
          miaoShu:
            "方源买下青竹酒后仅余两块元石；若今夜诱不到酒虫，便再无力炼化月光蛊。",
          chuChu: "原著第十三章",
        },
      },
    ],
  },
  {
    id: "ke-zhan",
    mingCheng: "客栈",
    fuHao: "栈",
    tuPian: "/images/yuan-zhu/ye-suan-gu-zhang.jpg",
    jianJie:
      "寨中唯一的客栈，楼下是大堂，楼上是客房。两块元石一晚，来往的猎户、散修都在此歇脚。",
    yinJu: "原著第十一、十二、十七、十八、二十章：方源在此投宿、遇姜牙、夜炼酒虫，并借春秋蝉威压炼蛊。",
    dongZuo: [
      {
        id: "ke-zhan-tou-su",
        mingCheng: "投宿",
        zhangHao: 11,
        jieGuo:
          "你付了两块元石，要了一间房。盘算下来，炼化月光蛊还要五到八块元石，钱袋里只剩四块。",
        jianWen: {
          id: "jw-ke-zhan-luo-jiao",
          mingCheng: "客栈落脚",
          miaoShu: "方源离开伯父家后，以两块元石在寨中客栈租房，身边只余四块元石。",
          chuChu: "原著第十一章",
        },
      },
      {
        id: "ke-zhan-jiang-ya",
        mingCheng: "大堂静观姜牙",
        zhangHao: 12,
        jieGuo:
          "年轻蛊师一掌击碎酒坛，斥猎户不配在他面前摆阔。满堂噤声，只有你面色不动。他察觉你身上的真元气息，转口称你一声师弟。",
        jianWen: {
          id: "jw-jiang-ya",
          mingCheng: "姜牙",
          miaoShu:
            "一转蛊师姜牙，十五岁修行、二十岁至一转巅峰，只算丁等资质；在客栈因青竹酒羞辱猎户，认出方源同为蛊师后改口称师弟。",
          chuChu: "原著第十二章",
        },
      },
      {
        id: "ke-zhan-qiang-zhe",
        mingCheng: "与姜牙对视",
        zhangHao: 12,
        jieGuo:
          "他回头冷视，你不避不让。你心里清楚：哪个世界都是强者为尊，弱者只能被践踏。这话不必说出口。",
        jianWen: {
          id: "jw-qiang-zhe-wei-zun",
          mingCheng: "强者为尊",
          miaoShu:
            "方源在客栈见姜牙欺压凡人，心中认定强者为尊、弱者受践踏；他不惧对视，反被姜牙认作同门。",
          chuChu: "原著第十二章",
        },
        buQuan: "「对视」的动作编排为游戏化补全，结论取自原著第十二章。",
      },
      {
        id: "ke-zhan-lian-jiu-chong",
        mingCheng: "夜炼酒虫",
        zhangHao: 17,
        jieGuo:
          "你引出青钢色的真元裹住酒虫。它立刻醒来拼死反抗，一夜过去，到天亮才染青不到百分之一。你算过：照这样下去，至少要三十块元石。",
        jianWen: {
          id: "jw-lian-jiu-chong",
          mingCheng: "酒虫的抗性",
          miaoShu:
            "酒虫原是花酒行者的五转本命蛊，品阶跌至一转而意志仍硬；炼化预计十一到十六块，实际至少要三十块。",
          chuChu: "原著第十七章",
        },
      },
      {
        id: "ke-zhan-xiong-di",
        mingCheng: "清晨与方正对峙",
        zhangHao: 18,
        jieGuo:
          "方正拍桌质问你沈翠的事。你抬手两记耳光，告诉他从今天起不再是兄弟；沈翠原封未动，六块元石转给他做贴身侍女。他把全部家当推过来，你收下，把人打发走。",
        jianWen: {
          id: "jw-xiong-di-jue-lie",
          mingCheng: "兄弟情断",
          miaoShu:
            "方源以六块元石将沈翠转给方正，并当众断绝兄弟关系；方正交出全部积蓄，其中一块已磨去半块。",
          chuChu: "原著第十八章",
        },
      },
      {
        id: "ke-zhan-tun-jiu",
        mingCheng: "赊账囤五坛青竹酒",
        zhangHao: 23,
        jieGuo:
          "你赊了一坛酒和一餐饭，边吃边算账：炼蛊十六天，光喂养就花了十四块半，如今恰好剩二十块。伙计说月内商行要来把青竹酒整批收走，你便再花十块买下五坛，免得日后四处寻便宜酒，反惹人疑心。",
        jianWen: {
          id: "jw-er-shi-yuan-shi",
          mingCheng: "二十块元石",
          miaoShu:
            "炼蛊十六日，喂养耗十四块半，连同损耗与生活，四十四块半仅余二十块；方源又花十块囤下五坛青竹酒。",
          chuChu: "原著第二十三章",
        },
      },
      {
        id: "ke-zhan-wei-ya",
        mingCheng: "借威压炼蛊",
        zhangHao: 20,
        jieGuo:
          "你把春秋蝉的一缕威压按在酒虫身上，它残余的意志立刻僵住。真元长驱直入，虫身片刻染透成青。再压向月光蛊，不到五分钟便炼成，一块元石也没耗。",
        jianWen: {
          id: "jw-wei-ya-lian-gu",
          mingCheng: "春秋蝉的威压",
          miaoShu:
            "春秋蝉的威压能压服一转蛊的意志，使炼化几乎不耗元石；月光蛊最终化为月牙印记落在额前。",
          chuChu: "原著第十九至二十章",
        },
      },
    ],
  },
  {
    id: "zhai-wai",
    mingCheng: "寨外山道",
    fuHao: "野",
    tuPian: "/images/yuan-zhu/qing-mao-shan.jpg",
    jianJie:
      "出了寨门便是山道与荒坡。夜里风冷，酒香散得快，却是诱捕酒虫唯一可能的地方。",
    yinJu: "原著第七、十、十二章：方源夜夜在寨外以酒诱虫，大雨三日中断。",
    dongZuo: [
      {
        id: "zhai-wai-you-chong",
        mingCheng: "夜诱酒虫",
        zhangHao: 12,
        jieGuo:
          "你把酒坛放在石上，退到暗处等。风一遍遍吹过，酒香散尽，什么也没有来。旬日已过，元石将尽，这条路越来越窄。",
        jianWen: {
          id: "jw-xun-ri-wu-guo",
          mingCheng: "旬日无果",
          miaoShu: "方源在寨外诱捕酒虫逾十日无果，开始把希望转向花酒行者的遗藏。",
          chuChu: "原著第十二章",
        },
      },
      {
        id: "zhai-wai-bi-yu",
        mingCheng: "雨中避雨",
        zhangHao: 10,
        jieGuo:
          "大雨连下三日。雨水冲淡酒气，冒雨搜寻又惹人疑心，你只能困在屋里，把心思转到炼化月光蛊上。",
        jianWen: {
          id: "jw-da-yu-san-ri",
          mingCheng: "大雨三日",
          miaoShu: "青茅山连雨三日，酒气被冲散，方源暂停诱捕酒虫，转而炼化月光蛊。",
          chuChu: "原著第十章",
        },
      },
    ],
  },
  {
    id: "zhu-lin",
    mingCheng: "竹林",
    fuHao: "竹",
    tuPian: "/images/yuan-zhu/zhu-lin-yue-guang.jpg",
    jianJie:
      "寨外的竹林，风过时竹叶如雨。青竹酒香能在这里散得很远，是诱捕酒虫最好的地方。",
    yinJu: "原著第十三章：方源以最后一坛青竹酒在竹林诱虫，云开月出时终于见到酒虫。",
    dongZuo: [
      {
        id: "zhu-lin-sa-jiu",
        mingCheng: "洒酒诱虫",
        zhangHao: 13,
        jieGuo:
          "你把酒一滴一滴洒在草叶上，退开等。倒尽最后一坛仍无动静，正要放弃，云开月出，月光铺满竹林，夜莺互答，草丛里的龙珠蟋蟀亮起红玛瑙般的光。",
        jianWen: {
          id: "jw-qing-zhu-you-chong",
          mingCheng: "青竹酒诱虫",
          miaoShu:
            "青竹酒是寨中最好的酒；连日大雨洗净山气，酒香传得远。方源把今夜当作最后的赌注。",
          chuChu: "原著第十三章",
        },
      },
      {
        id: "zhu-lin-jian-chong",
        mingCheng: "循月光寻虫",
        zhangHao: 13,
        jieGuo:
          "你转身欲走，眼角瞥见竹竿上一点白。屏住呼吸看去——是一只小小的白色酒虫。你没有扑上去：刚开窍的蛊师追不上全速飞行的它。",
        jianWen: {
          id: "jw-jiu-chong-xian-shen",
          mingCheng: "酒虫现身",
          miaoShu:
            "酒虫停在竹林竹竿上，距方源五六十步；他没有贸然追捕，而是等它喝醉。",
          chuChu: "原著第十三章",
        },
      },
      {
        id: "zhu-lin-zhui-chong",
        mingCheng: "追虫穿林",
        zhangHao: 14,
        jieGuo:
          "酒虫喝醉后起飞又沉又慢。你追着它穿过竹林、越过山溪，惊起一片龙珠蟋蟀，始终不丢。最后它钻进一块巨石的裂缝，那里正有一道山瀑支流倾下。",
        jianWen: {
          id: "jw-zhui-chong-ru-feng",
          mingCheng: "追虫入缝",
          miaoShu:
            "方源循酒虫穿过竹林与山溪，追到瀑布旁的巨石裂缝，发现山腹中的隐秘石室。",
          chuChu: "原著第十四章",
        },
      },
    ],
  },
  {
    id: "shan-fu-shi-shi",
    mingCheng: "山腹石室",
    fuHao: "洞",
    tuPian: "/images/yuan-zhu/shan-fu-mi-dong.jpg",
    jianJie:
      "巨石裂缝后的山腹石室，约八十平方米，湿苔覆壁而空气干燥。枯藤爬过半边，藤下藏着一捆骸骨。",
    yinJu: "原著第十四至十六章：方源在此寻得酒虫、花酒行者遗骸、声光蛊影像与一小袋元石。",
    dongZuo: [
      {
        id: "shi-shi-gu-zhi",
        mingCheng: "辨认枯萎蛊植",
        zhangHao: 14,
        jieGuo:
          "藤蔓上挂着几朵将死的花。你认出这是酒囊花蛊与饭袋草蛊，都是一转天然蛊，只需浇灌真元便能生长。",
        jianWen: {
          id: "jw-jiu-nang-mi-dai",
          mingCheng: "酒囊花蛊与饭袋草蛊",
          miaoShu:
            "两种一转天然蛊，无需喂养，浇灌真元即可生长；在石室中已经枯萎。",
          chuChu: "原著第十四章",
        },
      },
      {
        id: "shi-shi-hai-gu",
        mingCheng: "扒开藤蔓见骸骨",
        zhangHao: 14,
        jieGuo:
          "你把酒虫抱进怀里，跪下扒开藤蔓，露出一捆骸骨。你笑了：找了这么久，终于找到花酒行者。正要剥开最后的藤蔓，身后响起一个满是杀意的声音。",
        jianWen: {
          id: "jw-hua-jiu-yi-hai",
          mingCheng: "花酒行者遗骸",
          miaoShu:
            "石室枯藤下藏着一捆骸骨，方源判断为花酒行者；遗骸旁只剩一小袋元石。",
          chuChu: "原著第十四至十六章",
        },
      },
      {
        id: "shi-shi-guang-ying",
        mingCheng: "看洞壁光影",
        zhangHao: 15,
        jieGuo:
          "身后声音说他已中单门毒蛊，七日内化为脓血。你正要开口，另一个声音抖着求饶；回头才见洞壁光影流动，成了一幅会动的画——一场已经结束的战斗。",
        jianWen: {
          id: "jw-dong-bi-jiu-zhan",
          mingCheng: "洞壁上的旧战",
          miaoShu:
            "影像中，花酒行者识破族长以元石换月兰为名设宴下毒，反杀族长与家老，随后腹痛逃入山林。",
          chuChu: "原著第十五章",
        },
      },
      {
        id: "shi-shi-sheng-guang",
        mingCheng: "推断声光蛊",
        zhangHao: 16,
        jieGuo:
          "影像又重放两遍。你终于看懂：那是一只声光蛊，靠光与声存活，靠洞口红光与瀑布声活到今天。族史里的英雄故事，被这只蛊原原本本地推翻了。",
        jianWen: {
          id: "jw-sheng-guang-gu",
          mingCheng: "声光蛊",
          miaoShu:
            "以光与声为食的一转蛊，能记录并重放所见所闻；石室中的影像正是它所留。",
          chuChu: "原著第十六章",
        },
      },
      {
        id: "shi-shi-qing-dian",
        mingCheng: "清点遗物",
        zhangHao: 16,
        jieGuo:
          "扒开藤蔓，遗骸只剩一袋十五块元石。加上身上原有的两块，共十七块。你打算回客栈闭门炼化酒虫，再回学堂宿舍。",
        jianWen: {
          id: "jw-shi-qi-yuan-shi",
          mingCheng: "十七块元石",
          miaoShu:
            "花酒行者遗物仅剩十五块元石；方源推断疗伤与月影蛊余毒耗去了其余，连同上身两块共十七块。",
          chuChu: "原著第十六章",
        },
      },
    ],
  },
  {
    id: "zu-tang",
    mingCheng: "族堂",
    fuHao: "堂",
    tuPian: "/images/yuan-zhu/qing-mao-shan.jpg",
    jianJie:
      "山寨里议事、处置族务的堂屋。伯父伯母在此听方正复述客栈里的事，也在此定下夺家产的算计。",
    yinJu: "原著第九、十八章：伯父伯母在堂屋议过继与构陷；方正到族堂复述兄弟之事。",
    dongZuo: [
      {
        id: "zu-tang-jia-chan",
        mingCheng: "旁听家产之谋",
        zhangHao: 18,
        jieGuo:
          "你隔着门听见伯父骂方正糊涂：沈翠是分给方源的，轮不到他送。只剩夫妻二人时，伯父说破盘算：族规十六岁修到一转中阶才能当家，断了方源的资源与学堂供给，就能把他压在这条线下面。",
        jianWen: {
          id: "jw-jia-chan-zhi-mou",
          mingCheng: "家产之谋",
          miaoShu:
            "族规规定十六岁修到一转中阶方可当家；伯父伯母刻意断方源资源，欲使其无法继承家产，并把方正的怨恨养成对付方源的刀。",
          chuChu: "原著第十八章",
        },
        buQuan: "「隔门旁听」为游戏化补全，议事内容取自原著第十八章。",
      },
    ],
  },
  {
    id: "mo-jia",
    mingCheng: "漠家",
    fuHao: "漠",
    tuPian: "/images/yuan-zhu/qing-mao-shan.jpg",
    jianJie:
      "山寨中漠家一脉的宅院。漠北开窍得乙等，本是族中寄望甚重的少年，此刻却闭门不出。",
    yinJu:
      "原著第二十一章：漠尘得知漠北灰心弃炼，斥管家不许替他找借口。",
    dongZuo: [
      {
        id: "mo-jia-xun-hua",
        mingCheng: "旁听漠尘训话",
        zhangHao: 21,
        jieGuo:
          "管家低声回话，说漠北少爷听了放榜的消息就泄了气，连月光蛊也不肯再炼。漠尘一拍案：不许替他找借口。他断言方源取胜靠的不过是一只意志薄弱的月光蛊和运气，谁也帮不了漠北，让他自己一个人想清楚。",
        jianWen: {
          id: "jw-mo-bei-qi-lian",
          mingCheng: "漠北弃炼",
          miaoShu:
            "漠北因方源夺魁而灰心，放弃月光蛊的炼化；漠尘认为方源只是蛊弱运好，令其自省。",
          chuChu: "原著第二十一章",
        },
        buQuan: "「旁听」为游戏化补全，训话内容取自原著第二十一章。",
      },
    ],
  },
  {
    id: "chi-jia",
    mingCheng: "赤家",
    fuHao: "赤",
    tuPian: "/images/yuan-zhu/chi-lian-chuan-qi.jpg",
    jianJie:
      "赤家一脉的堂屋，屏风后烛火低照。赤练在家中地位尊崇，赤城是他寄望的孙子。",
    yinJu:
      "原著第二十一章：赤练召赤城入内，许以三转蛊的威压助他炼化月光蛊。",
    dongZuo: [
      {
        id: "chi-jia-san-zhuan-wei-ya",
        mingCheng: "旁观三转蛊传气",
        zhangHao: 21,
        jieGuo:
          "赤练把孙子叫到跟前，先说方源赢得不凭本事，只是蛊弱、运气好。他点明赤城真正的对手是方正与漠北，随即抬手，把一只三转蛊的威压缓缓压向案上的蓝晶月牙——那点青光顿时一颤，驯服下去。",
        jianWen: {
          id: "jw-san-zhuan-gu-wei-ya",
          mingCheng: "三转蛊威压",
          miaoShu:
            "赤练以一只三转蛊的威压加持赤城的月光蛊，助其炼化；并称赤城之敌是方正、漠北，而非方源。",
          chuChu: "原著第二十一章",
        },
        buQuan: "「旁观」为游戏化补全；以三转蛊威压助炼一事取自原著第二十一章。",
      },
    ],
  },
  {
    id: "yan-wu-chang",
    mingCheng: "演武场",
    fuHao: "武",
    tuPian: "/images/yuan-zhu/yue-ren-san-shi.jpg",
    jianJie:
      "学堂后山的演武场，四周围着青竹篱墙，场中一字排开稻草人靶，专供少年们练习攻伐。",
    yinJu:
      "原著第二十二章：家老在此召集五十七名少年，传授月光蛊的月刃之法。",
    dongZuo: [
      {
        id: "yan-wu-chang-kan-yue-ren",
        mingCheng: "看家老演示月刃",
        zhangHao: 22,
        jieGuo:
          "家老心念一动，额前月牙印记移入掌心，真元一灌，挥手斩出。一道淡蓝月刃小如张开的手掌，十米外把那具稻草人的脖颈齐齐削断，余势又飞出数米才散。他的真元是白银色——三转。场边已有约三十五名少年炼成了月光蛊。",
        jianWen: {
          id: "jw-yue-ren",
          mingCheng: "月刃",
          miaoShu:
            "月光蛊的攻击之法：月牙印记移入掌心，灌入真元后挥出淡蓝月刃；入手大小，十米外可断稻草人颈。",
          chuChu: "原著第二十二章",
        },
      },
      {
        id: "yan-wu-chang-shi-ren",
        mingCheng: "试掷一记月刃",
        zhangHao: 22,
        jieGuo:
          "你把月牙引进掌心，真元抽走一截，一刃贴着草人肩头掠过，只留下一道浅痕。旁边的丙等少年掷出第三刃便停了手，说自己的空窍只填到三成八。家老定下三日之期，最优者赏十块元石。",
        jianWen: {
          id: "jw-san-ri-zhi-yue",
          mingCheng: "三日之约",
          miaoShu:
            "家老以十块元石为赏，限三日比试月刃；丙等空窍只填三成八者，至多掷出三刃。",
          chuChu: "原著第二十二章",
        },
      },
      {
        id: "yan-wu-chang-huan-ba",
        mingCheng: "趁乱换靶",
        zhangHao: 22,
        jieGuo:
          "你佯装挥了几下空刃，趁众人各自盯着自家靶子，把一道真正的月刃斜斜送进旁边那具稻草人。惊呼四起，功劳却被记在靶子对面那名丙等少年头上。漠北在人群里暗誓不肯认输；方正见你没有失手，悄悄松了口气，心里仍认定你先前的头名只是运气。",
        buQuan: "「换靶」按原著第二十二章方源所为设计为可选举动。",
      },
    ],
  },
];

/** 全部见闻（按地点顺序汇总） */
export const quanBuJianWen: TanSuoJianWen[] = qingMaoTanSuoDiDian.flatMap(
  (d) => d.dongZuo.flatMap((a) => (a.jianWen ? [a.jianWen] : []))
);

/** 见闻总数 */
export const JIAN_WEN_ZONG_SHU = quanBuJianWen.length;
