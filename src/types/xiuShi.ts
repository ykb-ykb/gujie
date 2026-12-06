/**
 * 用户修士实体类型
 * 整合凡蛊师与蛊仙属性，用于当前玩家角色
 */

import type { FanGuShi, GuXian, ZiZhiDengJi } from "./guXiu";
import type { ChouHenDuiXiang } from "./enYuanLu";
import type { ChiYouGuChong } from "./guChong";
import type { BeiBaoCaiLiao } from "./materials";

/** 出身类型 */
export type ChuShenLeiXing = "散修" | "正道弟子" | "魔道传人" | "家族子弟";

/** 十绝体类型（原著共十一种；纯梦求真体为后天完善的第十一种） */
export type ShiJueTi =
  | "无"
  | "太日阳莽体"
  | "古月阴荒体"
  | "北冥冰魄体"
  | "森海轮回体"
  | "炎煌雷泽体"
  | "万金妙华体"
  | "大力真武体"
  | "逍遥智心体"
  | "厚土元央体"
  | "宇宙大衍体"
  | "纯梦求真体";

/** 十绝体对应流派映射 */
export const SHI_JUE_TI_LIU_PAI_MAP: Record<Exclude<ShiJueTi, "无">, string> = {
  太日阳莽体: "宇道",
  古月阴荒体: "宙道",
  北冥冰魄体: "冰雪道",
  森海轮回体: "木道",
  炎煌雷泽体: "炎道",
  万金妙华体: "金道",
  大力真武体: "力道",
  逍遥智心体: "智道",
  厚土元央体: "土道",
  宇宙大衍体: "律道",
  纯梦求真体: "梦道",
};

