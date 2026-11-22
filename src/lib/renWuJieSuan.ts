import type {
  FaBuRenWu as FaBuRenWuHang,
  PrismaClient,
} from "../../generated/prisma/client";
import type { HuoBiLeiXing } from "@/types";
import { cunDangShuRu, quPrisma } from "@/lib/db";

/**
 * 天道敕令结算服务（游戏化工程补全）。
 *
 * 任务行与接令人存档行均在事务内加锁；存档付款、版本递增和任务完成
 * 必须一起提交，任一步失败都抛错回滚，不允许部分付款。
 */

type Tx = Parameters<Parameters<PrismaClient["$transaction"]>[0]>[0];
type JieSuanYuanYin = "que-ren" | "zi-dong";

export interface RenWuBaoChou {
  shuLiang: number;
  huoBiLeiXing: HuoBiLeiXing;
}

export class RenWuJieSuanError extends Error {
  constructor(
    message: string,
    public readonly httpStatus: 404 | 409 = 409
  ) {
    super(message);
    this.name = "RenWuJieSuanError";
  }
}

/** 优先读取结构化报酬；旧任务缺字段时回退解析「数量块货币」文本。 */
export function jiSuanBaoChou(
  renWu: Pick<
    FaBuRenWuHang,
    "baoChou" | "baoChouShuLiang" | "huoBiLeiXing"
  >
): RenWuBaoChou | null {
  const { baoChouShuLiang, huoBiLeiXing } = renWu;
  if (baoChouShuLiang != null && huoBiLeiXing != null) {
    if (
      !Number.isSafeInteger(baoChouShuLiang) ||
      baoChouShuLiang <= 0 ||
      (huoBiLeiXing !== "元石" && huoBiLeiXing !== "仙元石")
    ) {
      return null;
    }
    return { shuLiang: baoChouShuLiang, huoBiLeiXing };
  }

  const piPei = renWu.baoChou.match(/(\d+)块(元石|仙元石)/);
  if (!piPei) return null;
  const shuLiang = Number(piPei[1]);
  if (!Number.isSafeInteger(shuLiang) || shuLiang <= 0) return null;
  return {
    shuLiang,
    huoBiLeiXing: piPei[2] as HuoBiLeiXing,
  };
}

/**
 * 在调用方事务中结算一条待审核敕令。
 * que-ren 为发布者手动确认；zi-dong 还会在行锁内复验七天截止时间的。
 */
export async function jieSuan(
  tx: Tx,
  renWuId: string,
  yuanYin: JieSuanYuanYin
): Promise<{
  renWu: FaBuRenWuHang;
  jieQuZhe: string;
  baoChou: RenWuBaoChou;
}> {
  // 锁任务行并重读，串行化手动确认、驳回与自动结算。
  const renWuHang = await tx.$queryRaw<
    {
      zhuangTai: string;
      dangQianJieQuZhe: string | null;
      baoChou: string;
      baoChouShuLiang: number | null;
      huoBiLeiXing: string | null;
      shenHeJieZhi: Date | null;
    }[]
  >`
    SELECT
      "zhuangTai",
      "dangQianJieQuZhe",
      "baoChou",
      "baoChouShuLiang",
      "huoBiLeiXing",
      "shenHeJieZhi"
    FROM "fa_bu_ren_wu"
    WHERE "id" = ${renWuId}
    FOR UPDATE`;

  const renWu = renWuHang[0];
  if (!renWu) {
    throw new RenWuJieSuanError("敕令不存在或已被撤销。", 404);
  }
  if (renWu.zhuangTai !== "待审核") {
    throw new RenWuJieSuanError("敕令不在待审核状态，无法结算。");
  }
  const jieQuZhe = renWu.dangQianJieQuZhe;
  if (!jieQuZhe) {
    throw new RenWuJieSuanError("敕令缺少当前接令人，无法结算。");
  }

  const xianZai = new Date();
  if (
    yuanYin === "zi-dong" &&
    (!renWu.shenHeJieZhi || renWu.shenHeJieZhi.getTime() > xianZai.getTime())
  ) {
    throw new RenWuJieSuanError("敕令尚未到自动结算期限。");
  }

  const baoChou = jiSuanBaoChou(renWu);
  if (!baoChou) {
    throw new RenWuJieSuanError("报酬不是可结算的货币，无法结算。");
  }

  // 锁接令人存档行；用户不存在或存档异常都必须回滚。
  const yongHuHang = await tx.$queryRaw<{ cunDang: unknown }[]>`
    SELECT "cunDang"
    FROM "yong_hu"
    WHERE "daoHao" = ${jieQuZhe}
    FOR UPDATE`;
  const yongHu = yongHuHang[0];
  if (!yongHu) {
    throw new RenWuJieSuanError("接令人仙籍已注销，报酬无法发放。");
  }
  if (
    !yongHu.cunDang ||
    typeof yongHu.cunDang !== "object" ||
    Array.isArray(yongHu.cunDang)
  ) {
    throw new RenWuJieSuanError("接令人存档缺失，报酬无法发放。");
  }

  const cunDang = yongHu.cunDang as Record<string, unknown>;
  const huoBiZiDuan =
    baoChou.huoBiLeiXing === "仙元石" ? "xianYuanShi" : "yuanShi";
  const yuanZhi = cunDang[huoBiZiDuan];
  const dangQian =
    yuanZhi == null ? 0 : Number(yuanZhi);
  const xinYuE = dangQian + baoChou.shuLiang;
  if (!Number.isSafeInteger(dangQian) || !Number.isSafeInteger(xinYuE)) {
    throw new RenWuJieSuanError("接令人货币存档异常，报酬无法发放。");
  }

  cunDang[huoBiZiDuan] = xinYuE;
  await tx.yongHu.update({
    where: { daoHao: jieQuZhe },
    data: {
      cunDang: cunDangShuRu(cunDang),
      banBen: { increment: 1 },
    },
  });

  const wanChengRenWu = await tx.faBuRenWu.update({
    where: { id: renWuId },
    data: {
      zhuangTai: "已完成",
      wanChengShiJian: xianZai,
      baoChouTuoGuan: false,
    },
  });

  return { renWu: wanChengRenWu, jieQuZhe, baoChou };
}

/** 扫描已逾期任务；每条独立事务，单条失败只记录日志，不阻塞其他任务。 */
export async function ziDongJieSuanGuoQi(): Promise<number> {
  const prisma = quPrisma();
  const guoQi = await prisma.faBuRenWu.findMany({
    where: {
      zhuangTai: "待审核",
      shenHeJieZhi: { lte: new Date() },
    },
    select: { id: true },
    orderBy: { shenHeJieZhi: "asc" },
  });

  let jieSuanShu = 0;
  for (const renWu of guoQi) {
    try {
      await prisma.$transaction((tx) =>
        jieSuan(tx, renWu.id, "zi-dong")
      );
      jieSuanShu += 1;
    } catch (e) {
      console.error("[renWuJieSuan] 自动结算失败", renWu.id, e);
    }
  }
  return jieSuanShu;
}
