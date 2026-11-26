/**
 * 流派体系类型定义
 * 共51种流派，自引用衍生模型
 * 严格遵循《蛊真人》原著设定
 */

/** 流派接口 */
export interface LiuPai {
  /** 流派唯一标识 */
  id: string;
  /** 流派名称（必须使用原著术语） */
  mingCheng: string;
  /** 父流派ID，顶级流派为null */
  fuLiuPaiId: string | null;
  /** 衍生关系描述 */
  yanShengGuanXi?: string;
  /** 是否为"未开创"流派 */
  weiKaiChuang: boolean;
  /** 是否为"不算流派（只有流派理念）" */
  feiLiuPai: boolean;
  /** 开创者（尊者名） */
  kaiChuangZhe?: string;
  /** 道主（当前时代） */
  daoZhu?: string;
  /** 设定冲突标记 */
  disputed?: boolean;
  /** 冲突说明 */
  disputeShuoMing?: string;
}

/** 道痕数据模型 */
export interface DaoHen {
  liuPaiId: string;
  /** 道痕类型名称，如"火道道痕""律道道痕" */
  leiXing: string;
  /** 道痕数量 */
  shuLiang: number;
  /** 是否为特殊道痕 */
  teShu?: boolean;
  /** 特殊道痕说明 */
  teShuShuoMing?: string;
}

/** 51种流派名称清单（按顺序） */
export const LIU_PAI_MING_CHENG_QING_DAN = [
  "金道", "木道", "水道", "炎道", "土道", "宇道", "宙道", "气道", "奴道", "智道",
  "星道", "阵道", "炼道", "律道", "力道", "变化道", "风道", "暗道", "光道", "画道",
  "偷道", "运道", "血道", "冰雪道", "云道", "雷道", "信道", "音道", "魂道", "骨道",
  "食道", "毒道", "月道", "丹道", "兵道", "天道", "人道", "幻道", "剑道", "刀道",
  "杀道", "梦道", "阴阳道",
  "情道", "魅道", "魅情道",
  "禁道", "虚道",
  "冰道", "雪道",
  "影道",
] as const;

/** 顶级流派（40种已开创的主流派） */
export const DING_JI_LIU_PAI = [
  "金道", "木道", "水道", "炎道", "土道", "宇道", "宙道", "气道", "奴道", "智道",
  "星道", "阵道", "炼道", "律道", "力道", "变化道", "风道", "暗道", "光道", "画道",
  "偷道", "运道", "血道", "冰雪道", "云道", "雷道", "信道", "音道", "魂道", "骨道",
  "食道", "毒道", "月道", "丹道", "兵道", "天道", "人道", "幻道", "剑道", "刀道",
] as const;

/** 未开创流派 */
export const WEI_KAI_CHUANG_LIU_PAI = ["杀道", "梦道"] as const;

/** 不算流派（只有流派理念） */
export const FEI_LIU_PAI = ["阴阳道"] as const;

/** 流派境界阶梯 */
export const LIU_PAI_JING_JIE_JIE_TI = [
  "无", "普通", "大师", "宗师", "大宗师", "无上大宗师",
] as const;

export type LiuPaiJingJie = typeof LIU_PAI_JING_JIE_JIE_TI[number];

/**
 * 道痕数量映射流派境界（单一来源）。
 * 阈值与仙籍页、突破页保持一致：0→无，>0→普通，≥1000→大师，
 * ≥10000→宗师，≥100000→大宗师，≥300000→无上大宗师。
 * 流派境界不作为独立存档字段，始终由主修流派道痕推导。
 */
export function getLiuPaiJingJieByDaoHen(daoHen: number): LiuPaiJingJie {
  const d = Number.isFinite(daoHen) ? Math.max(0, daoHen) : 0;
  if (d >= 300000) return "无上大宗师";
  if (d >= 100000) return "大宗师";
  if (d >= 10000) return "宗师";
  if (d >= 1000) return "大师";
  if (d > 0) return "普通";
  return "无";
}

// ========== 道痕互斥法则 ==========

/**
 * 道痕互斥关系类型
 * 每对互斥流派相互冲突，不可同修
 * 严格遵循《蛊真人》原著设定：光暗对立、水火不容、冰火相克等
 */
