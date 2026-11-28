import { getCaiLiaoById, guChongList } from "@/data/mock";
import { getNengLiangShangXian, getNengLiangYuLiang } from "@/constants/zhenYuan";
import { jianChaKongQiaoRongNa, jianChaKeHuoDeXianGu } from "@/lib/kongQiaoRongLiang";
import { tuiJinYiDian } from "@/lib/xiuXing";
import { jianCeBaoTiFengXian } from "@/types/liuPai";
import type { ChiYouGuChong } from "@/types/guChong";
import type { GuDouDiShou } from "@/types/guDou";
import type { XiuShi } from "@/types/xiuShi";

/**
 * 把 now（store 传入 `new Date().toLocaleString("zh-CN", { hour12: false })`）
 * 格式化为本地日期 YYYY-MM-DD，与签到的 geShi 一致；解析失败时兜底取首个日期片段。
 */
function geShiRiQi(now: string): string {
  const d = new Date(now);
  if (!Number.isNaN(d.getTime())) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
      d.getDate(),
    ).padStart(2, "0")}`;
  }
  const m = /(\d{4})[-/](\d{1,2})[-/](\d{1,2})/.exec(now ?? "");
  if (m) {
    return `${m[1]}-${m[2].padStart(2, "0")}-${m[3].padStart(2, "0")}`;
  }
  return "1970-01-01";
}

/** 旧档只读兼容：坏根值按空记录，坏单键按零；不在读取时写回。 */
export function duQuGuDouShengLiCiShu(
  xiuShi: XiuShi,
  duiShouId: string,
): number {
  const map = xiuShi.guDouShengLiCiShu;
  if (!map || typeof map !== "object" || Array.isArray(map)) return 0;
  const value = map[duiShouId];
  return typeof value === "number" && Number.isFinite(value) && value >= 0
    ? Math.floor(value)
    : 0;
}

/** 游戏化补全：第 1/2/3+ 胜分别为基础的 100%/50%/25%，向上取整且至少一枚。 */
export function jiSuanGuDouYuanShi(
  jiChu: number,
  ciQianShengLiCiShu: number,
): number {
  const ciShu =
    Number.isFinite(ciQianShengLiCiShu) && ciQianShengLiCiShu >= 0
      ? Math.floor(ciQianShengLiCiShu)
      : 0;
  const xiShu = ciShu === 0 ? 1 : ciShu === 1 ? 2 : 4;
  return Math.max(1, Math.ceil(jiChu / xiShu));
}

function xinGu(guChongId: string, now: string): ChiYouGuChong | null {
  const gu = guChongList.find((item) => item.id === guChongId);
  if (!gu) return null;
  return {
    guChongId,
    zhuangTai: "存活",
    baoShiDu: 80,
    shiBenMingGu: false,
    jiTuoWeiZhi: gu.shiXianGu ? "仙窍" : "空窍",
    huoDeShiJian: now,
    shangCiWeiYangShiJian: now,
  };
}

/**
 * 首通成长（游戏化补全）：把「最好玩的蛊斗」接回主成长。
 *
 * 只在该对手首次获胜时发放，重复胜不再给，因此不可反复刷取：
 * - 凡境一至五转：沿用打坐的小境界结算连推 N 轮，只推进度、不耗寿元与真元，
 *   N = 对手转数 + 1（2~6）；若中途触顶（巅峰）无法再修，剩余轮数转为真元，不蒸发；
 * - 凡境巅峰（已无可推进）：回真元至多上限 25%，至少 3（与调息下限一致）；
 * - 六转及以上：直接给仙元石。
 */
function jiSuanGuDouShouTongChengZhang(
  xiuShi: XiuShi,
  duiShou: GuDouDiShou,
): { patch: Partial<XiuShi>; wenAn: string | null } {
  const zhuan = Number.isFinite(xiuShi.zhuanShu)
    ? Math.trunc(xiuShi.zhuanShu)
    : 0;

  if (zhuan >= 6) {
    const shi = Math.max(1, Math.trunc(duiShou.zhuanShu) || 1);
    const dangQian = Number.isFinite(xiuShi.xianYuanShi)
      ? xiuShi.xianYuanShi
      : 0;
    return {
      patch: { xianYuanShi: dangQian + shi },
      wenAn: `首通仙元石 +${shi}（游戏化补全）`,
    };
  }

  if (zhuan < 1 || zhuan > 5) {
    return { patch: {}, wenAn: null };
  }

  const lunShu = Math.min(
    6,
    Math.max(2, (Math.trunc(duiShou.zhuanShu) || 1) + 1),
  );
  let dangQian = xiuShi;
  let tuiJin = 0;
  // 按点推进（每轮固定 +1 点），而非按打坐轮发：后者甲等每轮 +2，
  // 会让首通奖励随资质跳变（甲比乙多跳 1 转 +1 小境界），污染回流归因。
  for (let i = 0; i < lunShu; i += 1) {
    const jieGuo = tuiJinYiDian(dangQian);
    if (!jieGuo.bianHua) break;
    dangQian = jieGuo.xiuShi;
    tuiJin += 1;
  }

  const patch: Partial<XiuShi> = {};
  const wenAnPian: string[] = [];
  if (tuiJin > 0) {
    patch.xiaoJingJie = dangQian.xiaoJingJie;
    patch.xiuXingJinDu = dangQian.xiuXingJinDu;
    wenAnPian.push(`首通修为 +${tuiJin} 点`);
  }

  // 首通 N 轮修为：若中途触顶（巅峰）无法再修，剩余轮数转为真元，不蒸发；
  // 本就巅峰（tuiJin=0）同样走此分支。回真元至少 3，与调息下限一致（游戏化补全）。
  const shengYuLun = lunShu - tuiJin;
  if (shengYuLun > 0) {
    const shangXian = getNengLiangShangXian(
      xiuShi.zhuanShu,
      xiuShi.ziZhi,
      xiuShi.kongQiaoChengShu,
    );
    const yuLiang = getNengLiangYuLiang(dangQian);
    const huiFu = Math.min(
      shangXian,
      yuLiang + Math.max(3, Math.ceil(shangXian * 0.25)),
    );
    if (huiFu > yuLiang) {
      patch.zhenYuanYuLiang = huiFu;
      wenAnPian.push(`首通回真元 +${huiFu - yuLiang}`);
    } else {
      // 真元已满：剩余轮数既转不了真元、也不能静默蒸发——明示「需先突破境界」，
      // 给玩家明确下一步（先去突破，再战其余对手首通可继续成长），
      // 避免「理论 29 点上限实得 9 点」却无任何解释。
      wenAnPian.push(
        `剩余 ${shengYuLun} 轮未吸收：修为已至巅峰，先突破境界，其余对手首通可继续成长`,
      );
    }
  }

  return {
    patch,
    wenAn: `${wenAnPian.join("、")}（游戏化补全）`,
  };
}

/**
 * 只读：返回今日已领的蛊斗道痕次数。
 * 跨天 / 旧档缺字段 / 坏值一律按 0，且不在读取时写回任何字段。
 */
export function duQuGuDouDaoHenMeiRi(xiuShi: XiuShi, now: string): number {
  const jinRi = geShiRiQi(now);
  const meiRi = xiuShi.guDouDaoHenMeiRi;
  if (!meiRi || typeof meiRi !== "object") return 0;
  if (meiRi.riQi !== jinRi) return 0;
  return Number.isFinite(meiRi.yiLing) && meiRi.yiLing > 0
    ? Math.floor(meiRi.yiLing)
    : 0;
}

/**
 * 蛊斗接主循环 · 每日道痕产出（游戏化补全）：
 * 让「重复打赢」也能稳定推进道痕成长，避免首通后蛊斗只剩递减元石、与主循环脱钩。
 *
 * 规则（单变量、不掺爆体校验）：
 * - 凡境一至五转：每日前 3 场蛊斗胜利，每场 +1 主修道痕；第 4 胜起当日不再给。
 * - 跨天自动重置（按本地日期 YYYY-MM-DD 比对）；旧档缺字段按今日 0 处理，不回填。
 * - 六转及以上：不发道痕（首通已给仙元石，仙境道痕另由渡劫/炼化产出）。
 * - 道痕写入复用 zengJiaDaoHen 的纯逻辑（按 leiXing 累加，否则新增），
 *   但跳过爆体互斥校验：主修道痕 +1 不新增互斥对，保持单变量，避免与压力系统耦合。
 *   该豁免只限「蛊斗每日产出」这一条来源（实验期口径）：不写空窍压力事件、不判失败；
 *   但若本次 +1 正好把玩家推入重度冲突临界（互斥双方均 ≥1000 道），
 *   必须在胜利文案追加可见警告，避免「赢了反而埋雷、事后莫名爆体」。
 *   残余风险已知：主修/辅修可切换，且打坐·炼化·渡劫也给非主修道痕，
 *   「道痕只加在主修」并非铁律，跨对爆体并非绝对不可达（P3，实验期接受）。
 */
function jiSuanGuDouDaoHen(
  xiuShi: XiuShi,
  now: string,
): { patch: Partial<XiuShi>; wenAn: string | null } {
  const zhuan = Number.isFinite(xiuShi.zhuanShu)
    ? Math.trunc(xiuShi.zhuanShu)
    : 0;
  if (zhuan < 1 || zhuan > 5) {
    return { patch: {}, wenAn: null };
  }

  const jinRi = geShiRiQi(now);
  // 跨天或旧档缺字段 / 坏值 → 今日已领按 0
  const yiLing = duQuGuDouDaoHenMeiRi(xiuShi, now);

  if (yiLing >= 3) {
    // 今日已领满 3 次：只归一化计数，不再给道痕
    return {
      patch: { guDouDaoHenMeiRi: { riQi: jinRi, yiLing } },
      wenAn: null,
    };
  }

  const liuPai = xiuShi.zhuXiuLiuPai;
  const yiYou = xiuShi.daoHenLieBiao.find((d) => d.leiXing === liuPai);
  const daoHenLieBiao = yiYou
    ? xiuShi.daoHenLieBiao.map((d) =>
        d.leiXing === liuPai ? { ...d, shuLiang: d.shuLiang + 1 } : d,
      )
    : [
        ...xiuShi.daoHenLieBiao,
        { liuPaiId: liuPai, leiXing: liuPai, shuLiang: 1 },
      ];

  const jinRiCi = yiLing + 1;
  return {
    patch: {
      daoHenLieBiao,
      guDouDaoHenMeiRi: { riQi: jinRi, yiLing: jinRiCi },
    },
    // 第 3 胜当次就把「已领满、明日再来」说清，玩家不用回选对手页猜为何不再涨。
    wenAn:
      jinRiCi >= 3
        ? `主修道痕 +1（每日前 3 胜，今日 ${jinRiCi}/3，今日已领满，明日再来，游戏化补全）`
        : `主修道痕 +1（每日前 3 胜，今日 ${jinRiCi}/3，游戏化补全）`,
  };
}

/** 完整奖励由纯函数一次编排；store 只负责把返回状态单次写入。 */
export function jieSuanGuDouShengLiGuiZe(
  xiuShi: XiuShi,
  duiShou: GuDouDiShou,
  suiJiZhi: number,
  now: string,
): {
  xiuShi: XiuShi;
  jiangLi: string[];
  shiShouTong: boolean;
  shiJiYuanShi: number;
} {
  const ciQian = duQuGuDouShengLiCiShu(xiuShi, duiShou.id);
  const shiShouTong = ciQian === 0;
  const shiJiYuanShi = jiSuanGuDouYuanShi(duiShou.jiangLi.yuanShi, ciQian);
  const jiangLi = [`元石 +${shiJiYuanShi}`];
  const jiuMap = xiuShi.guDouShengLiCiShu;
  const shengLiMap =
    jiuMap && typeof jiuMap === "object" && !Array.isArray(jiuMap) ? jiuMap : {};
  let kongQiaoFanGu = xiuShi.kongQiaoFanGu;
  let xianQiaoXianGu = xiuShi.xianQiaoXianGu;
  let beiBao = xiuShi.beiBao;

  if (duiShou.jiangLi.shengWang) {
    jiangLi.push(`声望 +${duiShou.jiangLi.shengWang}`);
  }

  const caiLiaoPeiZhi = duiShou.jiangLi.caiLiao;
  if (caiLiaoPeiZhi) {
    const caiLiao = getCaiLiaoById(caiLiaoPeiZhi.id);
    if (caiLiao) {
      beiBao = [...xiuShi.beiBao];
      const index = beiBao.findIndex((item) => item.id === caiLiao.id);
      if (index >= 0) {
        beiBao[index] = {
          ...beiBao[index],
          shuLiang: beiBao[index].shuLiang + caiLiaoPeiZhi.shuLiang,
        };
      } else {
        beiBao.push({ ...caiLiao, shuLiang: caiLiaoPeiZhi.shuLiang });
      }
      jiangLi.push(`获得${caiLiao.type}「${caiLiao.name}」×${caiLiaoPeiZhi.shuLiang}。`);
    }
  }

  const huoDe = (ids: string[], qianZhui: string) => {
    const shuLiang = new Map<string, number>();
    for (const id of ids) {
      const gu = guChongList.find((item) => item.id === id);
      if (!gu) continue;
      // 仙蛊门槛：须六转蛊仙且已辟仙窍（既存旧档仙蛊不删）
      if (gu.shiXianGu) {
        const menJian = jianChaKeHuoDeXianGu(xiuShi);
        if (!menJian.ok) {
          jiangLi.push(`${qianZhui}「${gu.mingCheng}」未得：${menJian.msg}`);
          continue;
        }
      }
      const yiChiYou = [...kongQiaoFanGu, ...xianQiaoXianGu].some(
        (item) => item.guChongId === id && item.zhuangTai !== "陨落",
      );
      if (gu.shiXianGu && gu.weiYiXing && yiChiYou) {
        jiangLi.push(`${qianZhui}「${gu.mingCheng}」已为汝所有，仙蛊唯一，未重复获取。`);
        continue;
      }
      const guShiLi = xinGu(id, now);
      if (!guShiLi) continue;
      if (gu.shiXianGu) {
        xianQiaoXianGu = [...xianQiaoXianGu, guShiLi];
      } else {
        const rongNa = jianChaKongQiaoRongNa(xiuShi, id, kongQiaoFanGu);
        if (!rongNa.ok) {
          jiangLi.push(`${qianZhui}「${gu.mingCheng}」未得：${rongNa.msg}`);
          continue;
        }
        kongQiaoFanGu = [...kongQiaoFanGu, guShiLi];
      }
      shuLiang.set(id, (shuLiang.get(id) ?? 0) + 1);
    }
    for (const [id, count] of shuLiang) {
      const gu = guChongList.find((item) => item.id === id);
      if (gu) jiangLi.push(`${qianZhui}「${gu.mingCheng}」×${count}。`);
    }
  };

  if (shiShouTong && duiShou.jiangLi.shouTongGuChongIds?.length) {
    huoDe(duiShou.jiangLi.shouTongGuChongIds, "本规则首通必得");
  }
  if (duiShou.jiangLi.guChongId) {
    if (suiJiZhi < (duiShou.jiangLi.guChongGaiLv ?? 0.2)) {
      huoDe([duiShou.jiangLi.guChongId], "随机掉落");
    } else {
      jiangLi.push("对手的蛊已在他死前自爆，未得随机掉落。");
    }
  }

  // 首通才给成长：重复胜只给递减元石，让「第一次打赢」真正改变下一轮可选项。
  const shouTongChengZhang = shiShouTong
    ? jiSuanGuDouShouTongChengZhang(xiuShi, duiShou)
    : { patch: {} as Partial<XiuShi>, wenAn: null };
  if (shouTongChengZhang.wenAn) jiangLi.push(shouTongChengZhang.wenAn);

  // 每日道痕产出（游戏化补全）：首通之外，凡境每日前 3 胜稳定给主修道痕，接回主循环。
  const daoHen = jiSuanGuDouDaoHen(xiuShi, now);
  if (daoHen.wenAn) {
    jiangLi.push(daoHen.wenAn);
    // 只读检测（不写压力、不判失败）：只在「本次结算才跨进临界」时提示。
    // 已临界玩家再胜不重复同款警告（降噪），避免每赢一场都刷同一段话。
    const jieSuanHouDaoHen = daoHen.patch.daoHenLieBiao ?? xiuShi.daoHenLieBiao;
    const caiKuaLinJie =
      !jianCeBaoTiFengXian(xiuShi.daoHenLieBiao).youFengXian &&
      jianCeBaoTiFengXian(jieSuanHouDaoHen).youFengXian;
    if (caiKuaLinJie) {
      const baoTiJianCe = jianCeBaoTiFengXian(jieSuanHouDaoHen);
      jiangLi.push(
        `⚠ 道痕临界：${baoTiJianCe.shuoMing}本次胜利仍按每日产出结算、未触发爆体，但道痕总量仍在上升，其它途径再增长即可能危及性命；可往「境界突破」页查看道痕冲突减益（实验期单变量豁免，游戏化补全）。`,
      );
    }
  }

  return {
    xiuShi: {
      ...xiuShi,
      yuanShi: xiuShi.yuanShi + shiJiYuanShi,
      shengWangZhi: xiuShi.shengWangZhi + duiShou.jiangLi.shengWang,
      guDouShengLiCiShu: { ...shengLiMap, [duiShou.id]: ciQian + 1 },
      beiBao,
      kongQiaoFanGu,
      xianQiaoXianGu,
      ...shouTongChengZhang.patch,
      ...daoHen.patch,
    },
    jiangLi,
    shiShouTong,
    shiJiYuanShi,
  };
}
