"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import WarningBanner from "@/components/WarningBanner";
import GuCard from "@/components/GuCard";
import GuButton from "@/components/GuButton";
import DiBuDaoHang from "@/components/DiBuDaoHang";
import {
  useXiuShiStore,
  getShouYuanColor,
  getMaxShouYuan,
  selectKongQiaoYaLi,
  selectYiBaoTi,
} from "@/store/useXiuShiStore";
import {
  ShengXianJieDuan,
  SHI_JUE_TI_HUAN_JIE_PEI_ZHI,
  SHI_JUE_TI_KONG_QIAO_YA_LI,
  SHI_JUE_TI_ZOU_HUO_RU_MO,
  type QianZhiTiaoJian,
} from "@/types/jingJieTuPo";
import {
  getNengLiangMingCheng,
  getNengLiangShangXian,
  getNengLiangYuLiang,
  getNengLiangDengJiMing,
} from "@/constants/zhenYuan";
import { ZiZhiDengJi, GuShiXiaoJingJie, type LiuPaiJingJie } from "@/types";
import {
  jiSuanDaoHenChongTuJianYi,
  jianCeBaoTiFengXian,
  getLiuPaiJingJieByDaoHen,
} from "@/types/liuPai";
import { jiSuanTuPoChengGongLv, type ChengGongLvMingXi } from "@/lib/chengGongLv";
import Link from "next/link";
import { qingLingXiuXingJinDu } from "@/lib/xiuXing";
import { guChongList } from "@/data/mock";

/**
 * 境界突破页面
 * 展示当前境界、突破路径、突破条件
 * 五转升六转时触发升仙四阶段动画
 */

// ========== 境界阶梯数据 ==========
const JING_JIE_LADDER = [
  { zhuanShu: 1, name: "一转", isFan: true },
  { zhuanShu: 2, name: "二转", isFan: true },
  { zhuanShu: 3, name: "三转", isFan: true },
  { zhuanShu: 4, name: "四转", isFan: true },
  { zhuanShu: 5, name: "五转", isFan: true },
  { zhuanShu: 6, name: "六转", isFan: false },
  { zhuanShu: 7, name: "七转", isFan: false },
  { zhuanShu: 8, name: "八转", isFan: false },
  { zhuanShu: 9, name: "九转", isFan: false },
];

// ========== 小境界列表 ==========
const XIAO_JING_JIE_LIST = [
  GuShiXiaoJingJie.CHU_JIE,
  GuShiXiaoJingJie.ZHONG_JIE,
  GuShiXiaoJingJie.GAO_JIE,
  GuShiXiaoJingJie.DIAN_FENG,
];

// ========== 升仙仪式消耗与代价（游戏化补全） ==========
const SHENG_XIAN_XIAO_HAO_YUAN_SHI = 3000; // 举办升仙仪式耗元石（凝聚毕生真元冲关）
// 升仙失败：三气反噬折损「当前寿元一成」（至少 1 年）。
// 不用固定 20 年：五转寿元上限仅 100 年，固定扣 20 年最多冲 5 次，低资质玩家必被卡死。
const SHENG_XIAN_SHI_BAI_SHOU_YUAN_LV = 0.1;

// ========== 凡境突破元石损耗（游戏化补全；五转升仙另计，不在表内） ==========
const FAN_JING_TU_PO_XIAO_HAO: Record<number, number> = {
  1: 1,
  2: 3,
  3: 10,
  4: 50,
};

// ========== 升仙福地品级（游戏化补全） ==========
// 原著：六转蛊仙开辟仙窍福地，福地分上/中/下三等，以方圆亩数与仙元产量区分。
// 此处以资质、十绝体定等，作为开仙窍时的品质判定。
function getShengXianFuDiPinJi(
  ziZhi: ZiZhiDengJi,
  shiJueTi: string
): "下等福地" | "中等福地" | "上等福地" {
  if (shiJueTi && shiJueTi !== "无") return "上等福地";
  if (ziZhi === ZiZhiDengJi.JIA_DENG) return "上等福地";
  if (ziZhi === ZiZhiDengJi.YI_DENG) return "中等福地";
  return "下等福地";
}

// ========== 福地 → 洞天品级映射（游戏化补全） ==========
// 原著：福地为六转仙窍，八转后福地本源质变为洞天，未给「上等福地必然升为上等洞天」的明文。
// 此处按等次对等映射，保持品级连续，避免玩家看到「上等福地 → 下等洞天」的降档观感。
const FU_DI_DAO_DONG_TIAN: Record<string, string> = {
  上等福地: "上等洞天",
  中等福地: "中等洞天",
  下等福地: "下等洞天",
};

// ========== 凡境道痕出现概率（第四十九章 49.1：1/100000） ==========
const FAN_JING_DAO_HEN_GAI_LV = 1 / 100000;
const FAN_JING_DAO_HEN_TI_SHI = "天地异象，汝于凡境悟得一丝道痕。";

// ========== 法则碎片文本池 ==========
const FA_ZE_SUIPIAN_CHI = [
  "天地有大美而不言……",
  "四时有明法而不议……",
  "万物有成理而不说……",
  "道生一，一生二……",
  "二生三，三生万物……",
  "人法地，地法天……",
  "天法道，道法自然……",
  "反者道之动……",
  "弱者道之用……",
  "天下万物生于有……",
  "有生于无……",
  "大方无隅，大器晚成……",
  "大音希声，大象无形……",
  "道隐无名……",
  "上善若水……",
  "水善利万物而不争……",
  "夫唯不争，故无尤……",
  "天地不仁，以万物为刍狗……",
  "圣人不仁，以百姓为刍狗……",
  "谷神不死，是谓玄牝……",
];

// ========== 十绝体缓解手段（游戏化补全，只使用现有资源） ==========
const SHI_JUE_TI_HUAN_JIE = [
  { fangShi: "元石" as const, name: "元石温养空窍" },
  { fangShi: "真元" as const, name: "真元稳固空窍" },
];

// ========== 凡境突破数据生成 ==========
/** 统计空窍中「存活且为指定转数」的凡蛊数量：陨落蛊不计，仙蛊不入空窍另计 */
function jiSuanYinGuShu(
  kongQiaoFanGu: readonly { guChongId: string; zhuangTai: string }[]
): Record<number, number> {
  const ji: Record<number, number> = {};
  for (const gu of kongQiaoFanGu) {
    if (!gu || gu.zhuangTai === "陨落") continue;
    const zhuan = guChongList.find((g) => g.id === gu.guChongId)?.zhuanShu;
    if (typeof zhuan === "number") ji[zhuan] = (ji[zhuan] ?? 0) + 1;
  }
  return ji;
}

function getFanJingTuPoData(
  currentZhuan: number,
  yuanShi: number,
  yinGuShu: Record<number, number>,
  xiaoJingJie: string,
  zhenYuanYuLiang: number,
  zhenYuanShangXian: number
): {
  target: string;
  conditions: QianZhiTiaoJian[];
  fangShi: string;
  shiBaiHouGuo: string;
} {
  switch (currentZhuan) {
    case 1:
      return {
        target: "二转·初阶",
        conditions: [
          {
            leiXing: "修为",
            miaoShu: "修为达到一转巅峰",
            shiFouManZu: xiaoJingJie === GuShiXiaoJingJie.DIAN_FENG,
            jinDu: xiaoJingJie,
          },
          {
            leiXing: "资源",
            miaoShu: "元石 × 1",
            shiFouManZu: yuanShi >= 1,
            jinDu: `${yuanShi}/1`,
          },
          {
            leiXing: "特殊",
            miaoShu: "冲窍之法",
            shiFouManZu: true,
          },
        ],
        fangShi: "以真元冲击空窍壁障，冲破则晋升二转。",
        shiBaiHouGuo: "真元溃散，空窍震荡，本次突破未成（已耗元石不退还）。",
      };
    case 2:
      return {
        target: "三转·初阶",
        conditions: [
          {
            leiXing: "修为",
            miaoShu: "修为达到二转巅峰",
            shiFouManZu: xiaoJingJie === GuShiXiaoJingJie.DIAN_FENG,
            jinDu: xiaoJingJie,
          },
          {
            leiXing: "资源",
            miaoShu: "元石 × 3",
            shiFouManZu: yuanShi >= 3,
            jinDu: `${yuanShi}/3`,
          },
          {
            leiXing: "蛊虫",
            miaoShu: "二转蛊虫 × 1（作为引蛊）",
            shiFouManZu: (yinGuShu[2] ?? 0) >= 1,
            jinDu: `${yinGuShu[2] ?? 0}/1`,
          },
        ],
        fangShi: "以二转蛊虫为引，引导真元淬炼空窍。",
        shiBaiHouGuo: "真元反噬，本次突破未成（已耗元石不退还）。",
      };
    case 3:
      return {
        target: "四转·初阶",
        conditions: [
          {
            leiXing: "修为",
            miaoShu: "修为达到三转巅峰",
            shiFouManZu: xiaoJingJie === GuShiXiaoJingJie.DIAN_FENG,
            jinDu: xiaoJingJie,
          },
          {
            leiXing: "资源",
            miaoShu: "元石 × 10",
            shiFouManZu: yuanShi >= 10,
            jinDu: `${yuanShi}/10`,
          },
          {
            leiXing: "蛊虫",
            miaoShu: "三转蛊虫 × 1",
            shiFouManZu: (yinGuShu[3] ?? 0) >= 1,
            jinDu: `${yinGuShu[3] ?? 0}/1`,
          },
          {
            leiXing: "特殊",
            miaoShu: "真元纯度达标",
            shiFouManZu: true,
          },
        ],
        fangShi: "三转蛊虫为核，元石为辅，淬炼空窍至四转。",
        shiBaiHouGuo: "空窍受损，本次突破未成（已耗元石不退还）。",
      };
    case 4:
      return {
        target: "五转·初阶",
        conditions: [
          {
            leiXing: "修为",
            miaoShu: "修为达到四转巅峰",
            shiFouManZu: xiaoJingJie === GuShiXiaoJingJie.DIAN_FENG,
            jinDu: xiaoJingJie,
          },
          {
            leiXing: "资源",
            miaoShu: "元石 × 50",
            shiFouManZu: yuanShi >= 50,
            jinDu: `${yuanShi}/50`,
          },
          {
            leiXing: "蛊虫",
            miaoShu: "四转蛊虫 × 1",
            shiFouManZu: (yinGuShu[4] ?? 0) >= 1,
            jinDu: `${yinGuShu[4] ?? 0}/1`,
          },
          {
            leiXing: "流派境界",
            miaoShu: "本阶段不校验流派境界门槛（游戏化补全），以元石与蛊虫为准",
            shiFouManZu: true,
            jinDu: "暂不校验",
          },
        ],
        fangShi: "以四转蛊虫为引，凝聚毕生真元冲击五转关隘。",
        shiBaiHouGuo: "空窍震荡，本次突破未成（已耗元石不退还）。",
      };
    case 5:
      // 升仙门槛（游戏化补全）：五转巅峰 + 真元蓄满 + 元石足够举办仪式
      return {
        target: "六转·蛊仙",
        conditions: [
          {
            leiXing: "修为",
            miaoShu: "修为达到五转巅峰",
            shiFouManZu: xiaoJingJie === GuShiXiaoJingJie.DIAN_FENG,
            jinDu: xiaoJingJie,
          },
          {
            leiXing: "特殊",
            miaoShu: "真元蓄满（凝聚毕生真元方可冲关）",
            shiFouManZu: zhenYuanYuLiang >= zhenYuanShangXian,
            jinDu: `${zhenYuanYuLiang}/${zhenYuanShangXian}`,
          },
          {
            leiXing: "资源",
            miaoShu: `元石 × ${SHENG_XIAN_XIAO_HAO_YUAN_SHI}（举办升仙仪式）`,
            shiFouManZu: yuanShi >= SHENG_XIAN_XIAO_HAO_YUAN_SHI,
            jinDu: `${yuanShi}/${SHENG_XIAN_XIAO_HAO_YUAN_SHI}`,
          },
        ],
        fangShi:
          "凝聚毕生真元与道痕，举办升仙仪式，冲破凡仙之隔。（游戏化补全：原著升仙需渡劫，此处仅展示成功率与门槛，实际流程以升仙弹窗为准）",
        // 成功率统一由 @/lib/chengGongLv 计算
        shiBaiHouGuo: `升仙失败，三气反噬：折损当前寿元一成（至少 1 年），主修道痕受损一成，已耗元石不退还、真元溃散过半。（游戏化补全）`,
      };
    default:
      return {
        target: "未知",
        conditions: [],
        fangShi: "",
        shiBaiHouGuo: "",
      };
  }
}

// ========== 仙境突破仙元石消耗（原著设定量级） ==========
const XIAN_JING_TU_PO_XIAN_YUAN_SHI: Record<number, number> = {
  6: 500,   // 六转→七转：500仙元石
  7: 2000,  // 七转→八转：2000仙元石
  8: 10000, // 八转→九转：10000仙元石
};

