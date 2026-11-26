import { guChongList } from "@/data/mock";
import { jiSuanHeLianChengGongLv } from "@/lib/chengGongLv";
import { jianChaKongQiaoRongNa, jianChaKeHuoDeXianGu } from "@/lib/kongQiaoRongLiang";
import { HeLianLeiXing, type ChiYouGuChong } from "@/types/guChong";
import type { XiuShi } from "@/types/xiuShi";

function peiFangJian(ids: string[]): string {
  return [...ids].sort().join("+");
}

/** 从全量图鉴反查同名目标路线；只接受合炼/升炼，顺序无关、数量必须完全一致。 */
function piPeiPeiFang(muBiaoMing: string, yuanGuChongIds: string[]): boolean {
  const qiWang = peiFangJian(yuanGuChongIds);
  return guChongList.some((gu) =>
    gu.heLianLuXian.some((lu) => {
      if (
        lu.muBiaoGuChong !== muBiaoMing ||
        (lu.heLianLeiXing !== HeLianLeiXing.HE_LIAN &&
          lu.heLianLeiXing !== HeLianLeiXing.SHENG_LIAN)
      ) {
        return false;
      }
      const ids = lu.yuanGuChong.map(
        (ming) => guChongList.find((item) => item.mingCheng === ming || item.id === ming)?.id,
      );
      return ids.every((id): id is string => Boolean(id)) && peiFangJian(ids) === qiWang;
    }),
  );
}

/** 每个 ID 只炼化前 N 只存活实例，历史陨落与多余同名蛊原样保留。 */
function xiaoHaoGuChong(
  list: ChiYouGuChong[],
  shengYu: Map<string, number>,
): ChiYouGuChong[] {
  return list.map((gu) => {
    const count = shengYu.get(gu.guChongId) ?? 0;
    if (count <= 0 || gu.zhuangTai === "陨落") return gu;
    shengYu.set(gu.guChongId, count - 1);
    return { ...gu, zhuangTai: "陨落" };
  });
}

export interface HeLianJieGuo {
  ok: boolean;
  msg: string;
  xiuShi: XiuShi;
  /** 校验通过后掷骰的实际成功率（%）；校验未通过时不返回 */
  chengGongLv?: number;
  /** 是否炼成；校验未通过时不返回 */
  chengGong?: boolean;
}

export function jiSuanHeLianXiaoHao(
  xiuShi: XiuShi,
  muBiaoGuChongId: string,
  yuanGuChongIds: string[],
  now: string,
  leiXing: "heLian" | "shengLian" = "heLian",
): HeLianJieGuo {
  const shiBai = (msg: string): HeLianJieGuo => ({ ok: false, msg, xiuShi });
  const muBiao = guChongList.find((gu) => gu.id === muBiaoGuChongId);
  if (!muBiao) return shiBai("目标蛊虫不存在，合炼失败。");
  // 仙蛊门槛：须六转蛊仙且已辟仙窍（既存旧档仙蛊不删）
  if (muBiao.shiXianGu) {
    const menJian = jianChaKeHuoDeXianGu(xiuShi);
    if (!menJian.ok) return shiBai(menJian.msg);
  }
  if (
    muBiao.shiXianGu &&
    muBiao.weiYiXing &&
    [...xiuShi.kongQiaoFanGu, ...xiuShi.xianQiaoXianGu].some(
      (gu) => gu.guChongId === muBiaoGuChongId && gu.zhuangTai !== "陨落",
    )
  ) {
    return shiBai(`仙蛊「${muBiao.mingCheng}」已为汝所有。仙蛊唯一，合炼不出第二只。`);
  }
  if (
    yuanGuChongIds.length === 0 ||
    !piPeiPeiFang(muBiao.mingCheng, yuanGuChongIds)
  ) {
    return shiBai("蛊材与已知合炼、升炼配方不符，未作消耗。");
  }

  const suoXu = new Map<string, number>();
  for (const id of yuanGuChongIds) suoXu.set(id, (suoXu.get(id) ?? 0) + 1);
  const chiYou = [...xiuShi.kongQiaoFanGu, ...xiuShi.xianQiaoXianGu];
  for (const [id, count] of suoXu) {
    const alive = chiYou.filter(
      (gu) => gu.guChongId === id && gu.zhuangTai !== "陨落",
    ).length;
    if (alive < count) {
      const ming = guChongList.find((gu) => gu.id === id)?.mingCheng ?? id;
      return shiBai(`蛊材不足：「${ming}」需 ${count} 只存活蛊，现有 ${alive} 只。`);
    }
  }

  // 成功率掷骰（动态公式：随道痕、流派境界、蛊虫、空窍成数提升而提升）
  const mingXi = jiSuanHeLianChengGongLv(xiuShi, muBiao.zhuanShu, leiXing);
  const chengGongLv = mingXi.lv;
  const chengGong = Math.random() < chengGongLv / 100;

  const shengYu = new Map(suoXu);
  const kongQiaoFanGu = xiaoHaoGuChong(xiuShi.kongQiaoFanGu, shengYu);
  const xianQiaoXianGu = xiaoHaoGuChong(xiuShi.xianQiaoXianGu, shengYu);

  // 失败：蛊材损毁，不产新蛊（原著：炼蛊失败，蛊材化为飞灰）
  if (!chengGong) {
    return {
      ok: true,
      chengGong: false,
      chengGongLv,
      msg: `炼蛊失败（成功率 ${chengGongLv.toFixed(1)}%）。蛊材已损毁，未获得「${muBiao.mingCheng}」。`,
      xiuShi: { ...xiuShi, kongQiaoFanGu, xianQiaoXianGu },
    };
  }

  // 凡蛊入空窍前校验蛊位；蛊材已炼化，按炼化后的空窍占用计算
  if (!muBiao.shiXianGu) {
    const rongNa = jianChaKongQiaoRongNa(xiuShi, muBiaoGuChongId, kongQiaoFanGu);
    if (!rongNa.ok) return shiBai(rongNa.msg);
  }

  const xinGu: ChiYouGuChong = {
    guChongId: muBiaoGuChongId,
    zhuangTai: "存活",
    baoShiDu: 80,
    shiBenMingGu: false,
    jiTuoWeiZhi: muBiao.shiXianGu ? "仙窍" : "空窍",
    huoDeShiJian: now,
    shangCiWeiYangShiJian: now,
  };
  if (muBiao.shiXianGu) xianQiaoXianGu.push(xinGu);
  else kongQiaoFanGu.push(xinGu);

  return {
    ok: true,
    chengGong: true,
    chengGongLv,
    msg: `合炼成功！获得${muBiao.shiXianGu ? "仙蛊" : "凡蛊"}「${muBiao.mingCheng}」。`,
    xiuShi: { ...xiuShi, kongQiaoFanGu, xianQiaoXianGu },
  };
}
