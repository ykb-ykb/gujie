/**
 * 消耗蛊一次性催动规则（纯函数）
 *
 * 约束：
 * - 仅「消耗类」且数据中显式给出 shiYongXiaoGuo 的蛊可催动；催动后该蛊从持有中移除。
 * - 失败返回原 xiuShi 引用（不产生新状态）；成功返回完整新状态，由 store 一次 set 写入。
 * - 不触碰其他用户数据，不写入跨玩家状态。
 *
 * 数值化效果为「游戏化补全」：原著有催动效果描述但无量化数值，
 * 故效果数值仅作游戏玩法，不代表原著设定。
 */

import type { XiuShi } from "@/types/xiuShi";
import { guChongList } from "@/data/mock";
import { GuChongLeiXing } from "@/types/guChong";
import type { ShiYongXiaoGuo } from "@/types/guChong";
import { getNengLiangShangXian, getNengLiangYuLiang } from "@/constants/zhenYuan";

export interface ShiYongJieGuo {
  ok: boolean;
  xiuShi: XiuShi;
  msg: string;
}

const YUN_LUO = "陨落";

/** 在凡窍/仙窍中查找一只可催动的存活非本命蛊（返回所在列表名与下标） */
function zhaoDaoKeYong(
  xiuShi: XiuShi,
  guChongId: string,
): { lieBiao: "kongQiaoFanGu" | "xianQiaoXianGu"; idx: number } | null {
  const fanIdx = xiuShi.kongQiaoFanGu.findIndex(
    (g) => g.guChongId === guChongId && g.zhuangTai !== YUN_LUO && !g.shiBenMingGu,
  );
  if (fanIdx >= 0) return { lieBiao: "kongQiaoFanGu", idx: fanIdx };
  const xianIdx = xiuShi.xianQiaoXianGu.findIndex(
    (g) => g.guChongId === guChongId && g.zhuangTai !== YUN_LUO && !g.shiBenMingGu,
  );
  if (xianIdx >= 0) return { lieBiao: "xianQiaoXianGu", idx: xianIdx };
  return null;
}

function yingYongXiaoGuo(xiuShi: XiuShi, xiaoGuo: ShiYongXiaoGuo): XiuShi {
  const next: XiuShi = { ...xiuShi };
  const zhi = xiaoGuo.zhi;
  switch (xiaoGuo.leiXing) {
    case "jiaZhenYuan": {
      const shangXian = getNengLiangShangXian(next.zhuanShu, next.ziZhi, next.kongQiaoChengShu);
      next.zhenYuanYuLiang = Math.min(shangXian, getNengLiangYuLiang(next) + zhi);
      break;
    }
    case "jiaShouYuan":
      next.shouYuanShengYu = next.shouYuanShengYu + zhi;
      break;
    case "jiaXiuXingJinDu":
      next.xiuXingJinDu = (next.xiuXingJinDu ?? 0) + zhi;
      break;
    case "shengXiaoJingJie": {
      const JING_JIE = ["初阶", "中阶", "高阶", "巅峰"];
      const cur = JING_JIE.indexOf(next.xiaoJingJie);
      if (cur >= 0 && cur < JING_JIE.length - 1) {
        next.xiaoJingJie = JING_JIE[cur + 1];
        next.xiuXingJinDu = 0;
      }
      break;
    }
    case "zhiLiao": {
      next.zhenYuanYuLiang = getNengLiangShangXian(next.zhuanShu, next.ziZhi, next.kongQiaoChengShu);
      next.kongQiaoYaLi = 0;
      next.xianQiaoYaLi = 0;
      break;
    }
    case "jiaDaoHen": {
      const lieBiao = [...(next.daoHenLieBiao ?? [])];
      const xiu = lieBiao.find((d) => d.liuPaiId === next.zhuXiuLiuPai);
      if (xiu) {
        lieBiao[lieBiao.indexOf(xiu)] = { ...xiu, shuLiang: xiu.shuLiang + zhi };
      } else {
        lieBiao.push({ liuPaiId: next.zhuXiuLiuPai, leiXing: "主修", shuLiang: zhi });
      }
      next.daoHenLieBiao = lieBiao;
      break;
    }
    case "wenAn":
    default:
      break;
  }
  return next;
}

export function shiYongGuChongGuiZe(xiuShi: XiuShi, guChongId: string): ShiYongJieGuo {
  const gu = guChongList.find((g) => g.id === guChongId);
  if (!gu) return { ok: false, xiuShi, msg: "图鉴中无此蛊。" };
  if (gu.leiXing !== GuChongLeiXing.XIAO_HAO) {
    return { ok: false, xiuShi, msg: "此蛊非消耗类，不可一次性催动。" };
  }
  const xiaoGuo = gu.shiYongXiaoGuo;
  if (!xiaoGuo) {
    return { ok: false, xiuShi, msg: "此蛊暂无使用效果记载（待考据补全）。" };
  }
  // 推进小境界类：已达本转巅峰则不可再推，需前往境界突破
  if (xiaoGuo.leiXing === "shengXiaoJingJie") {
    const JING_JIE = ["初阶", "中阶", "高阶", "巅峰"];
    const cur = JING_JIE.indexOf(xiuShi.xiaoJingJie);
    if (cur < 0 || cur >= JING_JIE.length - 1) {
      return { ok: false, xiuShi, msg: "已达本转巅峰，请前往「境界突破」。" };
    }
  }
  const weiZhi = zhaoDaoKeYong(xiuShi, guChongId);
  if (!weiZhi) return { ok: false, xiuShi, msg: "未持有可催动的此蛊。" };

  let next = yingYongXiaoGuo(xiuShi, xiaoGuo);
  if (weiZhi.lieBiao === "kongQiaoFanGu") {
    next = { ...next, kongQiaoFanGu: next.kongQiaoFanGu.filter((_, i) => i !== weiZhi.idx) };
  } else {
    next = { ...next, xianQiaoXianGu: next.xianQiaoXianGu.filter((_, i) => i !== weiZhi.idx) };
  }

  const hou = xiaoGuo.leiXing === "wenAn" ? "" : `（效果：${xiaoGuo.miaoShu}）`;
  return { ok: true, xiuShi: next, msg: `催动「${gu.mingCheng}」成功，蛊已消耗${hou}。` };
}
