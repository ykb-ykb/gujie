/**
 * 传承数据
 * 原著人物与场景为底，新增传承的逐关流程以游戏化补全
 * 非原著明确记载的设立者、考验与奖励均在考据说明中标注
 */

import type { LiLiangChuanCheng } from "@/types";

export const chuanChengList: LiLiangChuanCheng[] = [
  // ===== 正道传承 =====
  {
    id: "hua-jiu-xing-zhe",
    mingCheng: "花酒行者传承",
    sheLiZhe: "花酒行者",
    xiuWei: "五转巅峰",
    zhenYing: "正道",
    daoTu: "综合",
    guanKaShu: 3,
    guanKaList: [
      {
        xuHao: 1,
        mingCheng: "心境考验",
        neiRong: "在幻境中面对诱惑与挫折，考验心性",
        shiBaiHouGuo: "真元受损，退出传承",
      },
      {
        xuHao: 2,
        mingCheng: "智谋考验",
        neiRong: "破解传承者留下的蛊阵谜题",
        shiBaiHouGuo: "损失一只蛊虫",
      },
      {
        xuHao: 3,
        mingCheng: "传承授受",
        neiRong: "获得花酒行者全部传承",
        shiBaiHouGuo: "无（已是最终关）",
      },
    ],
    zuiZhongJiangLi: "五转花酒行者全部蛊虫 + 道痕传承",
    weiZhi: "南疆青茅山深处",
    laiYuan: "主动设立",
  },
  {
    id: "tian-he-shang-ren",
    mingCheng: "天鹤上人传承",
    sheLiZhe: "天鹤上人",
    xiuWei: "六转",
    zhenYing: "正道",
    daoTu: "水道/智道",
    guanKaShu: 4,
    guanKaList: [
      {
        xuHao: 1,
        mingCheng: "道心考验",
        neiRong: "考验智慧与耐心，在无尽海浪中坚守道心",
        shiBaiHouGuo: "道心动摇，退出传承",
      },
      {
        xuHao: 2,
        mingCheng: "辩才考验",
        neiRong: "与传承者留下的意念进行论道辩才",
        shiBaiHouGuo: "神识受损，记忆部分缺失",
      },
      {
        xuHao: 3,
        mingCheng: "阵法考验",
        neiRong: "破解水道阵法，寻找传承核心",
        shiBaiHouGuo: "被困阵中，需自行脱困",
      },
      {
        xuHao: 4,
        mingCheng: "传承接受",
        neiRong: "接受天鹤上人传承",
        shiBaiHouGuo: "无（已是最终关）",
      },
    ],
    zuiZhongJiangLi: "六转天鹤仙蛊残方",
    weiZhi: "东海某岛",
    laiYuan: "主动设立",
  },
  {
    id: "yi-dao-sheng-shou",
    mingCheng: "医道圣手传承",
    sheLiZhe: "圣手大夫",
    xiuWei: "五转",
    zhenYing: "正道",
    daoTu: "治疗道",
    guanKaShu: 2,
    guanKaList: [
      {
        xuHao: 1,
        mingCheng: "仁心考验",
        neiRong: "考验仁心与医术，在生死抉择中显现本心",
        shiBaiHouGuo: "心性不足，传承关闭",
      },
      {
        xuHao: 2,
        mingCheng: "医术考核",
        neiRong: "运用治疗蛊术救治虚拟病患",
        shiBaiHouGuo: "无（已是最终关，救治失败则传承不完整）",
      },
    ],
    zuiZhongJiangLi: "五转治疗蛊组合",
    jiangLiShaZhao: ["sz-019"],
    weiZhi: "中洲",
    laiYuan: "主动设立",
  },
  {
    id: "bi-lao",
    mingCheng: "笔老传承",
    sheLiZhe: "笔老",
    xiuWei: "五转",
    zhenYing: "正道",
    daoTu: "画道",
    guanKaShu: 3,
    guanKaList: [
      {
        xuHao: 1,
        mingCheng: "画意考验",
        neiRong: "考验画意与心境，领悟画道真意",
        shiBaiHouGuo: "画意不足，退出传承",
      },
      {
        xuHao: 2,
        mingCheng: "心境考验",
        neiRong: "在画中世界历练心境",
        shiBaiHouGuo: "心神受损，退出传承",
      },
      {
        xuHao: 3,
        mingCheng: "画道传承",
        neiRong: "接受笔老画道传承",
        shiBaiHouGuo: "无（已是最终关）",
      },
    ],
    zuiZhongJiangLi: "五转画道蛊虫组合",
    weiZhi: "中洲",
    laiYuan: "主动设立",
  },
  {
    id: "jian-hao",
    mingCheng: "剑豪传承",
    sheLiZhe: "清风剑豪",
    xiuWei: "五转巅峰",
    zhenYing: "正道",
    daoTu: "剑道",
    guanKaShu: 3,
    guanKaList: [
      {
        xuHao: 1,
        mingCheng: "剑意考验",
        neiRong: "考验剑意与勇气，在剑意威压下坚持",
        shiBaiHouGuo: "剑意溃散，退出传承",
      },
      {
        xuHao: 2,
        mingCheng: "剑道对决",
        neiRong: "与传承者留下的剑意投影对战",
        shiBaiHouGuo: "战败受伤，退出传承",
      },
      {
        xuHao: 3,
        mingCheng: "剑道传承",
        neiRong: "接受清风剑豪剑道传承",
        shiBaiHouGuo: "无（已是最终关）",
      },
    ],
    zuiZhongJiangLi: "五转剑道蛊虫组合",
    weiZhi: "北原",
    laiYuan: "主动设立",
  },

  // ===== 魔道传承 =====
  {
    id: "chang-mao-lao-zu",
    mingCheng: "长毛老祖炼道传承",
    sheLiZhe: "长毛老祖",
    xiuWei: "八转",
    zhenYing: "魔道",
    daoTu: "炼道",
    guanKaShu: 5,
    guanKaList: [
      {
        xuHao: 1,
        mingCheng: "炼道入门",
        neiRong: "以两股执念化为地灵——白毛地灵（有缘者炼蛊三次）+ 毛民执念",
        shiBaiHouGuo: "炼蛊失败，蛊材尽毁",
      },
      {
        xuHao: 2,
        mingCheng: "炼心之关",
        neiRong: "在炼炉幻境中承受心火灼烧，考验炼道之心",
        shiBaiHouGuo: "心火焚身，寿元损耗",
      },
      {
        xuHao: 3,
        mingCheng: "毛民试炼",
        neiRong: "与毛民执念对抗，争夺炼道传承认可",
        shiBaiHouGuo: "被毛民执念侵蚀，神智受损",
      },
      {
        xuHao: 4,
        mingCheng: "炼蛊大考",
        neiRong: "炼制指定蛊虫，关卡残酷，失败常意味着死亡",
        shiBaiHouGuo: "炼蛊反噬，生死难料",
      },
      {
        xuHao: 5,
        mingCheng: "炼道传承",
        neiRong: "获得长毛老祖炼道传承",
        shiBaiHouGuo: "无（已是最终关）",
      },
    ],
    zuiZhongJiangLi: "八转遁空仙蛊线索 + 炼道传承",
    weiZhi: "西漠深处",
    laiYuan: "主动设立",
  },
  {
    id: "xue-dao-mo-jun",
    mingCheng: "血道魔君传承",
    sheLiZhe: "血手魔君",
    xiuWei: "七转",
    zhenYing: "魔道",
    daoTu: "血道",
    guanKaShu: 3,
    guanKaList: [
      {
        xuHao: 1,
        mingCheng: "狠辣考验",
        neiRong: "考验狠辣与决断，在生死抉择中显露本性",
        shiBaiHouGuo: "精血被吸，寿元大损",
      },
      {
        xuHao: 2,
        mingCheng: "血道试炼",
        neiRong: "在血河中修炼血道蛊术",
        shiBaiHouGuo: "精血被吸，寿元大损",
      },
      {
        xuHao: 3,
        mingCheng: "血道传承",
        neiRong: "接受血手魔君血道传承",
        shiBaiHouGuo: "无（已是最终关）",
      },
    ],
    zuiZhongJiangLi: "七转血道仙蛊残方",
    jiangLiShaZhao: ["sz-004"],
    weiZhi: "南疆十万大山",
    laiYuan: "主动设立",
  },
  {
    id: "you-hun",
    mingCheng: "幽魂传承",
    sheLiZhe: "幽魂魔尊分魂",
    xiuWei: "八转",
    zhenYing: "魔道",
    daoTu: "魂道",
    guanKaShu: 4,
    guanKaList: [
      {
        xuHao: 1,
        mingCheng: "魂引之关",
        neiRong: "部分传承本身即为陷阱，考验魂魄强度",
        shiBaiHouGuo: "魂魄被吞噬，成为传承养料",
      },
      {
        xuHao: 2,
        mingCheng: "魂火之炼",
        neiRong: "以魂火淬炼魂魄，承受巨大痛苦",
        shiBaiHouGuo: "魂魄被吞噬，成为传承养料",
      },
      {
        xuHao: 3,
        mingCheng: "分魂考验",
        neiRong: "与幽魂魔尊分魂对抗，争夺主导权",
        shiBaiHouGuo: "魂魄被吞噬，成为传承养料",
      },
      {
        xuHao: 4,
        mingCheng: "魂道传承",
        neiRong: "获得魂道传承与影宗外围身份",
        shiBaiHouGuo: "无（已是最终关）",
      },
    ],
    zuiZhongJiangLi: "魂道传承 + 影宗外围身份",
    jiangLiShaZhao: ["sz-025"],
    weiZhi: "黑天边缘",
    laiYuan: "主动设立",
  },
  {
    id: "du-niang-zi",
    mingCheng: "毒娘子传承",
    sheLiZhe: "毒娘子",
    xiuWei: "六转",
    zhenYing: "魔道",
    daoTu: "毒道",
    guanKaShu: 3,
    guanKaList: [
      {
        xuHao: 1,
        mingCheng: "毒雾之关",
        neiRong: "层层毒雾，步步杀机，穿越毒雾阵",
        shiBaiHouGuo: "身中剧毒，若无力解除则死亡",
      },
      {
        xuHao: 2,
        mingCheng: "毒道试炼",
        neiRong: "以身试毒，炼就毒体",
        shiBaiHouGuo: "身中剧毒，若无力解除则死亡",
      },
      {
        xuHao: 3,
        mingCheng: "毒道传承",
        neiRong: "接受毒娘子毒道传承",
        shiBaiHouGuo: "无（已是最终关）",
      },
    ],
    zuiZhongJiangLi: "六转毒道仙蛊残方",
    weiZhi: "南疆瘴气林深处",
    laiYuan: "主动设立",
  },
  {
    id: "kong-kong-dao-sheng",
    mingCheng: "盗圣传承",
    sheLiZhe: "空空盗圣",
    xiuWei: "六转",
    zhenYing: "魔道",
    daoTu: "偷道",
    guanKaShu: 3,
    guanKaList: [
      {
        xuHao: 1,
        mingCheng: "潜行考验",
        neiRong: "考验潜行与偷盗之术，潜入重地盗取指定物品",
        shiBaiHouGuo: "被陷阱夺走全部蛊虫",
      },
      {
        xuHao: 2,
        mingCheng: "偷道试炼",
        neiRong: "在重重机关中盗取传承核心",
        shiBaiHouGuo: "被陷阱夺走全部蛊虫",
      },
      {
        xuHao: 3,
        mingCheng: "偷道传承",
        neiRong: "接受空空盗圣偷道传承",
        shiBaiHouGuo: "无（已是最终关）",
      },
    ],
    zuiZhongJiangLi: "六转偷道蛊虫 + 偷盗术传承",
    weiZhi: "中洲地下",
    laiYuan: "主动设立",
  },

  {
    id: "dao-tian-zhen-chuan",
    mingCheng: "盗天真传",
    sheLiZhe: "盗天仙尊",
    xiuWei: "九转",
    zhenYing: "魔道",
    daoTu: "偷道",
    jianJie:
      "盗天仙尊以偷道成尊，其真传不传此界之人，只留予天外之魔。非异世来客，纵寻到门径，也叩不开这道门。",
    jinRuXuZhi: "须为天外之魔；寻常蛊师纵得其门，亦不得入。",
    kaoJuShuoMing:
      "盗天仙尊为原著十大尊者之一，以偷道成尊；本传承的关卡流程与奖励明细为游戏化补全。",
    guanKaShu: 3,
    guanKaList: [
      {
        xuHao: 1,
        mingCheng: "盗门初见",
        neiRong: "以偷道手段避开守关傀儡，取得入门信物",
        shiBaiHouGuo: "被傀儡逐出，空手而归（游戏化补全）",
      },
      {
        xuHao: 2,
        mingCheng: "天外问道",
        neiRong: "以异世之思解开偷道谜题，印证此身不属于此界",
        shiBaiHouGuo: "道心受挫，退出传承（游戏化补全）",
      },
      {
        xuHao: 3,
        mingCheng: "盗天真传",
        neiRong: "承盗天仙尊遗留真传，得偷道印记",
        shiBaiHouGuo: "无（已是最终关）",
      },
    ],
    jiangLiMingXi: [
      "盗天仙尊偷道真传印记（游戏化补全）",
      "偷道杀招线索（游戏化补全，后续版本开放）",
    ],
    zuiZhongJiangLi: "盗天真传·偷道印记与杀招线索（游戏化补全）",
    weiZhi: "盗天秘境",
    laiYuan: "死后遗留",
    xianZhiShenFen: "天外之魔",
    xianZhiTiShi: "此真传只认天外之魔。你非此界来客，门虽在，道不开。",
  },

  // ===== 三王传承：原著人物为据，逐关流程为游戏化补全 =====
  {
    id: "san-wang-quan-wang",
    mingCheng: "犬王传承",
    sheLiZhe: "犬王",
    xiuWei: "五转",
    zhenYing: "魔道",
    daoTu: "奴道",
    jianJie:
      "犬王将一生驭犬心得封入三叉山秘地。这里考核的不是单纯斩杀犬群，而是辨认犬性、分配真元与统御群兽的本领；只会蛮力厮杀者，即便胜过犬王留下的兽群，也无法取得最后的犬王印。",
    jinRuXuZhi:
      "驭犬蛊是开启入口的关键信物。宜备足兽肉、治疗蛊与侦察蛊，连续考验中既要保全自身，也要维持犬群号令。",
    guanKaShu: 5,
    guanKaList: [
      {
        xuHao: 1,
        mingCheng: "玉犬辨踪",
        neiRong:
          "祭出驭犬蛊，与石门上的玉犬印记呼应。九条山道都留有犬息，需从粪便新旧、爪印深浅和风中的气味找出真正入口，同时压住驭犬蛊面对同类气息时的躁动。",
        shiBaiHouGuo: "误入驱逐蛊阵，驭犬蛊受创并被送出秘地。",
        tongGuoJiangLi: "犬王手札·辨犬篇：记载犬类习性、追踪与喂养要诀。",
      },
      {
        xuHao: 2,
        mingCheng: "群犬听令",
        neiRong:
          "传承犬群分成数队，各自守着一面号令旗。挑战者须先以食物安抚幼犬，再借头犬建立号令，依次调动犬队换位；错杀头犬会令整支犬队失控。",
        shiBaiHouGuo: "犬群反噬，失去本轮继续深入的机会。",
        tongGuoJiangLi: "犬王手札·统御篇：记录小规模犬队的号令与轮换方法。",
      },
      {
        xuHao: 3,
        mingCheng: "獒王试锋",
        neiRong:
          "石台上的獒王会试探挑战者的调度能力。需以有限真元指挥犬群完成围困、佯攻和回撤，不能与獒王一味硬拼，更不能让后方幼犬被战斗波及。",
        shiBaiHouGuo: "号令崩溃，被獒王及犬群合力重创。",
        tongGuoJiangLi: "犬群合击蛊阵：包含围猎、诱敌与交替扑杀的布置。",
      },
      {
        xuHao: 4,
        mingCheng: "孤军断后",
        neiRong:
          "秘地蛊阵模拟当年兽潮来袭。挑战者必须选择带走哪些犬队、舍弃哪些补给，并在撤退途中保留足够真元应付追兵，考校奴道蛊师在绝境中的取舍。",
        shiBaiHouGuo: "犬队溃散，传承判定挑战者不堪统御之任。",
        tongGuoJiangLi: "驭犬蛊进阶蛊方与犬王历年驯养记录。",
      },
      {
        xuHao: 5,
        mingCheng: "犬王授印",
        neiRong:
          "将前四关所得手札合一，在石壁上复原犬王最后一次兽潮布防。犬王残念确认挑战者既能驭犬，也懂保全犬群后，方会交出完整传承与三王共同留下的线索。",
        shiBaiHouGuo: "犬王印沉寂，只能保留前关所得，完整传承暂不开放。",
        tongGuoJiangLi: "犬王完整奴道传承及第二空窍蛊炼制残图线索。",
      },
    ],
    zuiZhongJiangLi: "犬王奴道真传 + 驭犬蛊进阶蛊方 + 第二空窍蛊残图线索",
    jiangLiMingXi: [
      "犬王手札全卷：辨犬、驯养、统御、撤退与兽群伤势判断。",
      "驭犬蛊进阶蛊方与犬群合击布置（游戏化补全）。",
      "犬王遗留的犬群统领权及一批兽肉储备。",
      "三王共同封存的第二空窍蛊炼制残图线索。",
    ],
    kaoJuShuoMing:
      "犬王、三王传承、驭犬蛊与第二空窍蛊线索取自原著背景；五关流程、手札名目及关卡奖励组合为游戏化补全。",
    weiZhi: "南疆三叉山·犬王秘地",
    laiYuan: "主动设立",
  },
  {
    id: "san-wang-xin-wang",
    mingCheng: "信王传承",
    sheLiZhe: "信王",
    xiuWei: "五转",
    zhenYing: "魔道",
    daoTu: "信道",
    jianJie:
      "信王生前以传讯、藏讯和情报布置闻名，其传承没有摆在明处的生死擂台，只有层层交错的密信与假讯。挑战者必须分辨信息来源、传递时机和措辞陷阱，任何一次轻信都可能将自己送进埋伏。",
    jinRuXuZhi:
      "宜携带至少一种传讯蛊和记录情报的手段。传承内消息真假混杂，纸面文字、残留意念与实际蛊阵反应需要彼此印证。",
    guanKaShu: 5,
    guanKaList: [
      {
        xuHao: 1,
        mingCheng: "百信验真",
        neiRong:
          "石室同时展开百封书信，其中只有三封出自信王本人。需比对信道印记、墨色层次、落笔习惯与蛊虫残息，找出被刻意混在其中的仿作和诱敌信。",
        shiBaiHouGuo: "触发假信中的迷神手段，神志受创并退出传承。",
        tongGuoJiangLi: "信王鉴信手札：辨别伪造书信与信道印记的基础方法。",
      },
      {
        xuHao: 2,
        mingCheng: "缄默传讯",
        neiRong:
          "蛊阵封锁言语，挑战者只能用传讯蛊向三处哨位下达指令。三处哨位距离、障碍与收讯时机各不相同，须选择合适蛊虫，避免讯息互相覆盖。",
        shiBaiHouGuo: "讯路错乱，传承位置暴露给守关蛊阵并遭到围攻。",
        tongGuoJiangLi: "纸鹤蛊与电文纸鹤蛊的接力传讯心得。",
      },
      {
        xuHao: 3,
        mingCheng: "千讯推演",
        neiRong:
          "传承模拟一场持续数月的势力争斗，零散情报会依次浮现。需按时间排列讯报，删去互相矛盾的伪讯，再推断真正藏有传承钥匙的位置。",
        shiBaiHouGuo: "推演出错误地点，触动信王预留的伏杀手段。",
        tongGuoJiangLi: "信王情报归档法与交叉验证残篇。",
      },
      {
        xuHao: 4,
        mingCheng: "藏讯反制",
        neiRong:
          "一枚看似普通的信物内藏多重讯息，部分内容会随解读者修为而改变。挑战者要留下假讯迷惑守关意志，再从回应中反推真正的开封顺序。",
        shiBaiHouGuo: "信物自毁，神念反震，前面取得的密钥随之失效。",
        tongGuoJiangLi: "信道藏讯、改讯与反侦察蛊方（游戏化补全）。",
      },
      {
        xuHao: 5,
        mingCheng: "信王留书",
        neiRong:
          "最终石室只留下一封写给后来者的长信。需用前四关所得还原其中被抹去的段落，证明所得情报并非来自侥幸，信王才会开放真正的传承暗格。",
        shiBaiHouGuo: "长信重新封闭，仅能带走前四关所得。",
        tongGuoJiangLi: "信王完整信道传承、黄金舍利蛊及第二空窍蛊残图线索。",
      },
    ],
    zuiZhongJiangLi: "信王信道真传 + 黄金舍利蛊 + 第二空窍蛊残图线索",
    jiangLiMingXi: [
      "信道鉴信、传讯、藏讯与情报归档手札。",
      "纸鹤蛊、电文纸鹤蛊的接力运用心得。",
      "黄金舍利蛊：四转蛊师使用后可提升一个小境界。",
      "三王共同封存的第二空窍蛊炼制残图线索。",
    ],
    kaoJuShuoMing:
      "信王、三王传承、黄金舍利蛊与第二空窍蛊线索取自原著背景；五关流程、部分蛊方和情报手札为游戏化补全。",
    weiZhi: "南疆三叉山·信王秘地",
    laiYuan: "主动设立",
  },
  {
    id: "san-wang-bao-wang",
    mingCheng: "爆王传承",
    sheLiZhe: "爆王",
    xiuWei: "五转",
    zhenYing: "魔道",
    daoTu: "雷道",
    jianJie:
      "爆王把传承藏在一座雷光不息的山腹蛊阵中。雷道杀伐虽猛，真正难关却在于蓄势、控势与收势：只能引雷而不能约束雷霆者，会先被自己的攻势吞没。",
    jinRuXuZhi:
      "宜准备绝缘、防御和恢复手段，并携带雷道蛊虫感应阵中雷息。传承内雷霆会沿积水与金属蔓延，盲目扩大攻势只会封锁退路。",
    guanKaShu: 5,
    guanKaList: [
      {
        xuHao: 1,
        mingCheng: "雷池定息",
        neiRong:
          "踏入雷池边缘，在雷霆炸裂的间隙调整呼吸与真元流转。需分辨三次弱雷之后隐藏的一次强雷，并在强雷落下前站到阵纹交汇的安全位置。",
        shiBaiHouGuo: "雷霆贯体，肉身麻痹并遭到守关雷兽追击。",
        tongGuoJiangLi: "爆王雷息手札：判断雷霆强弱与蓄势间隔。",
      },
      {
        xuHao: 2,
        mingCheng: "引雷入蛊",
        neiRong:
          "石室悬着数只未炼化雷蛊，需依次以真元温养，再引入少量雷霆激活。雷力不足则蛊虫不醒，雷力过猛则会连同蛊方一并炸毁。",
        shiBaiHouGuo: "雷蛊爆裂，空窍受到雷力震荡。",
        tongGuoJiangLi: "雷道凡蛊温养法与爆雷蛊合炼注意事项。",
      },
      {
        xuHao: 3,
        mingCheng: "雷网连击",
        neiRong:
          "守关雷兽分列八方，单靠一道雷击无法突破。需让每次爆炸推动下一处阵纹，把分散雷光连成雷网，同时留出一条不会波及自身的回撤路线。",
        shiBaiHouGuo: "雷网反卷，挑战者承受自身攻势的反噬。",
        tongGuoJiangLi: "爆雷连击心得与雷道合击阵图（游戏化补全）。",
      },
      {
        xuHao: 4,
        mingCheng: "敛雷藏锋",
        neiRong:
          "山腹暂时陷入寂静，挑战者需在无法继续强攻的情况下收束雷光，借雷翼蛊的移动力穿过狭窄裂缝，并在出口前保住最后一道雷力。",
        shiBaiHouGuo: "雷力失控，移动蛊受损并跌落山腹。",
        tongGuoJiangLi: "雷翼蛊运用心得与雷道移动、防御配合篇。",
      },
      {
        xuHao: 5,
        mingCheng: "爆王雷印",
        neiRong:
          "最终考验要求将前四关所学的定、引、连、敛依次施展，在雷印上留下完整而不暴走的雷纹。雷印承认挑战者后，爆王留下的核心暗格才会开启。",
        shiBaiHouGuo: "雷印崩裂，完整传承封闭，只能退出秘地。",
        tongGuoJiangLi: "爆王完整雷道传承及第二空窍蛊炼制残图线索。",
      },
    ],
    zuiZhongJiangLi: "爆王雷道真传 + 雷翼蛊运用篇 + 第二空窍蛊残图线索",
    jiangLiShaZhao: ["sz-016"],
    jiangLiMingXi: [
      "爆王雷道手札：定息、引雷、连击与敛雷四篇。",
      "爆雷连击心得与雷道合击阵图（游戏化补全）。",
      "雷翼蛊运用篇：雷道攻势与移动、撤退的配合。",
      "三王共同封存的第二空窍蛊炼制残图线索。",
    ],
    kaoJuShuoMing:
      "爆王、三王传承、雷翼蛊与第二空窍蛊线索取自原著及项目现有蛊虫资料；五关流程和阵图为游戏化补全。",
    weiZhi: "南疆三叉山·爆王秘地",
    laiYuan: "主动设立",
  },

  // ===== 北原奴道传承 =====
  {
    id: "chang-shan-yin-lang-wang",
    mingCheng: "常山阴狼王传承",
    sheLiZhe: "常山阴",
    xiuWei: "五转巅峰",
    zhenYing: "正道",
    daoTu: "奴道",
    jianJie:
      "狼王常山阴在北原纵横多年，其遗留不只是一批奴道蛊虫，更是一整套在草原狼群中生存、侦察、迁徙与作战的方法。传承以狼群为镜，考验继承者能否在广阔北原建立耳目、保存补给并驾驭兽潮。",
    jinRuXuZhi:
      "宜准备奴道、侦察与移动蛊，并携带充足兽肉。狼群不会因传承者身份自动服从，必须先取得头狼认可，再处理饥渴、伤病与兽群争位。",
    guanKaShu: 5,
    guanKaList: [
      {
        xuHao: 1,
        mingCheng: "荒原寻狼",
        neiRong:
          "在一片被风雪覆盖的草原上寻找狼群踪迹。需结合狼粪、雪地爪痕与被啃食的兽骨判断迁徙方向，避开故意引向天敌领地的假踪。",
        shiBaiHouGuo: "迷失于暴风雪，耗尽补给后被迫退出。",
        tongGuoJiangLi: "狼顾蛊：借狼眼观察远方，建立狼群侦察耳目。",
      },
      {
        xuHao: 2,
        mingCheng: "头狼认主",
        neiRong:
          "面对头狼与护群的成年狼，不可只靠威压强夺服从。先以奴道手段稳定狼群，再留出头狼维护族群地位的空间，使整支狼群愿意接受调度。",
        shiBaiHouGuo: "头狼号令族群围攻，奴道反噬令心神受创。",
        tongGuoJiangLi: "常山阴御狼手札：头狼选拔、狼群结构与认主要点。",
      },
      {
        xuHao: 3,
        mingCheng: "狼粮调度",
        neiRong:
          "传承模拟长途迁徙，狼群需在缺水、伤病与追兵之下抵达新草场。挑战者必须安排猎物分配、伤狼留守和夜间警戒，避免狼群因饥饿自相残杀。",
        shiBaiHouGuo: "狼群溃散，迁徙失败并失去后续考验资格。",
        tongGuoJiangLi: "狼吞蛊：储存狼群补给，配合长途迁徙与作战。",
      },
      {
        xuHao: 4,
        mingCheng: "群狼破阵",
        neiRong:
          "面对数量占优的敌群，需以狼顾蛊传回的情报调整阵形，用头狼牵制强敌、快狼截断退路，并在关键时刻以狼嚎提振全线攻势。",
        shiBaiHouGuo: "指挥失误导致狼群伤亡惨重，传承试炼终止。",
        tongGuoJiangLi: "狼嚎蛊与狼奔蛊：分别用于提振狼群战力和快速转移。",
      },
      {
        xuHao: 5,
        mingCheng: "狼王归葬",
        neiRong:
          "复原常山阴最后一次率狼突围的布置，在保留自身战力的同时带残余狼群脱离包围。完成后，狼王遗留的四蛊与手札才会合成完整传承。",
        shiBaiHouGuo: "未能完成突围推演，只能保留前关所得。",
        tongGuoJiangLi: "常山阴完整御狼传承及北原狼群资源记录。",
      },
    ],
    zuiZhongJiangLi: "狼奔蛊 + 狼吞蛊 + 狼顾蛊 + 狼嚎蛊 + 常山阴御狼手札",
    jiangLiShaZhao: ["sz-018"],
    jiangLiMingXi: [
      "狼奔蛊：四转奴道移动蛊，用于快速转移。",
      "狼吞蛊：四转奴道后勤蛊，用于储存狼群补给。",
      "狼顾蛊：四转奴道侦察蛊，可将狼的视野转移至蛊师眼中。",
      "狼嚎蛊：四转奴道辅助蛊，以狼王怒吼提振狼群战力。",
      "常山阴御狼手札与北原狼群资源记录（游戏化整理）。",
    ],
    kaoJuShuoMing:
      "常山阴与狼奔、狼吞、狼顾、狼嚎四蛊取自原著及项目现有蛊虫资料；五关流程和手札细目为游戏化补全。",
    weiZhi: "北原草原深处·狼王坐化地",
    laiYuan: "死后遗留",
  },

  // ===== 游戏化扩展：白骨山骨道遗藏 =====
  {
    id: "bai-gu-shan-yi-cang",
    mingCheng: "白骨山骨道遗藏",
    sheLiZhe: "白骨老魔",
    xiuWei: "五转",
    zhenYing: "魔道",
    daoTu: "骨道",
    jianJie:
      "白骨老魔将毕生蛊方拆成攻、防、炼、行四部，封入白骨山地底。遗藏会读取挑战者的骨骼与真元变化，逼其在强化肉身和保留退路之间作出选择；忍受不了换骨之痛者，无法见到最深处的骨翼蛊方。",
    jinRuXuZhi:
      "骨道改造会持续消耗真元，宜备治疗蛊、骨粉与恢复物资。遗藏内的骨刺既是杀机也是材料，能否加以利用会影响后续关卡。",
    guanKaShu: 5,
    guanKaList: [
      {
        xuHao: 1,
        mingCheng: "骨门验身",
        neiRong:
          "骨门会探查挑战者骨骼强弱，并射出与体魄相当的骨枪。需在格挡中辨认骨枪结构，拆下完整枪尖作为开门钥匙，而非将其全部击碎。",
        shiBaiHouGuo: "骨枪贯体，骨骼受损并被遗藏排斥。",
        tongGuoJiangLi: "骨枪蛊与螺旋骨枪蛊的攻防运用篇。",
      },
      {
        xuHao: 2,
        mingCheng: "铁骨承锤",
        neiRong:
          "石锤会连续击打周身大骨，挑战者须以铁骨蛊配合真元逐处强化。若只顾护住胸腹，腿骨受损便无法通过下一道狭窄骨廊。",
        shiBaiHouGuo: "骨骼碎裂，需长时间疗养才能再次尝试。",
        tongGuoJiangLi: "铁骨蛊进阶心得与精铁骨蛊炼制记录。",
      },
      {
        xuHao: 3,
        mingCheng: "玉骨换形",
        neiRong:
          "在玉骨蛊的药力下维持神智清醒，引导旧骨逐寸玉化。过程中必须控制改造范围，保留足够真元压制骨粉毒素，不能一味追求全身强化。",
        shiBaiHouGuo: "玉化失控，骨粉侵入空窍并造成持续损伤。",
        tongGuoJiangLi: "玉骨蛊与骨道改造禁忌手札。",
      },
      {
        xuHao: 4,
        mingCheng: "骨材合炼",
        neiRong:
          "利用前三关收集的骨枪碎片、铁骨粉和玉骨屑，补足一座残缺炼蛊阵。材料比例稍有偏差，产出的骨翼便会左右失衡。",
        shiBaiHouGuo: "炼制反噬，已收集的骨材尽数焚毁。",
        tongGuoJiangLi: "骨竹蛊修补法与骨翼蛊合炼残方。",
      },
      {
        xuHao: 5,
        mingCheng: "骨翼凌霄",
        neiRong:
          "以新炼骨翼穿过不断闭合的骨刺天井，在有限真元内调整翼形与飞行方向。抵达塔顶后，将四部蛊方嵌入白骨书册，补全遗藏最后内容。",
        shiBaiHouGuo: "骨翼折损，自高处坠入骨刺阵。",
        tongGuoJiangLi: "完整骨翼蛊方与白骨老魔的骨道组合手札。",
      },
    ],
    zuiZhongJiangLi: "骨枪、铁骨、玉骨、精铁骨与骨翼蛊方 + 骨道组合手札",
    jiangLiShaZhao: ["sz-015"],
    jiangLiMingXi: [
      "骨枪蛊、螺旋骨枪蛊：一攻一破的骨道进攻手段。",
      "铁骨蛊、精铁骨蛊：由浅入深的骨骼防御强化。",
      "玉骨蛊与骨道改造禁忌：记录玉化过程及反噬风险。",
      "骨竹蛊修补法与完整骨翼蛊方（游戏化组合）。",
    ],
    kaoJuShuoMing:
      "游戏化扩展：以白骨山和项目现有骨道蛊虫为背景，白骨老魔、五关流程与奖励组合均为补全内容，并非原著情节复述。",
    weiZhi: "南疆白骨山地底",
    laiYuan: "死后遗留",
  },

  // ===== 仙境星道传承 =====
  {
    id: "fan-xing-dong-tian-xing-dao",
    mingCheng: "繁星洞天星道传承",
    sheLiZhe: "繁星洞天原主",
    xiuWei: "八转",
    zhenYing: "魔道",
    daoTu: "星道",
    jianJie:
      "繁星洞天星辰密布，远观仿佛静谧星空，深入之后才会发现星路、星光与暗影都在缓慢变动。原主将传承藏于星图背面，继承者既要测算星位，也要抵挡洞天中失控的星道手段。",
    jinRuXuZhi:
      "仙境传承，建议具备六转以上修为、仙元储备与星道防护手段。凡境真元无法支撑完整试炼，星路每次闭合都会改变下一次开启的位置。",
    guanKaShu: 5,
    guanKaList: [
      {
        xuHao: 1,
        mingCheng: "星路测绘",
        neiRong:
          "记录七七四十九处明灭星位，在星路改道前连成可行路径。星光会制造远近错觉，必须借助多次测量排除看似最短的断路。",
        shiBaiHouGuo: "星路断裂，被流放至洞天边缘并承受空间撕扯。",
        tongGuoJiangLi: "繁星星图·外篇：标注外围星路与安全落脚点。",
      },
      {
        xuHao: 2,
        mingCheng: "星影错位",
        neiRong:
          "星影会复制挑战者的气息与部分手段，却不能完美复制其选择。需故意留下错误星位诱导星影，再从两者星光强弱之差找出真身出口。",
        shiBaiHouGuo: "星影取代坐标，神魂受困于循环幻境。",
        tongGuoJiangLi: "星道侦察与星光幻化的辨析心得。",
      },
      {
        xuHao: 3,
        mingCheng: "星火淬念",
        neiRong:
          "以星火煅烧神念，同时维持仙元输出稳定。星火爆裂时会产生大量细碎星念，若被杂念牵引，先前测绘的星图也会随之错乱。",
        shiBaiHouGuo: "神念受创，仙元紊乱，星图外篇焚毁。",
        tongGuoJiangLi: "星火淬念法与星道仙元运转残篇（游戏化补全）。",
      },
      {
        xuHao: 4,
        mingCheng: "星核镇暴",
        neiRong:
          "洞天深处一枚星核周期性爆发，挑战者需利用外篇星图布置三重缓冲，把星光引入空置星位，而非以蛮力直接压制星核。",
        shiBaiHouGuo: "星核暴动，仙窍受到星道光芒侵蚀。",
        tongGuoJiangLi: "星道防御杀招残篇与太古星辰碎片。",
      },
      {
        xuHao: 5,
        mingCheng: "星图归一",
        neiRong:
          "把外篇星路、星影规律、淬念心得与星核周期合为完整星图。只有推演出原主留下的一处空白星位，才能开启洞天中枢的传承暗层。",
        shiBaiHouGuo: "星图倒转，中枢重新隐匿，需等待下一次星路开启。",
        tongGuoJiangLi: "繁星洞天星道真传与洞天中枢星图。",
      },
    ],
    zuiZhongJiangLi: "繁星星道真传 + 星道仙蛊残方 + 太古星辰碎片 + 中枢星图",
    jiangLiMingXi: [
      "繁星星图全卷：记录外围星路、星影规律与星核周期。",
      "星道侦察、星火淬念与防御杀招残篇（游戏化补全）。",
      "星道仙蛊残方及相应仙材线索。",
      "太古星辰碎片与洞天中枢星图。",
    ],
    kaoJuShuoMing:
      "繁星洞天及其中星道机缘取自原著背景；原主名讳未明，五关流程、残方名目与具体奖励组合为游戏化补全。",
    weiZhi: "繁星洞天·中枢星图暗层",
    laiYuan: "死后遗留",
  },
];