// ========== 仙境突破数据生成 ==========
function getXianJingTuPoData(
  currentZhuan: number,
  daoHenShuLiang: number,
  duJieCiShu: number,
  xianYuanYuLiang: number,
  xianYuanShangXian: number,
  liuPaiJingJie: string,
  xianQiaoLeiXing: string | undefined,
  xianYuanShi: number
): {
  target: string;
  conditions: QianZhiTiaoJian[];
  fangShi: string;
  shiBaiHouGuo: string;
} {
  const xiaoHao = XIAN_JING_TU_PO_XIAN_YUAN_SHI[currentZhuan] || 0;

  switch (currentZhuan) {
    case 6:
      return {
        target: "七转·初阶",
        conditions: [
          {
            leiXing: "修为",
            miaoShu: "青提仙元积蓄充足",
            shiFouManZu: xianYuanYuLiang >= xianYuanShangXian,
            jinDu: `${xianYuanYuLiang}/${xianYuanShangXian}`,
          },
          {
            leiXing: "资源",
            miaoShu: `仙元石 × ${xiaoHao}`,
            shiFouManZu: xianYuanShi >= xiaoHao,
            jinDu: `${xianYuanShi}/${xiaoHao}`,
          },
          {
            leiXing: "道痕",
            miaoShu: "主修道痕达到 5000 道",
            shiFouManZu: daoHenShuLiang >= 5000,
            jinDu: `${daoHenShuLiang}/5000`,
          },
          {
            leiXing: "特殊",
            miaoShu: "渡过 1 次灾劫",
            shiFouManZu: duJieCiShu >= 1,
            jinDu: duJieCiShu >= 1 ? "已渡过" : "待渡",
          },
        ],
        fangShi: "积累青提仙元，渡劫淬炼仙窍，福地扩张。",
        shiBaiHouGuo: "仙窍受损，本次突破未成（已耗仙元石不退还）。",
      };
    case 7:
      return {
        target: "八转·初阶",
        conditions: [
          {
            leiXing: "修为",
            miaoShu: "红枣仙元积蓄充足（七转圆满）",
            shiFouManZu: xianYuanYuLiang >= xianYuanShangXian,
            jinDu: `${xianYuanYuLiang}/${xianYuanShangXian}`,
          },
          {
            leiXing: "资源",
            miaoShu: `仙元石 × ${xiaoHao}`,
            shiFouManZu: xianYuanShi >= xiaoHao,
            jinDu: `${xianYuanShi}/${xiaoHao}`,
          },
          {
            leiXing: "道痕",
            miaoShu: "主修道痕达到 20000 道",
            shiFouManZu: daoHenShuLiang >= 20000,
            jinDu: `${daoHenShuLiang}/20000`,
          },
          {
            leiXing: "流派境界",
            // 与 liuPai.ts 单一来源对齐：宗师 = 1 万道痕，2 万道痕时必然已达标。
            // 若写成「大宗师」（10 万）会把实际门槛抬到 10 万，与展示的 20000 自相矛盾。
            miaoShu: "流派境界达到「宗师」",
            shiFouManZu:
              liuPaiJingJie === "宗师" ||
              liuPaiJingJie === "大宗师" ||
              liuPaiJingJie === "无上大宗师",
            jinDu: liuPaiJingJie,
          },
          {
            leiXing: "特殊",
            miaoShu: "已辟福地（福地 → 洞天质变）",
            shiFouManZu: xianQiaoLeiXing === "福地",
            jinDu: xianQiaoLeiXing ?? "未辟仙窍",
          },
        ],
        fangShi: "红枣仙元圆满，领悟洞天奥妙，福地升华为洞天。",
        shiBaiHouGuo: "洞天震荡，仙窍受创，本次突破未成（已耗仙元石不退还）。",
      };
    case 8:
      return {
        target: "九转·尊者",
        conditions: [
          {
            leiXing: "修为",
            miaoShu: "白荔仙元积蓄充足（八转圆满）",
            shiFouManZu: xianYuanYuLiang >= xianYuanShangXian,
            jinDu: `${xianYuanYuLiang}/${xianYuanShangXian}`,
          },
          {
            leiXing: "资源",
            miaoShu: `仙元石 × ${xiaoHao}`,
            shiFouManZu: xianYuanShi >= xiaoHao,
            jinDu: `${xianYuanShi}/${xiaoHao}`,
          },
          {
            leiXing: "道痕",
            miaoShu: "主修流派道痕达到三十万道",
            shiFouManZu: daoHenShuLiang >= 300000,
            jinDu: `${daoHenShuLiang}/300000`,
          },
          {
            leiXing: "流派境界",
            miaoShu: "流派境界达到「无上大宗师」",
            shiFouManZu: liuPaiJingJie === "无上大宗师",
            jinDu: liuPaiJingJie,
          },
          {
            leiXing: "特殊",
            miaoShu: "突破天道封锁（游戏化补全：累计渡过 5 次灾劫方有一线之机）",
            shiFouManZu: duJieCiShu >= 5,
            jinDu: `${duJieCiShu}/5`,
          },
        ],
        fangShi: "汇聚天地气运，突破天道封锁，令仙窍本源质变产出黄杏仙元，成就九转尊者之位。",
        shiBaiHouGuo: "突破天道封锁失败，仙窍重创，本次突破未成（已耗仙元石不退还）。",
      };
    default:
      return {
        target: "九转·尊者（已至巅峰）",
        conditions: [],
        fangShi: "已达蛊修巅峰，无上进之路。",
        shiBaiHouGuo: "无",
      };
  }
}

// ========== 当前境界概览卡片 ==========
function DangQianJingJieCard() {
  const xiuShi = useXiuShiStore((s) => s.xiuShi);
  const xianYuanDengJi = getNengLiangDengJiMing(xiuShi.zhuanShu);
  const isFanJing = xiuShi.zhuanShu <= 5;

  // 主修流派道痕
  const zhuXiuDaoHen = xiuShi.daoHenLieBiao.find(
    (d) => d.leiXing === xiuShi.zhuXiuLiuPai
  );
  const daoHenShuLiang = zhuXiuDaoHen?.shuLiang || 0;

  // 真元（六转以下）/ 仙元（六转及以上）
  const nengLiangMingCheng = getNengLiangMingCheng(xiuShi.zhuanShu);
  const nengLiangShangXian = getNengLiangShangXian(xiuShi.zhuanShu, xiuShi.ziZhi, xiuShi.kongQiaoChengShu);
  const nengLiangYuLiang = getNengLiangYuLiang(xiuShi);
  const yuanQiYuLiang =
    nengLiangShangXian > 0
      ? Math.round((nengLiangYuLiang / nengLiangShangXian) * 100)
      : 0;
  const maxShouYuan = getMaxShouYuan(xiuShi.zhuanShu);
  const shouYuanPercent = Math.min((xiuShi.shouYuanShengYu / maxShouYuan) * 100, 100);
  const shouYuanColor = getShouYuanColor(xiuShi.shouYuanShengYu, maxShouYuan);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.1 }}
    >
      <GuCard className="p-5" variant="green" glow={true}>
        {/* 标题 */}
        <div className="font-mono text-[11px] text-[var(--xian-muted)] tracking-[0.15em] mb-3">
          当前境界
        </div>

        {/* 境界大字 */}
        <div className="mb-4">
          <h2 className="title-serif text-4xl text-[var(--xian-primary)] tracking-wider mb-1">
            {xiuShi.zhuanShu}转 · {xiuShi.xiaoJingJie}
          </h2>
          <div className="font-mono text-sm text-[var(--xian-muted)]">
            {xiuShi.zhuXiuLiuPai}修士 · {isFanJing ? "凡境" : "仙境"}
          </div>
        </div>

        {/* 信息网格 */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          {/* 真元/仙元等级 */}
          <div className="flex flex-col gap-1">
            <span className="font-mono text-[10px] text-[var(--xian-muted)] tracking-wider">
              {isFanJing ? "真元等级" : "仙元等级"}
            </span>
            <span className="font-mono text-sm text-[var(--xian-primary)]">
              {xianYuanDengJi}
            </span>
          </div>
          {/* 元石/仙元石 */}
          <div className="flex flex-col gap-1">
            <span className="font-mono text-[10px] text-[var(--xian-muted)] tracking-wider">
              {isFanJing ? "元石" : "仙元石"}
            </span>
            <span className="font-mono text-sm text-[var(--xian-gold)] font-bold">
              {isFanJing ? xiuShi.yuanShi : xiuShi.xianYuanShi} 块
            </span>
          </div>
        </div>

        {/* 寿元进度条 */}
        <div className="mb-3">
          <div className="flex items-center justify-between mb-1.5">
            <span className="font-mono text-[10px] text-[var(--xian-muted)] tracking-wider">
              寿元剩余
            </span>
            <span
              className="font-mono text-xs font-bold"
              style={{ color: shouYuanColor }}
            >
              {xiuShi.shouYuanShengYu} 年
            </span>
          </div>
          <div className="w-full h-2 bg-[var(--xian-line)] skew-progress overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${shouYuanPercent}%` }}
              transition={{ duration: 1, delay: 0.3, ease: "easeOut" }}
              className="h-full"
              style={{ backgroundColor: shouYuanColor }}
            />
          </div>
        </div>

        {/* 真元/仙元余量进度条 */}
        <div className="mb-3">
          <div className="flex items-center justify-between mb-1.5">
            <span className="font-mono text-[10px] text-[var(--xian-muted)] tracking-wider">
              {nengLiangMingCheng}余量
            </span>
            <span className="font-mono text-xs text-[var(--xian-primary)] font-bold">
              {nengLiangYuLiang} / {nengLiangShangXian}
              <span className="text-[var(--xian-muted)] ml-1 font-normal">
                {yuanQiYuLiang}%
              </span>
            </span>
          </div>
          <div className="w-full h-2 bg-[var(--xian-line)] skew-progress overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${yuanQiYuLiang}%` }}
              transition={{ duration: 1, delay: 0.4, ease: "easeOut" }}
              className="h-full bg-[var(--xian-primary)]"
            />
          </div>
        </div>

        {/* 主修流派道痕 */}
        <div className="pt-3 border-t border-[var(--xian-line)]">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] text-[var(--xian-muted)] tracking-wider">
              {xiuShi.zhuXiuLiuPai}道痕
            </span>
            <span className="font-mono text-xs text-[var(--xian-gold)] font-bold">
              {daoHenShuLiang.toLocaleString()} 道
            </span>
          </div>
        </div>
      </GuCard>
    </motion.div>
  );
}

