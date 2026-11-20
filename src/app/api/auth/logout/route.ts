import { NextResponse } from "next/server";
import { qingChuHuiHua } from "@/lib/huiHua";

/** 登出：退出仙网 POST /api/auth/logout */
export async function POST() {
  await qingChuHuiHua();
  return NextResponse.json({ ok: true, msg: "已退出仙网" });
}
