/**
 * 天意香火供奉系统 Mock 数据
 * 严格遵循《仙网中枢》扩展包四·第三十七、三十八章
 */

import type {
  XiangHuoDangWei,
  XiangHuoXiaoHaoChangJing,
  XiangHuoMingLuTiaoMu,
  TianYiGongGao,
} from "@/types";

// ========== 五个预设快捷档位（硬编码，37.2 节） ==========

export const xiangHuoDangWeiList: XiangHuoDangWei[] = [
  {
    key: "yiLvXiangHuo",
    mingCheng: "一缕香火",
    jinE: 1,
    yuanLi: 3,
    chengHao: "一缕心香",
  },
  {
    key: "yiZhuQingXiang",
    mingCheng: "一柱清香",
    jinE: 6,
    yuanLi: 18,
    chengHao: "清香居士",
  },
  {
    key: "yiZhanChangMingDeng",
    mingCheng: "一盏长明灯",
    jinE: 18,
    yuanLi: 54,
    chengHao: "长明护法",
  },
  {
    key: "yiZuoJinShen",
    mingCheng: "一座金身",
    jinE: 66,
    yuanLi: 198,
    chengHao: "金身供奉",
  },
  {
    key: "chongSuDianTang",
    mingCheng: "重塑殿堂",
    jinE: 200,
    yuanLi: 600,
    chengHao: "殿堂护法",
  },
];

// ========== 香火愿力消耗场景（37.8 节，保持第三十一章 31.4 节） ==========

export const xiangHuoXiaoHaoChangJingList: XiangHuoXiaoHaoChangJing[] = [
  {
    key: "gongFengChengHao",
    mingCheng: "供奉称号",
    haoFei: 30,
    shuoMing: "燃香得号，名录留名，称号随仙籍长存。",
    tuBiao: "◈",
  },
  {
    key: "xianWangGuangXiao",
    mingCheng: "仙网光效",
    haoFei: 100,
    shuoMing: "仙籍编号获暗金光晕，于传讯、名录中可见。",
    tuBiao: "✦",
  },
  {
    key: "kuaYuChuanXun",
    mingCheng: "跨域传讯",
    haoFei: 10,
    shuoMing: "界壁脆弱之际，以愿力护持一道跨域传讯。",
    tuBiao: "✉",
  },
  {
    key: "yunLuoFuHuo",
    mingCheng: "陨落复活",
    haoFei: 500,
    shuoMing: "身死道消之时，以香火愿力接引残魂重归仙网。",
    tuBiao: "卍",
  },
  {
    key: "tianYiChuiXun",
    mingCheng: "天意垂询",
    haoFei: 50,
    shuoMing: "向天意问一次世界动向，得一条未公开情报。",
    tuBiao: "◎",
  },
];

// ========== 香火名录 Mock（38.4 节，仅公开供奉，时间倒序） ==========

export const xiangHuoMingLuList: XiangHuoMingLuTiaoMu[] = [
  {
    id: "ml-001",
    xianJiBianHao: "ZZ-TIAND-083471",
    jinE: 200,
    chengHao: "殿堂护法",
    shiJian: "2026-10-14T09:12:00.000Z",
  },
  {
    id: "ml-002",
    xianJiBianHao: "NJ-LD-047291",
    jinE: 66,
    chengHao: "金身供奉",
    shiJian: "2026-10-14T07:48:00.000Z",
  },
  {
    id: "ml-003",
    xianJiBianHao: "BY-HUND-112905",
    jinE: 18,
    chengHao: "长明护法",
    shiJian: "2026-10-13T22:30:00.000Z",
  },
  {
    id: "ml-004",
    xianJiBianHao: "XM-DD-201388",
    jinE: 6,
    chengHao: "清香居士",
    shiJian: "2026-10-13T18:05:00.000Z",
  },
  {
    id: "ml-005",
    xianJiBianHao: "DH-SD-093726",
    jinE: 1,
    chengHao: "一缕心香",
    shiJian: "2026-10-13T11:20:00.000Z",
  },
  {
    id: "ml-006",
    xianJiBianHao: "ZZ-ZHD-064512",
    jinE: 66,
    chengHao: "金身供奉",
    shiJian: "2026-10-12T20:41:00.000Z",
  },
  {
    id: "ml-007",
    xianJiBianHao: "NJ-MD-150837",
    jinE: 18,
    chengHao: "长明护法",
    shiJian: "2026-10-12T15:33:00.000Z",
  },
  {
    id: "ml-008",
    xianJiBianHao: "BY-YUND-177024",
    jinE: 6,
    chengHao: "清香居士",
    shiJian: "2026-10-11T09:57:00.000Z",
  },
];

// ========== 天意全服公告 Mock（38.3 节，暗金滚动横幅） ==========

export const tianYiGongGaoList: TianYiGongGao[] = [
  {
    id: "gg-001",
    neiRong: "仙网将于甲子年丙寅月丁卯日维护，届时五域两天通信暂停。",
    faBuShiJian: "2026-10-12T00:00:00.000Z",
    yiFaBu: true,
    yiErCiQueRen: true,
  },
  {
    id: "gg-002",
    neiRong: "新增「天意香火」供奉渠道，详情见仙籍页面。",
    faBuShiJian: "2026-10-10T00:00:00.000Z",
    yiFaBu: true,
    yiErCiQueRen: true,
  },
];
