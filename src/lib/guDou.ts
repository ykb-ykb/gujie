import { guChongList, shaZhaoList } from "@/data/mock";
import type { GuChong, ShaZhao, XiuShi } from "@/types";
import { jiSuanZhanDouChengGongLv } from "@/lib/chengGongLv";
import {
  GU_DOU_LEI_XING_XI_SHU,
  LIU_PAI_YA_ZHI,
  type CuiGuJieGuo,
  type GuDouDiShou,
  type GuDouZhanBao,
  type ShaZhaoJieGuo,
} from "@/types/guDou";

/**
 * 蛊斗引擎（纯函数）
 *
 * 不碰 React、不碰 store，只做数值结算，方便单测与调参。
 * 所有「爽点」都在这三条公式里：
 *   催蛊 —— 转数越高越痛，但真元吃紧
 *   杀招 —— 集齐蛊才开火，成功一次顶三回合，失败直接反噬
 *   压制 —— 流派克制 ×1.25，逼玩家去读对方的流派
 */

/** 玩家基础气血：凡境按转数放大 */
export function jiSuanWanJiaXueLiang(zhuanShu: number): number {
  return 80 + Math.max(1, zhuanShu) * 40;
}

/** 催蛊伤害与消耗 */
export function jiSuanCuiGu(
  gu: GuChong,
  zhenYuan: number,
  duiShou: GuDouDiShou,
  daoHenJiaCheng = 0
): CuiGuJieGuo {
  const haoFei = gu.zhuanShu * 2;
  if (zhenYuan < haoFei) {
    return {
      shangHai: 0,
      haoFei: 0,
      keYong: false,
      wenAn: `真元不足，催不动${gu.mingCheng}。`,
      yuanYin: "ZhenYuanBuZu",
    };
  }

  const leiXingXiShu = GU_DOU_LEI_XING_XI_SHU[gu.leiXing] ?? 1;
  const yaZhi = (LIU_PAI_YA_ZHI[gu.liuPai] ?? []).includes(duiShou.liuPai) ? 1.25 : 1;
  const jiChu = gu.zhuanShu * 6 + 8;
  const yuanShiShangHai = jiChu * leiXingXiShu * yaZhi * (1 + daoHenJiaCheng);
  const shangHai = Math.max(1, Math.round(yuanShiShangHai - duiShou.fangYu));

  const yaZhiTiShi = yaZhi > 1 ? "，正中其流派破绽" : "";
  return {
    shangHai,
    haoFei,
    keYong: true,
    wenAn: `催动${gu.mingCheng}，${gu.leiXing}之力贯出${yaZhiTiShi}。`,
  };
}

/** 页面与测试共用的攻伐杀招可用性：已悟、存活、可驭且蛊方完整。 */
export function jiSuanKeYongShaZhao(
  xiuShi: Pick<XiuShi, "zhuanShu" | "yiZhiShaZhao" | "kongQiaoFanGu">,
): ShaZhao[] {
  const yiZhi = new Set(xiuShi.yiZhiShaZhao ?? []);
  const kongQiaoIds = new Set(
    (xiuShi.kongQiaoFanGu ?? [])
      .filter((item) => item && item.zhuangTai !== "陨落")
      .map((item) => guChongList.find((gu) => gu.id === item.guChongId))
      .filter((gu): gu is GuChong => Boolean(gu))
      .filter((gu) => gu.zhuanShu <= xiuShi.zhuanShu + 1)
      .map((gu) => gu.id),
  );

  return shaZhaoList.filter((shaZhao) => {
    if (shaZhao.shiXianDaoShaZhao || shaZhao.xiaoGuoFenLei !== "攻伐") {
      return false;
    }
    if (!yiZhi.has(shaZhao.id)) return false;
    const suoXu = shaZhao.suoXuGuChong ?? [];
    if (suoXu.length === 0) return false;
    return suoXu.every((mingCheng) => {
      const gu = guChongList.find((item) => item.mingCheng === mingCheng);
      return gu ? kongQiaoIds.has(gu.id) : false;
    });
  });
}

/**
 * 杀招真元消耗：以乙等六成为基准，每只所需蛊 3 点，按空窍成数折算。
 * 游戏化补全：原著未给杀招固定真元数；折算后低资质也放得出基础杀招。
 */
export function jiSuanShaZhaoHaoFei(
  suoXuGuShu: number,
  kongQiaoChengShu = 6,
): number {
  const cheng = Number.isFinite(kongQiaoChengShu)
    ? Math.min(10, Math.max(1, Math.floor(kongQiaoChengShu)))
    : 6;
  return Math.max(1, Math.round(suoXuGuShu * 3 * (cheng / 6)));
}

