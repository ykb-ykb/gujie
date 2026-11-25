import type { MetadataRoute } from "next";
import { guChongList } from "@/data/mock/guChongData";
import { shaZhaoList, tianDiMiJingList, zunZheList } from "@/data/mock";
import { zhangJieAnXu } from "@/data/mock/yuanZhuZhangJieData";
import {
  LIU_PAI_FEN_LEI,
  ZHUAN_SHU_FEN_LEI,
  guChongLuJing,
  liuPaiLuJing,
  zhuanShuLuJing,
} from "@/constants/wanGuFenLei";
import { jueDuiUrl } from "@/lib/siteUrl";
import {
  miJingLuJing,
  shaZhaoLuJing,
  zunZheLuJing,
} from "@/constants/gongKaiLuJing";

/**
 * 全站 sitemap
 *
 * 只收录「未登录也能看」的公开资料页。游戏内页（仙籍、宝黄天、论道等）
 * 需要登录，收录进去只会让爬虫反复撞登录墙，故不列入。
 *
 * lastModified 用固定日期，避免每次请求都宣称「刚更新」而失去参考价值；
 * 内容有实质增补时手动更新这个日期。
 */
const NEI_RONG_GENG_XIN = new Date("2026-11-25T00:00:00+08:00");

export default function sitemap(): MetadataRoute.Sitemap {
  const gengXin = NEI_RONG_GENG_XIN;

  const zhuYe: MetadataRoute.Sitemap = [
    {
      url: jueDuiUrl("/"),
      lastModified: gengXin,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: jueDuiUrl("/register"),
      lastModified: gengXin,
      changeFrequency: "monthly",
      priority: 0.3,
    },
  ];

  const tuLu: MetadataRoute.Sitemap = [
    {
      url: jueDuiUrl("/wan-gu-tu-lu"),
      lastModified: gengXin,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: jueDuiUrl("/wan-gu-tu-lu/fen-lei"),
      lastModified: gengXin,
      changeFrequency: "weekly",
      priority: 0.8,
    },
  ];

  const zhuanShuFenLei: MetadataRoute.Sitemap = ZHUAN_SHU_FEN_LEI.map(
    (fenLei) => ({
      url: jueDuiUrl(zhuanShuLuJing(fenLei.zhuanShu)),
      lastModified: gengXin,
      changeFrequency: "weekly",
      priority: 0.7,
    })
  );

  const liuPaiFenLei: MetadataRoute.Sitemap = LIU_PAI_FEN_LEI.map((fenLei) => ({
    url: jueDuiUrl(liuPaiLuJing(fenLei.slug)),
    lastModified: gengXin,
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  const guChongXiangQing: MetadataRoute.Sitemap = guChongList.map((gu) => ({
    url: jueDuiUrl(guChongLuJing(gu.id)),
    lastModified: gengXin,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  const zhangJieZhi: MetadataRoute.Sitemap = [
    {
      url: jueDuiUrl("/yuan-zhu-zhang-jie"),
      lastModified: gengXin,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: jueDuiUrl("/yuan-zhu-zhang-jie/tan-suo"),
      lastModified: gengXin,
      changeFrequency: "weekly" as const,
      priority: 0.75,
    },
    ...zhangJieAnXu.map((z) => ({
      url: jueDuiUrl(`/yuan-zhu-zhang-jie/${z.id}`),
      lastModified: gengXin,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ];

  const sanDianXiangQing: MetadataRoute.Sitemap = [
    ...tianDiMiJingList.map((miJing) => ({
      url: jueDuiUrl(miJingLuJing(miJing.id)),
      lastModified: gengXin,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    ...shaZhaoList.map((shaZhao) => ({
      url: jueDuiUrl(shaZhaoLuJing(shaZhao.id)),
      lastModified: gengXin,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    ...zunZheList.map((zunZhe) => ({
      url: jueDuiUrl(zunZheLuJing(zunZhe.id)),
      lastModified: gengXin,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ];

  const qiTaZiLiao: MetadataRoute.Sitemap = [
    "/lian-gu-pu",
    "/tian-di-mi-jing",
    "/sha-zhao",
    "/zun-zhe-lu",
    "/wu-yu",
    "/shi-li",
    "/guan-yu",
  ].map((luJing) => ({
    url: jueDuiUrl(luJing),
    lastModified: gengXin,
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));

  return [
    ...zhuYe,
    ...tuLu,
    ...zhuanShuFenLei,
    ...liuPaiFenLei,
    ...guChongXiangQing,
    ...zhangJieZhi,
    ...sanDianXiangQing,
    ...qiTaZiLiao,
  ];
}
