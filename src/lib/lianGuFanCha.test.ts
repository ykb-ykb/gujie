import assert from "node:assert/strict";
import test from "node:test";
import { guChongList } from "@/data/mock";
import { LIAN_GU_LU_XIAN, LU_XIAN_BY_ID } from "@/lib/lianGuFanCha";

/** 无据路线的展示层兜底文案 */
const DAI_KAO = "出处待考 · 图鉴已收录配方";
/** 旧版硬编码的伪造原著背书，修复后不应再出现 */
const WEI_ZAO = "蛊虫图鉴 · 原著炼方";

/** 复刻引擎去重键：目标 + 类型 + 源蛊多重集排序，用于源路线↔产物路线对应 */
function luJian(lu: {
  muBiaoGuChong: string;
  heLianLeiXing: string;
  yuanGuChong?: string[];
}): string {
  return `${lu.muBiaoGuChong}|${lu.heLianLeiXing}|${[...(lu.yuanGuChong ?? [])]
    .sort()
    .join("+")}`;
}

test("炼蛊路线出处合规：无一条再显示伪造的「原著炼方」", () => {
  assert.ok(LIAN_GU_LU_XIAN.length > 0, "图鉴应至少收录一条炼蛊路线");
  for (const lu of LIAN_GU_LU_XIAN) {
    assert.notEqual(lu.chuChu, WEI_ZAO, `路线 ${lu.id} 不应显示伪造原著炼方`);
    assert.ok(
      !lu.chuChu.includes("原著炼方"),
      `路线 ${lu.id} 出处文案不应含「原著炼方」`,
    );
    assert.ok(lu.chuChu.trim().length > 0, `路线 ${lu.id} 出处不应为空`);
  }
});

test("炼蛊路线出处契约：数据给 chuChu 就用之，缺省回退待考（旧档/旧数据兼容）", () => {
  let youJu = 0;
  let wuJu = 0;
  for (const gu of guChongList) {
    for (const lu of gu.heLianLuXian ?? []) {
      const chanChu = LU_XIAN_BY_ID.get(luJian(lu));
      assert.ok(chanChu, `源路线应在产物索引中：${luJian(lu)}`);
      if (lu.chuChu && lu.chuChu.trim()) {
        assert.equal(
          chanChu!.chuChu,
          lu.chuChu,
          `有据路线应显示其章节证据：${luJian(lu)}`,
        );
        youJu += 1;
      } else {
        assert.equal(
          chanChu!.chuChu,
          DAI_KAO,
          `无据路线应回退待考：${luJian(lu)}`,
        );
        wuJu += 1;
      }
    }
  }
  // 当前全部路线均未考据，全部应回退待考；将来逐条补 chuChu 时 youJu 会上升。
  // 注：源路线数可能多于产物数，因为引擎按「目标+类型+源蛊多重集」去重（first-wins）。
  assert.ok(wuJu > 0, "至少存在一条待考路线，验证兜底分支生效");
  assert.ok(
    LIAN_GU_LU_XIAN.length > 0 && LIAN_GU_LU_XIAN.length <= youJu + wuJu,
    "产物路线应非空且不超过源路线数（去重）",
  );
});

test("不拿蛊虫条目的 yuanZhuChuChu（首现章节）为配方背书", () => {
  // 找一只有合炼路线且自身带首现章节的蛊，确认其路线出处 ≠ 该蛊首现章节
  let fuGai = false;
  for (const gu of guChongList) {
    if ((gu.heLianLuXian ?? []).length > 0 && gu.yuanZhuChuChu) {
      for (const lu of gu.heLianLuXian) {
        const chanChu = LU_XIAN_BY_ID.get(luJian(lu));
        assert.notEqual(
          chanChu?.chuChu,
          gu.yuanZhuChuChu,
          `蛊 ${gu.mingCheng} 的首现章节不应被当作配方出处`,
        );
      }
      fuGai = true;
      break;
    }
  }
  assert.ok(fuGai, "数据中应存在同时带合炼路线与首现章节的蛊，以覆盖本辨析");
});
