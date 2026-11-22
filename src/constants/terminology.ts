/**
 * 全局术语替换表
 * 严格遵循《仙网中枢》扩展包四·第三十六章「术语替换总则」
 *
 * 判断标准：
 * - 若某词指代「现实世界的开发者 / 系统创建者」→ 统一替换为「天意」
 * - 若某词指代「《蛊真人》世界观中的客观法则 / 任务体系」→ 保留「天道」
 */

/** 开发者代称：天意 */
export const TIAN_YI = "天意";

/** 天意发布的全服公告前缀 */
export const TIAN_YI_FA_ZHI_QIAN_ZHUI = "【天意法旨】";

/**
 * 必须替换为「天意」的语境
 * 这些词均指代现实开发者，禁止在项目任何位置出现
 */
export const TIAN_YI_TI_HUAN_YU_JING: readonly string[] = [
  "仙网天意",
  "天庭天意",
  "天意公告",
  "天道法旨",
  "天道已收到汝的供奉",
  "谢天意",
  "供奉天意，共筑仙网",
  "天庭天意创建",
];

/**
 * 绝对不可替换的原著术语
 * 这些「天道」指世界观的客观法则或任务体系，改动即违背原著设定
 */
export const TIAN_DAO_YUAN_ZHU_SHU_YU: readonly string[] = [
  "天道封锁",        // 成尊四条件之一
  "天道敕令",        // 任务系统名称
  "天道法则",        // 世界观层面的客观存在
  "天道裂痕",        // 世界事件
  "天道昭昭，不可逆也", // 出生点确认弹窗标题
  "天道不容二主",    // 道主唯一性提示
  "天道愿力",        // 香火愿力的游戏内名称（指世界法则的回馈）
];

/** 数据库字段替换映射（仅涉及开发者包装的字段） */
export const ZI_DUAN_TI_HUAN_BIAO: readonly { yuan: string; xin: string }[] = [
  { yuan: "daoZhuGongGao", xin: "tianYiGongGao" },
  { yuan: "daoZhuId", xin: "tianYiId" },
  { yuan: "daoZhuQuanXian", xin: "tianYiQuanXian" },
];

/** 不可替换的字段（原著概念） */
export const BU_KE_TI_HUAN_ZI_DUAN: readonly string[] = [
  "tianDaoChiLing", // 天道敕令，任务系统
  "tianDaoFengSuo", // 天道封锁，成尊条件
  "daoZhu",         // 流派道主，自创流派系统
];

/** 天意身份定义（写入世界观百科 / 关于页面） */
export const TIAN_YI_DING_YI =
  "蛊界online由天意创建。天意不具形体，不涉五域纷争，不干预蛊仙修行。" +
  "天意以自身愿力为根基，搭建仙网，沟通五域两天。凡仙网所及之处，皆为天意目光所及。" +
  "若汝觉仙网有益，可向天意供奉香火，助仙网运转。";

/**
 * 判定给定文本是否指代开发者（需替换为「天意」）
 * 纯函数，不产生副作用
 */
export function xuTiHuanWeiTianYi(wenBen: string): boolean {
  return TIAN_YI_TI_HUAN_YU_JING.some((yuJing) => wenBen.includes(yuJing));
}

/**
 * 判定给定文本是否属于不可替换的原著术语
 * 纯函数，用于开发期自检
 */
export function shiYuanZhuShuYu(wenBen: string): boolean {
  return TIAN_DAO_YUAN_ZHU_SHU_YU.some((shuYu) => wenBen.includes(shuYu));
}