// ========== 突破路径图 ==========
function TuPoLuJingTu() {
  const xiuShi = useXiuShiStore((s) => s.xiuShi);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.2 }}
    >
      <GuCard className="p-5">
        {/* 标题 */}
        <div className="flex items-center justify-between mb-5">
          <h3 className="title-serif text-sm text-[var(--xian-primary)] tracking-wider flex items-center gap-2">
            <span className="w-1.5 h-1.5 bg-[var(--xian-primary)] animate-breathe" />
            突破路径
          </h3>
          <span className="font-mono text-[10px] text-[var(--xian-muted)]">
            九转圆满
          </span>
        </div>

        {/* 阶梯图 */}
        <div className="relative">
          {/* 凡境区域 */}
          <div className="mb-2">
            <span className="font-mono text-[10px] text-[var(--xian-muted)] tracking-wider">
              凡境
            </span>
          </div>

          <div className="flex items-start justify-between mb-4">
            {JING_JIE_LADDER.filter((j) => j.isFan).map((jingjie, index) => {
              const isPassed = xiuShi.zhuanShu > jingjie.zhuanShu;
              const isCurrent = xiuShi.zhuanShu === jingjie.zhuanShu;
              const isLocked = xiuShi.zhuanShu < jingjie.zhuanShu;

              return (
                <div key={jingjie.zhuanShu} className="flex flex-col items-center flex-1">
                  {/* 阶梯节点 */}
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ duration: 0.3, delay: 0.3 + index * 0.1 }}
                    className={`
                      w-10 h-10 flex items-center justify-center border-2
                      clip-card
                      ${isCurrent ? "bg-[var(--xian-primary)] border-[var(--xian-primary)] text-[var(--xian-base)]" : ""}
                      ${isPassed ? "bg-[#1a2522] border-[var(--xian-primary)] text-[var(--xian-primary)]" : ""}
                      ${isLocked ? "bg-[var(--xian-base)] border-[var(--xian-line)] text-[var(--xian-muted)]" : ""}
                    `}
                  >
                    <span className="title-serif text-sm font-bold">
                      {jingjie.zhuanShu}
                    </span>
                  </motion.div>
                  {/* 名称 */}
                  <span
                    className={`
                      font-mono text-[10px] mt-1.5
                      ${isCurrent ? "text-[var(--xian-primary)]" : ""}
                      ${isPassed ? "text-[var(--xian-primary)]/60" : ""}
                      ${isLocked ? "text-[var(--xian-muted)]" : ""}
                    `}
                  >
                    {jingjie.name}
                  </span>
                  {/* 当前标记 */}
                  {isCurrent && (
                    <motion.div
                      initial={{ opacity: 0, y: -5 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.8 }}
                      className="font-mono text-[9px] text-[var(--xian-primary)] mt-0.5 animate-breathe"
                    >
                      ▼
                    </motion.div>
                  )}
                </div>
              );
            })}
          </div>

          {/* 凡仙之隔分隔线 */}
          <div className="relative my-4">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t-2 border-[var(--xian-gold)]/50" />
            </div>
            <div className="relative flex justify-center">
              <span className="bg-[var(--xian-paper)] px-3 font-mono text-[10px] text-[var(--xian-gold)] tracking-[0.2em]">
                ★ 凡仙之隔 ★
              </span>
            </div>
          </div>

          {/* 仙境区域 */}
          <div className="mb-2 mt-4">
            <span className="font-mono text-[10px] text-[var(--xian-gold)] tracking-wider">
              仙境
            </span>
          </div>

          <div className="flex items-start justify-between">
            {JING_JIE_LADDER.filter((j) => !j.isFan).map((jingjie, index) => {
              const isPassed = xiuShi.zhuanShu > jingjie.zhuanShu;
              const isCurrent = xiuShi.zhuanShu === jingjie.zhuanShu;
              const isLocked = xiuShi.zhuanShu < jingjie.zhuanShu;

              return (
                <div key={jingjie.zhuanShu} className="flex flex-col items-center flex-1">
                  {/* 阶梯节点 */}
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ duration: 0.3, delay: 0.7 + index * 0.1 }}
                    className={`
                      w-10 h-10 flex items-center justify-center border-2
                      clip-card
                      ${isCurrent ? "bg-[var(--xian-gold)] border-[var(--xian-gold)] text-[var(--xian-base)]" : ""}
                      ${isPassed ? "bg-[#1a1a12] border-[var(--xian-gold)] text-[var(--xian-gold)]" : ""}
                      ${isLocked ? "bg-[var(--xian-base)] border-[var(--xian-line)] text-[var(--xian-muted)]" : ""}
                    `}
                  >
                    <span className="title-serif text-sm font-bold">
                      {jingjie.zhuanShu}
                    </span>
                  </motion.div>
                  {/* 名称 */}
                  <span
                    className={`
                      font-mono text-[10px] mt-1.5
                      ${isCurrent ? "text-[var(--xian-gold)]" : ""}
                      ${isPassed ? "text-[var(--xian-gold)]/60" : ""}
                      ${isLocked ? "text-[var(--xian-muted)]" : ""}
                    `}
                  >
                    {jingjie.name}
                  </span>
                  {/* 当前标记 */}
                  {isCurrent && (
                    <motion.div
                      initial={{ opacity: 0, y: -5 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 1.1 }}
                      className="font-mono text-[9px] text-[var(--xian-gold)] mt-0.5 animate-breathe"
                    >
                      ▼
                    </motion.div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </GuCard>
    </motion.div>
  );
}

// ========== 下次突破信息卡片 ==========
function XiaCiTuPoCard({
  onTuPoClick,
  canTuPo,
  disabledReason,
}: {
  onTuPoClick: () => void;
  canTuPo: boolean;
  disabledReason: string;
}) {
  const xiuShi = useXiuShiStore((s) => s.xiuShi);
  const isFanJing = xiuShi.zhuanShu <= 5;
  const isMaxLevel = xiuShi.zhuanShu >= 9;

  // 主修流派道痕
  const zhuXiuDaoHen = xiuShi.daoHenLieBiao.find(
    (d) => d.leiXing === xiuShi.zhuXiuLiuPai
  );
  const daoHenShuLiang = zhuXiuDaoHen?.shuLiang || 0;

  // 动态成功率明细（随道痕/流派境界/蛊虫/空窍成数提升而提升）
  const tuPoMingXi = useMemo<ChengGongLvMingXi | null>(() => {
    if (isMaxLevel) return null;
    return jiSuanTuPoChengGongLv(xiuShi);
  }, [xiuShi, isMaxLevel]);

  // 获取突破数据；chengGongLv 统一改用动态公式结果（已含道痕冲突乘算减益）
  const tuPoData = useMemo(() => {
    if (isMaxLevel) {
      return {
        target: "九转·尊者（已至巅峰）",
        conditions: [] as QianZhiTiaoJian[],
        fangShi: "已达蛊修巅峰，无上无下。",
        chengGongLv: 0,
        shiBaiHouGuo: "无",
      };
    }
    const lv = tuPoMingXi?.lv ?? 0;
    if (isFanJing) {
      return {
        ...getFanJingTuPoData(
          xiuShi.zhuanShu,
          xiuShi.yuanShi,
          jiSuanYinGuShu(xiuShi.kongQiaoFanGu),
          xiuShi.xiaoJingJie,
          getNengLiangYuLiang(xiuShi),
          getNengLiangShangXian(xiuShi.zhuanShu, xiuShi.ziZhi, xiuShi.kongQiaoChengShu)
        ),
        chengGongLv: lv,
      };
    }
    return {
      ...getXianJingTuPoData(
        xiuShi.zhuanShu,
        daoHenShuLiang,
        xiuShi.duJieCiShu ?? 0,
        getNengLiangYuLiang(xiuShi),
        getNengLiangShangXian(xiuShi.zhuanShu, xiuShi.ziZhi, xiuShi.kongQiaoChengShu),
        getLiuPaiJingJieByDaoHen(daoHenShuLiang),
        xiuShi.xianQiaoLeiXing,
        xiuShi.xianYuanShi
      ),
      chengGongLv: lv,
    };
  }, [xiuShi, isFanJing, isMaxLevel, daoHenShuLiang, tuPoMingXi]);

  // 是否是升仙突破（五转→六转）
  const isShengXian = xiuShi.zhuanShu === 5;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.3 }}
    >
      <GuCard
        className="p-5"
        variant={isShengXian ? "gold" : "default"}
        glow={isShengXian}
      >
        {/* 标题 */}
        <div className="flex items-center justify-between mb-4">
          <h3 className="title-serif text-sm text-[var(--xian-primary)] tracking-wider flex items-center gap-2">
            <span className="w-1.5 h-1.5 bg-[var(--xian-primary)] animate-breathe" />
            下次突破
          </h3>
          {isShengXian && (
            <span className="font-mono text-[10px] text-[var(--xian-gold)] tracking-wider animate-breathe">
              ★ 升仙大关 ★
            </span>
          )}
        </div>

        {/* 目标境界 */}
        <div className="mb-4 pb-4 border-b border-[var(--xian-line)]">
          <span className="font-mono text-[10px] text-[var(--xian-muted)] tracking-wider block mb-1">
            目标境界
          </span>
          <span
            className={`title-serif text-2xl tracking-wider ${
              isShengXian ? "text-[var(--xian-gold)]" : "text-[var(--xian-primary)]"
            }`}
          >
            {tuPoData.target}
          </span>
        </div>

        {/* 前置条件列表 */}
        {tuPoData.conditions.length > 0 && (
          <div className="mb-4">
            <span className="font-mono text-[10px] text-[var(--xian-muted)] tracking-wider block mb-2">
              前置条件
            </span>
            <div className="space-y-2">
              {tuPoData.conditions.map((cond, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3, delay: 0.4 + index * 0.1 }}
                  className="flex items-center justify-between py-1.5 px-2 bg-[var(--xian-base)]/50"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-xs ${
                        cond.shiFouManZu ? "text-[var(--xian-primary)]" : "text-[var(--xian-muted)]"
                      }`}
                    >
                      {cond.shiFouManZu ? "✓" : "○"}
                    </span>
                    <span className="font-mono text-xs text-[var(--xian-primary)]/80">
                      {cond.miaoShu}
                    </span>
                  </div>
                  {cond.jinDu && (
                    <span
                      className={`font-mono text-[10px] ${
                        cond.shiFouManZu ? "text-[var(--xian-primary)]" : "text-[var(--xian-muted)]"
                      }`}
                    >
                      {cond.jinDu}
                    </span>
                  )}
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {/* 突破方式 */}
        <div className="mb-4">
          <span className="font-mono text-[10px] text-[var(--xian-muted)] tracking-wider block mb-1">
            突破方式
          </span>
          <p className="font-mono text-xs text-[var(--xian-primary)]/70 leading-relaxed">
            {tuPoData.fangShi}
          </p>
        </div>

        {/* 成功率 */}
        <div className="mb-4">
          <div className="flex items-center justify-between mb-1.5">
            <span className="font-mono text-[10px] text-[var(--xian-muted)] tracking-wider">
              成功率
            </span>
            <span
              className={`font-mono text-sm font-bold ${
                tuPoData.chengGongLv >= 50
                  ? "text-[var(--xian-primary)]"
                  : tuPoData.chengGongLv >= 20
                  ? "text-[var(--xian-gold)]"
                  : "text-[var(--xian-danger)]"
              }`}
            >
              {tuPoData.chengGongLv.toFixed(1)}%
            </span>
          </div>
          <div className="w-full h-2 bg-[var(--xian-line)] skew-progress overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${Math.min(tuPoData.chengGongLv, 100)}%` }}
              transition={{ duration: 1, delay: 0.6, ease: "easeOut" }}
              className="h-full"
              style={{
                backgroundColor:
                  tuPoData.chengGongLv >= 50
                    ? "var(--xian-primary)"
                    : tuPoData.chengGongLv >= 20
                    ? "var(--xian-gold)"
                    : "var(--xian-danger)",
              }}
            />
          </div>
        </div>

        {/* 成功率加成明细 */}
        {tuPoMingXi && (
          <div className="mb-4 font-mono text-[10px] text-[var(--xian-muted)] space-y-1">
            <div className="flex justify-between">
              <span>基础率</span>
              <span className="text-[var(--xian-primary)]/80">
                {tuPoMingXi.base.toFixed(1)}%
              </span>
            </div>
            <div className="flex justify-between">
              <span>主修道痕（{tuPoMingXi.zhuXiuDaoHen}）</span>
              <span className="text-[var(--xian-primary)]">
                +{tuPoMingXi.daoHenBonus.toFixed(1)}
              </span>
            </div>
            <div className="flex justify-between">
              <span>流派境界（{tuPoMingXi.liuPaiJingJie}）</span>
              <span className="text-[var(--xian-primary)]">
                +{tuPoMingXi.jingJieBonus.toFixed(1)}
              </span>
            </div>
            <div className="flex justify-between">
              <span>持有蛊虫</span>
              <span className="text-[var(--xian-primary)]">
                +{tuPoMingXi.guChongBonus.toFixed(1)}
              </span>
            </div>
            <div className="flex justify-between">
              <span>空窍成数</span>
              <span
                className={
                  tuPoMingXi.kongQiaoBonus >= 0
                    ? "text-[var(--xian-primary)]"
                    : "text-[var(--xian-danger)]"
                }
              >
                {tuPoMingXi.kongQiaoBonus >= 0 ? "+" : ""}
                {tuPoMingXi.kongQiaoBonus.toFixed(1)}
              </span>
            </div>
            {tuPoMingXi.chongTuJianYi > 0 && (
              <div className="flex justify-between">
                <span>道痕冲突</span>
                <span className="text-[var(--xian-danger)]">
                  -{(tuPoMingXi.chongTuJianYi * 100).toFixed(0)}%
                </span>
              </div>
            )}
            <div className="flex justify-between border-t border-[var(--xian-line)] pt-1 mt-1">
              <span className="text-[var(--xian-primary)]">最终</span>
              <span className="text-[var(--xian-gold)] font-bold">
                {tuPoMingXi.lv.toFixed(1)}%
              </span>
            </div>
          </div>
        )}

        {/* 失败后果 */}
        <div className="mb-5 p-3 bg-[var(--xian-danger)]/10 border border-[var(--xian-danger)]/30">
          <span className="font-mono text-[10px] text-[var(--xian-danger)] tracking-wider block mb-1">
            失败后果
          </span>
          <p className="font-mono text-xs text-[var(--xian-danger)]/80 leading-relaxed">
            {tuPoData.shiBaiHouGuo}
          </p>
        </div>

        {/* 修为未满时引导打坐（仅四转及以下；五转直接走升仙，不显示） */}
        {xiuShi.zhuanShu <= 4 &&
          xiuShi.xiaoJingJie !== GuShiXiaoJingJie.DIAN_FENG && (
            <Link
              href="/xian-ji"
              className="block mb-3 text-center font-mono text-[11px] text-[var(--xian-gold)] underline tracking-wider"
            >
              前往仙籍打坐修行 →
            </Link>
          )}

        {/* 突破按钮 */}
        <GuButton
          variant={isShengXian ? "gold" : "primary"}
          size="lg"
          disabled={!canTuPo || isMaxLevel}
          onClick={onTuPoClick}
          className="w-full"
        >
          {isMaxLevel
            ? "已至巅峰"
            : canTuPo
            ? isShengXian
              ? "冲击升仙大关"
              : "开始突破"
            : disabledReason}
        </GuButton>
      </GuCard>
    </motion.div>
  );
}

