"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import WarningBanner from "@/components/WarningBanner";
import GuCard from "@/components/GuCard";
import GuButton from "@/components/GuButton";
import { chuShengQuYuList } from "@/data/mock";
import type { ChuShengQuYu } from "@/types";
import { useXiuShiStore } from "@/store/useXiuShiStore";
import { useAuthStore } from "@/store/authStore";
import { useTheme } from "@/context/ThemeContext";
import { ZiZhiDengJi } from "@/types/guXiu";
import {
  SHI_JUE_TI_LIU_PAI_MAP,
  SHI_JUE_TI_MIAO_SHU,
} from "@/types/xiuShi";
import type { ShiJueTi } from "@/types/xiuShi";
import { getNengLiangShangXian } from "@/constants/zhenYuan";
import { shiFouTianWaiZhiMo } from "@/constants/shenFen";
import { suiJiKongQiaoChengShu } from "@/lib/kongQiaoRongLiang";
import { SHI_JUE_TI_JI_CHU_YA_LI } from "@/types/jingJieTuPo";

/* ========== 常量定义 ========== */

/** 福地遗民特殊开局 */
const FU_DI_YI_MIN: ChuShengQuYu = {
  id: "fu-di-yi-min",
  mingCheng: "福地遗民",
  leiXing: "五域",
  jieBiMingCheng: "无（完全隔绝）",
  zhuSeDiao: "#2A1A1A",
  fuSe: "var(--xian-danger)",
  diXingTeZheng: "封闭的小型福地，资源有限，完全不知外界存在。",
  daoHenQingXiang: "随机，取决于福地类型。",
  shiLiGeJu: "无外界势力，仅有福地内的遗民群落。",
  chuShiZiYuan: ["1块元石", "1只一转凡蛊", "福地残缺地图"],
  renZhiZhuangTai: "完全隔绝",
  kaiQiaoDiDian: "福地内的灵泉旁，由部落巫祝主持。",
  kaiQiaoYiShi: "古老的部落开窍仪式。",
  teSeWeiXian: "完全不了解五域两天的存在，一切从零开始探索；福地资源有限，发展受限。",
  keXinHaoXuanZe: true,
};

/** 认知状态标签样式映射 */
const REN_ZHI_ZHUANG_TAI_STYLE: Record<string, { bg: string; border: string; text: string }> = {
  通晓外界: {
    bg: "bg-[var(--xian-primary)]/15",
    border: "border-[var(--xian-primary)]",
    text: "text-[var(--xian-primary)]",
  },
  模糊认知: {
    bg: "bg-[var(--xian-gold)]/15",
    border: "border-[var(--xian-gold)]",
    text: "text-[var(--xian-gold)]",
  },
  完全隔绝: {
    bg: "bg-[var(--xian-danger)]/15",
    border: "border-[var(--xian-danger)]",
    text: "text-[var(--xian-danger)]",
  },
};

/* ========== 开窍大典（原著流程） ========== */

interface KaiQiaoYiShiBu {
  biaoTi: string;
  miaoShu: string;
  anNiu: string;
}

/** 家族／门派的正式大典：择日 → 入场 → 祭祖 → 引蛊 → 聚窍 */
const YI_SHI_JIA_ZU: KaiQiaoYiShiBu[] = [
  {
    biaoTi: "择 日",
    miaoShu:
      "族老焚香卜卦，择定吉日良辰。开窍须得天时——早了根基不稳，晚了空窍渐浊。",
    anNiu: "静候吉日",
  },
  {
    biaoTi: "入 场",
    miaoShu:
      "祠堂前的青石广场上，朱砂绘就开窍阵纹。族人列队而立，目光灼灼——都在看你能否开出一片前程。",
    anNiu: "步入阵中",
  },
  {
    biaoTi: "祭 祖",
    miaoShu:
      "三炷香燃起，族老诵读家训，声震屋瓦。先祖在上，护佑后辈空窍得开、仙途无碍。",
    anNiu: "叩拜先祖",
  },
  {
    biaoTi: "引 蛊",
    miaoShu:
      "族老取出一只晶莹剔透的蛊虫——希望蛊。它悬于你眉心三寸，翅翼轻颤，如一点星火。",
    anNiu: "引蛊入窍",
  },
  {
    biaoTi: "聚 窍",
    miaoShu:
      "希望蛊钻入体内，在空窍中化开。窍内微光点点，聚拢成溪、成河、成海——光点聚得越多，资质越高。此乃天定，不可更改。",
    anNiu: "凝神聚窍",
  },
];

/** 散修：无族无派，无大典可依 */
const YI_SHI_SAN_XIU: KaiQiaoYiShiBu[] = [
  {
    biaoTi: "寻 地",
    miaoShu:
      "无族无派，无人为你操持大典。你独自寻了一处僻静山洞，掸净石台，盘膝坐下。",
    anNiu: "静坐调息",
  },
  {
    biaoTi: "引 蛊",
    miaoShu:
      "倾尽积蓄换来的希望蛊握在掌心，掌心全是汗。能否开窍、资质几何，全看这一遭。",
    anNiu: "引蛊入窍",
  },
  {
    biaoTi: "聚 窍",
    miaoShu:
      "蛊虫入体，空窍中生出微光。光点一盏盏亮起，又一盏盏熄灭——聚得住的，才是你的资质。",
    anNiu: "凝神聚窍",
  },
];

