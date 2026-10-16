/**
 * 用户修士实体类型
 * 整合凡蛊师与蛊仙属性，用于当前玩家角色
 */

import type { FanGuShi, GuXian, ZiZhiDengJi } from "./guXiu";
import type { ChouHenDuiXiang } from "./enYuanLu";
import type { ChiYouGuChong } from "./guChong";

/** 出身类型 */
export type ChuShenLeiXing = "散修" | "正道弟子" | "魔道传人" | "家族子弟";

/** 十绝体类型 */
export type ShiJueTi =
  | "无"
  | "金绝体"
  | "木绝体"
  | "水绝体"
  | "火绝体"
  | "土绝体"
  | "雷绝体"
  | "冰绝体"
  | "血绝体"
  | "魂绝体"
  | "剑绝体";

/** 用户修士实体（整合凡境与仙境） */
export interface XiuShi {
  /** 仙籍编号，格式：[五域简称]-[流派简称]-[随机六位数字]，如 NZ-LD-047291 */
  xianJiBianHao: string;
  /** 角色名称 */
  mingCheng: string;
  /** 出身 */
  chuShen: ChuShenLeiXing;
  /** 所属势力 */
  suoShuShiLi: string;
  /** 当前转数 */
  zhuanShu: number;
  /** 小境界 */
  xiaoJingJie: string;
  /** 资质等级 */
  ziZhi: ZiZhiDengJi;
  /** 十绝体 */
  shiJueTi: ShiJueTi;
  /** 主修流派 */
  zhuXiuLiuPai: string;
  /** 辅修流派列表 */
  fuXiuLiuPai: string[];
  /** 仙元石数量 */
  xianYuanShi: number;
  /** 元石数量（凡境货币） */
  yuanShi: number;
  /** 寿元剩余（年） */
  shouYuanShengYu: number;
  /** 当前所在位置 */
  dangQianWeiZhi: string;
  /** 状态：待命 / 执行中 / 被追杀 / 渡劫中 */
  zhuangTai: "待命" | "执行中" | "被追杀" | "渡劫中";
  /** 声望值（对天庭） */
  shengWangZhi: number;
  /** 空窍中存活的凡蛊列表（蛊虫居于空窍元海之中，非背包道具） */
  kongQiaoFanGu: ChiYouGuChong[];
  /** 仙窍中存活的仙蛊列表（仙蛊居于仙窍之中，唯一不可复制） */
  xianQiaoXianGu: ChiYouGuChong[];
  /** 灾劫倒计时（年），仅蛊仙有 */
  zaiJieDaoJiShi?: number;
  /** 仙窍类型，仅蛊仙有 */
  xianQiaoLeiXing?: "福地" | "洞天";
  /** 福地等级，仅蛊仙有 */
  fuDiDengJi?: string;
  /** 道痕列表 */
  daoHenLieBiao: { liuPaiId: string; leiXing: string; shuLiang: number }[];
  /** 仇恨对象列表 */
  chouHenLieBiao: ChouHenDuiXiang[];
  /** 当前接取的敕令ID列表 */
  zaiBanChiLing: string[];
  /** 香火愿力（与现实货币、仙元石/元石完全隔离） */
  xiangHuoYuanLi: number;
  /** 当前供奉称号 */
  xiangHuoChengHao: string;
  /** 累计供奉金额（人民币元） */
  leiJiGongFengJinE: number;
  /** 气运值 */
  qiYun: number;
  /** 气运上限 */
  qiYunShangXian: number;
}

/** 仙籍编号生成 */
export function generateXianJiBianHao(
  yuMing: string,
  liuPaiMing: string
): string {
  const yuJianCheng = getYuJianCheng(yuMing);
  const liuPaiJianCheng = getLiuPaiJianCheng(liuPaiMing);
  const suiJiShuZi = Math.floor(100000 + Math.random() * 900000).toString();
  return `${yuJianCheng}-${liuPaiJianCheng}-${suiJiShuZi}`;
}

/** 五域简称映射 */
function getYuJianCheng(yuMing: string): string {
  const yingShe: Record<string, string> = {
    中洲: "ZZ",
    南疆: "NJ",
    北原: "BY",
    西漠: "XM",
    东海: "DH",
  };
  return yingShe[yuMing] ?? "ZZ";
}

/** 流派简称映射（常用流派） */
function getLiuPaiJianCheng(liuPaiMing: string): string {
  const yingShe: Record<string, string> = {
    金道: "JD",
    木道: "MD",
    水道: "SD",
    炎道: "YD",
    土道: "TD",
    宇道: "UY",
    宙道: "ZOD",
    气道: "QD",
    奴道: "ND",
    智道: "ZHD",
    星道: "XD",
    阵道: "ZD",
    炼道: "LIAND",
    律道: "LVD",
    力道: "LD",
    变化道: "BHD",
    风道: "FD",
    暗道: "AND",
    光道: "GD",
    画道: "HUAD",
    偷道: "TOD",
    运道: "YUND",
    血道: "XUED",
    冰雪道: "BXD",
    云道: "YUND2",
    雷道: "LEID",
    信道: "XIND",
    音道: "YIND",
    魂道: "HUND",
    骨道: "GD2",
    食道: "SHID",
    毒道: "DD",
    月道: "YUED",
    丹道: "DAND",
    兵道: "BINGD",
    天道: "TIAND",
    人道: "REND",
    幻道: "HUAND",
    剑道: "JIAND",
    刀道: "DAOD",
  };
  return yingShe[liuPaiMing] ?? "LD";
}
