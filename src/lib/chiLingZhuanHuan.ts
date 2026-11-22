import type { FaBuRenWu, TianDaoChiLing } from "@/types";
import { ChiLingZhuangTai } from "@/types";

/**
 * 服务端任务（FaBuRenWu）→ 天道敕令页面展示模型（TianDaoChiLing）
 *
 * 仅做展示层换算：不编造奖励、状态与时间。
 * 列表页与详情页共用，避免两份映射漂移。
 */

const ZHUANG_TAI_YING_SHE: Record<FaBuRenWu["zhuangTai"], ChiLingZhuangTai> = {
  招募中: ChiLingZhuangTai.DAI_LING_QU,
  进行中: ChiLingZhuangTai.JIN_XING_ZHONG,
  待审核: ChiLingZhuangTai.DAI_SHEN_HE,
  待确认: ChiLingZhuangTai.DAI_SHEN_HE,
  已完成: ChiLingZhuangTai.YI_WAN_CHENG,
  已取消: ChiLingZhuangTai.YI_SHI_BAI,
  已流拍: ChiLingZhuangTai.YI_SHI_BAI,
};

export function yingSheChiLing(renWu: FaBuRenWu): TianDaoChiLing {
  const shuZiPiPei = renWu.baoChou.match(/\d+/);
  const tuoGuanYaJin = shuZiPiPei ? Number(shuZiPiPei[0]) : 0;
  return {
    id: renWu.id,
    daiHao: renWu.id,
    fengXianDengJi: renWu.fengXianDengJi,
    biaoTi: renWu.biaoTi,
    weiTuoRen: renWu.niMing ? "匿名" : renWu.faBuZheId,
    // 玩家自费悬赏并非天庭所发：天庭只在天道敕令殿悬榜，凡俗委托统一记作仙网悬赏
    weiTuoShiLi: "仙网悬赏",
    xianDingShiLi: renWu.xianDingShiLi,
    muBiaoQuYu: renWu.muBiaoQuYu,
    baoChou: renWu.baoChou,
    qingBaoTiShi: renWu.miaoShu,
    tuiJianJingJie: renWu.xianDingJingJie || "凡境",
    zhuangTai: ZHUANG_TAI_YING_SHE[renWu.zhuangTai] ?? ChiLingZhuangTai.DAI_LING_QU,
    jieZhiShiJian: renWu.youXiaoQi,
    faBuRen: renWu.faBuZheId,
    faBuZheDaoHao: renWu.faBuZheDaoHao,
    jieQuZhe: renWu.jieQuZhe,
    dangQianJieQuZhe: renWu.dangQianJieQuZhe,
    faBuShiJian: renWu.createdAt ?? "",
    tuoGuanYaJin: Number.isFinite(tuoGuanYaJin) ? tuoGuanYaJin : 0,
  };
}
