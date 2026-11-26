import type { GuChong, HeLianLuXian } from "@/types";
import { HeLianLeiXing } from "@/types";

/**
 * 高转仙蛊升炼路线补全（游戏化补全）
 * 原著未逐一记载仙蛊升炼实例，但依蛊界世界观「照理可由低转升炼而得」，
 * 为六转及以上、未达升炼上限(yiDaShangXian=false)的仙蛊补全升炼路线。
 * 源蛊取同流派低转蛊；源蛊或目标仙蛊流派为空时不兜底，该目标视为不可升炼。
 * 目标仙蛊须有原著出处（yuanZhuChuChu）方可保留路线，其余回到「不可升炼」。
 * 风险统一为「高」——仙蛊升炼本就九死一生。
 * 本文件为运行时注入，不改动主数据 guChongData.ts，便于审核与回滚。
 * 生成数量：121 条（仅保留源/目标同流派、目标仙蛊有原著出处的路线）。
 */
const SHENG_LIAN_BU_QUAN: Array<{ yuanId: string; luXian: HeLianLuXian }> = [
  {
    yuanId: "di-cang-hua-wang-gu",
    luXian: {
      yuanGuChong: ["地藏花王蛊"],
      muBiaoGuChong: "天元宝皇莲",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "cha-yun-gu",
    luXian: {
      yuanGuChong: ["察运蛊"],
      muBiaoGuChong: "百无一失蛊",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "zhi-qin-xue-chong-gu",
    luXian: {
      yuanGuChong: ["至亲血虫蛊"],
      muBiaoGuChong: "唳血龙蝠",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "song-gu-gu",
    luXian: {
      yuanGuChong: ["松骨蛊"],
      muBiaoGuChong: "白骨战车",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "da-xi-wu-gu",
    luXian: {
      yuanGuChong: ["大蜥屋蛊"],
      muBiaoGuChong: "化石蛊",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "dao-guang-gu",
    luXian: {
      yuanGuChong: ["刀光蛊"],
      muBiaoGuChong: "单刀蛊",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "shan-qiu-ju-kui-gu",
    luXian: {
      yuanGuChong: ["山丘巨傀蛊"],
      muBiaoGuChong: "飞熊虚影蛊",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "zhu-si-ma-ji-gu",
    luXian: {
      yuanGuChong: ["蛛丝马迹蛊"],
      muBiaoGuChong: "乐山乐水蛊",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "cha-yun-gu",
    luXian: {
      yuanGuChong: ["察运蛊"],
      muBiaoGuChong: "隐运蛊",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "tian-di-hong-yin-gu",
    luXian: {
      yuanGuChong: ["天地宏音蛊"],
      muBiaoGuChong: "天锣仙蛊",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "ji-tu-gu",
    luXian: {
      yuanGuChong: ["激突蛊"],
      muBiaoGuChong: "浪迹天涯蛊",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "da-xi-wu-gu",
    luXian: {
      yuanGuChong: ["大蜥屋蛊"],
      muBiaoGuChong: "和稀泥",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "da-xi-wu-gu",
    luXian: {
      yuanGuChong: ["大蜥屋蛊"],
      muBiaoGuChong: "东山再起",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "wu-qi-gu",
    luXian: {
      yuanGuChong: ["乌七蛊"],
      muBiaoGuChong: "夺舍仙蛊",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "zhu-si-ma-ji-gu",
    luXian: {
      yuanGuChong: ["蛛丝马迹蛊"],
      muBiaoGuChong: "虚情假意蛊",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "fa-qing-gu",
    luXian: {
      yuanGuChong: ["发情蛊"],
      muBiaoGuChong: "儿女情长蛊",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "meng-chen-gu",
    luXian: {
      yuanGuChong: ["蒙尘蛊"],
      muBiaoGuChong: "暗箭仙蛊",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "zhu-si-ma-ji-gu",
    luXian: {
      yuanGuChong: ["蛛丝马迹蛊"],
      muBiaoGuChong: "善念蛊",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "cun-xi-yu-zang-gu",
    luXian: {
      yuanGuChong: ["存息玉葬蛊"],
      muBiaoGuChong: "瞬不转",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "dong-di-gu",
    luXian: {
      yuanGuChong: ["洞地蛊"],
      muBiaoGuChong: "黑牢",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "jie-li-gu",
    luXian: {
      yuanGuChong: ["借力蛊"],
      muBiaoGuChong: "鼎力",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "jie-li-gu",
    luXian: {
      yuanGuChong: ["借力蛊"],
      muBiaoGuChong: "吃力蛊",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "gong-bei-gu",
    luXian: {
      yuanGuChong: ["功倍蛊"],
      muBiaoGuChong: "解蛊",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "cha-yun-gu",
    luXian: {
      yuanGuChong: ["察运蛊"],
      muBiaoGuChong: "时运",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "jie-li-gu",
    luXian: {
      yuanGuChong: ["借力蛊"],
      muBiaoGuChong: "我力",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "xing-he-gu",
    luXian: {
      yuanGuChong: ["星河蛊"],
      muBiaoGuChong: "星痕",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "zhu-si-ma-ji-gu",
    luXian: {
      yuanGuChong: ["蛛丝马迹蛊"],
      muBiaoGuChong: "解谜仙蛊",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "wu-xing-xiong-pi-gu",
    luXian: {
      yuanGuChong: ["五行熊皮蛊"],
      muBiaoGuChong: "变形蛊",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "tian-di-hong-yin-gu",
    luXian: {
      yuanGuChong: ["天地宏音蛊"],
      muBiaoGuChong: "人语蛊",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "cun-xi-yu-zang-gu",
    luXian: {
      yuanGuChong: ["存息玉葬蛊"],
      muBiaoGuChong: "宙锚",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "cha-yun-gu",
    luXian: {
      yuanGuChong: ["察运蛊"],
      muBiaoGuChong: "桃花运",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "cha-yun-gu",
    luXian: {
      yuanGuChong: ["察运蛊"],
      muBiaoGuChong: "好运蛊",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "xing-he-gu",
    luXian: {
      yuanGuChong: ["星河蛊"],
      muBiaoGuChong: "星辉假眼蛊",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "cha-yun-gu",
    luXian: {
      yuanGuChong: ["察运蛊"],
      muBiaoGuChong: "机运仙蛊",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "cha-yun-gu",
    luXian: {
      yuanGuChong: ["察运蛊"],
      muBiaoGuChong: "运算仙蛊",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "cha-yun-gu",
    luXian: {
      yuanGuChong: ["察运蛊"],
      muBiaoGuChong: "镇运仙蛊",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "cun-xi-yu-zang-gu",
    luXian: {
      yuanGuChong: ["存息玉葬蛊"],
      muBiaoGuChong: "观往仙蛊",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "cun-xi-yu-zang-gu",
    luXian: {
      yuanGuChong: ["存息玉葬蛊"],
      muBiaoGuChong: "历历在目仙蛊",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "bi-feng-lun",
    luXian: {
      yuanGuChong: ["碧风轮"],
      muBiaoGuChong: "风驰仙蛊",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "le-shan-le-shui-gu",
    luXian: {
      yuanGuChong: ["乐山乐水蛊"],
      muBiaoGuChong: "天机蛊",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "di-er-kong-qiao-gu",
    luXian: {
      yuanGuChong: ["第二空窍蛊"],
      muBiaoGuChong: "人气蛊",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "bai-wu-yi-shi-gu",
    luXian: {
      yuanGuChong: ["百无一失蛊"],
      muBiaoGuChong: "招灾蛊",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "bai-wu-yi-shi-gu",
    luXian: {
      yuanGuChong: ["百无一失蛊"],
      muBiaoGuChong: "排难蛊",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "jie-gu",
    luXian: {
      yuanGuChong: ["解蛊"],
      muBiaoGuChong: "死期将至",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "dan-dao-gu",
    luXian: {
      yuanGuChong: ["单刀蛊"],
      muBiaoGuChong: "偃月仙蛊",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "bai-wu-yi-shi-gu",
    luXian: {
      yuanGuChong: ["百无一失蛊"],
      muBiaoGuChong: "逢凶化吉",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "bai-wu-yi-shi-gu",
    luXian: {
      yuanGuChong: ["百无一失蛊"],
      muBiaoGuChong: "因祸得福",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "jie-gu",
    luXian: {
      yuanGuChong: ["解蛊"],
      muBiaoGuChong: "小蛊",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "lang-ji-tian-ya-gu",
    luXian: {
      yuanGuChong: ["浪迹天涯蛊"],
      muBiaoGuChong: "水乳交融",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "hei-lao",
    luXian: {
      yuanGuChong: ["黑牢"],
      muBiaoGuChong: "遁空蛊",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "shan-lian",
    luXian: {
      yuanGuChong: ["闪链"],
      muBiaoGuChong: "宝光蛊",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "zhao-zai-gu",
    luXian: {
      yuanGuChong: ["招灾蛊"],
      muBiaoGuChong: "鸿运齐天蛊",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "summer-gu",
    luXian: {
      yuanGuChong: ["夏蛊"],
      muBiaoGuChong: "起死回生蛊",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "summer-gu",
    luXian: {
      yuanGuChong: ["夏蛊"],
      muBiaoGuChong: "极往仙蛊",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "fortitude-gu",
    luXian: {
      yuanGuChong: ["定力蛊"],
      muBiaoGuChong: "力量蛊",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "departure-gu",
    luXian: {
      yuanGuChong: ["去蛊"],
      muBiaoGuChong: "规蛊",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "departure-gu",
    luXian: {
      yuanGuChong: ["去蛊"],
      muBiaoGuChong: "矩蛊",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "departure-gu",
    luXian: {
      yuanGuChong: ["去蛊"],
      muBiaoGuChong: "公平蛊",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "heal-injury-immortal-gu",
    luXian: {
      yuanGuChong: ["扶伤仙蛊"],
      muBiaoGuChong: "勇气蛊",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "heal-injury-immortal-gu",
    luXian: {
      yuanGuChong: ["扶伤仙蛊"],
      muBiaoGuChong: "名声蛊",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "er-nv-qing-chang-gu",
    luXian: {
      yuanGuChong: ["儿女情长蛊"],
      muBiaoGuChong: "爱情蛊",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "heal-injury-immortal-gu",
    luXian: {
      yuanGuChong: ["扶伤仙蛊"],
      muBiaoGuChong: "虚荣蛊",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "zhen-yun",
    luXian: {
      yuanGuChong: ["镇运"],
      muBiaoGuChong: "意外蛊",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "zhen-yun",
    luXian: {
      yuanGuChong: ["镇运"],
      muBiaoGuChong: "成功蛊",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "heal-injury-immortal-gu",
    luXian: {
      yuanGuChong: ["扶伤仙蛊"],
      muBiaoGuChong: "生命蛊",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "heal-injury-immortal-gu",
    luXian: {
      yuanGuChong: ["扶伤仙蛊"],
      muBiaoGuChong: "意义蛊",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "heal-injury-immortal-gu",
    luXian: {
      yuanGuChong: ["扶伤仙蛊"],
      muBiaoGuChong: "至尊仙胎蛊",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "heal-injury-immortal-gu",
    luXian: {
      yuanGuChong: ["扶伤仙蛊"],
      muBiaoGuChong: "永生蛊",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "yi-wai-gu",
    luXian: {
      yuanGuChong: ["意外蛊"],
      muBiaoGuChong: "命运蛊",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "fu-ren-xin",
    luXian: {
      yuanGuChong: ["妇人心"],
      muBiaoGuChong: "爱意仙蛊",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "summer-gu",
    luXian: {
      yuanGuChong: ["夏蛊"],
      muBiaoGuChong: "秋蛊",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "blood-relation-gu",
    luXian: {
      yuanGuChong: ["血缘仙蛊"],
      muBiaoGuChong: "血本仙蛊",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "bloodline-immortal-gu",
    luXian: {
      yuanGuChong: ["血脉仙蛊"],
      muBiaoGuChong: "血缘仙蛊",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "xue-shen-zi",
    luXian: {
      yuanGuChong: ["血神子"],
      muBiaoGuChong: "血脉仙蛊",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "zhu-si-ma-ji-gu",
    luXian: {
      yuanGuChong: ["蛛丝马迹蛊"],
      muBiaoGuChong: "摄心蛊",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "cun-xi-yu-zang-gu",
    luXian: {
      yuanGuChong: ["存息玉葬蛊"],
      muBiaoGuChong: "日蛊",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "si-qi-jiang-zhi",
    luXian: {
      yuanGuChong: ["死期将至"],
      muBiaoGuChong: "去蛊",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "hua-qi",
    luXian: {
      yuanGuChong: ["化气"],
      muBiaoGuChong: "地气仙蛊",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "jie-li-gu",
    luXian: {
      yuanGuChong: ["借力蛊"],
      muBiaoGuChong: "熊之力蛊",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "bai-zhan-bu-dai-gu",
    luXian: {
      yuanGuChong: ["百战不殆蛊"],
      muBiaoGuChong: "强炼仙蛊",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "ding-li",
    luXian: {
      yuanGuChong: ["鼎力"],
      muBiaoGuChong: "定力蛊",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "fu-ren-xin",
    luXian: {
      yuanGuChong: ["妇人心"],
      muBiaoGuChong: "大惊蛊",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "qiang-qu-gu",
    luXian: {
      yuanGuChong: ["强取蛊"],
      muBiaoGuChong: "大盗仙蛊",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "ren-qi-gu",
    luXian: {
      yuanGuChong: ["人气蛊"],
      muBiaoGuChong: "扶伤仙蛊",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "jin-shui-lou-tai",
    luXian: {
      yuanGuChong: ["近水楼台"],
      muBiaoGuChong: "大浪蛊",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "zhen-mo-tie-suo-gu",
    luXian: {
      yuanGuChong: ["镇魔铁索蛊"],
      muBiaoGuChong: "铁壁蛊",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "ren-qi-gu",
    luXian: {
      yuanGuChong: ["人气蛊"],
      muBiaoGuChong: "学习蛊",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "hai-shi-gu",
    luXian: {
      yuanGuChong: ["海誓蛊"],
      muBiaoGuChong: "信封仙蛊",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "cha-yun-gu",
    luXian: {
      yuanGuChong: ["察运蛊"],
      muBiaoGuChong: "运筹仙蛊",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "hai-shi-gu",
    luXian: {
      yuanGuChong: ["海誓蛊"],
      muBiaoGuChong: "名缰仙蛊",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "zhao-zai-gu",
    luXian: {
      yuanGuChong: ["招灾蛊"],
      muBiaoGuChong: "应运仙蛊",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "qiang-qu-gu",
    luXian: {
      yuanGuChong: ["强取蛊"],
      muBiaoGuChong: "自爱仙蛊",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "summer-gu",
    luXian: {
      yuanGuChong: ["夏蛊"],
      muBiaoGuChong: "春蛊",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "great-thief",
    luXian: {
      yuanGuChong: ["大盗仙蛊"],
      muBiaoGuChong: "偷生仙蛊",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "shun-bu-zhuan",
    luXian: {
      yuanGuChong: ["瞬不转"],
      muBiaoGuChong: "夏蛊",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "si-qi-jiang-zhi",
    luXian: {
      yuanGuChong: ["死期将至"],
      muBiaoGuChong: "镇",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "jian-ying-gu",
    luXian: {
      yuanGuChong: ["剑影蛊"],
      muBiaoGuChong: "剑遁仙蛊",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "jian-ying-gu",
    luXian: {
      yuanGuChong: ["剑影蛊"],
      muBiaoGuChong: "剑眉仙蛊",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "shun-bu-zhuan",
    luXian: {
      yuanGuChong: ["瞬不转"],
      muBiaoGuChong: "时隐仙蛊",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "cun-xi-yu-zang-gu",
    luXian: {
      yuanGuChong: ["存息玉葬蛊"],
      muBiaoGuChong: "时针仙蛊",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "zhu-si-ma-ji-gu",
    luXian: {
      yuanGuChong: ["蛛丝马迹蛊"],
      muBiaoGuChong: "金刚念仙蛊",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "bai-zhan-bu-dai-gu",
    luXian: {
      yuanGuChong: ["百战不殆蛊"],
      muBiaoGuChong: "水炼仙蛊",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "jian-ying-gu",
    luXian: {
      yuanGuChong: ["剑影蛊"],
      muBiaoGuChong: "浪剑蛊",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "shun-bu-zhuan",
    luXian: {
      yuanGuChong: ["瞬不转"],
      muBiaoGuChong: "冬蛊",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "jie-li-gu",
    luXian: {
      yuanGuChong: ["借力蛊"],
      muBiaoGuChong: "我力蛊",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "fu-di-chou-xin-gu",
    luXian: {
      yuanGuChong: ["符底抽薪蛊"],
      muBiaoGuChong: "诺言",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "gong-bei-gu",
    luXian: {
      yuanGuChong: ["功倍蛊"],
      muBiaoGuChong: "解",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "shun-bu-zhuan",
    luXian: {
      yuanGuChong: ["瞬不转"],
      muBiaoGuChong: "以后仙蛊",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "jie-gu",
    luXian: {
      yuanGuChong: ["解蛊"],
      muBiaoGuChong: "斗",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "da-xi-wu-gu",
    luXian: {
      yuanGuChong: ["大蜥屋蛊"],
      muBiaoGuChong: "黄沙",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "fu-ren-xin",
    luXian: {
      yuanGuChong: ["妇人心"],
      muBiaoGuChong: "仙蛊悔",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "dreaming-gu",
    luXian: {
      yuanGuChong: ["做梦蛊"],
      muBiaoGuChong: "如梦令",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "cun-xi-yu-zang-gu",
    luXian: {
      yuanGuChong: ["存息玉葬蛊"],
      muBiaoGuChong: "昨日",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "bai-zhan-bu-dai-gu",
    luXian: {
      yuanGuChong: ["百战不殆蛊"],
      muBiaoGuChong: "升炼仙蛊",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "di-cang-hua-wang-gu",
    luXian: {
      yuanGuChong: ["地藏花王蛊"],
      muBiaoGuChong: "成竹",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "si-qi-jiang-zhi",
    luXian: {
      yuanGuChong: ["死期将至"],
      muBiaoGuChong: "加蛊",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "si-qi-jiang-zhi",
    luXian: {
      yuanGuChong: ["死期将至"],
      muBiaoGuChong: "连蛊",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "jin-gang-fei-wu",
    luXian: {
      yuanGuChong: ["金刚飞蜈"],
      muBiaoGuChong: "煮",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "xue-shen-zi",
    luXian: {
      yuanGuChong: ["血神子"],
      muBiaoGuChong: "心血仙蛊",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "hua-qi",
    luXian: {
      yuanGuChong: ["化气"],
      muBiaoGuChong: "人气仙蛊",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
  {
    yuanId: "ru-meng-you",
    luXian: {
      yuanGuChong: ["入梦游"],
      muBiaoGuChong: "做梦蛊",
      heLianLeiXing: HeLianLeiXing.SHENG_LIAN,
      fengXianDengJi: "高",
    },
  },
];

export function applyShengLianBuQuan(list: GuChong[]): GuChong[] {
  return list.map((g) => {
    const ekl = SHENG_LIAN_BU_QUAN.filter((b) => b.yuanId === g.id).map((b) => b.luXian);
    if (ekl.length === 0) return g;
    return { ...g, heLianLuXian: [...g.heLianLuXian, ...ekl] };
  });
}
