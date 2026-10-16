/**
 * 地灵/天灵数据
 * 严格遵循《蛊真人》原著设定（第五十章 50.2）
 * 已录入：白毛地灵、黑毛地灵（琅琊福地，长毛老祖执念）
 * 其余地灵/天灵留占位符，待后续补充
 */

import type { DiLingTianLing } from "@/types";

export const diLingTianLingList: DiLingTianLing[] = [
  {
    id: "bai-mao-di-ling",
    mingCheng: "白毛地灵",
    leiXing: "地灵",
    suoZaiFuDi: "琅琊福地",
    yuanZhuRen: "长毛老祖",
    yuanZhuLiuPai: "炼道",
    zhiNianZhuTi: "传授炼蛊之术",
    zhiNianMiaoShu:
      "长毛老祖的炼道执念所化。有缘者可在此炼蛊三次，借其指点参悟炼道奥妙。",
    keZhiLiuPai: ["炼道", "火道"],
    keZhiQuYu: ["琅琊福地"],
    shenZhi: "中",
    baoDiZhanLi: "六转（福地之内）",
    shiFouRongHeJiuTianSuiPian: false,
    guanLianChuanChengId: "chang-mao-lao-zu",
  },
  {
    id: "hei-mao-di-ling",
    mingCheng: "黑毛地灵",
    leiXing: "地灵",
    suoZaiFuDi: "琅琊福地",
    yuanZhuRen: "长毛老祖",
    yuanZhuLiuPai: "炼道",
    zhiNianZhuTi: "让毛民当家做主，制霸天下",
    zhiNianMiaoShu:
      "长毛老祖的种族执念所化。念念不忘毛民一族翻身，行事偏执，对非毛民多有戒备。",
    keZhiLiuPai: ["炼道", "力道"],
    keZhiQuYu: ["琅琊福地"],
    shenZhi: "中",
    baoDiZhanLi: "六转（福地之内）",
    shiFouRongHeJiuTianSuiPian: false,
    guanLianChuanChengId: "chang-mao-lao-zu",
  },
  // ===== 以下为占位符，原著未明确记载的地灵/天灵待补充 =====
  {
    id: "tian-ling-zhan-wei",
    mingCheng: "天灵（待补充）",
    leiXing: "天灵",
    suoZaiFuDi: "洞天（待补充）",
    yuanZhuRen: "待补充",
    yuanZhuLiuPai: "待补充",
    zhiNianZhuTi: "待补充",
    zhiNianMiaoShu: "占位符：洞天级仙窍主人死后执念所化之天灵，数据待补充。",
    keZhiLiuPai: ["待补充"],
    keZhiQuYu: ["待补充"],
    shenZhi: "痴傻",
    baoDiZhanLi: "待补充",
    shiFouRongHeJiuTianSuiPian: true,
  },
];
