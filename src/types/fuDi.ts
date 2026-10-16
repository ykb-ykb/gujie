export enum FuDiDengJi {
  XIA_DENG = "下等福地",
  ZHONG_DENG = "中等福地",
  SHANG_DENG = "上等福地",
  TE_DENG = "特等福地",
}

export interface FuDi {
  id: string;
  mingCheng: string;
  dengJi: FuDiDengJi;
  suoShuGuXian: string;
  yuanZhuYunLuo: boolean;
  shiJianLiuSuBi: string;  // 如 "5:1" 表示内5外1
  mianJi: number;  // 面积（亩）
  teChanZiYuan: string[];
  shiFouKaiFang: boolean;
  kaiFangTiaoJian?: string;
  shiFouBeiTunBing: boolean;
  tunBingZhe?: string;
  miaoShu?: string;
  suoZaiQuYu: string;  // 所在地理区域
}
