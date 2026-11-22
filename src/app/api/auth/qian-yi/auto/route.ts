import { NextResponse } from "next/server";
import {
  quPrisma,
  shuJuKuJiuXu,
  ShuJuKuWeiPeiZhiError,
  cunDangShuRu,
} from "@/lib/db";
import { haXiMiYao } from "@/lib/miMa";
import { sheZhiHuiHua } from "@/lib/huiHua";
import { jieXiGuanLiYuan } from "@/lib/guanLiYuan";
import { jiLuHuoYue } from "@/lib/huoYue";

/**
 * 本机离线账号自动上云
 * POST /api/auth/qian-yi/auto
 * body: { daoHao, miYao, cunDang, gongXun?, qianYiId? }
 *
 * 只在登录时「云端明确无此道号」的分支被调用：
 * - 只 INSERT 新行，绝不覆盖云端既有账号；
 * - 同名冲突一律 409，且不返回云端存档；
 * - qianYiId 幂等，重复提交同一份本机存档不会重复建号。
 */

const DAO_HAO_ZUI_CHANG = 32;
const MI_YAO_ZUI_DUAN = 6;
const QIAN_YI_ID_ZUI_CHANG = 64;

const LAI_YUAN_BEN_DI_QIAN_YI = "BEN_DI_QIAN_YI";

type Prisma = ReturnType<typeof quPrisma>;

interface CunZaiYongHu {
  daoHao: string;
  cunDang: unknown;
  gongXun: unknown;
  banBen: number;
  zuiHouHuoYue: Date | null;
}

/** 写会话、记活跃、解析天意身份，返回与登录接口一致的结构 */
async function fanHuiChengGong(
  prisma: Prisma,
  yongHu: CunZaiYongHu,
  msg: string
) {
  await sheZhiHuiHua(yongHu.daoHao);
  await jiLuHuoYue(prisma, yongHu);
  const shenFen = await jieXiGuanLiYuan(yongHu.daoHao);

  return NextResponse.json({
    ok: true,
    daoHao: yongHu.daoHao,
    cunDang: yongHu.cunDang,
    gongXun: yongHu.gongXun,
    banBen: yongHu.banBen,
    shiGuanLiYuan: shenFen.shiGuanLiYuan,
    quanXian: shenFen.quanXian,
    msg,
  });
}

function chongTu() {
  return NextResponse.json(
    { code: "DAO_HAO_CONFLICT", error: "此道号在云端已被占用。" },
    { status: 409 }
  );
}

export async function POST(request: Request) {
  if (!shuJuKuJiuXu()) {
    return NextResponse.json(
      { code: "NO_DB", error: "天机未通：数据库尚未配置。" },
      { status: 503 }
    );
  }

  let tiWen: unknown;
  try {
    tiWen = await request.json();
  } catch {
    return NextResponse.json({ error: "请求体非合法 JSON。" }, { status: 400 });
  }

  const { daoHao, miYao, cunDang, gongXun, qianYiId } = (tiWen ?? {}) as {
    daoHao?: unknown;
    miYao?: unknown;
    cunDang?: unknown;
    gongXun?: unknown;
    qianYiId?: unknown;
  };

  if (typeof daoHao !== "string" || !daoHao.trim()) {
    return NextResponse.json({ error: "请提供本机道号。" }, { status: 400 });
  }
  const ming = daoHao.trim();
  if (ming.length > DAO_HAO_ZUI_CHANG) {
    return NextResponse.json(
      { error: `道号长度不可超过 ${DAO_HAO_ZUI_CHANG} 字。` },
      { status: 400 }
    );
  }
  if (typeof miYao !== "string" || miYao.length < MI_YAO_ZUI_DUAN) {
    return NextResponse.json(
      { error: `仙元密钥至少 ${MI_YAO_ZUI_DUAN} 位。` },
      { status: 400 }
    );
  }
  if (!cunDang || typeof cunDang !== "object" || Array.isArray(cunDang)) {
    return NextResponse.json({ error: "本机存档格式不正确。" }, { status: 400 });
  }

  let qianYiBiao = "";
  if (qianYiId !== undefined && qianYiId !== null) {
    if (typeof qianYiId !== "string") {
      return NextResponse.json({ error: "迁移标识格式不正确。" }, { status: 400 });
    }
    qianYiBiao = qianYiId.trim();
    if (qianYiBiao.length > QIAN_YI_ID_ZUI_CHANG) {
      return NextResponse.json({ error: "迁移标识过长。" }, { status: 400 });
    }
  }

  try {
    const prisma = quPrisma();

    // 1. 云端已有同名道号
    const yiYou = await prisma.yongHu.findUnique({ where: { daoHao: ming } });
    if (yiYou) {
      const keMiDeng =
        !!qianYiBiao &&
        yiYou.qianYiId === qianYiBiao &&
        yiYou.laiYuan === LAI_YUAN_BEN_DI_QIAN_YI;
      if (!keMiDeng) return chongTu();
      // 同一份本机存档重复提交：幂等成功，不覆盖 cunDang
      return fanHuiChengGong(prisma, yiYou, "本机旧档已上云");
    }

    // 2. qianYiId 已被别的行占用
    if (qianYiBiao) {
      const zhanYong = await prisma.yongHu.findFirst({
        where: { qianYiId: qianYiBiao },
      });
      if (zhanYong) return chongTu();
    }

    // 3. 新建：cunDang 原样存，不补字段不重建
    const gongXunShuJu =
      gongXun && typeof gongXun === "object" && !Array.isArray(gongXun)
        ? (gongXun as Record<string, unknown>)
        : { zhi: 0, dengJi: "新晋" };

    const xinYongHu = await prisma.yongHu.create({
      data: {
        daoHao: ming,
        miYaoHash: haXiMiYao(miYao),
        cunDang: cunDangShuRu(cunDang as Record<string, unknown>),
        gongXun: cunDangShuRu(gongXunShuJu),
        banBen: 0,
        laiYuan: LAI_YUAN_BEN_DI_QIAN_YI,
        qianYiShiJian: new Date(),
        ...(qianYiBiao ? { qianYiId: qianYiBiao } : {}),
      },
    });

    return fanHuiChengGong(prisma, xinYongHu, "本机旧档已自动上云");
  } catch (e) {
    if (e instanceof ShuJuKuWeiPeiZhiError) {
      return NextResponse.json({ code: "NO_DB", error: e.message }, { status: 503 });
    }
    // 并发同名 / 并发同 qianYiId：唯一约束裁决，先到先得，后者按冲突处理
    if ((e as { code?: string })?.code === "P2002") {
      return chongTu();
    }
    console.error("[auth/qian-yi/auto]", e);
    return NextResponse.json({ error: "仙网紊乱，上云失败。" }, { status: 500 });
  }
}
