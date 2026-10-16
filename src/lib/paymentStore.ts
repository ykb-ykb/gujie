/**
 * 支付订单与供奉记录的进程内存储
 * 严格遵循《仙网中枢》扩展包四·第三十七章
 *
 * 说明：本模块以进程内存承载订单、供奉记录、广播队列。
 * 生产环境应替换为 PostgreSQL（Prisma）持久化，
 * 对应模型 XiangHuoGongFeng / RealWorldPayment 已在 prisma/schema.prisma 中定义。
 * 此处不引入 @prisma/client，遵循项目「不新增外部依赖」的约束。
 */

import type {
  RealWorldPayment,
  XiangHuoGongFeng,
  TianYiGongGao,
} from "@/types";

/** 订单表：订单号 → 订单 */
const dingDanBiao = new Map<string, RealWorldPayment>();

/** 供奉记录（时间倒序追加） */
const gongFengJiLu: XiangHuoGongFeng[] = [];

/** 全服广播队列 */
const boBaoDuiLie: string[] = [];

/** 天意法旨公告（金额=200 时追加） */
const tianYiGongGaoDuiLie: TianYiGongGao[] = [];

/** 写入订单 */
export function cunChuDingDan(dingDan: RealWorldPayment): void {
  dingDanBiao.set(dingDan.dingDanHao, dingDan);
}

/** 读取订单 */
export function huoQuDingDan(dingDanHao: string): RealWorldPayment | undefined {
  return dingDanBiao.get(dingDanHao);
}

/** 更新订单状态 */
export function gengXinDingDanZhuangTai(
  dingDanHao: string,
  zhuangTai: RealWorldPayment["zhuangTai"],
  zhiFuShiJian?: string
): RealWorldPayment | undefined {
  const dingDan = dingDanBiao.get(dingDanHao);
  if (!dingDan) return undefined;
  const gengXin: RealWorldPayment = {
    ...dingDan,
    zhuangTai,
    zhiFuShiJian: zhiFuShiJian ?? dingDan.zhiFuShiJian,
  };
  dingDanBiao.set(dingDanHao, gengXin);
  return gengXin;
}

/** 追加供奉记录 */
export function tianJiaGongFengJiLu(jiLu: XiangHuoGongFeng): void {
  gongFengJiLu.unshift(jiLu);
}

/** 读取供奉记录 */
export function huoQuGongFengJiLu(): XiangHuoGongFeng[] {
  return [...gongFengJiLu];
}

/** 追加全服广播 */
export function tianJiaBoBao(wenBen: string): void {
  boBaoDuiLie.push(wenBen);
}

/** 读取广播队列 */
export function huoQuBoBao(): string[] {
  return [...boBaoDuiLie];
}

/** 追加天意法旨公告 */
export function tianJiaTianYiGongGao(gongGao: TianYiGongGao): void {
  tianYiGongGaoDuiLie.push(gongGao);
}

/** 读取天意法旨公告 */
export function huoQuTianYiGongGao(): TianYiGongGao[] {
  return [...tianYiGongGaoDuiLie];
}