/** 结杀招结算：需要空窍里有全部所需蛊 */
export function jiSuanShaZhao(
  shaZhaoId: string,
  kongQiaoGuIds: string[],
  zhenYuan: number,
  ziZhiXiShu = 0,
  suiJiZhi = Math.random(),
  kongQiaoChengShu = 6,
  xiuShi?: XiuShi,
): ShaZhaoJieGuo {
  const shaZhao = shaZhaoList.find((s) => s.id === shaZhaoId);
  if (!shaZhao) {
    return { chengGong: false, shangHai: 0, haoFei: 0, fanShi: 0, wenAn: "无此杀招。" };
  }
  if (shaZhao.shiXianDaoShaZhao || shaZhao.xiaoGuoFenLei !== "攻伐") {
    return {
      chengGong: false,
      shangHai: 0,
      haoFei: 0,
      fanShi: 0,
      wenAn: "此处仅结算凡道攻伐杀招；仙道杀招须耗仙元，其余杀招不可按攻伐结算。",
    };
  }

  const suoXuMing = shaZhao.suoXuGuChong ?? [];
  const que = suoXuMing.filter((ming) => {
    const gu = guChongList.find((g) => g.mingCheng === ming);
    return gu ? !kongQiaoGuIds.includes(gu.id) : true;
  });
  if (que.length > 0) {
    return {
      chengGong: false,
      shangHai: 0,
      haoFei: 0,
      fanShi: 0,
      wenAn: `杀招未成：空窍中缺 ${que.join("、")}。`,
    };
  }

  const haoFei = jiSuanShaZhaoHaoFei(
    suoXuMing.length,
    kongQiaoChengShu,
  );
  if (zhenYuan < haoFei) {
    return {
      chengGong: false,
      shangHai: 0,
      haoFei: 0,
      fanShi: 0,
      wenAn: `真元不足，撑不起「${shaZhao.mingCheng}」（需 ${haoFei}）。`,
    };
  }

  // 成功率：基础六成 + 资质；道痕/流派境界/蛊虫/空窍成数按统一指数公式叠加
  // muBiaoZhuan 传自身转数——语义是「手上有与自身境界同级的蛊」；
  // 不传杀招所需转数，因为所需蛊必然持有，那样 +2/只 会恒成立、失去区分度。
  const jiChuLv = Math.min(95, (0.6 + ziZhiXiShu) * 100);
  const chengGongLv = xiuShi
    ? jiSuanZhanDouChengGongLv(xiuShi, "guDouShaZhao", jiChuLv, xiuShi.zhuanShu).lv / 100
    : jiChuLv / 100;
  const chengGong = suiJiZhi < chengGongLv;

  const zongZhuanShu = suoXuMing.reduce((he, ming) => {
    const gu = guChongList.find((g) => g.mingCheng === ming);
    return he + (gu?.zhuanShu ?? 1);
  }, 0);

  if (!chengGong) {
    return {
      chengGong: false,
      shangHai: 0,
      haoFei,
      fanShi: Math.round(zongZhuanShu * 2.5),
      wenAn: `杀招「${shaZhao.mingCheng}」崩了！蛊力反噬本体。`,
      chengGongLv,
    };
  }

  return {
    chengGong: true,
    shangHai: Math.round(zongZhuanShu * 12),
    haoFei,
    fanShi: 0,
    wenAn: `杀招「${shaZhao.mingCheng}」应势而成！`,
    chengGongLv,
  };
}

/** 调息回真元 */
export function jiSuanTiaoXi(zhenYuan: number, shangXian: number): number {
  return Math.min(shangXian, zhenYuan + Math.max(3, Math.ceil(shangXian * 0.25)));
}

/** 遁走成功率：资质越高越容易跑掉，转数差越大越难；实力加成走统一公式 */
export function jiSuanDunZou(
  ziZhiXiShu: number,
  duiShouZhuanShu: number,
  xiuShi?: XiuShi,
): number {
  const jiChu = Math.max(
    15,
    Math.min(80, (0.45 + ziZhiXiShu - duiShouZhuanShu * 0.05) * 100),
  );
  if (!xiuShi) return jiChu / 100;
  return (
    jiSuanZhanDouChengGongLv(xiuShi, "guDouDunZou", jiChu, duiShouZhuanShu).lv /
    100
  );
}

/** 敌人一次出手的伤害 */
export function jiSuanDiRenShangHai(
  duiShou: GuDouDiShou,
  fangYuZhuangTai: boolean
): { shangHai: number; baoJi: boolean } {
  const jiChu = duiShou.gongJi * (0.85 + Math.random() * 0.3);
  const jianShang = fangYuZhuangTai ? jiChu * 0.45 : 0;
  const baoJi = Math.random() < 0.15;
  const zuiZhong = Math.max(1, Math.round(jiChu - jianShang) * (baoJi ? 1.6 : 1));
  return { shangHai: zuiZhong, baoJi };
}

/** 追加一条战报 */
export function tianJiaZhanBao(
  zhanBao: GuDouZhanBao[],
  tiao: Omit<GuDouZhanBao, "huiHe"> & { huiHe: number }
): GuDouZhanBao[] {
  return [tiao, ...zhanBao].slice(0, 40);
}
