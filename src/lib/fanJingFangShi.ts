import { guChongList } from "@/data/mock";
import { getFanJingFangShiShangPin } from "@/data/mock/fanJingFangShiData";
import { jianChaKongQiaoRongNa } from "@/lib/kongQiaoRongLiang";
import type { ChiYouGuChong } from "@/types/guChong";
import type { XiuShi } from "@/types/xiuShi";

/**
 * 凡境坊市定向购蛊。失败返回原引用；成功只构造下一份状态，由 store 单次写入。
 */
export function gouMaiFanGuGuiZe(
  xiuShi: XiuShi,
  guChongId: string,
  now: string,
): { ok: boolean; msg: string; xiuShi: XiuShi } {
  const shiBai = (msg: string) => ({ ok: false, msg, xiuShi });

  const shangPin = getFanJingFangShiShangPin(guChongId);
  if (!shangPin) return shiBai("坊市货单上没有这只蛊。");

  const gu = guChongList.find((item) => item.id === guChongId);
  if (!gu) return shiBai("蛊虫图录中查无此蛊。");
  if (gu.shiXianGu) return shiBai("坊市只做凡蛊生意，仙蛊不售。");
  if (!Number.isSafeInteger(shangPin.jiaGe) || shangPin.jiaGe <= 0) {
    return shiBai("货单标价异常，交易取消。");
  }

  if (!Number.isInteger(xiuShi.zhuanShu) || xiuShi.zhuanShu < 1) {
    return shiBai("境界不明，暂不能交易。");
  }
  if (gu.zhuanShu > xiuShi.zhuanShu + 1) {
    return shiBai(`此蛊${gu.zhuanShu}转，需${gu.zhuanShu - 1}转方可驭使。`);
  }

  const kongQiaoFanGu = Array.isArray(xiuShi.kongQiaoFanGu)
    ? xiuShi.kongQiaoFanGu
    : [];
  if (
    kongQiaoFanGu.some(
      (item) =>
        item && item.guChongId === guChongId && item.zhuangTai !== "陨落",
    )
  ) {
    return shiBai(`空窍中已有「${gu.mingCheng}」，无需再购。`);
  }

  const rongNa = jianChaKongQiaoRongNa(xiuShi, guChongId, kongQiaoFanGu);
  if (!rongNa.ok) return shiBai(rongNa.msg);

  const yuanShi =
    Number.isSafeInteger(xiuShi.yuanShi) && xiuShi.yuanShi > 0
      ? xiuShi.yuanShi
      : 0;
  if (yuanShi < shangPin.jiaGe) {
    return shiBai(`元石不足，尚缺 ${shangPin.jiaGe - yuanShi} 枚。`);
  }

  const xinGu: ChiYouGuChong = {
    guChongId,
    zhuangTai: "存活",
    baoShiDu: 80,
    shiBenMingGu: false,
    jiTuoWeiZhi: "空窍",
    huoDeShiJian: now,
    shangCiWeiYangShiJian: now,
  };

  return {
    ok: true,
    msg: `以 ${shangPin.jiaGe} 元石购得凡蛊「${gu.mingCheng}」。`,
    xiuShi: {
      ...xiuShi,
      yuanShi: yuanShi - shangPin.jiaGe,
      kongQiaoFanGu: [...kongQiaoFanGu, xinGu],
    },
  };
}