export interface DaoHenHuChiDui {
  /** 流派A名称 */
  liuPaiA: string;
  /** 流派B名称 */
  liuPaiB: string;
  /** 冲突等级：轻度（成功率-10%）、中度（-30%）、重度（-50%且有爆体风险） */
  chongTuDengJi: "qing" | "zhong" | "zhongDu";
  /** 冲突说明 */
  shuoMing: string;
}

/**
 * 道痕互斥关系表
 * 共 12 对互斥流派，覆盖原著明确描述的所有对立关系
 *
 * 冲突等级说明：
 * - 轻度(qing)：属性略有抵触，突破成功率 -10%
 * - 中度(zhong)：属性明显对立，突破成功率 -30%，且不可同时为主辅修
 * - 重度(zhongDu)：属性极端冲突，突破成功率 -50%，强行融合有爆体之危
 */
export const DAO_HEN_HU_CHI_BIAO: DaoHenHuChiDui[] = [
  // === 重度冲突（极端对立，不可调和） ===
  {
    liuPaiA: "光道",
    liuPaiB: "暗道",
    chongTuDengJi: "zhongDu",
    shuoMing: "光暗不两立，道痕相冲至剧，强行融合必遭反噬",
  },
  {
    liuPaiA: "炎道",
    liuPaiB: "水道",
    chongTuDengJi: "zhongDu",
    shuoMing: "水火不相容，炎水二道相冲最烈，强行修炼必有爆体之危",
  },

  // === 中度冲突（明显对立，不可同修） ===
  {
    liuPaiA: "炎道",
    liuPaiB: "冰道",
    chongTuDengJi: "zhong",
    shuoMing: "冰火相克，炎冰二道势同水火，不可兼修",
  },
  {
    liuPaiA: "炎道",
    liuPaiB: "雪道",
    chongTuDengJi: "zhong",
    shuoMing: "炎雪相克，雪遇炎则化，不可同修",
  },
  {
    liuPaiA: "炎道",
    liuPaiB: "冰雪道",
    chongTuDengJi: "zhong",
    shuoMing: "炎与冰雪势不两立，道痕相互侵蚀",
  },
  {
    liuPaiA: "金道",
    liuPaiB: "木道",
    chongTuDengJi: "zhong",
    shuoMing: "金克木，金道伤木道之根本，不可兼修",
  },
  {
    liuPaiA: "木道",
    liuPaiB: "土道",
    chongTuDengJi: "zhong",
    shuoMing: "木克土，木道破土道之基，不可兼修",
  },
  {
    liuPaiA: "土道",
    liuPaiB: "水道",
    chongTuDengJi: "zhong",
    shuoMing: "土克水，土道壅塞水道，不可兼修",
  },
  {
    liuPaiA: "雷道",
    liuPaiB: "土道",
    chongTuDengJi: "zhong",
    shuoMing: "雷属木性，木克土，雷道破土道之凝",
  },

  // === 轻度冲突（略有抵触，成功率下降） ===
  {
    liuPaiA: "风道",
    liuPaiB: "土道",
    chongTuDengJi: "qing",
    shuoMing: "风散土聚，属性略有抵触",
  },
  {
    liuPaiA: "魂道",
    liuPaiB: "力道",
    chongTuDengJi: "qing",
    shuoMing: "魂肉两分，魂道与力道修行路径不同，略有相斥",
  },
  {
    liuPaiA: "幻道",
    liuPaiB: "律道",
    chongTuDengJi: "qing",
    shuoMing: "幻者虚妄，律者严明，二道理念相悖",
  },
];

/**
 * 检测两个流派是否互斥
 * 返回互斥对信息，若不互斥则返回 null
 */
export function jianCeDaoHenHuChi(
  liuPaiA: string,
  liuPaiB: string
): DaoHenHuChiDui | null {
  return (
    DAO_HEN_HU_CHI_BIAO.find(
      (dui) =>
        (dui.liuPaiA === liuPaiA && dui.liuPaiB === liuPaiB) ||
        (dui.liuPaiA === liuPaiB && dui.liuPaiB === liuPaiA)
    ) ?? null
  );
}