// ========== 十绝体压力面板 ==========
function ShiJueTiPanel() {
  const xiuShi = useXiuShiStore((s) => s.xiuShi);
  const kongQiaoYaLi = useXiuShiStore(selectKongQiaoYaLi);
  const baoTiJingGao = useXiuShiStore((s) => s.baoTiJingGao);
  const yiBaoTi = useXiuShiStore(selectYiBaoTi);
  const huanJieKongQiaoYaLi = useXiuShiStore(
    (s) => s.huanJieKongQiaoYaLi
  );
  const guanBiBaoTiJingGao = useXiuShiStore((s) => s.guanBiBaoTiJingGao);
  const getZhenYuanHuiFuBeiLv = useXiuShiStore((s) => s.getZhenYuanHuiFuBeiLv);
  const [huanJieFanKui, setHuanJieFanKui] = useState<{
    ok: boolean;
    msg: string;
  } | null>(null);

  // 压力等级判断
  const isJingGao = kongQiaoYaLi >= SHI_JUE_TI_KONG_QIAO_YA_LI.JING_BAO_YU_ZHI;
  const isWeiXian = kongQiaoYaLi >= SHI_JUE_TI_KONG_QIAO_YA_LI.WEI_XIAN_YU_ZHI;
  const yaLiPercent = (kongQiaoYaLi / SHI_JUE_TI_KONG_QIAO_YA_LI.BAO_TI_YU_ZHI) * 100;

  // 压力颜色
  const yaLiColor = isWeiXian
    ? "var(--xian-danger)"
    : isJingGao
      ? "var(--xian-gold)"
      : "var(--xian-primary)";

  // 真元恢复倍率
  const huiFuBeiLv = getZhenYuanHuiFuBeiLv();

  const huanJieYaLi = (fangShi: "元石" | "真元") => {
    setHuanJieFanKui(huanJieKongQiaoYaLi(fangShi));
  };

  if (xiuShi.shiJueTi === "无" || xiuShi.zhuanShu >= 6) return null;

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.4 }}
      >
        <GuCard
          className="p-4"
          variant={isWeiXian ? "blood" : isJingGao ? "gold" : "default"}
          glow={isJingGao}
        >
          {/* 标题 */}
          <div className="flex items-center justify-between mb-3">
            <h3
              className="title-serif text-sm tracking-wider flex items-center gap-2"
              style={{ color: yaLiColor }}
            >
              <span
                className="w-1.5 h-1.5 animate-breathe"
                style={{ backgroundColor: yaLiColor }}
              />
              {xiuShi.shiJueTi} · 空窍压力
            </h3>
            <span className="font-mono text-[10px] text-[var(--xian-muted)]">
              特殊体质
            </span>
          </div>

          {/* 十绝体特性说明 */}
          <div className="mb-3 p-2 bg-[var(--xian-base)]/50 border border-[var(--xian-line)]/50">
            <div className="grid grid-cols-2 gap-2">
              <div className="flex flex-col">
                <span className="font-mono text-[10px] text-[var(--xian-muted)]">
                  真元恢复
                </span>
                <span className="font-mono text-xs text-[var(--xian-primary)] font-bold">
                  {huiFuBeiLv}倍速度
                </span>
              </div>
              <div className="flex flex-col">
                <span className="font-mono text-[10px] text-[var(--xian-muted)]">
                  气运上限
                </span>
                <span className="font-mono text-xs text-[var(--xian-danger)] font-bold">
                  {xiuShi.qiYunShangXian}
                </span>
              </div>
            </div>
            <p className="font-mono text-[10px] text-[var(--xian-muted)] mt-2 leading-relaxed">
              十绝体真元运转远超常人，然空窍承受巨大压力，且气运断绝，修行之路凶险万分。
            </p>
          </div>

          {/* 压力数值 */}
          <div className="mb-3">
            <div className="flex items-center justify-between mb-1.5">
              <span className="font-mono text-[10px] text-[var(--xian-muted)] tracking-wider">
                空窍压力
              </span>
              <span
                className="font-mono text-sm font-bold"
                style={{ color: yaLiColor }}
              >
                {kongQiaoYaLi} / {SHI_JUE_TI_KONG_QIAO_YA_LI.BAO_TI_YU_ZHI}
              </span>
            </div>
            <div className="w-full h-2 bg-[var(--xian-line)] skew-progress overflow-hidden relative">
              {/* 警告阈值标记线 */}
              <div
                className="absolute top-0 bottom-0 w-px bg-[var(--xian-gold)]/60"
                style={{
                  left: `${(SHI_JUE_TI_KONG_QIAO_YA_LI.JING_BAO_YU_ZHI / SHI_JUE_TI_KONG_QIAO_YA_LI.BAO_TI_YU_ZHI) * 100}%`,
                }}
              />
              {/* 危险阈值标记线 */}
              <div
                className="absolute top-0 bottom-0 w-px bg-[var(--xian-danger)]/80"
                style={{
                  left: `${(SHI_JUE_TI_KONG_QIAO_YA_LI.WEI_XIAN_YU_ZHI / SHI_JUE_TI_KONG_QIAO_YA_LI.BAO_TI_YU_ZHI) * 100}%`,
                }}
              />
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${yaLiPercent}%` }}
                transition={{ duration: 0.5, ease: "easeOut" }}
                className="h-full"
                style={{
                  backgroundColor: yaLiColor,
                  boxShadow: isWeiXian ? `0 0 8px ${yaLiColor}` : "none",
                }}
              />
            </div>
            {/* 阈值标注 */}
            <div className="flex justify-between mt-1">
              <span className="font-mono text-[9px] text-[var(--xian-muted)]">
                安全
              </span>
              <span className="font-mono text-[9px] text-[var(--xian-gold)]">
                警告·{SHI_JUE_TI_KONG_QIAO_YA_LI.JING_BAO_YU_ZHI}
              </span>
              <span className="font-mono text-[9px] text-[var(--xian-danger)]">
                危险·{SHI_JUE_TI_KONG_QIAO_YA_LI.WEI_XIAN_YU_ZHI}
              </span>
              <span className="font-mono text-[9px] text-[var(--xian-danger)]">
                爆体
              </span>
            </div>
          </div>

          {/* 警告信息 */}
          {yiBaoTi && (
            <div className="mb-3 p-2 bg-[var(--xian-danger)]/20 border border-[var(--xian-danger)]/60">
              <p className="font-mono text-[11px] text-[var(--xian-danger)] animate-breathe font-bold">
                ⚠ 爆体！空窍压力已达极限，身受重创！
              </p>
            </div>
          )}
          {isWeiXian && !yiBaoTi && (
            <div className="mb-3 p-2 bg-[var(--xian-danger)]/15 border border-[var(--xian-danger)]/50">
              <p className="font-mono text-[11px] text-[var(--xian-danger)] animate-breathe">
                ⚠ 危险！空窍压力过高，随时有爆体风险！
              </p>
            </div>
          )}
          {isJingGao && !isWeiXian && (
            <div className="mb-3 p-2 bg-[var(--xian-gold)]/15 border border-[var(--xian-gold)]/50">
              <p className="font-mono text-[11px] text-[var(--xian-gold)]">
                ⚠ 警告：空窍压力偏高，请注意缓解。
              </p>
            </div>
          )}

          {/* 缓解手段 */}
          <div>
            <span className="font-mono text-[10px] text-[var(--xian-muted)] tracking-wider block mb-2">
              缓解手段 · 游戏化补全
            </span>
            <div className="space-y-1.5">
              {SHI_JUE_TI_HUAN_JIE.map((item) => {
                const peiZhi = SHI_JUE_TI_HUAN_JIE_PEI_ZHI[item.fangShi];
                const ziYuanBuZu =
                  item.fangShi === "元石"
                    ? xiuShi.yuanShi < peiZhi.XIAO_HAO
                    : getNengLiangYuLiang(xiuShi) < peiZhi.XIAO_HAO;
                const disabled = kongQiaoYaLi <= 0 || ziYuanBuZu;
                return (
                  <button
                    key={item.fangShi}
                    type="button"
                    disabled={disabled}
                    onClick={() => huanJieYaLi(item.fangShi)}
                    className="w-full flex items-center justify-between gap-2 py-2 px-2 bg-[var(--xian-base)]/50 text-left hover:bg-[#1a2522] transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <span className="font-mono text-xs text-[var(--xian-primary)]/80">
                      {item.name}
                    </span>
                    <span className="font-mono text-[10px] text-[var(--xian-muted)] text-right">
                      {item.fangShi} -{peiZhi.XIAO_HAO}
                      {item.fangShi === "元石" ? " 块" : " 点"} · 压力 -{peiZhi.YA_LI}
                      {kongQiaoYaLi <= 0
                        ? "（无需缓解）"
                        : ziYuanBuZu
                          ? "（资源不足）"
                          : ""}
                    </span>
                  </button>
                );
              })}
            </div>
            {huanJieFanKui && (
              <p
                className="font-mono text-[10px] mt-2 leading-relaxed"
                style={{
                  color: huanJieFanKui.ok
                    ? "var(--xian-primary)"
                    : "var(--xian-danger)",
                }}
              >
                {huanJieFanKui.msg}
              </p>
            )}
          </div>
        </GuCard>
      </motion.div>

      {/* 爆体警告弹窗 */}
      <AnimatePresence>
        {baoTiJingGao && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[95] flex items-center justify-center p-6"
          >
            <div
              className="absolute inset-0 bg-black/80"
              onClick={guanBiBaoTiJingGao}
            />
            <motion.div
              initial={{ scale: 0.8, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative w-full max-w-sm"
            >
              <GuCard variant="blood" glow className="p-6 text-center">
                {/* 警告图标 */}
                <motion.div
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 0.8, repeat: Infinity }}
                  className="w-16 h-16 mx-auto mb-4 rounded-full bg-[var(--xian-danger)]/20 border-2 border-[var(--xian-danger)] flex items-center justify-center"
                  style={{ borderRadius: "50%" }}
                >
                  <span className="text-3xl">⚠</span>
                </motion.div>

                <h3 className="title-serif text-2xl text-[var(--xian-danger)] tracking-[0.2em] mb-3">
                  {yiBaoTi ? "爆 体 警 告" : "走 火 警 告"}
                </h3>

                <div className="w-full h-0.5 bg-[var(--xian-danger)]/40 mb-4" />

                <p className="font-mono text-sm text-[var(--xian-danger)]/90 leading-relaxed mb-2">
                  空窍压力已突破危险阈值，{yiBaoTi ? "爆体" : "走火入魔"}已自动结算。
                </p>
                <p className="font-mono text-xs text-[var(--xian-primary)]/60 leading-relaxed mb-6">
                  游戏化补全：寿元 -{SHI_JUE_TI_ZOU_HUO_RU_MO.SHOU_YUAN_KOU_CHU} 年，
                  道痕损耗 {SHI_JUE_TI_ZOU_HUO_RU_MO.DAO_HEN_SUN_HAI * 100}%。
                  <br />
                  同一风险状态不会重复扣减，请以元石或真元缓解压力。
                </p>

                <div className="space-y-2">
                  <button
                    onClick={guanBiBaoTiJingGao}
                    className="w-full py-2.5 font-mono text-xs tracking-wider border border-[var(--xian-danger)] text-[var(--xian-danger)] hover:bg-[var(--xian-danger)]/10 transition-colors"
                  >
                    速去镇压
                  </button>
                </div>
              </GuCard>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

// ========== 升仙弹窗 - 碎窍阶段 ==========
function SuiQiaoJieDuan({ onComplete, chengGongLv }: { onComplete: (success: boolean) => void; chengGongLv: number }) {
  const [zhenYuan, setZhenYuan] = useState(100);
  const [kongQiaoPoSui, setKongQiaoPoSui] = useState(0);
  // 动态成功率（随道痕/流派境界/蛊虫/空窍成数提升），统一来自 @/lib/chengGongLv
  const successRate = chengGongLv > 0 ? chengGongLv : 0.1;
  // 判定回调走 ref：避免父组件重渲染导致 effect 重启、重复掷骰或动画回放
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    let judgeTimer: ReturnType<typeof setTimeout> | null = null;
    let judged = false;
    // 真元外泄动画 - 约2秒完成
    const zhenYuanTimer = setInterval(() => {
      setZhenYuan((prev) => {
        if (prev <= 0) {
          clearInterval(zhenYuanTimer);
          return 0;
        }
        return Math.max(0, prev - 4);
      });
    }, 80);

    // 空窍碎裂进度 - 约2秒完成
    const poSuiTimer = setInterval(() => {
      setKongQiaoPoSui((prev) => {
        if (prev >= 100) {
          clearInterval(poSuiTimer);
          // 碎窍完成后仅判定一次成功率
          if (!judged) {
            judged = true;
            judgeTimer = setTimeout(() => {
              const roll = Math.random() * 100;
              onCompleteRef.current(roll < successRate);
            }, 400);
          }
          return 100;
        }
        return Math.min(100, prev + 4);
      });
    }, 80);

    return () => {
      clearInterval(zhenYuanTimer);
      clearInterval(poSuiTimer);
      if (judgeTimer) clearTimeout(judgeTimer);
    };
  }, [successRate]);

  // 震动强度随碎裂进度增加
  const shakeIntensity = kongQiaoPoSui > 50 ? 8 : kongQiaoPoSui > 30 ? 4 : 2;
  const flashIntensity = kongQiaoPoSui > 60 ? 0.4 : kongQiaoPoSui > 30 ? 0.2 : 0.1;

  return (
    <div className="flex flex-col items-center justify-center h-full relative overflow-hidden">
      {/* 红色闪烁背景 */}
      <motion.div
        animate={{
          opacity: [flashIntensity * 0.5, flashIntensity, flashIntensity * 0.5],
        }}
        transition={{
          duration: 0.3,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="absolute inset-0 bg-[var(--xian-danger)] pointer-events-none"
      />

      {/* 阶段标题 */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{
          opacity: 1,
          y: [0, shakeIntensity / 4, -shakeIntensity / 4, 0],
        }}
        transition={{
          opacity: { duration: 0.5 },
          y: { duration: 0.15, repeat: Infinity, ease: "easeInOut" },
        }}
        className="mb-8 z-10"
      >
        <h2 className="title-serif text-3xl text-[var(--xian-danger)] tracking-[0.3em] mb-2">
          第一阶段
        </h2>
        <h1 className="title-serif text-5xl text-white tracking-[0.2em]">
          碎 窍
        </h1>
      </motion.div>

      {/* 空窍碎裂动画 - 带震动 */}
      <motion.div
        animate={{
          x: [
            -shakeIntensity,
            shakeIntensity,
            -shakeIntensity * 0.8,
            shakeIntensity * 0.8,
            0,
          ],
        }}
        transition={{
          duration: 0.2,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="relative w-48 h-48 mb-8 z-10"
      >
        {/* 红色光晕外层 */}
        <motion.div
          animate={{
            scale: [1, 1.15, 1],
            opacity: [0.3, 0.6, 0.3],
          }}
          transition={{
            duration: 0.4,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute -inset-4 bg-[var(--xian-danger)]/30 rounded-full blur-xl"
          style={{ borderRadius: "50%" }}
        />
        {/* 空窍外圈 */}
        <motion.div
          animate={{
            scale: [1, 1.08, 1],
            opacity: [1, 0.7, 1],
            borderColor: ["rgba(239,68,68,0.5)", "rgba(239,68,68,1)", "rgba(239,68,68,0.5)"],
          }}
          transition={{
            duration: 0.3,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute inset-0 border-2 border-[var(--xian-danger)]/50 rounded-full"
          style={{ borderRadius: "50%" }}
        />
        {/* 空窍内圈 */}
        <motion.div
          animate={{
            scale: [0.8, 0.92, 0.8],
          }}
          transition={{
            duration: 0.4,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute inset-4 border border-[var(--xian-danger)]/40 rounded-full"
          style={{ borderRadius: "50%" }}
        />
        {/* 中心真元 - 随碎裂加剧而躁动 */}
        <div className="absolute inset-0 flex items-center justify-center">
          <motion.div
            animate={{
              scale: zhenYuan / 100,
              opacity: zhenYuan / 100,
              rotate: kongQiaoPoSui > 50 ? [0, 10, -10, 0] : 0,
            }}
            transition={{
              scale: { duration: 0.1 },
              opacity: { duration: 0.1 },
              rotate: { duration: 0.2, repeat: Infinity },
            }}
            className="w-16 h-16 bg-[var(--xian-gold)]/80 rounded-full blur-sm"
            style={{ borderRadius: "50%" }}
          />
        </div>
        {/* 裂纹效果 - 更多更密集的裂纹 */}
        {kongQiaoPoSui > 20 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: kongQiaoPoSui / 100 }}
            className="absolute inset-0"
          >
            {[...Array(12)].map((_, i) => (
              <motion.div
                key={i}
                initial={{ scaleX: 0 }}
                animate={{ scaleX: kongQiaoPoSui > 20 + i * 6 ? 1 : 0 }}
                transition={{ duration: 0.2 }}
                className="absolute top-1/2 left-1/2 w-24 h-0.5 bg-[var(--xian-danger)]/70 origin-left"
                style={{
                  transform: `rotate(${i * 30}deg)`,
                }}
              />
            ))}
            {/* 细碎裂纹 */}
            {kongQiaoPoSui > 60 && [...Array(8)].map((_, i) => (
              <motion.div
                key={`sub-${i}`}
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.3, delay: i * 0.05 }}
                className="absolute top-1/2 left-1/2 w-12 h-px bg-[var(--xian-danger)]/50 origin-left"
                style={{
                  transform: `rotate(${i * 45 + 15}deg) translateY(${10 + i * 3}px)`,
                }}
              />
            ))}
          </motion.div>
        )}
        {/* 碎片飞溅效果 */}
        {kongQiaoPoSui > 70 && [...Array(6)].map((_, i) => (
          <motion.div
            key={`frag-${i}`}
            initial={{ scale: 0, x: 0, y: 0, opacity: 1 }}
            animate={{
              scale: [0, 1, 0.5],
              x: Math.cos((i * 60 * Math.PI) / 180) * 60,
              y: Math.sin((i * 60 * Math.PI) / 180) * 60,
              opacity: [1, 0.8, 0],
            }}
            transition={{
              duration: 0.8,
              delay: (kongQiaoPoSui - 70) / 30 * i * 0.1,
              ease: "easeOut",
            }}
            className="absolute top-1/2 left-1/2 w-2 h-2 bg-[var(--xian-danger)]/60 -translate-x-1/2 -translate-y-1/2"
          />
        ))}
      </motion.div>

      {/* 阶段说明文字 */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="mb-4 px-6 text-center z-10"
      >
        <p className="font-mono text-xs text-[var(--xian-muted)] leading-relaxed">
          引毕生真元冲击空窍壁障，以求破碎凡躯，脱胎换骨。
          <br />
          此为升仙第一难关，稍有不慎便空窍崩裂而亡。
        </p>
      </motion.div>

      {/* 代价与成功率前置披露：进入演出后看不到背后的突破卡片，避免「花掉元石才知道成功率」 */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="mb-4 font-mono text-[11px] text-[var(--xian-gold)]/80 tracking-wider z-10 text-center px-6"
      >
        本次仪式：元石 × {SHENG_XIAN_XIAO_HAO_YUAN_SHI}（失败不退还）｜成功率{" "}
        {successRate.toFixed(1)}%
      </motion.p>

      {/* 真元外泄数值 */}
      <div className="w-64 mb-4 z-10">
        <div className="flex items-center justify-between mb-1.5">
          <span className="font-mono text-xs text-[var(--xian-muted)]">真元余量</span>
          <span className="font-mono text-sm text-[var(--xian-gold)] font-bold">
            {zhenYuan}%
          </span>
        </div>
        <div className="w-full h-2 bg-[#1a1a1a] skew-progress overflow-hidden">
          <motion.div
            className="h-full bg-[var(--xian-gold)]"
            style={{ width: `${zhenYuan}%` }}
          />
        </div>
      </div>

      {/* 碎裂进度 */}
      <div className="w-64 mb-4 z-10">
        <div className="flex items-center justify-between mb-1.5">
          <span className="font-mono text-xs text-[var(--xian-muted)]">空窍碎裂</span>
          <span className="font-mono text-sm text-[var(--xian-danger)] font-bold">
            {Math.floor(kongQiaoPoSui)}%
          </span>
        </div>
        <div className="w-full h-2 bg-[#1a1a1a] skew-progress overflow-hidden">
          <motion.div
            className="h-full bg-[var(--xian-danger)]"
            style={{ width: `${kongQiaoPoSui}%` }}
          />
        </div>
      </div>

      {/* 状态文字 */}
      <motion.p
        animate={{ opacity: [1, 0.4, 1] }}
        transition={{ duration: 0.8, repeat: Infinity }}
        className="font-mono text-sm text-[var(--xian-danger)] tracking-wider z-10"
      >
        空窍碎裂中……
      </motion.p>
    </div>
  );
}

// ========== 升仙弹窗 - 纳气阶段 ==========
function NaQiJieDuan({ onComplete, isSuccess }: { onComplete: () => void; isSuccess: boolean }) {
  const [tianQi, setTianQi] = useState(0);
  const [diQi, setDiQi] = useState(0);
  const [renQi, setRenQi] = useState(0);
  const [conflict, setConflict] = useState(false);

  useEffect(() => {
    // 三气进度 - 约2.5秒完成
    const tianQiTimer = setInterval(() => {
      setTianQi((prev) => {
        if (prev >= 100) {
          clearInterval(tianQiTimer);
          return 100;
        }
        return Math.min(100, prev + Math.random() * 5 + 2);
      });
    }, 100);

    const diQiTimer = setInterval(() => {
      setDiQi((prev) => {
        if (prev >= 100) {
          clearInterval(diQiTimer);
          return 100;
        }
        return Math.min(100, prev + Math.random() * 4.5 + 1.5);
      });
    }, 110);

    const renQiTimer = setInterval(() => {
      setRenQi((prev) => {
        if (prev >= 100) {
          clearInterval(renQiTimer);
          return 100;
        }
        return Math.min(100, prev + Math.random() * 4 + 1);
      });
    }, 120);

    // 检查是否全部完成
    const checkTimer = setInterval(() => {
      if (tianQi >= 100 && diQi >= 100 && renQi >= 100) {
        clearInterval(checkTimer);
        if (isSuccess) {
          setTimeout(() => onComplete(), 600);
        } else {
          // 失败：三气冲突
          setConflict(true);
        }
      }
    }, 150);

    return () => {
      clearInterval(tianQiTimer);
      clearInterval(diQiTimer);
      clearInterval(renQiTimer);
      clearInterval(checkTimer);
    };
  }, [onComplete, isSuccess, tianQi, diQi, renQi]);

  const totalQi = (tianQi + diQi + renQi) / 3;

  return (
    <div className="flex flex-col items-center justify-center h-full relative overflow-hidden">
      {/* 背景渐变光晕 */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `radial-gradient(ellipse at center, 
            rgba(0,206,209,${tianQi / 400}) 0%, 
            rgba(255,215,0,${diQi / 400}) 40%, 
            rgba(239,68,68,${renQi / 400}) 70%, 
            transparent 100%)`,
        }}
      />

      {/* 阶段标题 */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6 z-10"
      >
        <h2 className="title-serif text-3xl text-[var(--xian-gold)] tracking-[0.3em] mb-2">
          第二阶段
        </h2>
        <h1 className="title-serif text-5xl text-white tracking-[0.2em]">
          纳 气
        </h1>
      </motion.div>

      {/* 阶段说明文字 */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="mb-6 px-6 text-center z-10"
      >
        <p className="font-mono text-xs text-[var(--xian-muted)] leading-relaxed">
          碎窍之后，纳天地人三气入体，
          <br />
          三气交汇，方能铸就仙窍之基。
        </p>
      </motion.div>

      {/* 三气汇聚旋转动画 */}
      <div className="relative w-64 h-64 mb-6 z-10">
        {/* 旋转轨道外圈 */}
        <motion.div
          animate={{
            rotate: totalQi > 0 ? 360 : 0,
            opacity: totalQi / 100,
          }}
          transition={{
            duration: 6,
            repeat: Infinity,
            ease: "linear",
          }}
          className="absolute inset-0 border border-white/10 rounded-full"
          style={{ borderRadius: "50%" }}
        />

        {/* 天气 - 青色，从上方螺旋汇聚 */}
        <motion.div
          animate={{
            y: tianQi > 0 ? [0, 40, 0] : 0,
            x: tianQi > 0 ? [0, 20, -20, 0] : 0,
            opacity: tianQi / 100,
            rotate: tianQi > 0 ? [0, 360] : 0,
          }}
          transition={{
            y: { duration: 3, repeat: Infinity, ease: "easeInOut" },
            x: { duration: 4, repeat: Infinity, ease: "easeInOut" },
            rotate: { duration: 8, repeat: Infinity, ease: "linear" },
            opacity: { duration: 0.5 },
          }}
          className="absolute top-2 left-1/2 -translate-x-1/2"
        >
          {/* 天气气流柱 */}
          <div className="relative w-6 h-24">
            <motion.div
              animate={{ scaleY: [1, 1.3, 1], opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 1.5, repeat: Infinity }}
              className="absolute inset-0 bg-gradient-to-b from-cyan-400/60 to-cyan-400/0 blur-md rounded-full"
              style={{ borderRadius: "50%" }}
            />
            <motion.div
              animate={{ y: [0, 20, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="absolute top-0 left-1/2 -translate-x-1/2 w-3 h-3 bg-cyan-300 rounded-full blur-sm"
              style={{ borderRadius: "50%" }}
            />
          </div>
          <span className="absolute -bottom-5 left-1/2 -translate-x-1/2 font-mono text-[10px] text-cyan-400 whitespace-nowrap">
            天气
          </span>
        </motion.div>

        {/* 地气 - 黄色，从下方螺旋汇聚 */}
        <motion.div
          animate={{
            y: diQi > 0 ? [0, -40, 0] : 0,
            x: diQi > 0 ? [0, -20, 20, 0] : 0,
            opacity: diQi / 100,
            rotate: diQi > 0 ? [0, -360] : 0,
          }}
          transition={{
            y: { duration: 3.5, repeat: Infinity, ease: "easeInOut" },
            x: { duration: 4.5, repeat: Infinity, ease: "easeInOut" },
            rotate: { duration: 10, repeat: Infinity, ease: "linear" },
            opacity: { duration: 0.5 },
          }}
          className="absolute bottom-2 left-1/2 -translate-x-1/2"
        >
          {/* 地气气流柱 */}
          <div className="relative w-6 h-24">
            <motion.div
              animate={{ scaleY: [1, 1.3, 1], opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 1.8, repeat: Infinity }}
              className="absolute inset-0 bg-gradient-to-t from-yellow-400/60 to-yellow-400/0 blur-md rounded-full"
              style={{ borderRadius: "50%" }}
            />
            <motion.div
              animate={{ y: [0, -20, 0] }}
              transition={{ duration: 2.5, repeat: Infinity }}
              className="absolute bottom-0 left-1/2 -translate-x-1/2 w-3 h-3 bg-yellow-300 rounded-full blur-sm"
              style={{ borderRadius: "50%" }}
            />
          </div>
          <span className="absolute -top-5 left-1/2 -translate-x-1/2 font-mono text-[10px] text-yellow-400 whitespace-nowrap">
            地气
          </span>
        </motion.div>

        {/* 人气 - 红色，环绕旋转汇聚 */}
        <motion.div
          animate={{
            rotate: renQi > 0 ? 360 : 0,
            opacity: renQi / 100,
          }}
          transition={{
            duration: 5,
            repeat: Infinity,
            ease: "linear",
          }}
          className="absolute inset-6"
        >
          {/* 人气环 */}
          <div className="relative w-full h-full">
            <motion.div
              animate={{ scale: [1, 1.05, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="absolute inset-0 border-2 border-red-500/30 rounded-full"
              style={{ borderRadius: "50%" }}
            />
            {/* 人气粒子 */}
            {[...Array(6)].map((_, i) => (
              <motion.div
                key={i}
                animate={{
                  scale: [1, 1.5, 1],
                  opacity: [0.6, 1, 0.6],
                }}
                transition={{
                  duration: 1.5,
                  delay: i * 0.25,
                  repeat: Infinity,
                }}
                className="absolute top-1/2 left-1/2 w-2 h-2 bg-red-400 rounded-full -translate-x-1/2 -translate-y-1/2 blur-sm"
                style={{
                  borderRadius: "50%",
                  transformOrigin: "center center",
                  transform: `rotate(${i * 60}deg) translateY(-40px)`,
                }}
              />
            ))}
          </div>
        </motion.div>

        {/* 中心三气融合点 */}
        <div className="absolute inset-0 flex items-center justify-center">
          <motion.div
            animate={{
              scale: conflict
                ? [1, 1.8, 0]
                : [
                    0.4 + totalQi / 200,
                    0.6 + totalQi / 150,
                    0.4 + totalQi / 200,
                  ],
              opacity: conflict ? [1, 0.5, 0] : Math.min(1, totalQi / 60 + 0.2),
              boxShadow: conflict
                ? "0 0 40px rgba(239,68,68,0.8)"
                : `0 0 ${totalQi}px rgba(255,215,0,${totalQi / 200})`,
            }}
            transition={{
              duration: conflict ? 0.6 : 2.5,
              repeat: conflict ? 0 : Infinity,
              ease: "easeInOut",
            }}
            className={`w-14 h-14 rounded-full blur-md ${
              conflict
                ? "bg-gradient-to-br from-red-500 to-red-700"
                : "bg-gradient-to-br from-cyan-400 via-yellow-300 to-red-400"
            }`}
            style={{ borderRadius: "50%" }}
          />
          {/* 融合核心 */}
          {totalQi > 50 && !conflict && (
            <motion.div
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.5 }}
              className="absolute w-6 h-6 bg-white/80 rounded-full"
              style={{ borderRadius: "50%" }}
            />
          )}
        </div>

        {/* 三气旋转轨迹线 */}
        {totalQi > 30 && !conflict && (
          <motion.div
            animate={{ rotate: 360, opacity: totalQi / 100 }}
            transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
            className="absolute inset-8 border border-dashed border-white/20 rounded-full"
            style={{ borderRadius: "50%" }}
          />
        )}
      </div>

      {/* 三气进度条 */}
      <div className="w-72 space-y-3 mb-4 z-10">
        {/* 天气 - 青色 */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <span className="font-mono text-xs text-cyan-400">天气 · 清灵之气</span>
            <span className="font-mono text-xs text-cyan-400 font-bold">
              {Math.floor(tianQi)}%
            </span>
          </div>
          <div className="w-full h-1.5 bg-[#1a1a1a] skew-progress overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-cyan-500 to-cyan-300"
              style={{ width: `${tianQi}%` }}
            />
          </div>
        </div>
        {/* 地气 - 黄色 */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <span className="font-mono text-xs text-yellow-400">地气 · 厚重之气</span>
            <span className="font-mono text-xs text-yellow-400 font-bold">
              {Math.floor(diQi)}%
            </span>
          </div>
          <div className="w-full h-1.5 bg-[#1a1a1a] skew-progress overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-yellow-500 to-yellow-300"
              style={{ width: `${diQi}%` }}
            />
          </div>
        </div>
        {/* 人气 - 红色 */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <span className="font-mono text-xs text-red-400">人气 · 精血之气</span>
            <span className="font-mono text-xs text-red-400 font-bold">
              {Math.floor(renQi)}%
            </span>
          </div>
          <div className="w-full h-1.5 bg-[#1a1a1a] skew-progress overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-red-500 to-red-400"
              style={{ width: `${renQi}%` }}
            />
          </div>
        </div>
      </div>

      {/* 状态文字 */}
      <motion.p
        animate={{ opacity: [1, 0.4, 1] }}
        transition={{ duration: 1.2, repeat: Infinity }}
        className={`font-mono text-sm tracking-wider z-10 ${
          conflict ? "text-[var(--xian-danger)]" : "text-[var(--xian-gold)]"
        }`}
      >
        {conflict ? "三气冲突！爆体而亡……" : "天地人三气交汇融合中……"}
      </motion.p>
    </div>
  );
}

// ========== 升仙弹窗 - 师法自然阶段 ==========
function ShiFaZiRanJieDuan({ onComplete, liuPai = "力道" }: { onComplete: (liuPai: string) => void; liuPai?: string }) {
  const [faZeSuipian, setFaZeSuipian] = useState<string[]>([]);
  const [jinDu, setJinDu] = useState(0);
  const [liuPaiQingXiang, setLiuPaiQingXiang] = useState(liuPai);

  // 预计算粒子的随机属性（避免渲染期调用Math.random）
  const particleData = useMemo(() => {
    return [...Array(12)].map((_, i) => ({
      yOffset: -60 - ((i * 37) % 40),
      xOffset: (i % 2 === 0 ? 1 : -1) * (20 + ((i * 23) % 30)),
      duration: 2 + ((i * 17) % 100) / 100,
      delay: i * 0.15,
    }));
  }, []);

  useEffect(() => {
    // 随机展示法则碎片
    const addSuipian = () => {
      const randomIndex = Math.floor(Math.random() * FA_ZE_SUIPIAN_CHI.length);
      const suipian = FA_ZE_SUIPIAN_CHI[randomIndex];
      setFaZeSuipian((prev) => [...prev.slice(-5), suipian]);
    };

    const suipianTimer = setInterval(addSuipian, 500);
    addSuipian();

    // 进度增长 - 约2秒完成
    const jinDuTimer = setInterval(() => {
      setJinDu((prev) => {
        if (prev >= 100) {
          clearInterval(jinDuTimer);
          clearInterval(suipianTimer);
          setTimeout(() => onComplete(liuPaiQingXiang), 400);
          return 100;
        }
        return Math.min(100, prev + 2.5);
      });
    }, 50);

    return () => {
      clearInterval(suipianTimer);
      clearInterval(jinDuTimer);
    };
  }, [onComplete, liuPaiQingXiang]);

  return (
    <div className="flex flex-col items-center justify-center h-full relative overflow-hidden">
      {/* 金色光芒扩散背景 */}
      <motion.div
        animate={{
          scale: [1, 1.5, 1],
          opacity: [0.2, 0.4, 0.2],
        }}
        transition={{
          duration: 3,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(circle at center, rgba(255,215,0,0.3) 0%, rgba(255,215,0,0.1) 40%, transparent 70%)",
        }}
      />

      {/* 阶段标题 */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6 z-10"
      >
        <h2 className="title-serif text-3xl text-[var(--xian-gold)] tracking-[0.3em] mb-2">
          第三阶段
        </h2>
        <h1 className="title-serif text-5xl text-white tracking-[0.2em]">
          师法自然
        </h1>
      </motion.div>

      {/* 阶段说明文字 */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="mb-6 px-6 text-center z-10"
      >
        <p className="font-mono text-xs text-[var(--xian-muted)] leading-relaxed">
          三气既定，感悟天地法则于周身，
          <br />
          师法自然，方能明了大道之理。
        </p>
      </motion.div>

      {/* 法则领悟动画 - 金色光芒 */}
      <div className="relative w-72 h-52 mb-6 z-10">
        {/* 向外扩散的金色光环 */}
        {[...Array(3)].map((_, i) => (
          <motion.div
            key={i}
            animate={{
              scale: [0.3, 1.2],
              opacity: [0.6, 0],
            }}
            transition={{
              duration: 2.5,
              delay: i * 0.8,
              repeat: Infinity,
              ease: "easeOut",
            }}
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 border border-[var(--xian-gold)]/40 rounded-full"
            style={{ borderRadius: "50%" }}
          />
        ))}

        {/* 浮动的金色法则碎片文字 */}
        {faZeSuipian.map((text, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 30, scale: 0.8 }}
            animate={{
              opacity: [0, 1, 0],
              y: [30, -30, -80],
              x: [0, (index % 2 === 0 ? 1 : -1) * 30, (index % 2 === 0 ? 1 : -1) * 15],
            }}
            transition={{
              duration: 3.5,
              ease: "easeOut",
            }}
            className="absolute left-1/2 -translate-x-1/2 font-mono text-xs whitespace-nowrap"
            style={{
              top: `${50 - index * 12}%`,
              color: `rgba(255, 215, 0, ${0.5 + index * 0.1})`,
              textShadow: "0 0 8px rgba(255,215,0,0.5)",
            }}
          >
            {text}
          </motion.div>
        ))}

        {/* 中心金色光点 - 悟道之心 */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2">
          <motion.div
            animate={{
              scale: [1, 1.4, 1],
              opacity: [0.6, 1, 0.6],
              boxShadow: [
                "0 0 20px rgba(255,215,0,0.5)",
                "0 0 50px rgba(255,215,0,0.9)",
                "0 0 20px rgba(255,215,0,0.5)",
              ],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="w-10 h-10 bg-gradient-to-br from-yellow-200 to-[var(--xian-gold)] rounded-full blur-sm"
            style={{ borderRadius: "50%" }}
          />
          {/* 内芯 */}
          <motion.div
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 bg-white/90 rounded-full"
            style={{ borderRadius: "50%" }}
          />
        </div>

        {/* 飘散的金色光点粒子 */}
        {jinDu > 30 &&
          particleData.map((p, i) => (
            <motion.div
              key={`particle-${i}`}
              animate={{
                y: [0, p.yOffset],
                x: [0, p.xOffset],
                opacity: [0, 1, 0],
                scale: [0, 1, 0.5],
              }}
              transition={{
                duration: p.duration,
                delay: p.delay,
                repeat: Infinity,
                ease: "easeOut",
              }}
              className="absolute bottom-8 left-1/2 w-1.5 h-1.5 bg-yellow-300 rounded-full"
              style={{
                borderRadius: "50%",
                transform: `translateX(${(i - 6) * 8}px)`,
                boxShadow: "0 0 6px rgba(255,215,0,0.8)",
              }}
            />
          ))}
      </div>

      {/* 领悟进度 */}
      <div className="w-64 mb-4 z-10">
        <div className="flex items-center justify-between mb-1.5">
          <span className="font-mono text-xs text-[var(--xian-muted)]">法则领悟</span>
          <span className="font-mono text-sm text-[var(--xian-gold)] font-bold">
            {Math.floor(jinDu)}%
          </span>
        </div>
        <div className="w-full h-2 bg-[#1a1a1a] skew-progress overflow-hidden">
          <motion.div
            className="h-full bg-gradient-to-r from-yellow-500 to-yellow-300"
            style={{
              width: `${jinDu}%`,
              boxShadow: "0 0 10px rgba(255,215,0,0.5)",
            }}
          />
        </div>
      </div>

      {/* 状态文字 */}
      <motion.p
        animate={{ opacity: [1, 0.4, 1] }}
        transition={{ duration: 1.5, repeat: Infinity }}
        className="font-mono text-sm text-[var(--xian-gold)] tracking-wider z-10"
      >
        感悟天地法则，师法自然……
      </motion.p>
    </div>
  );
}

// ========== 升仙弹窗 - 炸窍阶段 ==========
function ZhaQiaoJieDuan({
  onComplete,
  liuPai,
  isSuccess,
  fuDiPinJi,
}: {
  onComplete: () => void;
  liuPai: string;
  isSuccess: boolean;
  fuDiPinJi: string;
}) {
  const [phase, setPhase] = useState<"build" | "explode" | "result">("build");
  const [guangDu, setGuangDu] = useState(0);
  // 回调走 ref、effect 只跑一次：父级重渲染/StrictMode 重挂载都不会二次触发结算
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;
  const phaseRef = useRef(phase);
  phaseRef.current = phase;

  useEffect(() => {
    let doneTimer: ReturnType<typeof setTimeout> | null = null;
    let finished = false;
    // 蓄力阶段 - 约1.5秒
    const buildTimer = setTimeout(() => {
      setPhase("explode");
    }, 1500);

    // 爆炸阶段
    const explodeTimer = setTimeout(() => {
      setPhase("result");
      if (!finished) {
        finished = true;
        doneTimer = setTimeout(() => onCompleteRef.current(), 2500);
      }
    }, 2200);

    // 光效动画
    const guangTimer = setInterval(() => {
      setGuangDu((prev) => {
        if (phaseRef.current === "build") {
          return Math.min(70, prev + 3);
        } else if (phaseRef.current === "explode") {
          return Math.min(100, prev + 15);
        }
        return prev;
      });
    }, 40);

    return () => {
      clearTimeout(buildTimer);
      clearTimeout(explodeTimer);
      clearInterval(guangTimer);
      if (doneTimer) clearTimeout(doneTimer);
    };
  }, []);

  const xianQiaoMingCheng = useMemo(() => {
    if (!isSuccess) return "";
    // 仙窍名称：以流派名作稳定种子生成，避免渲染期调用随机函数
    const prefixes = ["青", "玄", "紫", "金", "玉", "灵", "神", "天"];
    const suffixes = ["窍", "府", "宫", "殿", "阁", "楼", "台", "境"];
    let zhongZi = 0;
    for (const zi of liuPai) zhongZi += zi.charCodeAt(0);
    const p = prefixes[zhongZi % prefixes.length];
    const s = suffixes[(zhongZi + liuPai.length) % suffixes.length];
    return `${p}${liuPai.charAt(0)}${s}`;
  }, [isSuccess, liuPai]);

  // 预计算仙元四溢粒子数据（避免渲染期调用Math.random）
  const xianYuanParticles = useMemo(() => {
    return [...Array(20)].map((_, i) => {
      const angle = (i * 18 * Math.PI) / 180;
      const distance = 100 + ((i * 47) % 100);
      return {
        x: Math.cos(angle) * distance,
        y: Math.sin(angle) * distance,
        duration: 1.5 + ((i * 31) % 100) / 100,
        delay: i * 0.05,
      };
    });
  }, []);

  // 预计算失败灰烬粒子数据
  const ashParticles = useMemo(() => {
    return [...Array(8)].map((_, i) => ({
      yOffset: -30 - ((i * 29) % 20),
      xOffset: (i % 2 === 0 ? 1 : -1) * (10 + ((i * 19) % 20)),
      duration: 2 + ((i * 23) % 100) / 100,
      delay: i * 0.2,
    }));
  }, []);

  return (
    <div className="flex flex-col items-center justify-center h-full relative overflow-hidden">
      {/* 爆炸光效背景 - 金色强光 */}
      <motion.div
        animate={{
          scale: phase === "explode" ? [1, 5, 3] : guangDu / 100 + 0.5,
          opacity: phase === "explode" ? [0.3, 1, 0.7] : guangDu / 200,
        }}
        transition={{ duration: phase === "explode" ? 0.7 : 0.4 }}
        className="absolute inset-0 pointer-events-none"
        style={{
          background: isSuccess
            ? "radial-gradient(circle, rgba(255,215,0,0.9) 0%, rgba(255,200,50,0.6) 30%, rgba(255,180,0,0.3) 60%, transparent 100%)"
            : "radial-gradient(circle, rgba(239,68,68,0.9) 0%, rgba(185,28,28,0.6) 30%, rgba(127,29,29,0.3) 60%, transparent 100%)",
          borderRadius: "50%",
        }}
      />

      {/* 仙元四溢粒子 - 成功时显示 */}
      {isSuccess && phase !== "build" && (
        <div className="absolute inset-0 pointer-events-none">
          {xianYuanParticles.map((p, i) => (
            <motion.div
              key={i}
              initial={{ scale: 0, x: 0, y: 0, opacity: 0 }}
              animate={{
                scale: [0, 1, 0.5],
                x: p.x,
                y: p.y,
                opacity: [0, 1, 0],
              }}
              transition={{
                duration: p.duration,
                delay: p.delay,
                ease: "easeOut",
              }}
              className="absolute top-1/2 left-1/2 w-2 h-2 -translate-x-1/2 -translate-y-1/2"
              style={{
                background:
                  "radial-gradient(circle, rgba(255,255,255,1) 0%, rgba(255,215,0,0.8) 50%, transparent 100%)",
                borderRadius: "50%",
                boxShadow: "0 0 10px rgba(255,215,0,0.8)",
              }}
            />
          ))}
        </div>
      )}

      {/* 阶段标题 */}
      {phase === "build" && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 z-10"
        >
          <h2
            className={`title-serif text-3xl tracking-[0.3em] mb-2 ${
              isSuccess ? "text-[var(--xian-gold)]" : "text-[var(--xian-danger)]"
            }`}
          >
            第四阶段
          </h2>
          <h1 className="title-serif text-5xl text-white tracking-[0.2em]">
            炸 窍
          </h1>
        </motion.div>
      )}

      {/* 阶段说明文字 - 仅蓄力阶段显示 */}
      {phase === "build" && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="mb-6 px-6 text-center z-10"
        >
          <p className="font-mono text-xs text-[var(--xian-muted)] leading-relaxed">
            三气圆满，法则归一，
            <br />
            轰然炸窍，铸就仙基。
          </p>
        </motion.div>
      )}

      {/* 仙窍成型 */}
      <div className="relative w-56 h-56 mb-8 z-10">
        {/* 蓄力光环 - 多层金色光环 */}
        {phase === "build" && (
          <>
            {/* 外层光晕 */}
            <motion.div
              animate={{
                scale: [0.9, 1.3, 0.9],
                opacity: [0.3, 0.7, 0.3],
              }}
              transition={{
                duration: 1.2,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className={`absolute -inset-6 rounded-full blur-2xl ${
                isSuccess ? "bg-[var(--xian-gold)]/40" : "bg-[var(--xian-danger)]/40"
              }`}
              style={{ borderRadius: "50%" }}
            />
            {/* 第一层光环 */}
            <motion.div
              animate={{
                scale: [0.8, 1.2, 0.8],
                opacity: [0.5, 1, 0.5],
              }}
              transition={{
                duration: 0.8,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className={`absolute inset-0 border-2 rounded-full ${
                isSuccess
                  ? "border-[var(--xian-gold)]/60"
                  : "border-[var(--xian-danger)]/60"
              }`}
              style={{ borderRadius: "50%" }}
            />
            {/* 第二层光环 */}
            <motion.div
              animate={{
                scale: [0.6, 1.4, 0.6],
                opacity: [0.3, 0.8, 0.3],
              }}
              transition={{
                duration: 1.2,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className={`absolute inset-4 border rounded-full ${
                isSuccess
                  ? "border-[var(--xian-gold)]/40"
                  : "border-[var(--xian-danger)]/40"
              }`}
              style={{ borderRadius: "50%" }}
            />
            {/* 第三层光环 */}
            <motion.div
              animate={{
                scale: [0.5, 1.1, 0.5],
                opacity: [0.4, 0.9, 0.4],
              }}
              transition={{
                duration: 0.6,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className={`absolute inset-8 border rounded-full ${
                isSuccess
                  ? "border-[var(--xian-gold)]/50"
                  : "border-[var(--xian-danger)]/50"
              }`}
              style={{ borderRadius: "50%" }}
            />
            {/* 核心能量球 */}
            <div className="absolute inset-0 flex items-center justify-center">
              <motion.div
                animate={{ scale: [1, 1.4, 1] }}
                transition={{ duration: 0.5, repeat: Infinity }}
                className={`w-16 h-16 rounded-full blur-md ${
                  isSuccess
                    ? "bg-gradient-to-br from-yellow-200 via-[var(--xian-gold)] to-yellow-600"
                    : "bg-gradient-to-br from-red-400 via-[var(--xian-danger)] to-red-700"
                }`}
                style={{ borderRadius: "50%" }}
              />
              <motion.div
                animate={{ scale: [1, 1.2, 1], opacity: [0.8, 1, 0.8] }}
                transition={{ duration: 0.4, repeat: Infinity }}
                className="absolute w-8 h-8 bg-white/90 rounded-full"
                style={{ borderRadius: "50%" }}
              />
            </div>
          </>
        )}

        {/* 爆炸瞬间 - 强光爆发 */}
        {phase === "explode" && (
          <>
            <motion.div
              initial={{ scale: 0, opacity: 1 }}
              animate={{ scale: 6, opacity: 0 }}
              transition={{ duration: 0.7, ease: "easeOut" }}
              className={`absolute inset-0 rounded-full ${
                isSuccess ? "bg-white" : "bg-[var(--xian-danger)]"
              }`}
              style={{ borderRadius: "50%" }}
            />
            {/* 爆炸冲击波环 */}
            <motion.div
              initial={{ scale: 0.5, opacity: 1, borderWidth: "4px" }}
              animate={{ scale: 4, opacity: 0, borderWidth: "1px" }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className={`absolute inset-0 border rounded-full ${
                isSuccess
                  ? "border-[var(--xian-gold)]"
                  : "border-[var(--xian-danger)]"
              }`}
              style={{ borderRadius: "50%" }}
            />
          </>
        )}

        {/* 结果：仙窍成型 / 升仙未成 */}
        {phase === "result" && (
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.8, ease: "backOut" }}
            className="absolute inset-0 flex items-center justify-center"
          >
            {isSuccess ? (
              <div className="relative">
                {/* 仙窍外光晕 */}
                <motion.div
                  animate={{
                    scale: [1, 1.15, 1],
                    boxShadow: [
                      "0 0 40px rgba(197, 160, 89, 0.5)",
                      "0 0 80px rgba(197, 160, 89, 0.9)",
                      "0 0 40px rgba(197, 160, 89, 0.5)",
                    ],
                  }}
                  transition={{ duration: 2.5, repeat: Infinity }}
                  className="w-28 h-28 bg-gradient-to-br from-yellow-200/30 via-[var(--xian-gold)]/40 to-yellow-600/30 border-2 border-[var(--xian-gold)] rounded-full flex items-center justify-center"
                  style={{ borderRadius: "50%" }}
                >
                  {/* 仙窍内圈 */}
                  <motion.div
                    animate={{ scale: [1, 1.1, 1] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="w-16 h-16 bg-gradient-to-br from-yellow-100 to-[var(--xian-gold)] rounded-full flex items-center justify-center"
                    style={{ borderRadius: "50%" }}
                  >
                    <span className="title-serif text-2xl text-yellow-900 font-bold">
                      仙
                    </span>
                  </motion.div>
                </motion.div>
                {/* 环绕的小光点 */}
                {[...Array(6)].map((_, i) => (
                  <motion.div
                    key={i}
                    animate={{ rotate: 360 }}
                    transition={{
                      duration: 4 + i,
                      repeat: Infinity,
                      ease: "linear",
                    }}
                    className="absolute inset-0"
                  >
                    <motion.div
                      animate={{ scale: [1, 1.5, 1], opacity: [0.6, 1, 0.6] }}
                      transition={{ duration: 1.5, delay: i * 0.3, repeat: Infinity }}
                      className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 bg-yellow-300 rounded-full"
                      style={{
                        borderRadius: "50%",
                        boxShadow: "0 0 8px rgba(255,215,0,0.9)",
                        transform: `translateX(-50%) translateY(${
                          -56 - i * 2
                        }px)`,
                      }}
                    />
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="relative flex flex-col items-center">
                {/* 失败暗红核心 */}
                <motion.div
                  animate={{
                    scale: [1, 0.9, 1],
                    opacity: [0.8, 0.6, 0.8],
                  }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="w-24 h-24 bg-gradient-to-br from-red-900/60 to-red-950/80 border border-red-700/50 rounded-full flex items-center justify-center"
                  style={{ borderRadius: "50%" }}
                />
                {/* 飘散的灰烬粒子 */}
                {ashParticles.map((p, i) => (
                  <motion.div
                    key={i}
                    initial={{ y: 0, opacity: 1, scale: 1 }}
                    animate={{
                      y: p.yOffset,
                      x: p.xOffset,
                      opacity: [1, 0.5, 0],
                      scale: [1, 0.5, 0],
                    }}
                    transition={{
                      duration: p.duration,
                      delay: p.delay,
                      repeat: Infinity,
                      ease: "easeOut",
                    }}
                    className="absolute top-1/2 left-1/2 w-1.5 h-1.5 bg-red-900/60 rounded-full"
                    style={{ borderRadius: "50%" }}
                  />
                ))}
              </div>
            )}
          </motion.div>
        )}
      </div>

      {/* 结果文字 */}
      {phase === "result" && (
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="text-center z-10 px-4"
        >
          {isSuccess ? (
            <>
              <motion.p
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.7, type: "spring" }}
                className="title-serif text-2xl text-[var(--xian-gold)] tracking-wider mb-2"
              >
                {xianQiaoMingCheng}
              </motion.p>
              <p className="font-mono text-sm text-white/80 mb-4">
                六转 · 初阶 · {fuDiPinJi}
              </p>
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1 }}
                className="title-serif text-xl text-[var(--xian-primary)] tracking-[0.2em]"
              >
                恭喜，你已成为六转蛊仙！
              </motion.p>
            </>
          ) : (
            <>
              {/* 升仙未成 - 大红色警示 */}
              <motion.div
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: [0.5, 1.1, 1], opacity: 1 }}
                transition={{ delay: 0.3, duration: 0.8 }}
                className="mb-4"
              >
                <p className="title-serif text-4xl text-[var(--xian-danger)] tracking-[0.3em] mb-2">
                  升仙未成
                </p>
                <div className="w-full h-0.5 bg-[var(--xian-danger)]/60" />
              </motion.div>
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.8 }}
                className="font-mono text-sm text-[var(--xian-danger)]/80 mb-2"
              >
                升仙失败，三气反噬，仙窍未能成型……
              </motion.p>
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: [0, 1, 0.4, 1] }}
                transition={{ delay: 1.2, duration: 2 }}
                className="font-mono text-xs text-red-400/60 tracking-wider"
              >
                三气反噬，仙窍崩解，所幸真灵未灭
              </motion.p>
            </>
          )}
        </motion.div>
      )}

      {/* 状态文字 - 蓄力阶段 */}
      {phase === "build" && (
        <motion.p
          animate={{ opacity: [1, 0.4, 1] }}
          transition={{ duration: 0.8, repeat: Infinity }}
          className={`font-mono text-sm tracking-wider z-10 ${
            isSuccess ? "text-[var(--xian-gold)]" : "text-[var(--xian-danger)]"
          }`}
        >
          {isSuccess ? "三气与法则融合，即将炸窍成仙……" : "三气失衡，即将崩裂……"}
        </motion.p>
      )}
      {phase === "explode" && (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="font-mono text-sm text-white tracking-wider z-10"
        >
          {isSuccess ? "仙窍成型！" : "爆体而亡……"}
        </motion.p>
      )}
    </div>
  );
}

// ========== 升仙弹窗 ==========
function ShengXianTanChuang({
  isOpen,
  onClose,
  zhuXiuLiuPai,
  chengGongLv,
  fuDiPinJi,
}: {
  isOpen: boolean;
  onClose: (success: boolean, xianQiaoLiuPai: string) => void;
  zhuXiuLiuPai: string;
  chengGongLv: number;
  fuDiPinJi: string;
}) {
  const [jieDuan, setJieDuan] = useState<ShengXianJieDuan>(ShengXianJieDuan.SUI_QIAO);
  const [overallSuccess, setOverallSuccess] = useState(true);
  const [xianQiaoLiuPai, setXianQiaoLiuPai] = useState(zhuXiuLiuPai || "力道");

  // 碎窍阶段完成
  const handleSuiQiaoComplete = (success: boolean) => {
    if (!success) {
      // 碎窍失败
      setOverallSuccess(false);
      // 直接进入炸窍阶段显示失败
      setJieDuan(ShengXianJieDuan.ZHA_QIAO);
    } else {
      setJieDuan(ShengXianJieDuan.NA_QI);
    }
  };

  // 纳气阶段完成
  const handleNaQiComplete = () => {
    setJieDuan(ShengXianJieDuan.SHI_FA_ZI_RAN);
  };

  // 师法自然阶段完成
  const handleShiFaZiRanComplete = (liuPai: string) => {
    setXianQiaoLiuPai(liuPai);
    setJieDuan(ShengXianJieDuan.ZHA_QIAO);
  };

  // 炸窍阶段完成
  const handleZhaQiaoComplete = () => {
    onClose(overallSuccess, xianQiaoLiuPai);
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100] bg-black flex items-center justify-center"
      >
        {/* 四周暗角 */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse at center, transparent 30%, rgba(0,0,0,0.8) 100%)",
          }}
        />

        {/* 阶段进度指示 */}
        <div className="absolute top-8 left-1/2 -translate-x-1/2 flex items-center gap-4 z-20">
          {Object.values(ShengXianJieDuan).map((jd, index) => {
            const isActive = jieDuan === jd;
            const isPast =
              Object.values(ShengXianJieDuan).indexOf(jieDuan) > index;
            return (
              <div key={jd} className="flex items-center gap-2">
                <div
                  className={`
                    w-6 h-6 flex items-center justify-center border
                    clip-card
                    ${isActive ? "bg-[var(--xian-gold)] border-[var(--xian-gold)] text-black" : ""}
                    ${isPast ? "bg-[var(--xian-primary)]/20 border-[var(--xian-primary)] text-[var(--xian-primary)]" : ""}
                    ${!isActive && !isPast ? "bg-transparent border-[#333] text-[#666]" : ""}
                  `}
                >
                  <span className="font-mono text-[10px] font-bold">
                    {index + 1}
                  </span>
                </div>
                <span
                  className={`
                    font-mono text-xs
                    ${isActive ? "text-[var(--xian-gold)]" : ""}
                    ${isPast ? "text-[var(--xian-primary)]" : ""}
                    ${!isActive && !isPast ? "text-[#666]" : ""}
                  `}
                >
                  {jd}
                </span>
              </div>
            );
          })}
        </div>

        {/* 阶段内容 */}
        <div className="relative w-full h-full max-w-lg mx-auto">
          {jieDuan === ShengXianJieDuan.SUI_QIAO && (
            <SuiQiaoJieDuan onComplete={handleSuiQiaoComplete} chengGongLv={chengGongLv} />
          )}
          {jieDuan === ShengXianJieDuan.NA_QI && (
            <NaQiJieDuan onComplete={handleNaQiComplete} isSuccess={overallSuccess} />
          )}
          {jieDuan === ShengXianJieDuan.SHI_FA_ZI_RAN && (
            <ShiFaZiRanJieDuan onComplete={handleShiFaZiRanComplete} liuPai={zhuXiuLiuPai} />
          )}
          {jieDuan === ShengXianJieDuan.ZHA_QIAO && (
            <ZhaQiaoJieDuan
              onComplete={handleZhaQiaoComplete}
              liuPai={xianQiaoLiuPai}
              isSuccess={overallSuccess}
              fuDiPinJi={fuDiPinJi}
            />
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

// ========== 主页面 ==========
export default function JingJieTuPoPage({
  qianRu = false,
  onBack,
}: {
  qianRu?: boolean;
  onBack?: () => void;
}) {
  const xiuShi = useXiuShiStore((s) => s.xiuShi);
  const yiBaoTi = useXiuShiStore(selectYiBaoTi);
  const updateXiuShi = useXiuShiStore((s) => s.updateXiuShi);
  const [showShengXian, setShowShengXian] = useState(false);
  const [isTuPoing, setIsTuPoing] = useState(false);
  // 升仙结算闸门：无论弹窗内部回调重复几次，只允许结算一次（货币安全最终防线）
  const jieSuanRef = useRef(false);
  const [tuPoJieGuo, setTuPoJieGuo] = useState<{
    chengGong: boolean;
    wuDaoHen: boolean;
    wenAn: string;
    baoTi?: boolean;
  } | null>(null);

  // 是否为升仙突破（五转→六转）
  const isShengXianTuPo = xiuShi.zhuanShu === 5;

  // 主修流派道痕
  const zhuXiuDaoHen = xiuShi.daoHenLieBiao.find(
    (d) => d.leiXing === xiuShi.zhuXiuLiuPai
  );
  const daoHenShuLiang = zhuXiuDaoHen?.shuLiang || 0;

  // 计算是否可以突破
  const { canTuPo, disabledReason } = useMemo(() => {
    if (xiuShi.zhuanShu >= 9) {
      return { canTuPo: false, disabledReason: "已至巅峰" };
    }
    if (yiBaoTi) {
      return {
        canTuPo: false,
        disabledReason: "爆体重创，先将压力降至 60 以下",
      };
    }

    const isFanJing = xiuShi.zhuanShu <= 5;
    let conditions: QianZhiTiaoJian[] = [];

    if (isFanJing) {
      const data = getFanJingTuPoData(
        xiuShi.zhuanShu,
        xiuShi.yuanShi,
        jiSuanYinGuShu(xiuShi.kongQiaoFanGu),
        xiuShi.xiaoJingJie,
        getNengLiangYuLiang(xiuShi),
        getNengLiangShangXian(xiuShi.zhuanShu, xiuShi.ziZhi, xiuShi.kongQiaoChengShu)
      );
      conditions = data.conditions;
    } else {
      const data = getXianJingTuPoData(
        xiuShi.zhuanShu,
        daoHenShuLiang,
        xiuShi.duJieCiShu ?? 0,
        getNengLiangYuLiang(xiuShi),
        getNengLiangShangXian(xiuShi.zhuanShu, xiuShi.ziZhi, xiuShi.kongQiaoChengShu),
        getLiuPaiJingJieByDaoHen(daoHenShuLiang),
        xiuShi.xianQiaoLeiXing,
        xiuShi.xianYuanShi
      );
      conditions = data.conditions;
    }

    const allMet = conditions.every((c) => c.shiFouManZu);
    const unmetCount = conditions.filter((c) => !c.shiFouManZu).length;

    return {
      canTuPo: allMet,
      disabledReason: allMet ? "" : `条件未满足（${unmetCount}项）`,
    };
  }, [xiuShi, daoHenShuLiang, yiBaoTi]);

  // 点击突破按钮
  const handleTuPo = () => {
    if (!canTuPo || isTuPoing) return;

    setIsTuPoing(true);

    if (isShengXianTuPo) {
      // 升仙大关：成败与资源结算统一放到 handleShengXianClose，
      // 动画途中刷新/关页不会白扣元石与真元（此处仅做一次余额校验）
      if (useXiuShiStore.getState().xiuShi.yuanShi < SHENG_XIAN_XIAO_HAO_YUAN_SHI) {
        setTuPoJieGuo({
          chengGong: false,
          wuDaoHen: false,
          wenAn: `元石不足（举办升仙仪式需 ${SHENG_XIAN_XIAO_HAO_YUAN_SHI} 块），无法升仙。`,
        });
        setIsTuPoing(false);
        return;
      }
      jieSuanRef.current = false;
      setShowShengXian(true);
      return;
    }

    const isFanJing = xiuShi.zhuanShu <= 5;

    if (isFanJing) {
      // 凡境突破：按资质成功率判定（第四十七章 47.1）
      setTimeout(() => {
        if (selectYiBaoTi(useXiuShiStore.getState())) {
          setTuPoJieGuo({
            chengGong: false,
            wuDaoHen: false,
            wenAn: "突破期间空窍爆体，本次突破中止。先将压力降至 60 以下。",
            baoTi: true,
          });
          setIsTuPoing(false);
          return;
        }
        const data = getFanJingTuPoData(
          xiuShi.zhuanShu,
          xiuShi.yuanShi,
          jiSuanYinGuShu(xiuShi.kongQiaoFanGu),
          xiuShi.xiaoJingJie,
          getNengLiangYuLiang(xiuShi),
          getNengLiangShangXian(xiuShi.zhuanShu, xiuShi.ziZhi, xiuShi.kongQiaoChengShu)
        );

        // 动态成功率（已含道痕、流派境界、蛊虫、空窍成数与冲突乘算减益）
        const tuPoMingXi = jiSuanTuPoChengGongLv(xiuShi);
        const chongTuJianYi = tuPoMingXi.chongTuJianYi;
        const shiJiChengGongLv = tuPoMingXi.lv;

        // 爆体风险检测（重度冲突道痕过量时）
        const baoTiJianCe = jianCeBaoTiFengXian(xiuShi.daoHenLieBiao);
        const baoTiGaiLv = baoTiJianCe.youFengXian ? 0.3 : 0; // 有爆体风险时，30%概率触发爆体

        const randomVal = Math.random();
        const success = randomVal < shiJiChengGongLv / 100;
        const faBaoTi = !success && Math.random() < baoTiGaiLv;

        if (success) {
          // 扣除元石（凡境突破消耗元石）
          const xiaoHao = FAN_JING_TU_PO_XIAO_HAO[xiuShi.zhuanShu] ?? 0;
          if (xiaoHao > 0) {
            const kouKuanOk = useXiuShiStore.getState().consumeHuoBi("元石", xiaoHao);
            if (!kouKuanOk) {
              setTuPoJieGuo({
                chengGong: false,
                wuDaoHen: false,
                wenAn: `元石不足（需 ${xiaoHao} 块），突破失败。`,
              });
              setIsTuPoing(false);
              return;
            }
          }

          // 突破成功
          const newZhuanShu = xiuShi.zhuanShu + 1;
          updateXiuShi({
            zhuanShu: newZhuanShu,
            ...qingLingXiuXingJinDu(),
          });
          // 先重置新境界基压，再处理稀有道痕，避免误清其可能触发的爆体。
          useXiuShiStore.getState().gengXinJiChuYaLi();

          // 凡境道痕判定（第四十九章 49.1：概率 1/100000）
          const wuDaoHen = Math.random() < FAN_JING_DAO_HEN_GAI_LV;
          if (wuDaoHen) {
            // 走 store 的统一入口：带道痕互斥与爆体检测，
            // 直接 updateXiuShi({ daoHenLieBiao }) 会绕过这些规则
            useXiuShiStore
              .getState()
              .zengJiaDaoHen(xiuShi.zhuXiuLiuPai, 1);
          }

          setTuPoJieGuo({
            chengGong: true,
            wuDaoHen,
            wenAn: wuDaoHen
              ? FAN_JING_DAO_HEN_TI_SHI
              : `突破成功，修为晋至 ${newZhuanShu} 转初阶。消耗元石 ${xiaoHao} 块。`,
          });
        } else {
          // 失败也消耗元石（第四十七章：突破失败资源损耗）
          const xiaoHao = FAN_JING_TU_PO_XIAO_HAO[xiuShi.zhuanShu] ?? 0;
          let ziYuanBuZu = false;
          if (xiaoHao > 0) {
            const kouKuanOk = useXiuShiStore.getState().consumeHuoBi("元石", xiaoHao);
            if (!kouKuanOk) ziYuanBuZu = true;
          }

          // 道痕冲突导致爆体
          if (faBaoTi) {
            const yaLiJieGuo = useXiuShiStore
              .getState()
              .updateKongQiaoYaLi(
                SHI_JUE_TI_KONG_QIAO_YA_LI.BAO_TI_YU_ZHI
              );
            setTuPoJieGuo({
              chengGong: false,
              wuDaoHen: false,
              wenAn: `道痕相冲，真元逆乱，空窍不堪重负而破裂！${baoTiJianCe.shuoMing}${ziYuanBuZu ? "元石不足以偿付损耗。" : `消耗元石 ${xiaoHao} 块。`}${yaLiJieGuo.msg}`,
              baoTi: true,
            });
          } else {
            let shiBaiWenAn = `${data.shiBaiHouGuo}${ziYuanBuZu ? "元石不足以偿付损耗。" : `消耗元石 ${xiaoHao} 块。`}`;
            if (chongTuJianYi > 0) {
              shiBaiWenAn += `（道痕冲突使成功率下降 ${(chongTuJianYi * 100).toFixed(0)}%）`;
            }
            setTuPoJieGuo({
              chengGong: false,
              wuDaoHen: false,
              wenAn: shiBaiWenAn,
            });
          }
        }
        setIsTuPoing(false);
      }, 2000);
    } else {
      // 仙境突破：六转以上，消耗仙元石
      setTimeout(() => {
        const data = getXianJingTuPoData(
          xiuShi.zhuanShu,
          daoHenShuLiang,
          xiuShi.duJieCiShu ?? 0,
          getNengLiangYuLiang(xiuShi),
          getNengLiangShangXian(xiuShi.zhuanShu, xiuShi.ziZhi, xiuShi.kongQiaoChengShu),
          getLiuPaiJingJieByDaoHen(daoHenShuLiang),
          xiuShi.xianQiaoLeiXing,
          xiuShi.xianYuanShi
        );
        // 动态成功率（已含道痕、流派境界、蛊虫、空窍成数与冲突乘算减益）
        const tuPoMingXi = jiSuanTuPoChengGongLv(xiuShi);
        const chongTuJianYi = tuPoMingXi.chongTuJianYi;
        const shiJiChengGongLv = tuPoMingXi.lv;

        // 仙窍崩解风险（重度冲突道痕过量时）
        const baoTiJianCe = jianCeBaoTiFengXian(xiuShi.daoHenLieBiao);
        const bengJieGaiLv = baoTiJianCe.youFengXian ? 0.4 : 0;

        const success = Math.random() < shiJiChengGongLv / 100;
        const faBengJie = !success && Math.random() < bengJieGaiLv;

        const xiaoHao = XIAN_JING_TU_PO_XIAN_YUAN_SHI[xiuShi.zhuanShu] ?? 0;

        if (success) {
          // 扣除仙元石
          if (xiaoHao > 0) {
            const kouKuanOk = useXiuShiStore.getState().consumeHuoBi("仙元石", xiaoHao);
            if (!kouKuanOk) {
              setTuPoJieGuo({
                chengGong: false,
                wuDaoHen: false,
                wenAn: `仙元石不足（需 ${xiaoHao} 块），突破失败。`,
              });
              setIsTuPoing(false);
              return;
            }
          }

          const newZhuanShu = xiuShi.zhuanShu + 1;
          const updateData: Partial<typeof xiuShi> = {
            zhuanShu: newZhuanShu,
            ...qingLingXiuXingJinDu(),
          };

          // 七转→八转：福地升华为洞天（品级按原福地等次映射，避免「上等福地→下等洞天」降档观感；
          // 游戏化补全：原著只分福地/洞天，未给品级对应表）
          if (xiuShi.zhuanShu === 7) {
            updateData.xianQiaoLeiXing = "洞天";
            updateData.fuDiDengJi =
              FU_DI_DAO_DONG_TIAN[xiuShi.fuDiDengJi ?? ""] ?? "下等洞天";
          }

          // 仙境突破：寿元上限提升，剩余寿元同步增长
          const oldMax = getMaxShouYuan(xiuShi.zhuanShu);
          const newMax = getMaxShouYuan(newZhuanShu);
          const shouYuanZengJia = newMax - oldMax;
          updateData.shouYuanShengYu = xiuShi.shouYuanShengYu + shouYuanZengJia;

          updateXiuShi(updateData);
          useXiuShiStore.getState().gengXinJiChuYaLi();

          setTuPoJieGuo({
            chengGong: true,
            wuDaoHen: false,
            wenAn: `突破成功，修为晋至 ${newZhuanShu} 转初阶。消耗仙元石 ${xiaoHao} 块。`,
          });
        } else {
          // 失败也消耗仙元石
          let ziYuanBuZu = false;
          if (xiaoHao > 0) {
            const kouKuanOk = useXiuShiStore.getState().consumeHuoBi("仙元石", xiaoHao);
            if (!kouKuanOk) ziYuanBuZu = true;
          }

          if (faBengJie) {
            // 仙窍崩解：道痕损毁半数
            const xinDaoHen = xiuShi.daoHenLieBiao.map((d) => ({
              ...d,
              shuLiang: Math.floor(d.shuLiang / 2),
            }));
            updateXiuShi({ daoHenLieBiao: xinDaoHen });
            setTuPoJieGuo({
              chengGong: false,
              wuDaoHen: false,
              wenAn: `仙窍崩解！${baoTiJianCe.shuoMing}道痕相冲至剧，仙窍不堪重负，半数道痕化为飞灰。${ziYuanBuZu ? "仙元石不足以偿付损耗。" : `消耗仙元石 ${xiaoHao} 块。`}`,
              baoTi: true,
            });
          } else {
            let shiBaiWenAn = `${data.shiBaiHouGuo} ${ziYuanBuZu ? "仙元石不足以偿付损耗。" : `消耗仙元石 ${xiaoHao} 块。`}`;
            if (chongTuJianYi > 0) {
              shiBaiWenAn += `（道痕冲突使成功率下降 ${(chongTuJianYi * 100).toFixed(0)}%）`;
            }
            setTuPoJieGuo({
              chengGong: false,
              wuDaoHen: false,
              wenAn: shiBaiWenAn,
            });
          }
        }
        setIsTuPoing(false);
      }, 2500);
    }
  };

  // 升仙弹窗结束：在此一次性结算资源与成败（动画途中刷新/关页不会白扣）
  const handleShengXianClose = (success: boolean, xianQiaoLiuPai = "力道") => {
    if (jieSuanRef.current) return;
    jieSuanRef.current = true;
    setShowShengXian(false);
    setIsTuPoing(false);

    // 碎窍成功但被空窍爆体打断：整场作废，不扣元石
    if (success && selectYiBaoTi(useXiuShiStore.getState())) {
      setTuPoJieGuo({
        chengGong: false,
        wuDaoHen: false,
        wenAn: "升仙期间空窍爆体，本次突破中止。先将压力降至 60 以下。",
        baoTi: true,
      });
      return;
    }

    // 仪式元石在此扣除；不足则整场作废，不产生任何损耗
    if (!useXiuShiStore.getState().consumeHuoBi("元石", SHENG_XIAN_XIAO_HAO_YUAN_SHI)) {
      setTuPoJieGuo({
        chengGong: false,
        wuDaoHen: false,
        wenAn: `元石不足（举办升仙仪式需 ${SHENG_XIAN_XIAO_HAO_YUAN_SHI} 块），仪式中止，未造成损耗。`,
      });
      return;
    }

    if (success) {
      // 升仙成功：生命本质蜕变，寿元满、仙元补满（青提仙元）
      const newMaxShouYuan = getMaxShouYuan(6);
      const fuDiPinJi = getShengXianFuDiPinJi(xiuShi.ziZhi, xiuShi.shiJueTi);
      updateXiuShi({
        zhuanShu: 6,
        ...qingLingXiuXingJinDu(),
        xianQiaoLeiXing: "福地",
        fuDiDengJi: fuDiPinJi,
        xianQiaoLiuPai,
        zaiJieDaoJiShi: 0,
        duJieCiShu: 0,
        shouYuanShengYu: newMaxShouYuan, // 升仙即满寿
        zhenYuanYuLiang: getNengLiangShangXian(6, xiuShi.ziZhi, xiuShi.kongQiaoChengShu), // 升仙成功仙元补满
      });
      useXiuShiStore.getState().chongZhiKongQiaoYaLi();
      setTuPoJieGuo({
        chengGong: true,
        wuDaoHen: false,
        wenAn: `升仙成功！碎窍纳气，凡躯化仙，已辟「${fuDiPinJi}」，仙窍本源归于${xianQiaoLiuPai}。寿元满至 ${newMaxShouYuan} 年，青提仙元补满。首劫已至，宜速应劫。可前往仙窍查看。`,
      });
    } else {
      // 升仙失败：三气反噬，真元耗散，折损寿元，主修道痕受损一成
      const cur = useXiuShiStore.getState().xiuShi;
      const xinDaoHen = cur.daoHenLieBiao.map((d) =>
        d.leiXing === cur.zhuXiuLiuPai
          ? { ...d, shuLiang: Math.floor(d.shuLiang * 0.9) }
          : d
      );
      const sunShi = Math.max(1, Math.floor(cur.shouYuanShengYu * SHENG_XIAN_SHI_BAI_SHOU_YUAN_LV));
      const shouYuan = Math.max(1, cur.shouYuanShengYu - sunShi);
      // 真元只溃散过半：若清零，五转巅峰玩家（静修回元未落地时）将无回元途径而永久卡死
      const canYuZhenYuan = Math.max(1, Math.floor(getNengLiangYuLiang(cur) / 2));
      updateXiuShi({
        shouYuanShengYu: shouYuan,
        daoHenLieBiao: xinDaoHen,
        zhenYuanYuLiang: canYuZhenYuan,
      });
      setTuPoJieGuo({
        chengGong: false,
        wuDaoHen: false,
        wenAn: `升仙失败，三气反噬！折损寿元 ${sunShi} 年（当前寿元一成，至少 1 年），主修道痕受损一成，所耗元石不退还，真元溃散过半（余 ${canYuZhenYuan}）。重整旗鼓后方可再次举办升仙仪式。`,
      });
    }
  };

  return (
    <div className={`min-h-screen flex flex-col bg-[var(--xian-base)] ${qianRu ? "pb-8" : "pb-20"}`}>
      {/* 1. 顶部警告横幅（嵌入仙籍时沿用仙籍页面横幅） */}
      {!qianRu && <WarningBanner variant="gold" />}

      {/* 2. 页面标题 */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="px-4 py-5 text-center border-b border-[var(--xian-line)]"
      >
        {qianRu && (
          <div className="max-w-md mx-auto mb-3 text-left">
            <button
              type="button"
              onClick={onBack}
              className="px-3 py-2 border border-[var(--xian-gold)] text-[var(--xian-gold)] font-mono text-xs tracking-wider"
            >
              ← 返回仙籍
            </button>
          </div>
        )}
        <h1 className="title-serif text-2xl text-[var(--xian-gold)] tracking-[0.2em] mb-1">
          境界突破
        </h1>
        <p className="font-mono text-xs text-[var(--xian-muted)] tracking-wider">
          碎窍纳气，超凡登仙
        </p>
      </motion.div>

      {/* 主内容区 */}
      <div className="flex-1 px-4 py-4 space-y-4 max-w-md mx-auto w-full">
        {/* 3. 当前境界概览 */}
        <DangQianJingJieCard />

        {/* 4. 突破路径图 */}
        <TuPoLuJingTu />

        {/* 5. 十绝体特殊面板（仅十绝体显示） */}
        <ShiJueTiPanel />

        {/* 6. 下次突破信息 */}
        <XiaCiTuPoCard
          onTuPoClick={handleTuPo}
          canTuPo={canTuPo && !isTuPoing}
          disabledReason={isTuPoing ? "突破中……" : disabledReason}
        />
      </div>

      {/* 7. 底部导航栏（嵌入仙籍时使用返回按钮） */}
      {!qianRu && <DiBuDaoHang />}

      {/* 8. 突破结算提示（含凡境道痕异象） */}
      <AnimatePresence>
        {tuPoJieGuo && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[90] flex items-center justify-center p-6"
          >
            <div
              className="absolute inset-0 bg-black/70"
              onClick={() => setTuPoJieGuo(null)}
            />
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="relative w-full max-w-sm"
            >
              <GuCard
                variant={tuPoJieGuo.wuDaoHen ? "gold" : tuPoJieGuo.chengGong ? "green" : "blood"}
                glow={tuPoJieGuo.wuDaoHen}
                className="p-5 text-center"
              >
                <h3
                  className="title-serif text-xl tracking-widest mb-3"
                  style={{
                    color: tuPoJieGuo.wuDaoHen
                      ? "var(--xian-gold)"
                      : tuPoJieGuo.chengGong
                      ? "var(--xian-primary)"
                      : "var(--xian-danger)",
                  }}
                >
                  {tuPoJieGuo.wuDaoHen
                    ? "道 痕 加 身"
                    : tuPoJieGuo.chengGong
                    ? "突 破 成 功"
                    : "突 破 失 败"}
                </h3>
                <p className="font-mono text-xs text-[var(--xian-primary)]/80 leading-relaxed mb-4">
                  {tuPoJieGuo.wenAn}
                </p>
                <button
                  onClick={() => setTuPoJieGuo(null)}
                  className="w-full py-2 font-mono text-xs tracking-wider border border-[var(--xian-primary)] text-[var(--xian-primary)] hover:bg-[var(--xian-primary)]/10 transition-colors"
                >
                  知 晓
                </button>
              </GuCard>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 9. 升仙弹窗（以 key 控制重挂载，保证每次开启阶段状态重置） */}
      <ShengXianTanChuang
        key={showShengXian ? "sheng-xian-open" : "sheng-xian-closed"}
        isOpen={showShengXian}
        onClose={handleShengXianClose}
        zhuXiuLiuPai={xiuShi.zhuXiuLiuPai}
        fuDiPinJi={getShengXianFuDiPinJi(xiuShi.ziZhi, xiuShi.shiJueTi)}
        chengGongLv={jiSuanTuPoChengGongLv(xiuShi).lv}
      />
    </div>
  );
}
