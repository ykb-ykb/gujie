/**
 * 公开资料详情页路径
 *
 * 三类图鉴（秘境 / 杀招 / 尊者）的详情地址统一在这里生成，
 * 供列表页、详情页面包屑与 sitemap 共用，避免多处各写一套。
 * 本文件不引入任何数据，可安全用于客户端组件。
 */

/** 天地秘境详情地址 */
export function miJingLuJing(id: string): string {
  return `/tian-di-mi-jing/${id}`;
}

/** 杀招详情地址 */
export function shaZhaoLuJing(id: string): string {
  return `/sha-zhao/${id}`;
}

/** 九转尊者详情地址 */
export function zunZheLuJing(id: string): string {
  return `/zun-zhe-lu/${id}`;
}
