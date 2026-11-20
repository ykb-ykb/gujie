import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { quPrisma, shuJuKuJiuXu, ShuJuKuWeiPeiZhiError, cunDangShuRu } from "@/lib/db";
import { duHuiHua } from "@/lib/huiHua";
import {
  BAO_HUANG_TIAN_SHANG_JIA_FEI_LV,
  DAO_JI_SHI_XUAN_XIANG,
} from "@/types";

/**
 * 宝黄天上架（服务端扣上架费）
 * POST /api/auction/shang-jia
 * body: { mingCheng, leiXing, miaoShu, qiPaiJia, huoBiLeiXing, daoJiShi }
 *
 * 上架费 = 起拍价 × 1%（向上取整，不退）；事务内先扣费再建档。
 */
export async function POST(request: Request) {
  if (!shuJuKuJiuXu()) {
    return NextResponse.json(
      { code: "NO_DB", error: "天机未通：数据库尚未配置。" },
      { status: 503 }
    );
  }
  const huiHua = await duHuiHua();
  if (!huiHua) {
    return NextResponse.json({ error: "未接入仙网。" }, { status: 401 });
  }

  let tiWen: unknown;
  try {
    tiWen = await request.json();
  } catch {
    return NextResponse.json({ error: "请求体非合法 JSON。" }, { status: 400 });
  }
  const { mingCheng, leiXing, miaoShu, qiPaiJia, huoBiLeiXing, daoJiShi } =
    (tiWen ?? {}) as Record<string, unknown>;

  if (typeof mingCheng !== "string" || !mingCheng.trim()) {
    return NextResponse.json({ error: "物品名称不得为空。" }, { status: 400 });
  }
  if (
    typeof qiPaiJia !== "number" ||
    !Number.isFinite(qiPaiJia) ||
    !Number.isInteger(qiPaiJia) ||
    qiPaiJia <= 0
  ) {
    return NextResponse.json({ error: "起拍价须为正整数。" }, { status: 400 });
  }
  if (huoBiLeiXing !== "元石" && huoBiLeiXing !== "仙元石") {
    return NextResponse.json({ error: "货币类型不合法。" }, { status: 400 });
  }
  const daoJiShiHeFa = Number.isInteger(daoJiShi)
    ? Math.min(
        Math.max(daoJiShi as number, 3600),
        7 * 24 * 3600
      )
    : 86400;

  try {
    const prisma = quPrisma();
    const jieGuo = await prisma.$transaction(async (tx) => {
      const zhi = huoBiLeiXing === "仙元石" ? "xianYuanShi" : "yuanShi";
      const woHang = await tx.$queryRaw<{ cun_dang: unknown }[]>`
        SELECT "cunDang" AS cun_dang FROM "yong_hu" WHERE "daoHao" = ${huiHua.daoHao} FOR UPDATE`;
      const hang = woHang[0];
      if (!hang) return { ok: false, msg: "仙籍已注销。" };
      const cunDang = hang.cun_dang as Record<string, unknown>;
      const chiYou = Number(cunDang[zhi]) || 0;
      const fei = Math.ceil(qiPaiJia * BAO_HUANG_TIAN_SHANG_JIA_FEI_LV);
      if (chiYou < qiPaiJia + fei) {
        return {
          ok: false,
          msg: `${huoBiLeiXing}不足（需 ${qiPaiJia + fei}：含上架费 ${fei}，不退）。`,
        };
      }
      cunDang[zhi] = chiYou - fei;
      await tx.yongHu.update({
        where: { daoHao: huiHua.daoHao },
        data: { cunDang: cunDangShuRu(cunDang) },
      });

      const id = `bh-${Date.now()}-${randomUUID().slice(0, 6)}`;
      await tx.baoHuangTianShangPin.create({
        data: {
          id,
          mingCheng: mingCheng.trim(),
          leiXing: typeof leiXing === "string" ? leiXing : "仙材",
          qiPaiJia,
          dangQianZuiGaoChuJia: qiPaiJia,
          huoBiLeiXing,
          chuJiaZheDaiHao: "",
          daoJiShi: daoJiShiHeFa,
          miaoShu: typeof miaoShu === "string" ? miaoShu : "",
          laiYuanQuYu: "",
          zhuangTai: "OPEN",
          jieShuShiJian: new Date(Date.now() + daoJiShiHeFa * 1000),
          shangJiaFei: fei,
        },
      });
      return {
        ok: true,
        msg: `上架成功。上架费 ${fei} ${huoBiLeiXing} 已扣（不退）。`,
        xinYuE: Number(cunDang[zhi]),
        paiPinId: id,
      };
    });

    return NextResponse.json(jieGuo, { status: jieGuo.ok ? 200 : 400 });
  } catch (e) {
    if (e instanceof ShuJuKuWeiPeiZhiError) {
      return NextResponse.json({ code: "NO_DB", error: e.message }, { status: 503 });
    }
    console.error("[auction/shang-jia]", e);
    return NextResponse.json({ error: "宝黄天神识紊乱，上架失败。" }, { status: 500 });
  }
}

// DAO_JI_SHI_XUAN_XIANG 仅用于提示档位展示，避免未使用告警
void DAO_JI_SHI_XUAN_XIANG;
