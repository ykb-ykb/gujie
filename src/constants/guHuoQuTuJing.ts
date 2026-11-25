import type { GuChong } from "@/types";

/**
 * 蛊虫获取途径（原著向推演）
 *
 * 原著依据：
 * - 野生蛊虫生于特定地貌，以对应食物诱捕；
 * - 家族、宗门蛊堂按功勋配发凡蛊；
 * - 凡俗坊市、商队货摊可购得凡蛊，宝黄天需六转以上；
 * - 蛊师依蛊方以蛊材炼蛊，凡蛊可升炼为仙蛊；
 * - 仙蛊主途为合炼升炼，另有上古遗藏、秘境争夺、杀伐夺蛊；
 * - 赌石坊切紫金化石，石中偶藏蛊虫（原著第四十章）。
 *
 * 未逐只标注的蛊虫，按流派生境与转数推演，不虚构专属出处。
 */

/** 推演说明（展示于图鉴） */
export const GU_HUO_QU_TUI_YAN_SHUO_MING =
  "依原著蛊虫生境与修行体系推演，非逐条原文。";

/** 流派生境映射：按流派关键字匹配 */
const LIU_PAI_SHENG_JING: ReadonlyArray<{ jianCi: string; shengJing: string }> = [
  { jianCi: "炎", shengJing: "火山地脉与炎晶矿脉" },
  { jianCi: "火", shengJing: "火山地脉与炎晶矿脉" },
  { jianCi: "冰", shengJing: "极寒冰原与万年冰窟" },
  { jianCi: "雪", shengJing: "极寒冰原与风雪山口" },
  { jianCi: "水", shengJing: "江河湖海与水脉深处" },
  { jianCi: "雷", shengJing: "雷泽高地与雷雨云层" },
  { jianCi: "风", shengJing: "风口峡谷与高空罡风带" },
  { jianCi: "木", shengJing: "密林古木与灵植药圃" },
  { jianCi: "草", shengJing: "草原深处与灵植药圃" },
  { jianCi: "花", shengJing: "花海灵圃与百花谷地" },
  { jianCi: "金", shengJing: "金铁矿脉与兵冢旧址" },
  { jianCi: "刀", shengJing: "古战场兵冢与刀气纵横之地" },
  { jianCi: "剑", shengJing: "古战场兵冢与剑冢深处" },
  { jianCi: "土", shengJing: "山腹石脉与厚土深层" },
  { jianCi: "石", shengJing: "山腹石脉与化石岩层" },
  { jianCi: "月", shengJing: "月华浓聚之地与夜岭" },
  { jianCi: "光", shengJing: "日照长明之地与光晶矿脉" },
  { jianCi: "暗", shengJing: "幽暗地窟与阴影秘境" },
  { jianCi: "影", shengJing: "幽暗地窟与阴影秘境" },
  { jianCi: "魂", shengJing: "阴煞之地与魂火幽谷" },
  { jianCi: "血", shengJing: "血池战场与阴煞古地" },
  { jianCi: "毒", shengJing: "毒瘴沼泽与腐骨洼地" },
  { jianCi: "骨", shengJing: "古战场骸骨堆与万骨窟" },
  { jianCi: "力", shengJing: "荒原古战场与巨兽巢穴" },
  { jianCi: "智", shengJing: "人族城邦与书院藏经阁" },
  { jianCi: "信", shengJing: "人族城邦与传讯驿路" },
  { jianCi: "律", shengJing: "人族城邦与官府刑狱" },
  { jianCi: "运", shengJing: "气运汇聚之地与天机裂隙" },
  { jianCi: "空间", shengJing: "界壁裂隙与洞天夹层" },
  { jianCi: "宙", shengJing: "时光裂隙与宙道秘境" },
  { jianCi: "食", shengJing: "酒肆糟坊与庖厨之地" },
];

const MO_REN_SHENG_JING = "荒僻山野与古战场遗迹";

/** 按流派取生境；支持“月道、冰道”这类多流派写法 */
function quShengJing(gu: GuChong): string {
  const liuPaiList = gu.liuPai.split("、");
  for (const liuPai of liuPaiList) {
    const mingZhong = LIU_PAI_SHENG_JING.find((item) => liuPai.includes(item.jianCi));
    if (mingZhong) return mingZhong.shengJing;
  }
  return MO_REN_SHENG_JING;
}

/**
 * 取一只蛊虫的获取途径
 * 优先使用数据中的显式标注，缺省则按凡蛊/仙蛊与流派生境推演。
 */
export function quGuChongHuoQuTuJing(gu: GuChong): string[] {
  if (gu.huoQuTuJing && gu.huoQuTuJing.length > 0) {
    return gu.huoQuTuJing;
  }

  // 原著未明示食性时无从据实推演，留空而不臆造
  if (!gu.shiWu) return [];

  const shengJing = quShengJing(gu);

  if (!gu.shiXianGu) {
    const luXian = [
      `野捕：${shengJing}偶有野生${gu.mingCheng}出没，以${gu.shiWu}诱之可捕。`,
      "家族宗门：族中蛊堂、宗门赏功时按例配发凡蛊。",
      "坊市购得：凡俗坊市、商队货摊常见；宝黄天亦有挂售，需六转以上方可入。",
      gu.heLianLuXian.length > 0
        ? "合炼所得：依已知蛊方，以蛊材合炼而成。"
        : "炼蛊所得：蛊师依蛊方，以蛊材炼成。",
      "赌石坊：切紫金化石，石中偶藏蛊虫，全凭眼力与天意。",
    ];
    return luXian;
  }

  const luXian = [
    "仙蛊方合炼：以同源凡蛊升炼，或以仙材合炼而成。",
    "上古遗藏：前代蛊仙洞府、福地深处偶有遗存。",
    "秘境争夺：秘境现世时仙蛊出世，群仙争夺。",
    "杀伐夺蛊：自其他蛊仙手中夺取，仙蛊唯一，得之即绝他人之路。",
  ];
  return luXian;
}