/**
 * 检测一组流派中是否存在互斥关系
 * 返回所有互斥对的列表
 */
export function jianCeLiuPaiZuHuChi(liuPaiList: string[]): DaoHenHuChiDui[] {
  const chongTuList: DaoHenHuChiDui[] = [];
  for (let i = 0; i < liuPaiList.length; i++) {
    for (let j = i + 1; j < liuPaiList.length; j++) {
      const chongTu = jianCeDaoHenHuChi(liuPaiList[i], liuPaiList[j]);
      if (chongTu) {
        chongTuList.push(chongTu);
      }
    }
  }
  return chongTuList;
}

/**
 * 获取某流派的所有互斥流派
 */
export function getHuChiLiuPaiList(liuPai: string): string[] {
  return DAO_HEN_HU_CHI_BIAO.filter(
    (dui) => dui.liuPaiA === liuPai || dui.liuPaiB === liuPai
  ).map((dui) => (dui.liuPaiA === liuPai ? dui.liuPaiB : dui.liuPaiA));
}

/**
 * 计算道痕冲突导致的突破成功率减益
 * 返回 0~1 之间的减益系数（成功率 = 原成功率 × (1 - jianYi)）
 */
export function jiSuanDaoHenChongTuJianYi(
  daoHenLieBiao: { leiXing: string; shuLiang: number }[]
): number {
  const liuPaiList = daoHenLieBiao.map((d) => d.leiXing);
  const chongTuList = jianCeLiuPaiZuHuChi(liuPaiList);
  if (chongTuList.length === 0) return 0;

  let zongJianYi = 0;
  for (const chongTu of chongTuList) {
    const daoA = daoHenLieBiao.find((d) => d.leiXing === chongTu.liuPaiA);
    const daoB = daoHenLieBiao.find((d) => d.leiXing === chongTu.liuPaiB);
    const zongShu = (daoA?.shuLiang || 0) + (daoB?.shuLiang || 0);
    if (zongShu === 0) continue;

    // 基础减益
    let jiChuJianYi = 0;
    switch (chongTu.chongTuDengJi) {
      case "qing":
        jiChuJianYi = 0.1; // 轻度：10%
        break;
      case "zhong":
        jiChuJianYi = 0.3; // 中度：30%
        break;
      case "zhongDu":
        jiChuJianYi = 0.5; // 重度：50%
        break;
    }

    // 道痕数量越多，冲突越剧烈（最多翻倍）
    const shuLiangXiShu = Math.min(2, 1 + zongShu / 10000);
    zongJianYi += jiChuJianYi * shuLiangXiShu;
  }

  // 总减益不超过 80%
  return Math.min(0.8, zongJianYi);
}

/**
 * 检测道痕冲突是否有爆体风险
 * 重度冲突且双方道痕均超过 1000 道时，有爆体危险
 */
export function jianCeBaoTiFengXian(
  daoHenLieBiao: { leiXing: string; shuLiang: number }[]
): { youFengXian: boolean; shuoMing: string } {
  const liuPaiList = daoHenLieBiao.map((d) => d.leiXing);
  const chongTuList = jianCeLiuPaiZuHuChi(liuPaiList);

  const zhongDuChongTu = chongTuList.filter((c) => c.chongTuDengJi === "zhongDu");
  if (zhongDuChongTu.length === 0) {
    return { youFengXian: false, shuoMing: "" };
  }

  for (const chongTu of zhongDuChongTu) {
    const daoA = daoHenLieBiao.find((d) => d.leiXing === chongTu.liuPaiA);
    const daoB = daoHenLieBiao.find((d) => d.leiXing === chongTu.liuPaiB);
    const shuLiangA = daoA?.shuLiang || 0;
    const shuLiangB = daoB?.shuLiang || 0;
    if (shuLiangA >= 1000 && shuLiangB >= 1000) {
      return {
        youFengXian: true,
        shuoMing: `${chongTu.liuPaiA}与${chongTu.liuPaiB}道痕双双突破千道，重度冲突已达临界，随时可能爆体而亡！`,
      };
    }
  }

  return { youFengXian: false, shuoMing: "" };
}
