/**
 * 炼蛊反查器引擎
 *
 * 同一份蛊虫图鉴，既可「由蛊查炼法」，也可「由材料查用途」：
 *   1. 目标反查：给定想炼的蛊，列出需要的源蛊与配比；
 *   2. 源蛊反查：给定手上的蛊，列出它能参与哪些已录入配方；
 *   3. 材料反查：给定蛊材/仙材，列出可喂养的蛊虫与用途。
 *
 * 数据只认图鉴里已有的 heLianLuXian 与 materialsList，不做任何推演，
 * 因此配方数量就是「已收录」数量；未收录不代表原著不能炼。
 * 配方出处：有据者在数据文件路线条目写入 chuChu 章节证据；无据者标
 * 「出处待考 · 图鉴已收录配方」，不伪装原著设定。
 */

import { guChongList, materialsList } from "@/data/mock";
import type { CaiLiao, GuChong } from "@/types";

/** 一条去重后的炼蛊路线 */
export interface LianGuLuXian {
  /** 路线稳定 ID：目标 + 类型 + 源蛊多重集，用于记录「已得此方」 */
  id: string;
  /** 目标蛊名 */
  muBiaoMing: string;
  /** 目标蛊虫（图鉴中存在时） */
  muBiao?: GuChong;
  /** 源蛊及数量 */
  yuan: { mingCheng: string; shuLiang: number; gu?: GuChong }[];
  /** 合炼类型：合炼 / 升炼 / 逆炼 / 平炼 / 养炼 / 血炼 */
  leiXing: string;
  /** 风险等级 */
  fengXian: "低" | "中" | "高";
  /** 出处 */
  chuChu: string;
}

/** 按 ID 或名称查找蛊虫 */
export function zhaoGu(mingChengHuoId: string): GuChong | undefined {
  return guChongList.find(
    (gu) => gu.id === mingChengHuoId || gu.mingCheng === mingChengHuoId,
  );
}

/** 全量路线索引（按「目标 + 类型 + 源蛊多重集」去重） */
export const LIAN_GU_LU_XIAN: LianGuLuXian[] = (() => {
  const jieGuo: LianGuLuXian[] = [];
  const yiJian = new Set<string>();

  for (const gu of guChongList) {
    for (const lu of gu.heLianLuXian ?? []) {
      const yuanWen = lu.yuanGuChong ?? [];
      const luJian = `${lu.muBiaoGuChong}|${lu.heLianLeiXing}|${[...yuanWen]
        .sort()
        .join("+")}`;
      if (yiJian.has(luJian)) continue;
      yiJian.add(luJian);

      const jiShu = new Map<string, number>();
      for (const ming of yuanWen) {
        jiShu.set(ming, (jiShu.get(ming) ?? 0) + 1);
      }

      jieGuo.push({
        id: luJian,
        muBiaoMing: lu.muBiaoGuChong,
        muBiao: zhaoGu(lu.muBiaoGuChong),
        yuan: [...jiShu.entries()].map(([mingCheng, shuLiang]) => ({
          mingCheng,
          shuLiang,
          gu: zhaoGu(mingCheng),
        })),
        leiXing: lu.heLianLeiXing,
        fengXian: lu.fengXianDengJi,
        chuChu: lu.chuChu ?? "出处待考 · 图鉴已收录配方",
      });
    }
  }

  return jieGuo;
})();

/** 已收录配方覆盖的蛊虫数（源 + 目标去重） */
export const LU_XIAN_FU_GAI_SHU = (() => {
  const jiHe = new Set<string>();
  for (const lu of LIAN_GU_LU_XIAN) {
    jiHe.add(lu.muBiaoMing);
    for (const yuan of lu.yuan) jiHe.add(yuan.mingCheng);
  }
  return jiHe.size;
})();

