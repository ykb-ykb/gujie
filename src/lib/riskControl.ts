/**
 * 支付网关风控中间件
 * 严格遵循《仙网中枢》扩展包四·第三十七、三十九章
 *
 * 职责：金额校验、附言校验、仙籍编号校验、频率限制
 * 全部为纯函数或受控内存操作，不产生外部副作用
 */

import {
  XIANG_HUO_JIN_E_MIN,
  XIANG_HUO_JIN_E_MAX,
  XIANG_HUO_FU_YAN_MAX_LEN,
} from "@/types";

/** 频率限制窗口（毫秒） */
export const FENG_KONG_CHUANG_KOU_MS = 60_000;

/** 窗口内最大请求次数 */
export const FENG_KONG_SHANG_XIAN = 3;

/** 仙籍编号格式：[五域简称]-[流派简称]-[六位数字]，如 NJ-LD-047291 */
const XIAN_JI_GE_SHI = /^[A-Z]{2}-[A-Z0-9]{2,6}-\d{6}$/;

/** 频率记录（进程级内存） */
const pinLvJiLu = new Map<string, number[]>();

/** 风控校验结果 */
export interface FengKongJieGuo {
  /** 是否通过 */
  tongGuo: boolean;
  /** 未通过原因 */
  cuoWu?: string;
}

/** 校验供奉金额：必须为 1-200 的整数 */
export function jiaoYanJinE(jinE: unknown): FengKongJieGuo {
  if (typeof jinE !== "number" || !Number.isFinite(jinE)) {
    return { tongGuo: false, cuoWu: "供奉金额须为数字。" };
  }
  if (!Number.isInteger(jinE)) {
    return { tongGuo: false, cuoWu: "供奉金额须为整数，不受小数。" };
  }
  if (jinE < XIANG_HUO_JIN_E_MIN || jinE > XIANG_HUO_JIN_E_MAX) {
    return {
      tongGuo: false,
      cuoWu: `供奉金额须在 ${XIANG_HUO_JIN_E_MIN} - ${XIANG_HUO_JIN_E_MAX} 之间。`,
    };
  }
  return { tongGuo: true };
}

/** 校验附言：可选，长度不超过 30 字 */
export function jiaoYanFuYan(fuYan: unknown): FengKongJieGuo {
  if (fuYan === undefined || fuYan === null || fuYan === "") {
    return { tongGuo: true };
  }
  if (typeof fuYan !== "string") {
    return { tongGuo: false, cuoWu: "附言须为文本。" };
  }
  if (fuYan.length > XIANG_HUO_FU_YAN_MAX_LEN) {
    return {
      tongGuo: false,
      cuoWu: `附言不得超过 ${XIANG_HUO_FU_YAN_MAX_LEN} 字。`,
    };
  }
  return { tongGuo: true };
}

/** 校验仙籍编号格式 */
export function jiaoYanXianJiBianHao(bianHao: unknown): FengKongJieGuo {
  if (typeof bianHao !== "string" || !XIAN_JI_GE_SHI.test(bianHao)) {
    return { tongGuo: false, cuoWu: "仙籍编号格式不合法。" };
  }
  return { tongGuo: true };
}

/**
 * 频率限制检查
 * 同一仙籍编号在窗口期内最多请求 FENG_KONG_SHANG_XIAN 次
 */
export function jianChaPinLv(bianHao: string, dangQian: number): FengKongJieGuo {
  const jiLu = pinLvJiLu.get(bianHao) ?? [];
  const youXiao = jiLu.filter((shiJian) => dangQian - shiJian < FENG_KONG_CHUANG_KOU_MS);
  if (youXiao.length >= FENG_KONG_SHANG_XIAN) {
    return { tongGuo: false, cuoWu: "供奉过于频繁，请稍候再燃香。" };
  }
  youXiao.push(dangQian);
  pinLvJiLu.set(bianHao, youXiao);
  return { tongGuo: true };
}

/** 综合风控校验：金额 + 附言 + 仙籍编号 + 频率 */
export function fengKongJiaoYan(canShu: {
  xianJiBianHao: unknown;
  jinE: unknown;
  fuYan: unknown;
  dangQian?: number;
}): FengKongJieGuo {
  const bianHaoJieGuo = jiaoYanXianJiBianHao(canShu.xianJiBianHao);
  if (!bianHaoJieGuo.tongGuo) return bianHaoJieGuo;

  const jinEJieGuo = jiaoYanJinE(canShu.jinE);
  if (!jinEJieGuo.tongGuo) return jinEJieGuo;

  const fuYanJieGuo = jiaoYanFuYan(canShu.fuYan);
  if (!fuYanJieGuo.tongGuo) return fuYanJieGuo;

  return jianChaPinLv(
    canShu.xianJiBianHao as string,
    canShu.dangQian ?? Date.now()
  );
}

/** 真实世界信息敏感词（任务附言 / 论坛帖子 / 私信统一禁止出现） */
export const FAN_SU_XIN_XI_GUAN_JIAN_CI = [
  "微信", "qq", "手机号", "手机", "电话", "号码", "身份证", "银行卡",
  "支付宝", "转账", "http", "www", "邮箱", "扫码", "加我", "私聊",
] as const;

/** 私信/附言被拦截时的提示文案 */
export const XIAN_WANG_FAN_SU_TI_SHI = "仙网无法传达此等凡俗信息。";

/** 任务附言最大字数（第五十一章 51.2） */
export const REN_WU_FU_YAN_MAX_LEN = 30;

/**
 * 检测文本是否含真实世界信息
 * @returns 命中的敏感词，未命中返回 null
 */
export function jianCeFanSuXinXi(wenBen: string): string | null {
  const diWen = wenBen.toLowerCase();
  const mingZhong = FAN_SU_XIN_XI_GUAN_JIAN_CI.find((ci) =>
    diWen.includes(ci.toLowerCase())
  );
  return mingZhong ?? null;
}

/**
 * 校验任务附言（第五十一章 51.2）
 * 必须为原著语境，禁止真实世界联系方式或诱导性内容
 */
export function jiaoYanRenWuFuYan(fuYan: unknown): FengKongJieGuo {
  if (fuYan === undefined || fuYan === null || fuYan === "") {
    return { tongGuo: true };
  }
  if (typeof fuYan !== "string") {
    return { tongGuo: false, cuoWu: "附言须为文本。" };
  }
  if (fuYan.length > REN_WU_FU_YAN_MAX_LEN) {
    return { tongGuo: false, cuoWu: `附言不得超过 ${REN_WU_FU_YAN_MAX_LEN} 字。` };
  }
  if (jianCeFanSuXinXi(fuYan)) {
    return { tongGuo: false, cuoWu: "附言不得包含真实世界信息，须为原著语境。" };
  }
  return { tongGuo: true };
}