/** 十绝体原著描述 */
export const SHI_JUE_TI_MIAO_SHU: Record<Exclude<ShiJueTi, "无">, string> = {
  太日阳莽体: "宇道绝体，身蕴大日阳莽之力，空间造诣冠绝天下，然阳火焚身，寿元短促",
  古月阴荒体: "宙道绝体，身蕴古月阴荒之力，时间法则感悟卓绝，然阴寒蚀魂，易入魔道",
  北冥冰魄体: "冰雪道绝体，北冥寒冰凝魄，冰道修行一日千里，然体寒至极，生机微弱",
  森海轮回体: "木道绝体，森罗万象轮回转生，木道底蕴深不可测，然轮回无常，记忆易失",
  炎煌雷泽体: "炎道绝体，炎煌雷泽交相辉映，炎雷双修势不可挡，然火雷反噬，动辄爆体",
  万金妙华体: "金道绝体，万金之躯妙华天成，金道锋锐无坚不摧，然金气伤肺，易受内伤",
  大力真武体: "力道绝体，天生神力真武之躯，力道修行一日千里，然肉身强横，智计稍逊",
  逍遥智心体: "智道绝体，智计无双逍遥自在，智道推演算无遗策，然心思过甚，寿元有损",
  厚土元央体: "土道绝体，厚土载物元央不动，土道根基浑厚无比，然身沉难移，遁法迟缓",
  宇宙大衍体: "律道绝体，身合宇宙大衍之数，律道推演直指规则本源，然天妒其才，劫难尤重",
  纯梦求真体: "梦道绝体，以纯梦求真，梦境所至皆可成真，然真幻难辨，神魂易迷",
};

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
  /** 籍贯五域（游戏化补全；旧档缺省按空值兼容） */
  suoShuWuYu?: string;
  /** 所属势力 ID（对应 shiLiData；旧档缺省按空值兼容） */
  suoShuShiLiId?: string;
  /** 当前转数 */
  zhuanShu: number;
  /** 小境界 */
  xiaoJingJie: string;
  /** 资质等级 */
  ziZhi: ZiZhiDengJi;
  /** 十绝体 */
  shiJueTi: ShiJueTi;
  /**
   * 隐藏身份：天外之魔（旧档缺省视为否）
   * 原著中的天外之魔来自此界之外，极为罕见；只有此身份可承盗天真传。
   */
  tianWaiZhiMo?: boolean;
  /**
   * 空窍成数（1-10）
   * 原著第七节：元海占据空窍的成数即资质——
   * 丁等两三成、丙等四五成、乙等六七成、甲等八九成、十绝体十成。
   * 旧档缺省时按资质下限推导，不写回存档。
   */
  kongQiaoChengShu?: number;
  /** 空窍压力（游戏化补全；仅十绝体凡境，旧档缺省按 0） */
  kongQiaoYaLi?: number;
  /** 空窍风险结算状态（游戏化补全；旧档缺省按“无”） */
  kongQiaoFengXianZhuangTai?: "无" | "走火" | "爆体";
  /** 当前转内修行进度（游戏化补全；满则升一档小境界；旧档缺省按 0） */
  xiuXingJinDu?: number;
  /** 主修流派 */
  zhuXiuLiuPai: string;
  /** 辅修流派列表 */
  fuXiuLiuPai: string[];
  /** 仙元石数量 */
  xianYuanShi: number;
  /** 元石数量（凡境货币） */
  yuanShi: number;
  /**
   * 当前真元 / 仙元余量
   * 六转以下称「真元」，六转及以上称「仙元」；上限由转数与资质决定，
   * 见 `@/constants/zhenYuan`。缺省视为满值（老存档兼容）。
   */
  zhenYuanYuLiang?: number;
  /** 寿元剩余（年） */
  shouYuanShengYu: number;
  /** 录入仙籍的时间（ISO），蛊界历与寿元消耗的起点 */
  chuangJianShiJian?: string;
  /** 寿元上次结算到的时间（ISO），蛊界时间流逝按此逐次扣减 */
  shouYuanZuiHouJieSuan?: string;
  /** 玩家主动快进的累计蛊界年数，用于蛊界历显示 */
  shiJieKuaiJinNian?: number;
  /** 玩家主动快进的月数余数（0-11），与年数合计用于蛊界历显示 */
  shiJieKuaiJinYue?: number;
  /** 当前所在位置 */
  dangQianWeiZhi: string;
  /** 状态：待命 / 执行中 / 被追杀 / 渡劫中 */
  zhuangTai: "待命" | "执行中" | "被追杀" | "渡劫中";
  /** 各蛊斗对手累计胜场（游戏化补全；旧档缺省按 0，仅胜利后写当前对手） */
  guDouShengLiCiShu?: Record<string, number>;
  /**
   * 蛊斗每日道痕产出计数（游戏化补全；旧档缺省按今日 0，跨天重置）。
   * riQi 为本地日期 YYYY-MM-DD，yiLing 为当日已领道痕次数；凡境每日前 3 胜各 +1 主修道痕。
   */
  guDouDaoHenMeiRi?: { riQi: string; yiLing: number };
  /**
   * 蛊局每日首胜道痕计数（游戏化补全；旧档缺省按今日 0，跨天重置）。
   * riQi 为本地日期 YYYY-MM-DD，yiLing 为当日已领次数（每日上限 1）；
   * 蛊局通关（十二旬走完）当天首次 +1 主修道痕。
   */
  guJuDaoHenMeiRi?: { riQi: string; yiLing: number };
  /**
   * 敕令「接取后累计蛊斗胜场」记录（游戏化补全；以战养道）。
   * key 为官方敕令 id，value 为该敕令接取后累计的蛊斗胜场；旧档缺省按 0，不回填。
   * 仅用于天庭常驻（官方）敕令的提交门槛判定，玩家在服务端颁布的敕令不写入此字段。
   */
  chiLingZhanDouJiLu?: Record<string, number>;
  /** 声望值（对天庭） */
  shengWangZhi: number;
  /** 空窍中存活的凡蛊列表（蛊虫居于空窍元海之中，非背包道具） */
  kongQiaoFanGu: ChiYouGuChong[];
  /** 仙窍中存活的仙蛊列表（仙蛊居于仙窍之中，唯一不可复制） */
  xianQiaoXianGu: ChiYouGuChong[];
  /** 灾劫倒计时（年），仅蛊仙有；0 表示灾劫已至 */
  zaiJieDaoJiShi?: number;
  /** 成功渡过的灾劫次数（累计，不随突破重置） */
  duJieCiShu?: number;
  /** 仙窍类型，仅蛊仙有 */
  xianQiaoLeiXing?: "福地" | "洞天";
  /** 福地等级，仅蛊仙有 */
  fuDiDengJi?: string;
  /** 升仙时「师法自然」所定的仙窍本源流派（游戏化补全；旧档缺省） */
  xianQiaoLiuPai?: string;
  /** 六转以上十绝体的仙窍压力 0-100（游戏化补全；旧档缺省 0） */
  xianQiaoYaLi?: number;
  /** 道痕列表 */
  daoHenLieBiao: { liuPaiId: string; leiXing: string; shuLiang: number }[];
  /** 仇恨对象列表 */
  chouHenLieBiao: ChouHenDuiXiang[];
  /** 当前接取的敕令ID列表 */
  zaiBanChiLing: string[];
  /** 已结算完成的常驻敕令ID（游戏化补全；旧档缺省按空值兼容，防止重复领取） */
  yiWanChengChiLing?: string[];
  /** 香火愿力（与现实货币、仙元石/元石完全隔离） */
  xiangHuoYuanLi: number;
  /** 当前供奉称号 */
  xiangHuoChengHao: string;
  /** 累计供奉金额（人民币元） */
  leiJiGongFengJinE: number;
  /** 已兑换的香火纪念项 key（游戏化补全；旧档缺省按空数组兼容） */
  xiangHuoJiNian?: string[];
  /** 气运值 */
  qiYun: number;
  /** 气运上限 */
  qiYunShangXian: number;
  /**
   * 是否已完成开窍大典
   * 新注册用户注册时置 false，出生地开窍仪式结束后置 true；
   * 老存档缺省视为已完成，沿用原资质。
   */
  kaiQiao?: boolean;
  /**
   * 签到记录
   * zuiHouRiQi 为本地日期 YYYY-MM-DD；lianXuTianShu 为连续签到天数，断签重置。
   */
  qianDao?: {
    zuiHouRiQi: string;
    lianXuTianShu: number;
    zongTianShu: number;
  };
  /** 背包中的材料列表（凡材/仙材等物品道具） */
  beiBao: BeiBaoCaiLiao[];
  /**
   * 已得炼蛊方（路线 ID 列表）。
   * 炼蛊方与杀招均非生来知之：未得者只闻其名，需自行获取或耗资推演。
   */
  yiZhiLianGuFang?: string[];
  /** 已悟杀招 ID 列表，未悟者蛊方不可见，亦不可用于蛊斗 */
  yiZhiShaZhao?: string[];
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
