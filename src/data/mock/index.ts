/**
 * Mock数据统一导出
 */

export { liuPaiList } from "./liuPaiData";
export { zunZheList } from "./zunZheData";
export { wuYuList } from "./wuYuData";
export {
  shiLiList,
  getShiLiById,
  getShiLiByMingCheng,
  getShiLiByQuYu,
  getDiDuiShiLiId,
} from "./shiLiData";
import { guChongList as _guChongListRaw } from "./guChongData";
import { applyShengLianBuQuan } from "./shengLianBuQuan";

/** 图鉴蛊虫列表：主数据 + 高转仙蛊升炼路线补全（运行时注入，不改动主数据） */
export const guChongList = applyShengLianBuQuan(_guChongListRaw);
export {
  materialsList,
  getCaiLiaoById,
  getCaiLiaoByType,
  getCaiLiaoByRankRange,
  getCaiLiaoByYongTu,
} from "./materials";
export { chiLingList } from "./tianDaoChiLingData";
export { shangPinList, qiuGouList } from "./baoHuangTianData";
export { shaZhaoList } from "./shaZhaoData";
export { DU_SHI_SHI_LIAO, DU_SHI_CHANG_XU_ZHI } from "./duShiData";
export type { DuShiJieGuo, DuShiShiLiao } from "./duShiData";
export { xianGuWuList } from "./xianGuWuData";
export { chuShengQuYuList } from "./chuShengQuYuData";
export { tianDiMiJingList } from "./tianDiMiJingData";
export { chuanChengList } from "./chuanChengData";
export {
  yuanZhuZhangJieList,
  zhangJieAnXu,
  getZhangJieById,
  getLinZhang,
  getZhangJieFenJuan,
} from "./yuanZhuZhangJieData";
export { diLingTianLingList } from "./diLingTianLingData";
export { lunDaoTieZiList } from "./lunDaoData";
export { fuDiList } from "./fuDiData";
export { dongTianList } from "./dongTianData";
export {
  diLiDiDianList,
  nanJiangDiDianList,
  dongHaiDiDianList,
  beiYuanDiDianList,
  zhongZhouDiDianList,
  xiMoDiDianList,
  baiTianDiDianList,
  heiTianDiDianList,
  getDiDianByQuYu,
  findDiDianById,
  getDiDianPath,
} from "./diLiDiDianData";
export {
  xiangHuoDangWeiList,
  xiangHuoXiaoHaoChangJingList,
  xiangHuoMingLuList,
  tianYiGongGaoList,
} from "./xiangHuoData";
