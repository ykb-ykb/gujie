import { test } from "node:test";
import assert from "node:assert/strict";
import { LIU_PAI_GUAN_JIAN_CI, LIU_PAI_JIAN_YI } from "./diLingAI";

test("流派建议库覆盖全部流派关键词，无缺漏无空文案", () => {
  const queShi = LIU_PAI_GUAN_JIAN_CI.filter((k) => !LIU_PAI_JIAN_YI[k]);
  assert.deepEqual(queShi, [], `缺建议文案的流派: ${queShi.join("、")}`);
  for (const [k, v] of Object.entries(LIU_PAI_JIAN_YI)) {
    assert.ok(v.trim().length > 0, `${k} 建议文案为空`);
  }
});
