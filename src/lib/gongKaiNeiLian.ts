/**
 * 公开资料页内链工具（仅服务端使用）
 *
 * 规则：只做「同名精确匹配」，查不到就不生成链接，避免把玩家带到错误条目。
 * 不要把本文件引入客户端组件，否则 963 只蛊虫的数据会整包进入浏览器。
 */
import { guChongList } from "@/data/mock/guChongData";
import {
  LIU_PAI_FEN_LEI,
  guChongLuJing,
  liuPaiLuJing,
} from "@/constants/wanGuFenLei";

export interface GuChongLianJie {
  href: string;
  mingCheng: string;
  zhuanShu: number;
  shiXianGu: boolean;
}

/**
 * 按蛊名精确匹配图录详情。
 * yaoQiu 用于限定条件（如「必须是九转仙蛊」），不满足则返回 null。
 */
export function guChongLianJie(
  mingCheng: string,
  yaoQiu?: { zhiXianGu?: boolean; zhuanShu?: number }
): GuChongLianJie | null {
  const gu = guChongList.find((item) => item.mingCheng === mingCheng);
  if (!gu) return null;
  if (yaoQiu?.zhiXianGu && !gu.shiXianGu) return null;
  if (typeof yaoQiu?.zhuanShu === "number" && gu.zhuanShu !== yaoQiu.zhuanShu) {
    return null;
  }
  return {
    href: guChongLuJing(gu.id),
    mingCheng: gu.mingCheng,
    zhuanShu: gu.zhuanShu,
    shiXianGu: gu.shiXianGu,
  };
}

/** 拆分流派字段：图录用「、」，杀招用「+」，两种都要兼容 */
export function chaiFenLiuPai(liuPai: string): string[] {
  return liuPai
    .split(/[+、]/)
    .map((item) => item.trim())
    .filter(Boolean);
}

/** 按流派名精确匹配图录流派分类页；没有分类页则返回 null */
export function liuPaiLianJie(
  mingCheng: string
): { href: string; mingCheng: string } | null {
  const fenLei = LIU_PAI_FEN_LEI.find((item) => item.mingCheng === mingCheng);
  if (!fenLei) return null;
  return { href: liuPaiLuJing(fenLei.slug), mingCheng: fenLei.mingCheng };
}
