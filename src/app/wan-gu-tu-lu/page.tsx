import type { Metadata } from "next";
import WanGuTuLuClient from "./WanGuTuLuClient";
import GuChongSuoYin from "@/components/GuChongSuoYin";
import { jueDuiUrl } from "@/lib/siteUrl";
import { guChongList } from "@/data/mock";

// 图鉴收录数随数据变动，避免描述写死后过期（原著并无官方蛊虫总数）
const GU_CHONG_SHOU_LU_SHU = guChongList.length;

/**
 * 万蛊图录（公开资料库首页）
 *
 * 与上一版的关键差别：
 *   1. 页面壳改为服务端组件，可以导出 metadata（此前只有客户端 export default，无标题/摘要）；
 *   2. 图录主体不再 `ssr: false`，213 张卡片以真实 `<a href>` 进入首屏 HTML，
 *      搜索引擎与禁用 JS 的访客都能顺着链接走到详情页；
 *   3. 分类索引置顶（标题之后、搜索之前），串起转数 / 流派聚合页。
 */

export const metadata: Metadata = {
  title: `万蛊图录 — 《蛊真人》${GU_CHONG_SHOU_LU_SHU} 只蛊虫图鉴（一转至九转） | 蛊界online`,
  description: `《蛊真人》蛊虫图鉴：收录一转至九转共 ${GU_CHONG_SHOU_LU_SHU} 只蛊虫（游戏精选，非原著全部登场），含凡蛊、仙蛊、流派、类型、食物、合炼路线与持有历史，支持按转数和流派检索。`,
  keywords: [
    "蛊真人",
    "万蛊图录",
    "蛊虫图鉴",
    "蛊虫大全",
    "一转蛊虫",
    "九转仙蛊",
    "合炼路线",
  ],
  alternates: { canonical: "/wan-gu-tu-lu" },
  openGraph: {
    title: `万蛊图录 — 《蛊真人》${GU_CHONG_SHOU_LU_SHU} 只蛊虫图鉴`,
    description: `收录一转至九转共 ${GU_CHONG_SHOU_LU_SHU} 只蛊虫（游戏精选），含凡蛊、仙蛊、流派、类型、食物、合炼路线与持有历史。`,
    url: jueDuiUrl("/wan-gu-tu-lu"),
    type: "website",
  },
};

export default function WanGuTuLuPage() {
  return (
    <>
      <WanGuTuLuClient fenLeiSuoYin={<GuChongSuoYin />} />
    </>
  );
}
