import type { ChiLingDengJi } from "./tianDaoChiLing";

export interface FaBuRenWu {
  id: string;
  faBuZheId: string;
  /** 颁布者仙网道号（服务端结算鉴权用；匿名颁布也可能返回） */
  faBuZheDaoHao?: string;
  /** 当前接令人仙网道号；jieQuZhe 仅作历史记录 */
  dangQianJieQuZhe?: string;
  biaoTi: string;
  miaoShu: string;
  muBiaoQuYu: string;
  fengXianDengJi: ChiLingDengJi;
  baoChou: string;
  baoChouTuoGuan: boolean;
  youXiaoQi: string;
  xianDingShiLi?: string;
  xianDingJingJie?: string;
  zhuangTai:
    | "招募中"
    | "进行中"
    | "待审核"
    /** 旧版提交状态，仅用于展示兼容；新操作统一写待审核 */
    | "待确认"
    | "已完成"
    | "已取消"
    | "已流拍";
  jieQuZhe: string[];
  niMing: boolean;
  /** 附言（≤30字，可选，须为原著语境，禁止真实世界信息） */
  fuYan?: string;
  /** 颁布时间（服务端 ISO 字符串；旧数据/本地记录可能缺省） */
  createdAt?: string;
}

// 颁布任务规则
export const FA_BU_GUI_ZE = {
  shouXuFei: 0.1,          // 正常手续费 10%
  niMingShouXuFei: 0.2,    // 匿名手续费 20%
  tongShiZuiDuo: 3,        // 同时最多持有进行中任务
  jieQuXianZhiChaJu: 2,    // 接取境界差距限制（转）
} as const;

// 天庭功勋
export interface TianTingGongXun {
  gongXunZhi: number;
  dengJi: "新晋" | "合格" | "优秀" | "卓越" | "传奇";
}

export interface DuiHuanWuPin {
  mingCheng: string;
  suoXuGongXun: number;
  leiXing: string;
  miaoShu?: string;
}

// 功勋等级阈值
export const GONG_XUN_DENG_JI_YU_ZHI = {
  "新晋": 0,
  "合格": 100,
  "优秀": 500,
  "卓越": 2000,
  "传奇": 10000,
} as const;
