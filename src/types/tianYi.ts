/**
 * 天意身份与全服公告类型定义
 * 严格遵循《仙网中枢》扩展包四·第三十八章
 *
 * 天意：现实开发者/系统创建者的游戏内包装，不具形体，不涉五域纷争
 */

import { TIAN_YI } from "@/constants/terminology";

// ========== 天意账号 ==========

/** 特殊账号类型 */
export type ZhangHaoLeiXing = "PU_TONG_XIU_SHI" | "TIAN_YI";

/** 天意账号只读权限项 */
export interface TianYiQuanXian {
  /** 权限标识 */
  key: string;
  /** 权限名称 */
  mingCheng: string;
  /** 是否仅可读（天意权限均为只读，不可改动玩家数据） */
  zhiDu: boolean;
}

/** 天意账号权限清单（38.2 节，全部为只读） */
export const TIAN_YI_QUAN_XIAN_QING_DAN: readonly TianYiQuanXian[] = [
  { key: "chaKanQuanFuTongJi", mingCheng: "查看全服统计数据", zhiDu: true },
  { key: "chaKanXiangHuoJiLu", mingCheng: "查看香火供奉记录", zhiDu: true },
  { key: "faBuQuanFuGongGao", mingCheng: "发布全服公告", zhiDu: true },
];

/** 天意绝对不可执行的操作（禁止修改玩家数据） */
export const TIAN_YI_JIN_ZHI_CAO_ZUO: readonly string[] = [
  "修改仙元石",
  "修改境界",
  "修改蛊虫",
  "修改传承状态",
];

/** 天意账号实体 */
export interface TianYiZhangHao {
  /** 账号ID */
  id: string;
  /** 账号类型，固定为 TIAN_YI */
  leiXing: ZhangHaoLeiXing;
  /** 显示名称，固定为「天意」 */
  mingCheng: string;
  /** 拥有权限 */
  quanXian: string[];
  /** 是否只读账号 */
  zhiDu: boolean;
}

// ========== 全服公告 ==========

/** 天意全服公告 */
export interface TianYiGongGao {
  /** 公告ID */
  id: string;
  /** 公告内容（不含前缀） */
  neiRong: string;
  /** 发布时间 */
  faBuShiJian: string;
  /** 是否已发布（发布后不可撤回） */
  yiFaBu: boolean;
  /** 是否经过二次确认 */
  yiErCiQueRen: boolean;
}

/** 公告前缀（天意法旨） */
export const GONG_GAO_QIAN_ZHUI = `【${TIAN_YI}法旨】`;

/**
 * 格式化公告展示文案
 * 纯函数
 */
export function geShiGongGao(neiRong: string): string {
  return `${GONG_GAO_QIAN_ZHUI}${neiRong}`;
}

// ========== 香火名录 ==========

/** 香火名录条目（仅公开供奉，匿名不显示） */
export interface XiangHuoMingLuTiaoMu {
  /** 条目ID */
  id: string;
  /** 供奉者仙籍编号 */
  xianJiBianHao: string;
  /** 供奉金额（元） */
  jinE: number;
  /** 供奉称号 */
  chengHao: string;
  /** 供奉时间 */
  shiJian: string;
}

/** 香火名录每页条数（38.4 节） */
export const XIANG_HUO_MING_LU_MEI_YE = 20;

/**
 * 按时间倒序排列名录并分页
 * 纯函数，返回指定页的数据与总页数
 */
export function fenYeMingLu(
  mingLu: XiangHuoMingLuTiaoMu[],
  yeMa: number
): { shuJu: XiangHuoMingLuTiaoMu[]; zongYeShu: number } {
  const daoXu = [...mingLu].sort(
    (a, b) => new Date(b.shiJian).getTime() - new Date(a.shiJian).getTime()
  );
  const zongYeShu = Math.max(1, Math.ceil(daoXu.length / XIANG_HUO_MING_LU_MEI_YE));
  const anQuanYeMa = Math.min(Math.max(1, yeMa), zongYeShu);
  const qiShi = (anQuanYeMa - 1) * XIANG_HUO_MING_LU_MEI_YE;
  return {
    shuJu: daoXu.slice(qiShi, qiShi + XIANG_HUO_MING_LU_MEI_YE),
    zongYeShu,
  };
}
