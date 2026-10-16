/**
 * 恩怨录系统类型定义
 * 势力声望与仇恨对象管理
 * 严格遵循《蛊真人》原著设定
 */

/** 仇恨对象接口 */
export interface ChouHenDuiXiang {
  /** 代号（匿名） */
  daiHao: string;
  /** 境界描述 */
  jingJie: string;
  /** 主修流派 */
  liuPai: string;
  /** 最后出现地点 */
  zuiHouChuXianDiDian: string;
  /** 仇恨值 -100 到 +100（负数为仇恨，正数为友好） */
  chouHenZhi: number;
  /** 备注标注，如「已购其情报」（宝黄天情报购买联动） */
  biaoZhu?: string;
}

/** 势力声望接口 */
export interface ShiLiShengWang {
  /** 势力名称 */
  shiLiMingCheng: string;
  /** 声望值 -100 到 +100 */
  shengWangZhi: number;
  /** 状态描述 */
  zhuangTaiMiaoShu: string;
  /** 关联仇恨对象列表 */
  chouHenDuiXiang: ChouHenDuiXiang[];
}

/** 声望阈值配置（必须使用以下阈值文案） */
export const SHENG_WANG_YU_ZHI = [
  {
    min: 80,
    max: 100,
    zhuangTai: "天庭记名，可申请入籍",
    yanSe: "#C5A059", // 暗金
  },
  {
    min: 50,
    max: 79,
    zhuangTai: "正道附庸，受天庭庇护",
    yanSe: "#C5A059", // 暗金
  },
  {
    min: 20,
    max: 49,
    zhuangTai: "中立友好",
    yanSe: "#C5A059", // 暗金
  },
  {
    min: -20,
    max: 19,
    zhuangTai: "中立",
    yanSe: "#6B7B75", // 青灰
  },
  {
    min: -50,
    max: -21,
    zhuangTai: "魔道嫌疑，天庭通缉中",
    yanSe: "#FF6B6B", // 浅红
  },
  {
    min: -100,
    max: -51,
    zhuangTai: "影宗同党，格杀勿论",
    yanSe: "#FF3333", // 血色
  },
] as const;

/**
 * 根据声望值获取状态描述
 */
export function getShengWangZhuangTai(shengWangZhi: number): string {
  const yuZhi = SHENG_WANG_YU_ZHI.find(
    (y) => shengWangZhi >= y.min && shengWangZhi <= y.max
  );
  return yuZhi?.zhuangTai ?? "未知";
}

/**
 * 根据声望值获取对应颜色
 */
export function getShengWangYanSe(shengWangZhi: number): string {
  const yuZhi = SHENG_WANG_YU_ZHI.find(
    (y) => shengWangZhi >= y.min && shengWangZhi <= y.max
  );
  return yuZhi?.yanSe ?? "#6B7B75";
}