/** 福地遗民：古老部落仪式 */
const YI_SHI_FU_DI: KaiQiaoYiShiBu[] = [
  {
    biaoTi: "卜 时",
    miaoShu:
      "巫祝以骨甲卜卦，择定星月齐辉之夜。遗民们说，那一夜灵泉最盛，先祖的魂灵会回来看着。",
    anNiu: "静候星月",
  },
  {
    biaoTi: "祭 灵",
    miaoShu:
      "灵泉旁燃起篝火，遗民围坐成圈。巫祝披羽戴角，跳起古老的祭舞，骨铃摇曳，如诉如泣。",
    anNiu: "随舞而拜",
  },
  {
    biaoTi: "引 蛊",
    miaoShu:
      "巫祝将世代相传的希望蛊放入你口中，枯瘦的手按在你天灵盖上：「孩子，莫怕。」",
    anNiu: "引蛊入窍",
  },
  {
    biaoTi: "聚 窍",
    miaoShu:
      "光点在空窍中汇聚。巫祝闭目低吟，篝火忽明忽暗，仿佛整座福地都在屏息。",
    anNiu: "凝神聚窍",
  },
];

/** 希望蛊聚拢成数（原著的资质判定说法） */
function deJuChengShu(
  dengJi: ZiZhiDengJi | null,
  shiJueTi: ShiJueTi | null,
): string {
  if (shiJueTi) return "光点不聚于窍，反自结成一界之相";
  switch (dengJi) {
    case ZiZhiDengJi.JIA_DENG:
      return "光点十成聚拢，几近圆满";
    case ZiZhiDengJi.YI_DENG:
      return "光点七成聚拢，中上之姿";
    case ZiZhiDengJi.BING_DENG:
      return "光点五成聚拢，庸常之姿";
    case ZiZhiDengJi.DING_DENG:
      return "光点三成聚拢，资质低劣";
    default:
      return "光点散乱，难以成数";
  }
}

/* ========== 资质数据（与注册页一致） ========== */

const ZI_ZHI_DATA = [
  {
    id: "jiaDeng",
    dengJi: ZiZhiDengJi.JIA_DENG,
    mingCheng: "甲等",
    miaoShu: "天资卓绝，天庭会优先招募",
    zhenYuanXiShu: 1.2,
    shouYuan: 100,
  },
  {
    id: "yiDeng",
    dengJi: ZiZhiDengJi.YI_DENG,
    mingCheng: "乙等",
    miaoShu: "中上之姿，修行顺畅",
    zhenYuanXiShu: 1.0,
    shouYuan: 80,
  },
  {
    id: "bingDeng",
    dengJi: ZiZhiDengJi.BING_DENG,
    mingCheng: "丙等",
    miaoShu: "资质平庸，仙途渺茫，勤能补拙",
    zhenYuanXiShu: 0.8,
    shouYuan: 60,
  },
  {
    id: "dingDeng",
    dengJi: ZiZhiDengJi.DING_DENG,
    mingCheng: "丁等",
    miaoShu: "资质低劣，修行艰难，多止步于三四转",
    zhenYuanXiShu: 0.6,
    shouYuan: 40,
  },
];

/** 加权随机生成资质
 *  丁等 50%、丙等 30%、乙等 15%、甲等 4.9%、十绝体 0.1%
 */
function suiJiShengChengZiZhi(): {
  ziZhi: string; // 甲乙丙丁 or 十绝体名称
  dengJi: ZiZhiDengJi | null; // 十绝体时为 null
  shiJueTi: ShiJueTi | null;
  liuPai: string | null; // 推荐主修流派
  miaoShu: string;
} {
  const rand = Math.random() * 100;
  if (rand < 50) {
    const zi = ZI_ZHI_DATA[3];
    return { ziZhi: zi.mingCheng, dengJi: zi.dengJi, shiJueTi: null, liuPai: null, miaoShu: zi.miaoShu };
  }
  if (rand < 80) {
    const zi = ZI_ZHI_DATA[2];
    return { ziZhi: zi.mingCheng, dengJi: zi.dengJi, shiJueTi: null, liuPai: null, miaoShu: zi.miaoShu };
  }
  if (rand < 95) {
    const zi = ZI_ZHI_DATA[1];
    return { ziZhi: zi.mingCheng, dengJi: zi.dengJi, shiJueTi: null, liuPai: null, miaoShu: zi.miaoShu };
  }
  if (rand < 99.9) {
    const zi = ZI_ZHI_DATA[0];
    return { ziZhi: zi.mingCheng, dengJi: zi.dengJi, shiJueTi: null, liuPai: null, miaoShu: zi.miaoShu };
  }
  // 十绝体 0.1%
  const jueTiList = Object.keys(SHI_JUE_TI_LIU_PAI_MAP) as Array<Exclude<ShiJueTi, "无">>;
  const jueTi = jueTiList[Math.floor(Math.random() * jueTiList.length)];
  const liuPai = SHI_JUE_TI_LIU_PAI_MAP[jueTi];
  const miaoShu = SHI_JUE_TI_MIAO_SHU[jueTi] ?? "十绝之体，天妒英才";
  return { ziZhi: jueTi, dengJi: null, shiJueTi: jueTi, liuPai, miaoShu };
}

/* ========== 主组件 ========== */