/** 按名称/ID 模糊查找蛊虫，名称完全匹配优先 */
export function chaZhaoGu(wenBen: string): GuChong[] {
  const ci = wenBen.trim().toLowerCase();
  if (!ci) return [];
  return guChongList
    .filter(
      (gu) =>
        gu.mingCheng.toLowerCase().includes(ci) ||
        gu.id.toLowerCase().includes(ci),
    )
    .sort((a, b) => guDeFen(b, ci) - guDeFen(a, ci));
}

function guDeFen(gu: GuChong, ci: string): number {
  const ming = gu.mingCheng.toLowerCase();
  if (ming === ci) return 100;
  if (ming.startsWith(ci)) return 80;
  if (ming.includes(ci)) return 60;
  if (gu.id.toLowerCase().includes(ci)) return 40;
  return 0;
}

/** 按名称模糊查找蛊材/仙材 */
export function chaZhaoCaiLiao(wenBen: string): CaiLiao[] {
  const ci = wenBen.trim().toLowerCase();
  if (!ci) return [];
  return materialsList.filter(
    (cai) =>
      cai.name.toLowerCase().includes(ci) ||
      cai.id.toLowerCase().includes(ci),
  );
}

/** 目标反查：这只蛊的炼法 */
export function fanChaMuBiao(guMing: string): LianGuLuXian[] {
  return LIAN_GU_LU_XIAN.filter((lu) => lu.muBiaoMing === guMing);
}

/** 源蛊反查：这只蛊能参与哪些配方 */
export function fanChaYuan(guMing: string): LianGuLuXian[] {
  return LIAN_GU_LU_XIAN.filter((lu) =>
    lu.yuan.some((yuan) => yuan.mingCheng === guMing),
  );
}

/**
 * 核对缺口：按持有蛊虫的名称计数，逐份扣除所需源蛊。
 * 返回仍缺的名称列表；空数组表示蛊材已齐。
 */
export function jiSuanQueShu(
  lu: LianGuLuXian,
  chiYouMing: Map<string, number>,
): string[] {
  const keYong = new Map(chiYouMing);
  const que: string[] = [];

  for (const yuan of lu.yuan) {
    for (let i = 0; i < yuan.shuLiang; i += 1) {
      const sheng = keYong.get(yuan.mingCheng) ?? 0;
      if (sheng > 0) {
        keYong.set(yuan.mingCheng, sheng - 1);
      } else {
        que.push(yuan.mingCheng);
      }
    }
  }

  return que;
}

/** 材料反查：这种材料可喂养哪些蛊虫 */
export function caiLiaoWeiYang(cai: CaiLiao): GuChong[] {
  return guChongList.filter(
    (gu) => cai.guChongId === gu.id || gu.shiWu.includes(cai.name),
  );
}

/** 蛊虫反查：这只蛊可食用的已收录材料 */
export function guShiWuCaiLiao(gu: GuChong): CaiLiao[] {
  return materialsList.filter(
    (cai) => cai.guChongId === gu.id || gu.shiWu.includes(cai.name),
  );
}

/** 统计：已录入配方数 */
export const LU_XIAN_SHU = LIAN_GU_LU_XIAN.length;

/** 按路线 ID 取配方 */
export const LU_XIAN_BY_ID = new Map(
  LIAN_GU_LU_XIAN.map((lu) => [lu.id, lu]),
);

/**
 * 推演炼蛊方的代价。
 * 原著无此机制，属游戏化补全：以目标转数定价，凡蛊耗元石，仙蛊耗仙元石。
 */
export function tuiYanLianGuFangDaiJia(lu: LianGuLuXian): {
  huoBi: "元石" | "仙元石";
  shuLiang: number;
} {
  const zhuanShu = lu.muBiao?.zhuanShu ?? 1;
  if (zhuanShu >= 6) {
    return { huoBi: "仙元石", shuLiang: zhuanShu * 5 };
  }
  return { huoBi: "元石", shuLiang: zhuanShu * zhuanShu * 20 };
}
