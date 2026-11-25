/**
 * 万蛊图录分类索引
 *
 * 图录是本站的公开资料库，必须有一套稳定的分类网址供搜索引擎抓取。
 * 这里把「转数」与「流派」统一成可静态生成的分类，并提供路径工具，
 * 供图录页、详情页、分类页与 sitemap 共用，避免三处各写一套。
 */
import { guChongList } from "@/data/mock/guChongData";
import type { GuChong } from "@/types";

/** 中文转数，索引与文案共用 */
export const ZHUAN_SHU_WEN_ZI = [
  "",
  "一",
  "二",
  "三",
  "四",
  "五",
  "六",
  "七",
  "八",
  "九",
  "十",
] as const;

export interface ZhuanShuFenLei {
  zhuanShu: number;
  wenZi: string;
  shuLiang: number;
}

export interface LiuPaiFenLei {
  mingCheng: string;
  slug: string;
  shuLiang: number;
}

/**
 * 流派 slug 对照表
 *
 * 用拼音而不是中文，是为了让 URL 可读、可复制、跨编码稳定。
 * 新增流派时在这里补一行；漏补时会退回中文编码，页面仍可访问。
 */
const LIU_PAI_SLUG: Record<string, string> = {
  月道: "yue-dao",
  光道: "guang-dao",
  食道: "shi-dao",
  力道: "li-dao",
  水道: "shui-dao",
  木道: "mu-dao",
  变化道: "bian-hua-dao",
  智道: "zhi-dao",
  人道: "ren-dao",
  毒道: "du-dao",
  骨道: "gu-dao",
  奴道: "nu-dao",
  暗道: "an-dao",
  宙道: "zhou-dao",
  土道: "tu-dao",
  信道: "xin-dao",
  魂道: "hun-dao",
  冰道: "bing-dao",
  血道: "xue-dao",
  气道: "qi-dao",
  音道: "yin-dao",
  雷道: "lei-dao",
  金道: "jin-dao",
  剑道: "jian-dao",
  刀道: "dao-dao",
  律道: "lv-dao",
  冰雪道: "bing-xue-dao",
  炎道: "yan-dao",
  阴阳道: "yin-yang-dao",
  宇道: "yu-dao",
  运道: "yun-dao",
  梦道: "meng-dao",
  鬼道: "gui-dao",
  云道: "yun-dao-2",
  悔道: "hui-dao",
  星道: "xing-dao",
  命运道: "ming-yun-dao",
  炼道: "lian-dao",
  天道: "tian-dao",
};

/** 取转数文案；0 表示原著未明示、待考 */
export function zhuanShuWenZi(zhuanShu: number): string {
  if (zhuanShu === 0) return "未考";
  return ZHUAN_SHU_WEN_ZI[zhuanShu] ?? String(zhuanShu);
}

/** 九转分类；只列出图录中确实有蛊虫且有明确转数的分类（0 转待考不建分类页） */
export const ZHUAN_SHU_FEN_LEI: ZhuanShuFenLei[] = Array.from(
  new Set(guChongList.map((gu) => gu.zhuanShu))
)
  .filter((zhuanShu) => zhuanShu > 0)
  .sort((a, b) => a - b)
  .map((zhuanShu) => ({
    zhuanShu,
    wenZi: zhuanShuWenZi(zhuanShu),
    shuLiang: guChongList.filter((gu) => gu.zhuanShu === zhuanShu).length,
  }));

/** 全部分类：把「月道、冰道」这类多流派拆开统计 */
export const LIU_PAI_FEN_LEI: LiuPaiFenLei[] = Array.from(
  new Set(guChongList.flatMap((gu) => gu.liuPai.split("、").filter(Boolean)))
)
  .map((mingCheng) => ({
    mingCheng,
    slug: LIU_PAI_SLUG[mingCheng] ?? encodeURIComponent(mingCheng),
    shuLiang: guChongList.filter((gu) =>
      gu.liuPai.split("、").includes(mingCheng)
    ).length,
  }))
  .sort((a, b) => b.shuLiang - a.shuLiang || a.mingCheng.localeCompare(b.mingCheng));

/** 图录详情地址 */
export function guChongLuJing(guChongId: string): string {
  return `/wan-gu-tu-lu/${guChongId}`;
}

/** 转数分类地址 */
export function zhuanShuLuJing(zhuanShu: number | string): string {
  return `/wan-gu-tu-lu/zhuan-shu/${zhuanShu}`;
}

/** 流派分类地址 */
export function liuPaiLuJing(slug: string): string {
  return `/wan-gu-tu-lu/liu-pai/${slug}`;
}

/** 按转数取蛊虫 */
export function quGuChongByZhuanShu(zhuanShu: number): GuChong[] {
  return guChongList.filter((gu) => gu.zhuanShu === zhuanShu);
}

/** 按流派取蛊虫 */
export function quGuChongByLiuPai(mingCheng: string): GuChong[] {
  return guChongList.filter((gu) => gu.liuPai.split("、").includes(mingCheng));
}

/** 由 URL 里的转数文本取分类；非法或没有蛊虫时返回 null */
export function quZhuanShuFenLei(zhi: string): ZhuanShuFenLei | null {
  const zhuanShu = Number(zhi);
  if (!Number.isInteger(zhuanShu)) return null;
  return ZHUAN_SHU_FEN_LEI.find((fenLei) => fenLei.zhuanShu === zhuanShu) ?? null;
}

/** 由 URL 里的 slug 取流派分类 */
export function quLiuPaiFenLei(slug: string): LiuPaiFenLei | null {
  return LIU_PAI_FEN_LEI.find((fenLei) => fenLei.slug === slug) ?? null;
}

/** 取一只蛊的第一个流派，用于分类归属与内链 */
export function shouGeLiuPai(gu: GuChong): string {
  return gu.liuPai.split("、")[0] ?? gu.liuPai;
}

/** 取一只蛊第一个流派对应的分类地址 */
export function guDeLiuPaiLuJing(gu: GuChong): string | null {
  const mingCheng = shouGeLiuPai(gu);
  const fenLei = LIU_PAI_FEN_LEI.find((item) => item.mingCheng === mingCheng);
  return fenLei ? liuPaiLuJing(fenLei.slug) : null;
}