export default function ChuShengDianPage() {
  const router = useRouter();
  const { setThemeByRegion } = useTheme();
  const updateXiuShi = useXiuShiStore((s) => s.updateXiuShi);
  const xiuShi = useXiuShiStore((s) => s.xiuShi);
  const setChuShengQuYu = useXiuShiStore((s) => s.setChuShengQuYu);
  const confirmChuSheng = useXiuShiStore((s) => s.confirmChuSheng);
  const currentDaoHao = useAuthStore((s) => s.currentDaoHao);

  /* ---- 状态 ---- */

  // 阶段：xuanZe（选择出生地）→ kaiQiao（开窍仪式）→ wanCheng（完成）
  const [jieDuan, setJieDuan] = useState<"xuanZe" | "kaiQiao" | "wanCheng">("xuanZe");
  const [xuanZhongQuYuId, setXuanZhongQuYuId] = useState<string | null>(null);
  const [showQueRenTanChuang, setShowQueRenTanChuang] = useState(false);

  // 开窍相关状态
  const [kaiQiaoZhong, setKaiQiaoZhong] = useState(false);
  const [kaiQiaoJieGuo, setKaiQiaoJieGuo] = useState<ReturnType<typeof suiJiShengChengZiZhi> | null>(null);
  const [kaiQiaoJinDu, setKaiQiaoJinDu] = useState(0);
  // 开窍大典当前步骤（聚窍为最后一步，触发测定）
  const [yiShiBu, setYiShiBu] = useState(0);

  /* ---- 计算属性 ---- */

  /** 五域列表 */
  const wuYuList = useMemo(
    () => chuShengQuYuList.filter((q) => q.leiXing === "五域"),
    [],
  );

  /** 两天列表 */
  const liangTianList = useMemo(
    () => chuShengQuYuList.filter((q) => q.leiXing === "两天"),
    [],
  );

  /** 当前选中的区域 */
  const dangQianQuYu = useMemo(() => {
    if (!xuanZhongQuYuId) return null;
    if (xuanZhongQuYuId === "fu-di-yi-min") return FU_DI_YI_MIN;
    return chuShengQuYuList.find((q) => q.id === xuanZhongQuYuId) ?? null;
  }, [xuanZhongQuYuId]);

  /** 按出身与地域决定开窍大典流程：福地部落仪式 / 散修独修 / 家族大典 */
  const yiShiBuZhou = useMemo(() => {
    if (dangQianQuYu?.id === "fu-di-yi-min") return YI_SHI_FU_DI;
    if (xiuShi.chuShen === "散修") return YI_SHI_SAN_XIU;
    return YI_SHI_JIA_ZU;
  }, [dangQianQuYu, xiuShi.chuShen]);

  /* ---- 事件处理 ---- */

  const handleQuYuXuanZe = (id: string) => {
    setXuanZhongQuYuId(id);
  };

  const handleQueRenTouTai = () => {
    if (!xuanZhongQuYuId) return;
    setShowQueRenTanChuang(true);
  };

  const handleZuiZhongQueRen = () => {
    if (!xuanZhongQuYuId || !dangQianQuYu) return;
    setShowQueRenTanChuang(false);
    // 保存出生地
    setChuShengQuYu(dangQianQuYu.mingCheng);
    // 出生地一经确定，全站主题色随其地域联动
    setThemeByRegion(dangQianQuYu.mingCheng);
    // 进入开窍阶段：大典自第一步起
    setYiShiBu(0);
    setJieDuan("kaiQiao");
  };

  /** 大典步骤推进：最后一步（聚窍）触发资质测定 */
  const handleYiShiXiaYiBu = () => {
    if (kaiQiaoZhong) return;
    if (yiShiBu >= yiShiBuZhou.length - 1) {
      handleKaiQiao();
      return;
    }
    setYiShiBu((i) => i + 1);
  };

  /** 执行开窍仪式 */
  const handleKaiQiao = () => {
    if (kaiQiaoZhong || !dangQianQuYu) return;
    setKaiQiaoZhong(true);
    setKaiQiaoJinDu(0);
    setKaiQiaoJieGuo(null);

    // 模拟开窍进度动画（2秒）
    let jinDu = 0;
    const jianGe = setInterval(() => {
      jinDu += Math.random() * 15 + 5;
      if (jinDu >= 100) {
        jinDu = 100;
        clearInterval(jianGe);
        // 注册时标记未开窍（kaiQiao === false）才在此测定；老存档沿用原资质
        const weiKaiQiao = xiuShi.kaiQiao === false;
        const yiCeZiZhi = Boolean(currentDaoHao) && !weiKaiQiao;
        // 注册时选定的先天十绝体，由大典确认，不重掷
        const jieGuo = yiCeZiZhi
          ? {
              ziZhi: xiuShi.shiJueTi !== "无" ? xiuShi.shiJueTi : xiuShi.ziZhi,
              dengJi: xiuShi.shiJueTi !== "无" ? null : xiuShi.ziZhi,
              shiJueTi: xiuShi.shiJueTi !== "无" ? xiuShi.shiJueTi : null,
              liuPai: xiuShi.zhuXiuLiuPai ?? null,
              miaoShu:
                xiuShi.shiJueTi !== "无"
                  ? SHI_JUE_TI_MIAO_SHU[xiuShi.shiJueTi] ?? "十绝之体，天妒英才"
                  : ZI_ZHI_DATA.find((z) => z.dengJi === xiuShi.ziZhi)?.miaoShu ?? "",
            }
          : weiKaiQiao && xiuShi.shiJueTi !== "无"
            ? {
                ziZhi: xiuShi.shiJueTi,
                dengJi: ZiZhiDengJi.JIA_DENG,
                shiJueTi: xiuShi.shiJueTi,
                liuPai: xiuShi.zhuXiuLiuPai ?? null,
                miaoShu: SHI_JUE_TI_MIAO_SHU[xiuShi.shiJueTi] ?? "十绝之体，天妒英才",
              }
            : suiJiShengChengZiZhi();
        setKaiQiaoJieGuo(jieGuo);
        setKaiQiaoZhong(false);
        // 写入修士数据
        const quYuMing = dangQianQuYu.mingCheng;
        const shiJueTi = yiCeZiZhi ? xiuShi.shiJueTi : jieGuo.shiJueTi ?? "无";
        // 十绝体按甲等资质计
        const ziZhi = yiCeZiZhi
          ? xiuShi.ziZhi
          : jieGuo.shiJueTi
            ? ZiZhiDengJi.JIA_DENG
            : jieGuo.dengJi ?? ZiZhiDengJi.BING_DENG;
        const shouYuan = yiCeZiZhi
          ? xiuShi.shouYuanShengYu
          : jieGuo.shiJueTi
            ? 50 // 十绝体寿元较短
            : ZI_ZHI_DATA.find((z) => z.dengJi === jieGuo.dengJi)?.shouYuan ?? 60;
        const zhuXiuLiuPai = yiCeZiZhi
          ? xiuShi.zhuXiuLiuPai
          : jieGuo.liuPai ?? "力道"; // 默认力道
        const yuJian: Record<string, string> = {
          中洲: "ZZ", 南疆: "NJ", 北原: "BY", 西漠: "XM", 东海: "DH",
        };
        const liuPaiJian: Record<string, string> = {
          力道: "LD", 宇道: "UY", 宙道: "ZOD", 冰雪道: "BXD",
          木道: "MD", 炎道: "YD", 金道: "JD", 智道: "ZHD",
        };
        const yuJianZhi = yuJian[quYuMing] ?? "ZZ";
        const liuJianZhi = liuPaiJian[zhuXiuLiuPai] ?? "LD";
        const suiJi = Math.floor(100000 + Math.random() * 900000).toString();
        const xianJiBianHao = `${yuJianZhi}-${liuJianZhi}-${suiJi}`;

        // 空窍成数只在真正新档开窍时按原著资质区间随机一次；旧档不重写。
        // 真元上限按实际掷出的成数计算，避免「蛊位按成数、真元按资质下限」两条链不一致。
        const xinKongQiaoChengShu = !yiCeZiZhi
          ? suiJiKongQiaoChengShu(ziZhi, shiJueTi)
          : null;

        updateXiuShi({
          xianJiBianHao,
          zhuanShu: 1,
          xiaoJingJie: "初阶",
          ziZhi,
          zhenYuanYuLiang: getNengLiangShangXian(
            1,
            ziZhi,
            xinKongQiaoChengShu ?? undefined
          ),
          shiJueTi,
          ...(xinKongQiaoChengShu !== null
            ? { kongQiaoChengShu: xinKongQiaoChengShu }
            : {}),
          // 隐藏身份天外之魔仅在真正新档开窍时极低概率觉醒；旧档不补发。
          ...(!yiCeZiZhi && shiFouTianWaiZhiMo()
            ? { tianWaiZhiMo: true }
            : {}),
          // 十绝体空窍基础压力仅在真正新档（未测资质）初始化；
          // 已测资质旧档即便重进本回调也不重写其既有压力（不回填、不重置旧档）。
          ...(!yiCeZiZhi && shiJueTi !== "无"
            ? { kongQiaoYaLi: SHI_JUE_TI_JI_CHU_YA_LI[1] ?? 0 }
            : {}),
          zhuXiuLiuPai,
          fuXiuLiuPai: [],
          shouYuanShengYu: shouYuan,
          // 青茅山为南疆地标；其余五域/两天只落区域名，避免张冠李戴
          dangQianWeiZhi: quYuMing === "南疆" ? "南疆 · 青茅山" : quYuMing,
          yuanShi: 10,
          xianYuanShi: 0,
          daoHenLieBiao: [],
          kaiQiao: true,
        });

        // 确认出生
        confirmChuSheng();

        // 保存到 auth store 的用户数据中
        setTimeout(() => {
          setJieDuan("wanCheng");
        }, 500);
      }
      setKaiQiaoJinDu(jinDu);
    }, 100);
  };

  /** 完成引导，进入仙网 */
  const handleJinRuXianWang = () => {
    router.push("/shen-shi-zhong-shu");
  };

  const handleQuXiao = () => {
    setShowQueRenTanChuang(false);
  };

  /* ---- 渲染 ---- */

  // 开窍阶段（原著流程：择日 → 入场 → 祭祖 → 引蛊 → 聚窍）
  if (jieDuan === "kaiQiao") {
    const bu = yiShiBuZhou[Math.min(yiShiBu, yiShiBuZhou.length - 1)];
    const shiFuDi = dangQianQuYu?.id === "fu-di-yi-min";
    const shiSanXiu = !shiFuDi && xiuShi.chuShen === "散修";
    // 十绝体异象：依出身不同而不同
    const yiXiang = shiFuDi
      ? "巫祝手中骨铃坠地，噗通一声跪伏在地，口中喃喃不休。"
      : shiSanXiu
        ? "洞中无风，石壁却自行震鸣，你听见自己心跳如鼓。"
        : "天现异象，族老手中茶盏跌落于地，半晌无言。";
    // 记名与训诫
    const jiMing = shiFuDi
      ? `巫祝以骨刀在骨牌上刻下你的名字：${xiuShi.mingCheng}。`
      : shiSanXiu
        ? "无人为你记名。此番开窍，只有你自己知道。"
        : `族老提笔，在族谱上记下你的名字：${xiuShi.mingCheng}。`;

    return (
      <div className="min-h-screen bg-[var(--xian-base)] text-[var(--xian-primary)] flex flex-col items-center justify-center px-4">
        <WarningBanner variant="gold" />
        <div className="w-full max-w-md flex-1 flex flex-col items-center justify-center">
          <AnimatePresence mode="wait">
            {!kaiQiaoJieGuo ? (
              <motion.div
                key={`yi-shi-${yiShiBu}`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="w-full text-center"
              >
                {/* 大典名目 */}
                <p className="font-mono text-[10px] text-[var(--xian-muted)] tracking-[0.3em] mb-3">
                  开窍大典 · {dangQianQuYu?.mingCheng}
                </p>
                <p className="font-mono text-[10px] text-[var(--xian-muted)]/70 mb-6 leading-relaxed">
                  {dangQianQuYu?.kaiQiaoDiDian}
                </p>

                {/* 进度点 */}
                <div className="flex items-center justify-center gap-2 mb-8">
                  {yiShiBuZhou.map((b, i) => (
                    <span
                      key={b.biaoTi}
                      className={`h-1.5 transition-all duration-300 ${
                        i < yiShiBu
                          ? "w-6 bg-[var(--xian-gold)]"
                          : i === yiShiBu
                            ? "w-10 bg-[var(--xian-gold)]"
                            : "w-4 bg-[var(--xian-line)]"
                      }`}
                    />
                  ))}
                </div>

                {/* 仪式阵纹（聚窍时旋转） */}
                <div className="relative w-36 h-36 mx-auto mb-8">
                  <div
                    className={`absolute inset-0 border-2 border-[var(--xian-gold)] rounded-full ${
                      kaiQiaoZhong ? "animate-spin" : ""
                    }`}
                    style={{ animationDuration: "3s" }}
                  />
                  <div
                    className={`absolute inset-4 border border-[var(--xian-gold)]/50 rounded-full ${
                      kaiQiaoZhong ? "animate-spin" : ""
                    }`}
                    style={{ animationDuration: "2s", animationDirection: "reverse" }}
                  />
                  <div className="absolute inset-8 border border-[var(--xian-gold)]/30 rounded-full" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="title-serif text-2xl text-[var(--xian-gold)] animate-breathe">
                      窍
                    </span>
                  </div>
                </div>

                <h2 className="title-serif text-2xl text-[var(--xian-gold)] mb-4 tracking-[0.3em]">
                  {bu.biaoTi}
                </h2>
                <p className="font-mono text-sm text-[var(--xian-primary)]/80 leading-relaxed mb-6 min-h-[72px]">
                  {bu.miaoShu}
                </p>

                {/* 聚窍进度条 */}
                {kaiQiaoZhong && (
                  <div className="mb-6">
                    <div className="w-full h-2 bg-[var(--xian-inset)] border border-[var(--xian-line)] mb-3 overflow-hidden">
                      <motion.div
                        className="h-full bg-[var(--xian-gold)]"
                        initial={{ width: 0 }}
                        animate={{ width: `${kaiQiaoJinDu}%` }}
                        transition={{ duration: 0.1 }}
                      />
                    </div>
                    <p className="font-mono text-xs text-[var(--xian-muted)]">
                      {Math.floor(kaiQiaoJinDu)}%
                    </p>
                  </div>
                )}

                <GuButton
                  variant="gold"
                  size="lg"
                  onClick={handleYiShiXiaYiBu}
                  disabled={kaiQiaoZhong}
                  className="w-full"
                >
                  {kaiQiaoZhong ? "聚窍中……" : bu.anNiu}
                </GuButton>
              </motion.div>
            ) : (
              <motion.div
                key="kaiqiao-result"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, type: "spring" }}
                className="w-full"
              >
                <GuCard
                  variant={kaiQiaoJieGuo.shiJueTi ? "blood" : "gold"}
                  glow
                  className="p-6 text-center"
                >
                  {/* 十绝体特殊标识 */}
                  {kaiQiaoJieGuo.shiJueTi && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.3 }}
                      className="mb-4"
                    >
                      <span className="inline-block px-3 py-1 bg-[var(--xian-danger)]/15 border border-[var(--xian-danger)] text-[var(--xian-danger)] font-mono text-xs tracking-widest">
                        ★ 天现异象 · 十绝降世 ★
                      </span>
                    </motion.div>
                  )}

                  {/* 资质结果 */}
                  <h2
                    className={`title-serif text-3xl mb-3 tracking-widest ${
                      kaiQiaoJieGuo.shiJueTi
                        ? "text-[var(--xian-danger)]"
                        : "text-[var(--xian-gold)]"
                    }`}
                  >
                    {kaiQiaoJieGuo.ziZhi}
                  </h2>

                  {/* 希望蛊聚拢成数 */}
                  <p className="font-mono text-xs text-[var(--xian-gold)]/80 mb-4">
                    {deJuChengShu(kaiQiaoJieGuo.dengJi, kaiQiaoJieGuo.shiJueTi)}
                  </p>

                  <p className="font-mono text-sm text-[var(--xian-primary)]/80 leading-relaxed mb-4">
                    {kaiQiaoJieGuo.miaoShu}
                  </p>

                  {/* 分割线 */}
                  <div className="border-t border-[var(--xian-line)] my-4" />

                  {/* 详细信息 */}
                  <div className="space-y-2 text-left">
                    <div className="flex justify-between">
                      <span className="font-mono text-xs text-[var(--xian-muted)]">
                        主修流派
                      </span>
                      <span className="font-mono text-xs text-[var(--xian-primary)]">
                        {kaiQiaoJieGuo.liuPai ?? "力道"}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="font-mono text-xs text-[var(--xian-muted)]">
                        寿元
                      </span>
                      <span className="font-mono text-xs text-[var(--xian-primary)]">
                        {kaiQiaoJieGuo.shiJueTi
                          ? 50
                          : ZI_ZHI_DATA.find((z) => z.dengJi === kaiQiaoJieGuo.dengJi)?.shouYuan ?? 60}
                        载
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="font-mono text-xs text-[var(--xian-muted)]">
                        境界
                      </span>
                      <span className="font-mono text-xs text-[var(--xian-gold)]">
                        一转初阶
                      </span>
                    </div>
                  </div>

                  {/* 记名与训诫 */}
                  <div className="mt-4 pt-4 border-t border-[var(--xian-line)] text-left">
                    <p className="font-mono text-xs text-[var(--xian-primary)]/80 leading-relaxed mb-2">
                      {jiMing}
                    </p>
                    <p className="font-mono text-[11px] text-[var(--xian-muted)] leading-relaxed">
                      大典只分发凡蛊，本命蛊须待修行有成、自行寻得。
                    </p>
                  </div>

                  {/* 十绝体警告 */}
                  {kaiQiaoJieGuo.shiJueTi && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.6 }}
                      className="mt-4 pt-4 border-t border-[var(--xian-danger)]/30 text-left"
                    >
                      <p className="font-mono text-xs text-[var(--xian-danger)] leading-relaxed mb-2">
                        {yiXiang}
                      </p>
                      <p className="font-mono text-xs text-[var(--xian-danger)] leading-relaxed">
                        ⚠ 十绝之体，天资绝世，然天妒英才，多不得好死。
                        空窍压力随境界倍增，六十则爆体而亡。
                      </p>
                    </motion.div>
                  )}
                </GuCard>

                {/* 进入仙网按钮 */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.8 }}
                  className="mt-6"
                >
                  <GuButton
                    variant="gold"
                    size="lg"
                    onClick={handleJinRuXianWang}
                    className="w-full"
                  >
                    踏入仙途
                  </GuButton>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    );
  }

  // 选择出生地阶段（默认）
  return (
    <div className="min-h-screen bg-[var(--xian-base)] text-[var(--xian-primary)] flex flex-col">
      {/* 顶部警告横幅 */}
      <WarningBanner variant="blood" />

      {/* 主内容区 */}
      <div className="flex-1 px-4 py-6 pb-40 overflow-y-auto">
        {/* 顶部标题 */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-8"
        >
          <h1 className="title-serif text-3xl text-[var(--xian-gold)] mb-2 tracking-widest">
            选择出生之地
          </h1>
          <p className="text-sm text-[var(--xian-muted)] font-mono tracking-wider">
            投胎转世，地域为基
          </p>
        </motion.div>

        {/* 五域选择区 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="mb-8"
        >
          <h2 className="title-serif text-lg text-[var(--xian-primary)] mb-4 flex items-center gap-2">
            <span className="w-1 h-5 bg-[var(--xian-primary)]" />
            五域
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
            {wuYuList.map((quYu, index) => {
              const isSelected = xuanZhongQuYuId === quYu.id;
              const renZhiStyle = REN_ZHI_ZHUANG_TAI_STYLE[quYu.renZhiZhuangTai] ?? REN_ZHI_ZHUANG_TAI_STYLE["通晓外界"];
              return (
                <motion.div
                  key={quYu.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: 0.15 + index * 0.05 }}
                  onClick={() => handleQuYuXuanZe(quYu.id)}
                  className={`
                    relative clip-card p-4 cursor-pointer transition-all duration-300
                    border-2
                    ${isSelected ? "scale-[1.02]" : "hover:scale-[1.01]"}
                  `}
                  style={{
                    backgroundColor: isSelected
                      ? `${quYu.zhuSeDiao}CC`
                      : `${quYu.zhuSeDiao}66`,
                    borderColor: isSelected ? quYu.fuSe : `${quYu.fuSe}4D`,
                    boxShadow: isSelected
                      ? `0 0 20px ${quYu.fuSe}4D, inset 0 0 20px ${quYu.fuSe}1A`
                      : "none",
                  }}
                >
                  {/* 区域名称 */}
                  <h3
                    className="title-serif text-2xl mb-2 tracking-wider"
                    style={{ color: quYu.fuSe }}
                  >
                    {quYu.mingCheng}
                  </h3>

                  {/* 界壁名称 */}
                  <p className="text-xs text-[var(--xian-muted)] font-mono mb-3">
                    {quYu.jieBiMingCheng}
                  </p>

                  {/* 道痕倾向 */}
                  <div className="mb-3">
                    <span className="text-[10px] text-[var(--xian-muted)] font-mono">
                      道痕倾向
                    </span>
                    <p className="text-xs text-[var(--xian-primary)]/80 font-mono mt-0.5">
                      {quYu.daoHenQingXiang}
                    </p>
                  </div>

                  {/* 初始资源 */}
                  <div className="mb-3">
                    <span className="text-[10px] text-[var(--xian-muted)] font-mono">
                      初始资源
                    </span>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {quYu.chuShiZiYuan.slice(0, 2).map((ziYuan, idx) => (
                        <span
                          key={idx}
                          className="text-[10px] font-mono px-1.5 py-0.5 border border-[var(--xian-line)] text-[var(--xian-primary)]/70"
                        >
                          {ziYuan}
                        </span>
                      ))}
                      {quYu.chuShiZiYuan.length > 2 && (
                        <span className="text-[10px] font-mono text-[var(--xian-muted)]">
                          +{quYu.chuShiZiYuan.length - 2}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* 认知状态标签 */}
                  <div className="flex justify-end">
                    <span
                      className={`
                        text-[10px] font-mono px-2 py-0.5 border
                        ${renZhiStyle.bg} ${renZhiStyle.border} ${renZhiStyle.text}
                      `}
                    >
                      {quYu.renZhiZhuangTai}
                    </span>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>

        {/* 特殊开局区 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="mb-8"
        >
          <h2 className="title-serif text-lg text-[var(--xian-danger)] mb-4 flex items-center gap-2">
            <span className="w-1 h-5 bg-[var(--xian-danger)]" />
            特殊开局
          </h2>
          <div
            onClick={() => handleQuYuXuanZe("fu-di-yi-min")}
            className={`
              relative clip-card p-5 cursor-pointer transition-all duration-300
              border-2
              ${xuanZhongQuYuId === "fu-di-yi-min" ? "scale-[1.01]" : "hover:scale-[1.005]"}
            `}
            style={{
              backgroundColor: xuanZhongQuYuId === "fu-di-yi-min"
                ? `${FU_DI_YI_MIN.zhuSeDiao}E0`
                : `${FU_DI_YI_MIN.zhuSeDiao}80`,
              borderColor: "var(--xian-danger)",
              boxShadow: xuanZhongQuYuId === "fu-di-yi-min"
                ? "0 0 24px rgba(255, 51, 51, 0.4), inset 0 0 24px rgba(255, 51, 51, 0.1)"
                : "0 0 12px rgba(255, 51, 51, 0.2)",
            }}
          >
            <div className="flex flex-col md:flex-row md:items-center gap-4">
              {/* 左侧：名称和状态 */}
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h3 className="title-serif text-2xl text-[var(--xian-danger)] tracking-wider">
                    福地遗民
                  </h3>
                  <span className="text-[10px] font-mono px-2 py-0.5 border border-[var(--xian-danger)] bg-[var(--xian-danger)]/15 text-[var(--xian-danger)]">
                    完全隔绝
                  </span>
                </div>
                <p className="text-sm text-[var(--xian-primary)]/70 font-mono leading-relaxed">
                  你将出生在一个封闭的福地中，完全不知道外界的存在。
                </p>
              </div>

              {/* 右侧：警告 */}
              <div className="md:w-64">
                <div className="border border-[var(--xian-danger)]/50 bg-[var(--xian-danger)]/10 p-3 clip-card">
                  <p className="text-xs text-[var(--xian-danger)] font-mono">
                    ⚠ 此开局难度极高，不推荐新手选择。
                  </p>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* 两天区域（置灰不可选） */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="mb-8"
        >
          <h2 className="title-serif text-lg text-[var(--xian-muted)] mb-4 flex items-center gap-2">
            <span className="w-1 h-5 bg-[var(--xian-muted)]" />
            两天（需六转以上解锁）
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {liangTianList.map((quYu, index) => (
              <motion.div
                key={quYu.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.45 + index * 0.05 }}
                className="relative clip-card p-4 opacity-40 pointer-events-none"
                style={{
                  backgroundColor: `${quYu.zhuSeDiao}40`,
                  border: `2px solid ${quYu.fuSe}33`,
                  filter: "grayscale(60%)",
                }}
              >
                {/* 锁图标 */}
                <div className="absolute top-3 right-3 text-[var(--xian-muted)]">
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                    />
                  </svg>
                </div>

                <h3
                  className="title-serif text-xl mb-2 tracking-wider"
                  style={{ color: quYu.fuSe }}
                >
                  {quYu.mingCheng}
                </h3>

                <p className="text-xs text-[var(--xian-muted)] font-mono mb-3">
                  {quYu.jieBiMingCheng}
                </p>

                <p className="text-xs text-[var(--xian-muted)] font-mono">
                  道痕倾向：{quYu.daoHenQingXiang}
                </p>
              </motion.div>
            ))}
          </div>
          <p className="text-xs text-[var(--xian-muted)] font-mono mt-3 text-center">
            初始境界不足，无法选择两天出生点
          </p>
        </motion.div>

        {/* 选中区域详情面板 */}
        <AnimatePresence>
          {dangQianQuYu && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
              className="overflow-hidden mb-8"
            >
              <GuCard
                className="p-5"
                variant={
                  dangQianQuYu.id === "fu-di-yi-min" ? "blood" : "gold"
                }
                glow
              >
                <h3 className="title-serif text-base text-[var(--xian-gold)] mb-4 flex items-center gap-2">
                  <span
                    className="w-2 h-2"
                    style={{ backgroundColor: dangQianQuYu.fuSe }}
                  />
                  {dangQianQuYu.mingCheng} · 详情
                </h3>

                <div className="space-y-4">
                  {/* 地形特征 */}
                  <div>
                    <span className="text-xs text-[var(--xian-muted)] font-mono block mb-1">
                      地形特征
                    </span>
                    <p className="text-sm text-[var(--xian-primary)]/80 font-mono leading-relaxed">
                      {dangQianQuYu.diXingTeZheng}
                    </p>
                  </div>

                  {/* 势力格局 */}
                  <div>
                    <span className="text-xs text-[var(--xian-muted)] font-mono block mb-1">
                      势力格局
                    </span>
                    <p className="text-sm text-[var(--xian-primary)]/80 font-mono leading-relaxed">
                      {dangQianQuYu.shiLiGeJu}
                    </p>
                  </div>

                  {/* 特色危险 */}
                  <div>
                    <span className="text-xs text-[var(--xian-muted)] font-mono block mb-1">
                      特色危险
                    </span>
                    <p className="text-sm text-[var(--xian-danger)]/80 font-mono leading-relaxed">
                      {dangQianQuYu.teSeWeiXian}
                    </p>
                  </div>

                  {/* 开窍地点与仪式 */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-[var(--xian-line)]">
                    <div>
                      <span className="text-xs text-[var(--xian-muted)] font-mono block mb-1">
                        开窍地点
                      </span>
                      <p className="text-sm text-[var(--xian-primary)]/80 font-mono leading-relaxed">
                        {dangQianQuYu.kaiQiaoDiDian}
                      </p>
                    </div>
                    <div>
                      <span className="text-xs text-[var(--xian-muted)] font-mono block mb-1">
                        开窍仪式
                      </span>
                      <p className="text-sm text-[var(--xian-primary)]/80 font-mono leading-relaxed">
                        {dangQianQuYu.kaiQiaoYiShi}
                      </p>
                    </div>
                  </div>

                  {/* 初始资源（完整） */}
                  <div className="pt-2 border-t border-[var(--xian-line)]">
                    <span className="text-xs text-[var(--xian-muted)] font-mono block mb-2">
                      初始资源
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {dangQianQuYu.chuShiZiYuan.map((ziYuan, idx) => (
                        <span
                          key={idx}
                          className="text-xs font-mono px-2 py-1 border border-[var(--xian-gold)]/50 bg-[var(--xian-gold)]/10 text-[var(--xian-gold)] clip-card"
                        >
                          {ziYuan}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </GuCard>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* 底部确认区 */}
      <div className="fixed bottom-0 left-0 right-0 bg-[var(--xian-base)] border-t border-[var(--xian-line)] px-4 py-4 z-40">
        <div className="max-w-2xl mx-auto">
          {/* 警告文字 */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.6 }}
            className="text-xs text-[var(--xian-danger)] font-mono text-center mb-3 leading-relaxed"
          >
            ⚠ 出生地域一经确认，不可更改。不同的地域难以互通，且有着独特的资源，需谨慎选择。
          </motion.p>

          {/* 确认按钮 */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.7 }}
          >
            <GuButton
              variant="gold"
              size="lg"
              onClick={handleQueRenTouTai}
              disabled={!xuanZhongQuYuId}
              className="w-full max-w-md mx-auto block"
            >
              确定投胎
            </GuButton>
          </motion.div>
        </div>
      </div>

      {/* 二次确认弹窗 */}
      <AnimatePresence>
        {showQueRenTanChuang && dangQianQuYu && (
          <>
            {/* 遮罩层 */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center px-4"
              onClick={handleQuXiao}
            >
              {/* 弹窗内容 */}
              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                transition={{ duration: 0.3 }}
                className="w-full max-w-md"
                onClick={(e) => e.stopPropagation()}
              >
                <GuCard variant="blood" glow className="p-6">
                  {/* 标题 */}
                  <h3 className="title-serif text-xl text-[var(--xian-danger)] text-center mb-4 tracking-widest">
                    天道昭昭，不可逆也
                  </h3>

                  {/* 分割线 */}
                  <div className="border-t border-[var(--xian-danger)]/30 my-4" />

                  {/* 内容 */}
                  <p className="text-sm text-[var(--xian-primary)]/80 font-mono text-center leading-relaxed mb-6">
                    确认投胎至
                    <span
                      className="mx-1 title-serif text-base"
                      style={{ color: dangQianQuYu.fuSe }}
                    >
                      {dangQianQuYu.mingCheng}
                    </span>
                    ？此选择不可更改。
                  </p>

                  {/* 按钮组 */}
                  <div className="flex gap-3">
                    <GuButton
                      variant="ghost"
                      size="md"
                      onClick={handleQuXiao}
                      className="flex-1"
                    >
                      再想想
                    </GuButton>
                    <GuButton
                      variant="blood"
                      size="md"
                      onClick={handleZuiZhongQueRen}
                      className="flex-1"
                    >
                      确认投胎
                    </GuButton>
                  </div>
                </GuCard>
              </motion.div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
