/**
 * 注册入门的势力筛选（纯函数）
 *
 * 五域 → 家族/宗门清单优先取自原著已出现的势力；
 * 原著无明确归属的条目在「出处」中标注为游戏化补全。
 * 不产生任何副作用。
 */

import { shiLiList } from "@/data/mock/shiLiData";
import type { ShiLi } from "@/types";

/** 注册页出身选项 ID */
export type RuMenChuShenId = "sanXiu" | "zhengDao" | "moDao" | "jiaZu";

/** 势力出处标注（未列出的按游戏化补全展示） */
export const SHI_LI_CHU_CHU: Record<string, string> = {
  "tian-ting": "原著·中洲正道核心，元始仙尊所创",
  "ying-zong": "原著·幽魂魔尊所创，五域魔道巨擘",
  "chang-sheng-tian": "原著·北原巨阳仙尊仙窍所化",
  "jiang-meng": "原著·影宗外围，仙僵盘踞五域",

  "shi-li-ling-yuan-zhai": "原著·中洲十大古派之一",
  "shi-li-zhan-xian-zong": "原著·中洲十大古派之一",
  "shi-li-ling-die-gu": "原著·中洲十大古派之一",
  "shi-li-hei-tian-si": "原著·中洲十大古派之一",
  "shi-li-feng-yun-fu": "原著·中洲十大古派之一",
  "shi-li-xian-he-men": "原著·中洲十大古派之一",
  "shi-li-wan-long-wu": "原著·中洲十大古派之一",
  "shi-li-tian-du-lou": "原著·中洲十大古派之一",
  "shi-li-tian-lian-pai": "原著·中洲十大古派之一",
  "shi-li-gu-hun-men": "原著·中洲十大古派之一",
  "shi-li-dian-yu-zong": "游戏化补全·中洲门派",
  "shi-li-zhong-sheng-shu-yuan": "游戏化补全·中洲门派",
  "shi-li-wu-de-men": "游戏化补全·中洲门派",

  "shi-li-gu-yue-yi-zu": "原著·南疆青茅山古月一族",
  "shi-li-bai-jia-zhai": "原著·青茅山三大家族之一",
  "shi-li-xiong-jia-zhai": "原著·青茅山三大家族之一",
  "shi-li-shang-jia": "原著·南疆超级家族，商家城",
  "shi-li-chai-jia": "原著·南疆超级家族，人烟山",
  "shi-li-tie-jia": "原著·南疆超级家族，铁家城",
  "shi-li-wu-jia": "原著·南疆超级家族，武仪山",
  "shi-li-luo-jia": "原著·南疆天蓝山罗家",
  "shi-li-jia-jia": "原著·南疆蟾鸣山贾家",

  "shi-li-huang-jin-jia-zu": "原著·北原黄金家族，巨阳仙尊血脉",
  "shi-li-wang-ting-yi-mai": "原著·北原王庭之争遗脉",

  "shi-li-xi-mo-shang-hui": "游戏化补全·西漠商会联合体",

  "shi-li-long-yu-san-xiu": "原著地名龙鱼海域，势力构成为游戏化补全",
  "shi-li-wan-shou-qun-dao": "游戏化补全·东海岛主割据",
};

/** 取势力出处标注 */
export function getShiLiChuChu(shiLiId: string): string {
  return SHI_LI_CHU_CHU[shiLiId] ?? "游戏化补全·原著未载明";
}

/**
 * 不作为新号注册项的势力：
 * 天庭、长生天为顶级势力；散修联盟由散修出身覆盖；
 * 五德门无原著出处；西漠商会、龙鱼散修非家族/宗门。
 */
const BU_KAI_FANG_SHI_LI = new Set([
  "tian-ting",
  "chang-sheng-tian",
  "san-xiu-lian-meng",
  "shi-li-wu-de-men",
  "shi-li-xi-mo-shang-hui",
  "shi-li-long-yu-san-xiu",
]);

/**
 * 注册可选势力：
 * - 散修：无势力
 * - 正道弟子 / 家族子弟：本域非魔道宗门或家族（家族子弟在本域无家族时可送读宗门）
 * - 魔道传人：影宗、僵盟（跨五域）
 */
export function quKeRuMenShiLi(
  wuYu: string | null,
  chuShen: RuMenChuShenId | null,
): ShiLi[] {
  if (!wuYu || !chuShen || chuShen === "sanXiu") return [];
  return shiLiList.filter((shiLi) => {
    if (BU_KAI_FANG_SHI_LI.has(shiLi.id)) return false;
    const zhenYing = shiLi.jieYuan?.zhenYing;
    if (chuShen === "moDao") {
      const zaiBenYu =
        shiLi.suoZaiQuYu === wuYu || shiLi.suoZaiQuYu === "五域";
      return zaiBenYu && zhenYing === "魔道";
    }
    if (shiLi.suoZaiQuYu !== wuYu) return false;
    if (shiLi.leiXing !== "家族" && shiLi.leiXing !== "宗门") return false;
    return zhenYing !== "魔道";
  });
}

/** 注册入门结算：返回最终写入存档的势力信息 */
export function jieXiRuMenShiLi(
  wuYu: string | null,
  chuShen: RuMenChuShenId | null,
  shiLiId: string | null,
): { ok: boolean; mingCheng: string; shiLiId?: string; cuoWu?: string } {
  if (!wuYu) {
    return { ok: false, mingCheng: "", cuoWu: "请先选择籍贯五域。" };
  }
  if (!chuShen) {
    return { ok: false, mingCheng: "", cuoWu: "请先选择出身。" };
  }
  if (chuShen === "sanXiu") {
    return { ok: true, mingCheng: "散修联盟" };
  }
  const keXuan = quKeRuMenShiLi(wuYu, chuShen);
  const shiLi = keXuan.find((item) => item.id === shiLiId);
  if (!shiLi) {
    return {
      ok: false,
      mingCheng: "",
      cuoWu: keXuan.length === 0
        ? "此域暂无该出身可入的势力，请改选籍贯或出身。"
        : "请选择要加入的家族/宗门。",
    };
  }
  return { ok: true, mingCheng: shiLi.mingCheng, shiLiId: shiLi.id };
}
