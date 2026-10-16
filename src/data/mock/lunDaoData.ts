/**
 * 仙网论道论坛数据
 * 严格遵循《仙网中枢》扩展包六·第五十二章
 * 五板块：论道台 / 悬赏榜 / 情报阁 / 万宝楼 / 杂谈茶馆
 */

import type { LunDaoTieZi } from "@/types";
import { LunDaoBanKuai } from "@/types";

export const lunDaoTieZiList: LunDaoTieZi[] = [
  // ===== 论道台 =====
  {
    id: "ld-001",
    banKuai: LunDaoBanKuai.LUN_DAO,
    biaoTi: "论力道之极致，可否以力破万法？",
    neiRong:
      "吾修力道三十载，自认一力降十会。然近日与一魂道蛊仙交手，其以魂念扰吾心神，力虽大而无所施。敢问道友，力道之路，是否终究受制于诡道？",
    zuoZheDaiHao: "南疆·铁骨散人",
    zuoZheJingJie: "五转",
    faTieShiJian: "一刻前",
    dianZanShu: 128,
    pingLunShu: 43,
    shiFouQingBao: false,
    guanLianQuYu: "南疆",
    zhiDing: true,
  },
  {
    id: "ld-002",
    banKuai: LunDaoBanKuai.LUN_DAO,
    biaoTi: "炼道合炼次序之惑",
    neiRong:
      "合炼蛊虫时，蛊材入炉次序若颠倒，成蛊率骤降。长毛老祖炼道真传曾言「次序即道」，不知诸位可有心得？",
    zuoZheDaiHao: "琅琊·炼心客",
    zuoZheJingJie: "六转",
    faTieShiJian: "三刻前",
    dianZanShu: 96,
    pingLunShu: 21,
    shiFouQingBao: false,
  },
  {
    id: "ld-003",
    banKuai: LunDaoBanKuai.LUN_DAO,
    biaoTi: "空窍压力暴涨如何化解？",
    neiRong:
      "十绝体修行，空窍压力与日俱增，稍有不慎便有炸窍之虞。可有稳妥化解之法？",
    zuoZheDaiHao: "西漠·十绝孤影",
    zuoZheJingJie: "四转",
    faTieShiJian: "一个时辰前",
    dianZanShu: 77,
    pingLunShu: 34,
    shiFouQingBao: false,
    guanLianQuYu: "西漠",
  },

  // ===== 悬赏榜 =====
  {
    id: "ld-004",
    banKuai: LunDaoBanKuai.XUAN_SHANG,
    biaoTi: "求购三转月光蛊合炼配方",
    neiRong:
      "急求完整的月光蛊合炼配方，要求自二转月白蛊起的完整路线。报酬可议，南疆当面交易。",
    zuoZheDaiHao: "南疆·月下客",
    zuoZheJingJie: "三转",
    faTieShiJian: "半个时辰前",
    dianZanShu: 12,
    pingLunShu: 5,
    shiFouQingBao: false,
    guanLianQuYu: "南疆",
  },
  {
    id: "ld-005",
    banKuai: LunDaoBanKuai.XUAN_SHANG,
    biaoTi: "重金招募护送商队过黄昏平原",
    neiRong:
      "宝聚斋招募四转以上蛊师，护送商队穿越黄昏平原。近期有沙匪活动，需实战经验者。报酬二十块仙元石。",
    zuoZheDaiHao: "西漠·宝聚斋执事",
    zuoZheJingJie: "五转",
    faTieShiJian: "两个时辰前",
    dianZanShu: 45,
    pingLunShu: 18,
    shiFouQingBao: false,
    guanLianQuYu: "西漠",
  },

  // ===== 情报阁 =====
  {
    id: "ld-006",
    banKuai: LunDaoBanKuai.QING_BAO,
    biaoTi: "北原王庭之争最新动向",
    neiRong:
      "长生天已介入北原王庭之争，黄金家族与董家对峙升级。据悉双方各邀外援，局势恐有剧变。此情报来自王庭内应，可信度较高。",
    zuoZheDaiHao: "北原·风闻使",
    zuoZheJingJie: "六转",
    faTieShiJian: "一个时辰前",
    dianZanShu: 210,
    pingLunShu: 67,
    shiFouQingBao: true,
    qingBaoKeXinDu: "已证实",
    guanLianQuYu: "北原",
    zhiDing: true,
  },
  {
    id: "ld-007",
    banKuai: LunDaoBanKuai.QING_BAO,
    biaoTi: "影宗分魂踪迹存疑情报",
    neiRong:
      "传影宗分魂近日现身中洲圣贤界壁附近，然多方查证均无实据，疑似有人借影宗之名搅动风云。此帖仅为传闻，慎信。",
    zuoZheDaiHao: "中洲·无名客",
    zuoZheJingJie: "五转",
    faTieShiJian: "三个时辰前",
    dianZanShu: 88,
    pingLunShu: 52,
    shiFouQingBao: true,
    qingBaoKeXinDu: "不可信",
    guanLianQuYu: "中洲",
  },
  {
    id: "ld-008",
    banKuai: LunDaoBanKuai.QING_BAO,
    biaoTi: "南疆瘴气界壁裂痕扩大",
    neiRong:
      "南疆瘴气界壁裂痕近日扩大，疑有太古荒兽将冲出。附近散修宜早避让，切勿贪近采集蛊材。",
    zuoZheDaiHao: "南疆·守界人",
    zuoZheJingJie: "七转",
    faTieShiJian: "四刻前",
    dianZanShu: 156,
    pingLunShu: 40,
    shiFouQingBao: true,
    qingBaoKeXinDu: "待考证",
    guanLianQuYu: "南疆",
  },

  // ===== 万宝楼 =====
  {
    id: "ld-009",
    banKuai: LunDaoBanKuai.WAN_BAO,
    biaoTi: "近期八转仙材行情一览",
    neiRong:
      "八转仙材价格持续走高，尤以炎道、雷道仙材为甚。有意囤积者宜早下手，迟则价高。",
    zuoZheDaiHao: "东海·万宝通",
    zuoZheJingJie: "六转",
    faTieShiJian: "两个时辰前",
    dianZanShu: 134,
    pingLunShu: 29,
    shiFouQingBao: false,
  },
  {
    id: "ld-010",
    banKuai: LunDaoBanKuai.WAN_BAO,
    biaoTi: "出一只五转炎道仙蛊，可议价",
    neiRong:
      "手头有一只五转炎道仙蛊，成色上佳，欲换等值魂道蛊材或仙元石。宝黄天可面议。",
    zuoZheDaiHao: "北原·火中客",
    zuoZheJingJie: "五转",
    faTieShiJian: "三刻前",
    dianZanShu: 23,
    pingLunShu: 9,
    shiFouQingBao: false,
    guanLianQuYu: "北原",
  },

  // ===== 杂谈茶馆 =====
  {
    id: "ld-011",
    banKuai: LunDaoBanKuai.ZA_TAN,
    biaoTi: "诸位可曾见过真正的太古荒兽？",
    neiRong:
      "听闻太古荒兽一出，方圆百里生灵涂炭。吾行走五域多年，未曾亲见。有缘得见者，可否一叙？",
    zuoZheDaiHao: "中洲·行脚客",
    zuoZheJingJie: "四转",
    faTieShiJian: "半个时辰前",
    dianZanShu: 64,
    pingLunShu: 78,
    shiFouQingBao: false,
  },
  {
    id: "ld-012",
    banKuai: LunDaoBanKuai.ZA_TAN,
    biaoTi: "青茅山古月一族旧址传闻",
    neiRong:
      "青茅山深处有古月一族旧址，据说藏有上古遗留。近日有人结伴探访，不知可有道友同行？",
    zuoZheDaiHao: "南疆·寻幽人",
    zuoZheJingJie: "三转",
    faTieShiJian: "一个时辰前",
    dianZanShu: 41,
    pingLunShu: 33,
    shiFouQingBao: false,
    guanLianQuYu: "南疆",
  },
  {
    id: "ld-013",
    banKuai: LunDaoBanKuai.ZA_TAN,
    biaoTi: "论散修如何在五域立足",
    neiRong:
      "散修无宗门庇护，资源匮乏，然亦无束缚。诸位以为，散修之路，是苦是乐？",
    zuoZheDaiHao: "东海·闲云野鹤",
    zuoZheJingJie: "五转",
    faTieShiJian: "四个时辰前",
    dianZanShu: 190,
    pingLunShu: 112,
    shiFouQingBao: false,
  },
];
