import { NextResponse } from "next/server";
import { quPrisma, shuJuKuJiuXu } from "@/lib/db";
import { duHuiHua } from "@/lib/huiHua";

/**
 * 天意（管理员）身份解析与接口守卫。
 *
 * 身份来源以 `tian_yi` 表为准：
 * - 表中已有该道号 → 管理员，权限取 `tianYiQuanXian`
 * - 表中没有、但道号等于配置的天意道号 → 首次自动登记（线上不便手工执行 SQL，
 *   由代码在登录时补登记，保证管理员身份可自愈）
 *
 * 权限清单按原著「天意只读、可降下天意」的定位收敛为只读统计与公告发布。
 */

/** 天意道号，可用环境变量覆盖；默认「天意」 */
export const TIAN_YI_DAO_HAO = (process.env.TIAN_YI_DAO_HAO || "天意").trim();

/** 天意权限（只读 + 公告） */
export const TIAN_YI_QUAN_XIAN: string[] = ["查看统计", "查看供奉记录", "发布公告"];

export interface GuanLiYuanShenFen {
  shiGuanLiYuan: boolean;
  quanXian: string[];
}

/** 解析天意身份；任何异常都按「非管理员」处理（失败即拒绝） */
export async function jieXiGuanLiYuan(daoHao: string): Promise<GuanLiYuanShenFen> {
  const biaoShi = (daoHao || "").trim();
  if (!biaoShi) return { shiGuanLiYuan: false, quanXian: [] };

  try {
    const prisma = quPrisma();
    let jiLu = await prisma.tianYi.findUnique({ where: { tianYiId: biaoShi } });

    if (!jiLu && biaoShi === TIAN_YI_DAO_HAO) {
      jiLu = await prisma.tianYi.upsert({
        where: { tianYiId: biaoShi },
        create: {
          id: `tian-yi-${biaoShi}`,
          tianYiId: biaoShi,
          mingCheng: biaoShi,
          zhangHaoLeiXing: "TIAN_YI",
          tianYiQuanXian: TIAN_YI_QUAN_XIAN,
          zhiDu: true,
        },
        update: {},
      });
    }

    if (!jiLu) return { shiGuanLiYuan: false, quanXian: [] };
    return {
      shiGuanLiYuan: true,
      quanXian: Array.isArray(jiLu.tianYiQuanXian) ? jiLu.tianYiQuanXian : [],
    };
  } catch (e) {
    console.error("[guanLiYuan] 解析天意身份失败", e);
    return { shiGuanLiYuan: false, quanXian: [] };
  }
}

type ShouWeiJieGuo =
  | { ok: true; daoHao: string; quanXian: string[] }
  | { ok: false; xiangYing: NextResponse };

/**
 * 管理员接口守卫：未配库 503、未登录 401、非管理员 403。
 * 所有天意接口必须调用它做服务端鉴权，不能只靠前端隐藏入口。
 */
export async function jiaoYanGuanLiYuan(): Promise<ShouWeiJieGuo> {
  if (!shuJuKuJiuXu()) {
    return {
      ok: false,
      xiangYing: NextResponse.json(
        { code: "NO_DB", error: "天机未通：数据库尚未配置。" },
        { status: 503 }
      ),
    };
  }

  const huiHua = await duHuiHua();
  if (!huiHua) {
    return {
      ok: false,
      xiangYing: NextResponse.json({ error: "未接入仙网。" }, { status: 401 }),
    };
  }

  const shenFen = await jieXiGuanLiYuan(huiHua.daoHao);
  if (!shenFen.shiGuanLiYuan) {
    return {
      ok: false,
      xiangYing: NextResponse.json(
        { error: "天意不可僭越：此仙籍无权登上天意台。" },
        { status: 403 }
      ),
    };
  }

  return { ok: true, daoHao: huiHua.daoHao, quanXian: shenFen.quanXian };
}
