"use client";

import { useState, useMemo, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import WarningBanner from "@/components/WarningBanner";
import GuCard from "@/components/GuCard";
import GuButton from "@/components/GuButton";
import ForceLightPage from "@/components/ForceLightPage";
import { liuPaiList } from "@/data/mock";
import type { LiuPai } from "@/types";
import { useAuthStore } from "@/store/authStore";
import type { XiuShi } from "@/types/xiuShi";
import { ZiZhiDengJi } from "@/types";
import { getNengLiangShangXian } from "@/constants/zhenYuan";

/* ========== 类型定义 ========== */

interface ChuShenXuanXiang {
  id: string;
  mingCheng: string;
  miaoShu: string;
  shengWang: number;
  shiLi: string | null;
  xianYuanShi: number;
  xuYaoXuanZeWuYu?: boolean;
}

interface ZiZhiXuanXiang {
  id: string;
  mingCheng: string;
  miaoShu: string;
  zhenYuanHuiFu: number;
  zhenYuanXiShu: number;
  shouYuan: number;
  teShuTiShi?: boolean;
}

/* ========== 常量定义 ========== */

/** 出身选项 */
const CHU_SHEN_XUAN_XIANG: ChuShenXuanXiang[] = [
  {
    id: "sanXiu",
    mingCheng: "散修",
    miaoShu: "无势力归属，初始声望为0，可自由加入任何势力",
    shengWang: 0,
    shiLi: null,
    xianYuanShi: 0,
  },
  {
    id: "zhengDao",
    mingCheng: "正道弟子",
    miaoShu: "初始归属天庭下宗，声望+20",
    shengWang: 20,
    shiLi: "天庭下宗",
    xianYuanShi: 0,
  },
  {
    id: "moDao",
    mingCheng: "魔道传人",
    miaoShu: "初始归属影宗外围，声望-20，但获得额外初始仙元石",
    shengWang: -20,
    shiLi: "影宗外围",
    xianYuanShi: 100,
  },
  {
    id: "jiaZu",
    mingCheng: "家族子弟",
    miaoShu: "选择五域中的某一域，绑定该域家族",
    shengWang: 10,
    shiLi: null,
    xianYuanShi: 50,
    xuYaoXuanZeWuYu: true,
  },
];

/** 五域简称映射 */
const WU_YU_JIAN_CHENG: Record<string, string> = {
  中洲: "ZZ",
  南疆: "NZ",
  北原: "BY",
  西漠: "XM",
  东海: "DH",
};

/** 五域列表 */
const WU_YU_MING_CHENG = ["中洲", "南疆", "北原", "西漠", "东海"] as const;

/** 十绝体数据（原著正统八大十绝体） */
const SHI_JUE_TI_LIST = [
  { id: "taiRiYangMang", mingCheng: "太日阳莽体", liuPaiId: "yuDao", daoShu: "宇道" },
  { id: "guYueYinHuang", mingCheng: "古月阴荒体", liuPaiId: "zhouDao", daoShu: "宙道" },
  { id: "beiMingBingPo", mingCheng: "北冥冰魄体", liuPaiId: "bingXueDao", daoShu: "冰雪道" },
  { id: "senHaiLunHui", mingCheng: "森海轮回体", liuPaiId: "muDao", daoShu: "木道" },
  { id: "yanHuangLeiZe", mingCheng: "炎煌雷泽体", liuPaiId: "yanDao", daoShu: "炎道" },
  { id: "wanJinMiaoHua", mingCheng: "万金妙华体", liuPaiId: "jinDao", daoShu: "金道" },
  { id: "daLiZhenWu", mingCheng: "大力真武体", liuPaiId: "liDao", daoShu: "力道" },
  { id: "xiaoYaoZhiXin", mingCheng: "逍遥智心体", liuPaiId: "zhiDao", daoShu: "智道" },
];

/** 流派简称映射（仙籍编号用） */
const LIU_PAI_JIAN_CHENG: Record<string, string> = {
  jinDao: "JD",
  muDao: "MD",
  shuiDao: "SD",
  yanDao: "YD",
  tuDao: "TD",
  yuDao: "YU",
  zhouDao: "ZH",
  qiDao: "QD",
  nuDao: "ND",
  zhiDao: "ZD",
  xingDao: "XD",
  zhenDao: "ZHD",
  lianDao: "LND",
  lvDao: "LVD",
  liDao: "LD",
  bianHuaDao: "BHD",
  fengDao: "FD",
  anDao: "AD",
  guangDao: "GD",
  huaDao: "HUAD",
  touDao: "TOUD",
  yunDao: "YUND",
  xueDao: "XUED",
  bingXueDao: "BXD",
  yunDao2: "YUN",
  leiDao: "LED",
  xinDao: "XIND",
  yinDao: "YIND",
  hunDao: "HUND",
  guDao: "GUD",
  shiDao: "SHID",
  duDao: "DUD",
  yueDao: "YUED",
  danDao: "DAND",
  bingDao: "BINGD",
  tianDao: "TIAND",
  renDao: "REND",
  huanDao: "HUAND",
  jianDao: "JIAND",
  daoDao: "DAOD",
  shaDao: "SHAD",
  mengDao: "MEND",
  yinYangDao: "YYD",
  qingDao: "QINGD",
  meiDao: "MEID",
  meiQingDao: "MQD",
  jinDao2: "JIND",
  xuDao: "XUD",
  bingDao2: "BID",
  xueDao2: "XUED2",
  yingDao: "YINGD",
};

/** 资质数据 */
const ZI_ZHI_DATA: ZiZhiXuanXiang[] = [
  {
    id: "jiaDeng",
    mingCheng: "甲等",
    miaoShu: "天庭会优先招募",
    zhenYuanHuiFu: 1.5,
    zhenYuanXiShu: 1.2,
    shouYuan: 100,
    teShuTiShi: true,
  },
  {
    id: "yiDeng",
    mingCheng: "乙等",
    miaoShu: "中上之姿，修行顺畅",
    zhenYuanHuiFu: 1.2,
    zhenYuanXiShu: 1.0,
    shouYuan: 80,
  },
  {
    id: "bingDeng",
    mingCheng: "丙等",
    miaoShu: "普通资质，勤能补拙",
    zhenYuanHuiFu: 1.0,
    zhenYuanXiShu: 0.8,
    shouYuan: 60,
  },
  {
    id: "dingDeng",
    mingCheng: "丁等",
    miaoShu: "资质低劣，修行艰难",
    zhenYuanHuiFu: 0.7,
    zhenYuanXiShu: 0.6,
    shouYuan: 40,
  },
];

/** 步骤标题 */
const BU_ZHOU_BIAO_TI = ["账户信息", "选择出身", "主修流派", "分配属性", "确认仙籍"];

/** 测骨资质 id → 资质等级枚举 */
const ZI_ZHI_DENG_JI_MAP: Record<string, ZiZhiDengJi> = {
  jiaDeng: ZiZhiDengJi.JIA_DENG,
  yiDeng: ZiZhiDengJi.YI_DENG,
  bingDeng: ZiZhiDengJi.BING_DENG,
  dingDeng: ZiZhiDengJi.DING_DENG,
};

/** 用户名约束（最少1位字符，禁止特殊符号和空格） */
const YONG_HU_MING_ZHONG_WEN_REG = /^[\u4e00-\u9fa5a-zA-Z0-9]{1,16}$/;
/** 密码约束（第六十八章 68.1）：最少8位，必须包含字母和数字 */
const MI_MA_QIANG_DU_REG = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/;

/** 模拟已注册用户名（实际项目从 authStore 读取） */
const YI_ZHU_CE_YONG_HU_MING = new Set<string>();

/** 检查用户名格式是否有效 */
function jianChaYongHuMingGeShi(yongHuMing: string): {
  keYong: boolean;
  tiShi: string;
} {
  if (!yongHuMing) return { keYong: false, tiShi: "请输入用户名" };
  if (yongHuMing.length < 1) return { keYong: false, tiShi: "用户名至少 1 个字符" };
  if (yongHuMing.length > 16) return { keYong: false, tiShi: "用户名最多 16 个字符" };
  if (!YONG_HU_MING_ZHONG_WEN_REG.test(yongHuMing)) {
    return { keYong: false, tiShi: "仅允许中文字符、英文字母、数字，禁止特殊符号和空格" };
  }
  return { keYong: true, tiShi: "" };
}

/** 检查密码强度（第六十八章 68.1） */
function jianChaMiMa(miMa: string): {
  heGe: boolean;
  tiShi: string;
} {
  if (!miMa) return { heGe: false, tiShi: "请输入仙元密钥" };
  if (miMa.length < 8) return { heGe: false, tiShi: "密钥至少 8 位" };
  if (!MI_MA_QIANG_DU_REG.test(miMa)) {
    return { heGe: false, tiShi: "密钥必须同时包含字母和数字" };
  }
  return { heGe: true, tiShi: "密钥强度合格" };
}

/* ========== 类型定义（续） ========== */

/* ========== 资质测骨开窍相关 ========== */

/** 资质等级与描述 */
interface CeGuJieGuo {
  ziZhiId: string;
  mingCheng: string;
  miaoShu: string;
  shiJueTiId?: string;
  shiJueTiMingCheng?: string;
  shiJueTiMiaoShu?: string;
}

/**
 * 测骨开窍：加权随机生成资质
 * 概率：丁等 50%、丙等 30%、乙等 15%、甲等 4.9%、十绝体 0.1%
 * 十绝体在 0.1% 概率中再随机分配 8 种之一
 */
function ceGuKaiQiao(): CeGuJieGuo {
  const rand = Math.random() * 100;

  if (rand < 50) {
    // 丁等 50%
    return {
      ziZhiId: "dingDeng",
      mingCheng: "丁等",
      miaoShu: "资质低劣，仙途渺茫，修行举步维艰",
    };
  } else if (rand < 80) {
    // 丙等 30%
    return {
      ziZhiId: "bingDeng",
      mingCheng: "丙等",
      miaoShu: "资质平庸，仙途渺茫，需付出数倍努力",
    };
  } else if (rand < 95) {
    // 乙等 15%
    return {
      ziZhiId: "yiDeng",
      mingCheng: "乙等",
      miaoShu: "中上之姿，修行顺畅，有望晋升蛊仙",
    };
  } else if (rand < 99.9) {
    // 甲等 4.9%
    return {
      ziZhiId: "jiaDeng",
      mingCheng: "甲等",
      miaoShu: "稀世之才，天庭会优先招募，仙途光明",
    };
  } else {
    // 十绝体 0.1%
    const jueTi = SHI_JUE_TI_LIST[Math.floor(Math.random() * SHI_JUE_TI_LIST.length)];
    return {
      ziZhiId: "shiJueTi",
      mingCheng: "十绝体",
      miaoShu: "天生绝体，修行速度冠绝同代，然天道不容，多夭折于半途",
      shiJueTiId: jueTi.id,
      shiJueTiMingCheng: jueTi.mingCheng,
      shiJueTiMiaoShu: getShiJueTiMiaoShu(jueTi.mingCheng),
    };
  }
}

/** 获取十绝体原著描述 */
function getShiJueTiMiaoShu(mingCheng: string): string {
  const map: Record<string, string> = {
    太日阳莽体: "宇道绝体，身蕴大日阳莽之力，空间造诣冠绝天下，然阳火焚身，寿元短促",
    古月阴荒体: "宙道绝体，身蕴古月阴荒之力，时间法则感悟卓绝，然阴寒蚀魂，易入魔道",
    北冥冰魄体: "冰雪道绝体，北冥寒冰凝魄，冰道修行一日千里，然体寒至极，生机微弱",
    森海轮回体: "木道绝体，森罗万象轮回转生，木道底蕴深不可测，然轮回无常，记忆易失",
    炎煌雷泽体: "炎道绝体，炎煌雷泽交相辉映，炎雷双修势不可挡，然火雷反噬，动辄爆体",
    万金妙华体: "金道绝体，万金之躯妙华天成，金道锋锐无坚不摧，然金气伤肺，易受内伤",
    大力真武体: "力道绝体，天生神力真武之躯，力道修行一日千里，然肉身强横，智计稍逊",
    逍遥智心体: "智道绝体，智计无双逍遥自在，智道推演算无遗策，然心思过甚，寿元有损",
  };
  return map[mingCheng] ?? "十绝体之一，天赋异禀，然命运多舛";
}

type ChuShenId = string;
type ZiZhiId = string;
type LiuPaiFilter = "yiKaiChuang" | "weiKaiChuang" | "quanBu";

interface XianJiState {
  chuShen: ChuShenId | null;
  wuYu: string | null;
  zhuXiuLiuPai: string | null;
  shiJueTi: string | null;
  ziZhi: ZiZhiId | null;
}

/* ========== 工具函数 ========== */

/** 生成仙籍编号 */
function shengChengXianJiBianHao(
  wuYu: string | null,
  liuPaiId: string | null,
): string {
  const yuJian = wuYu ? WU_YU_JIAN_CHENG[wuYu] ?? "ZZ" : "ZZ";
  const liuJian = liuPaiId ? LIU_PAI_JIAN_CHENG[liuPaiId] ?? "LD" : "LD";
  const suiJi = Math.floor(100000 + Math.random() * 900000).toString();
  return `${yuJian}-${liuJian}-${suiJi}`;
}

/* ========== 主组件 ========== */

export default function RegisterPage() {
  const router = useRouter();
  const zhuCe = useAuthStore((s) => s.zhuCe);
  const daoHaoYiZhanYong = useAuthStore((s) => s.daoHaoYiZhanYong);
  const [dangQianBuZhou, setDangQianBuZhou] = useState(1);
  const [liuPaiShaiXuan, setLiuPaiShaiXuan] = useState<LiuPaiFilter>("yiKaiChuang");
  const [shiJueTiZhanKai, setShiJueTiZhanKai] = useState(false);
  // 账户信息
  const [yongHuMing, setYongHuMing] = useState("");
  const [miMa, setMiMa] = useState("");
  const [miMaQueRen, setMiMaQueRen] = useState("");
  // 用户名实时校验状态（防抖）
  const [yongHuMingJiaoYan, setYongHuMingJiaoYan] = useState<{
    keYong: boolean;
    tiShi: string;
  } | null>(null);
  // 测骨开窍结果
  const [ceGuJieGuo, setCeGuJieGuo] = useState<CeGuJieGuo | null>(null);
  // 是否正在测骨（动画状态）
  const [ceGuZhong, setCeGuZhong] = useState(false);
  // 测骨互斥锁：防止连点/重渲染导致重复测骨（骨相一生只测一次）
  const ceGuSuoRef = useRef(false);
  const [xianJi, setXianJi] = useState<XianJiState>({
    chuShen: null,
    wuYu: null,
    zhuXiuLiuPai: null,
    shiJueTi: null,
    ziZhi: null,
  });

  /* ---- 账户信息实时校验（第六十八章 68.1 用户名唯一性） ---- */
  const yongHuMingFangDouRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleYongHuMingBianHua = (zhi: string) => {
    setYongHuMing(zhi);
    if (yongHuMingFangDouRef.current) clearTimeout(yongHuMingFangDouRef.current);
    if (!zhi) {
      setYongHuMingJiaoYan(null);
      return;
    }
    yongHuMingFangDouRef.current = setTimeout(() => {
      const geShiJieGuo = jianChaYongHuMingGeShi(zhi);
      if (!geShiJieGuo.keYong) {
        setYongHuMingJiaoYan(geShiJieGuo);
        return;
      }
      // 从 authStore 检查重名
      const yiZhanYong = daoHaoYiZhanYong(zhi.trim());
      if (yiZhanYong) {
        setYongHuMingJiaoYan({ keYong: false, tiShi: "此仙网道号已被占用" });
      } else {
        setYongHuMingJiaoYan({ keYong: true, tiShi: "此仙网道号可用" });
      }
    }, 300);
  };

  const miMaJiaoYan = useMemo(() => jianChaMiMa(miMa), [miMa]);
  const miMaQueRenJiaoYan = useMemo(() => {
    if (!miMaQueRen) return { heGe: false, tiShi: "请再次输入仙元密钥" };
    if (miMaQueRen !== miMa) return { heGe: false, tiShi: "两次密钥不一致" };
    return { heGe: true, tiShi: "密钥确认无误" };
  }, [miMaQueRen, miMa]);

  /* ---- 计算属性 ---- */

  const dangQianChuShen = useMemo(
    () => CHU_SHEN_XUAN_XIANG.find((c) => c.id === xianJi.chuShen) ?? null,
    [xianJi.chuShen],
  );

  const dangQianLiuPai = useMemo(
    () => liuPaiList.find((l) => l.id === xianJi.zhuXiuLiuPai) ?? null,
    [xianJi.zhuXiuLiuPai],
  );

  const dangQianZiZhi = useMemo(
    () => ZI_ZHI_DATA.find((z) => z.id === xianJi.ziZhi) ?? null,
    [xianJi.ziZhi],
  );

  const dangQianShiJueTi = useMemo(
    () => SHI_JUE_TI_LIST.find((s) => s.id === xianJi.shiJueTi) ?? null,
    [xianJi.shiJueTi],
  );

  const shaiXuanHouLiuPai = useMemo(() => {
    switch (liuPaiShaiXuan) {
      case "yiKaiChuang":
        return liuPaiList.filter((l) => !l.weiKaiChuang && !l.feiLiuPai);
      case "weiKaiChuang":
        return liuPaiList.filter((l) => l.weiKaiChuang);
      case "quanBu":
        return liuPaiList.filter((l) => !l.feiLiuPai);
      default:
        return liuPaiList;
    }
  }, [liuPaiShaiXuan]);

  const chuShiZhenYuan = useMemo(() => {
    if (!dangQianZiZhi) return 0;
    // 一转·初阶：乙等 10，甲等 12，丙等 8，丁等 6（见 @/constants/zhenYuan）
    return getNengLiangShangXian(1, ZI_ZHI_DENG_JI_MAP[dangQianZiZhi.id]);
  }, [dangQianZiZhi]);

  const [xianJiBianHao, setXianJiBianHao] = useState("ZZ-LD-000000");

  useEffect(() => {
    if (dangQianBuZhou !== 4) return;
    // 异步生成仙籍编号，避免在 effect 中同步 setState
    const t = setTimeout(
      () =>
        setXianJiBianHao(
          shengChengXianJiBianHao(xianJi.wuYu, xianJi.zhuXiuLiuPai)
        ),
      0
    );
    return () => clearTimeout(t);
  }, [xianJi.wuYu, xianJi.zhuXiuLiuPai, dangQianBuZhou]);

  /* ---- 步骤校验 ---- */

  const keYiJinRuXiaYiBu = useMemo(() => {
    switch (dangQianBuZhou) {
      case 1:
        // 账户信息校验（第六十八章）
        if (!yongHuMingJiaoYan?.keYong) return false;
        if (!miMaJiaoYan.heGe) return false;
        if (!miMaQueRenJiaoYan.heGe) return false;
        return true;
      case 2:
        if (!xianJi.chuShen) return false;
        if (dangQianChuShen?.xuYaoXuanZeWuYu && !xianJi.wuYu) return false;
        return true;
      case 3:
        return !!xianJi.zhuXiuLiuPai;
      case 4:
        return !!ceGuJieGuo;
      case 5:
        return true;
      default:
        return false;
    }
  }, [dangQianBuZhou, xianJi, dangQianChuShen, yongHuMingJiaoYan, miMaJiaoYan, miMaQueRenJiaoYan]);

  /* ---- 事件处理 ---- */

  const handleChuShenXuanZe = (id: ChuShenId) => {
    const chuShen = CHU_SHEN_XUAN_XIANG.find((c) => c.id === id);
    setXianJi((prev) => ({
      ...prev,
      chuShen: id,
      wuYu: chuShen?.xuYaoXuanZeWuYu ? prev.wuYu : (prev.wuYu ?? "中洲"),
    }));
  };

  const handleWuYuXuanZe = (wuYu: string) => {
    setXianJi((prev) => ({ ...prev, wuYu }));
  };

  const handleLiuPaiXuanZe = (liuPaiId: string) => {
    setXianJi((prev) => ({
      ...prev,
      zhuXiuLiuPai: liuPaiId,
      shiJueTi: null, // 手动选择流派时清除十绝体
    }));
  };

  const handleShiJueTiXuanZe = (jueTiId: string, liuPaiId: string) => {
    setXianJi((prev) => ({
      ...prev,
      zhuXiuLiuPai: liuPaiId,
      shiJueTi: jueTiId,
    }));
  };

  const handleZiZhiXuanZe = (ziZhiId: ZiZhiId) => {
    setXianJi((prev) => ({ ...prev, ziZhi: ziZhiId }));
  };

  /** 测骨开窍：点击后触发动画并生成资质（骨相天定，一生只测一次） */
  const handleCeGuKaiQiao = () => {
    // 双重互斥：已有结果 或 正在测骨 或 锁已被占用，一律忽略
    if (ceGuSuoRef.current || ceGuZhong || ceGuJieGuo) return;
    ceGuSuoRef.current = true;
    setCeGuZhong(true);
    setCeGuJieGuo(null);

    // 模拟测骨动画延迟
    setTimeout(() => {
      const jieGuo = ceGuKaiQiao();
      setCeGuJieGuo(jieGuo);
      setCeGuZhong(false);
      ceGuSuoRef.current = false;

      // 更新仙籍状态
      if (jieGuo.ziZhiId === "shiJueTi" && jieGuo.shiJueTiId) {
        // 十绝体：自动设置对应流派
        const jueTi = SHI_JUE_TI_LIST.find((j) => j.id === jieGuo.shiJueTiId);
        setXianJi((prev) => ({
          ...prev,
          ziZhi: "jiaDeng", // 十绝体按甲等资质算
          shiJueTi: jieGuo.shiJueTiId!,
          zhuXiuLiuPai: jueTi?.liuPaiId ?? prev.zhuXiuLiuPai,
        }));
      } else {
        setXianJi((prev) => ({
          ...prev,
          ziZhi: jieGuo.ziZhiId,
          shiJueTi: null,
        }));
      }
    }, 1500);
  };

  const handleShangYiBu = () => {
    if (dangQianBuZhou > 1) {
      setDangQianBuZhou((prev) => prev - 1);
    }
  };

  const handleXiaYiBu = () => {
    if (dangQianBuZhou < 5 && keYiJinRuXiaYiBu) {
      setDangQianBuZhou((prev) => prev + 1);
    }
  };

  const handleQueRenLuRu = async () => {
    // 构建修士完整数据
    const shiJueTiMingCheng = ceGuJieGuo?.shiJueTiMingCheng ?? "无";
    const ziZhiDengJi =
      ZI_ZHI_DENG_JI_MAP[xianJi.ziZhi ?? "yiDeng"] ?? ZiZhiDengJi.YI_DENG;
    const dangQianZiZhiData = ZI_ZHI_DATA.find((z) => z.id === xianJi.ziZhi);
    const shouYuan = dangQianZiZhiData?.shouYuan ?? 80;
    // 初始真元：一转·乙等为 10，按资质系数放大（甲12/乙10/丙8/丁6）
    const chuShiZhenYuanShu = getNengLiangShangXian(1, ziZhiDengJi);

    const xiuShiData: XiuShi = {
      xianJiBianHao: xianJiBianHao,
      mingCheng: yongHuMing.trim(),
      chuShen: (dangQianChuShen?.mingCheng as XiuShi["chuShen"]) ?? "散修",
      suoShuShiLi: dangQianChuShen?.shiLi ?? "散修联盟",
      zhuanShu: 1,
      xiaoJingJie: "初阶",
      ziZhi: ziZhiDengJi,
      shiJueTi: (shiJueTiMingCheng as XiuShi["shiJueTi"]) ?? "无",
      zhuXiuLiuPai: dangQianLiuPai?.mingCheng ?? "力道",
      fuXiuLiuPai: [],
      xianYuanShi: dangQianChuShen?.xianYuanShi ?? 0,
      yuanShi: 10,
      zhenYuanYuLiang: chuShiZhenYuanShu,
      // 蛊界时间起点：现实 1 天 = 蛊界 1 年
      chuangJianShiJian: new Date().toISOString(),
      shouYuanShengYu: shouYuan,
      dangQianWeiZhi: `${xianJi.wuYu ?? "中洲"} · 青茅山`,
      zhuangTai: "待命",
      shengWangZhi: dangQianChuShen?.shengWang ?? 0,
      kongQiaoFanGu: [],
      xianQiaoXianGu: [],
      daoHenLieBiao: [],
      chouHenLieBiao: [],
      zaiBanChiLing: [],
      xiangHuoYuanLi: 0,
      xiangHuoChengHao: "无",
      leiJiGongFengJinE: 0,
      qiYun: 50,
      qiYunShangXian: 100,
      beiBao: [],
    };

    // 十绝体：气运为0
    if (shiJueTiMingCheng !== "无") {
      xiuShiData.qiYun = 0;
      xiuShiData.qiYunShangXian = 0;
    }

    // 调用注册（服务端可用则走服务端，否则本地存档）
    const jieGuo = await zhuCe(yongHuMing.trim(), miMa, xiuShiData);
    if (!jieGuo.ok) {
      alert(jieGuo.msg);
      return;
    }

    // 注册成功，跳转到出生地选择页
    router.push("/chu-sheng-dian");
  };

  /* ---- 渲染 ---- */

  return (
    <>
      {/* 强制亮色：注册页一律白金黄，无视用户偏好（色彩作用域隔离·第一条） */}
      <ForceLightPage />
      <div className="min-h-screen bg-[var(--xian-base)] text-[var(--xian-primary)] flex flex-col">
      {/* 顶部警告横幅 */}
      <WarningBanner variant="gold" />

      {/* 顶部标题栏 */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--xian-line)]">
        <Link
          href="/"
          className="text-[var(--xian-muted)] hover:text-[var(--xian-primary)] transition-colors font-mono text-sm"
        >
          ◀ 返回
        </Link>
        <h1 className="title-serif text-xl text-[var(--xian-gold)]">录入仙籍</h1>
        <div className="w-12" />
      </div>

      {/* 进度指示器 */}
      <div className="px-4 py-4">
        <div className="flex gap-2">
          {BU_ZHOU_BIAO_TI.map((biaoTi, index) => {
            const buZhou = index + 1;
            const yiWanCheng = buZhou < dangQianBuZhou;
            const dangQian = buZhou === dangQianBuZhou;
            return (
              <div key={biaoTi} className="flex-1">
                <div
                  className={`
                    skew-progress h-2 border
                    ${yiWanCheng ? "bg-[var(--xian-primary)] border-[var(--xian-primary)] glow-green" : ""}
                    ${dangQian ? "bg-[var(--xian-primary)]/30 border-[var(--xian-primary)]" : ""}
                    ${!yiWanCheng && !dangQian ? "bg-transparent border-[var(--xian-line)]" : ""}
                  `}
                />
                <div className="mt-1.5 text-center">
                  <span
                    className={`
                      text-xs font-mono
                      ${yiWanCheng || dangQian ? "text-[var(--xian-primary)]" : "text-[var(--xian-muted)]"}
                    `}
                  >
                    {biaoTi}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 步骤内容区域 */}
      <div className="flex-1 px-4 pb-32 overflow-y-auto">
        <AnimatePresence mode="wait">
          <motion.div
            key={dangQianBuZhou}
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -40 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
          >
            {/* 第一步：账户信息（第六十八章） */}
            {dangQianBuZhou === 1 && (
              <div className="space-y-5">
                <h2 className="title-serif text-lg text-[var(--xian-primary)] mb-4">
                  第一步·账户信息
                </h2>
                <p className="font-mono text-xs text-[var(--xian-muted)] leading-relaxed">
                  录入仙网道号与仙元密钥，道号全局唯一，注册后不可更改。
                </p>

                {/* 仙网道号 */}
                <div className="flex flex-col gap-2">
                  <label className="font-mono text-xs text-[var(--xian-muted)] tracking-wider">
                    仙网道号
                  </label>
                  <input
                    type="text"
                    value={yongHuMing}
                    onChange={(e) => handleYongHuMingBianHua(e.target.value)}
                    placeholder="输入用户名（1-16位，中文/英文/数字）"
                    className={`
                      w-full px-4 py-3
                      bg-[var(--xian-paper)]
                      border
                      text-[var(--xian-primary)] font-mono text-sm
                      placeholder:text-[var(--xian-muted)]/50
                      clip-card
                      outline-none
                      transition-colors duration-200
                      ${
                        yongHuMingJiaoYan === null
                          ? "border-[var(--xian-line)] focus:border-[var(--xian-primary)]"
                          : yongHuMingJiaoYan.keYong
                            ? "border-[var(--xian-primary)] focus:border-[var(--xian-primary)]"
                            : "border-[var(--xian-danger)] focus:border-[var(--xian-danger)]"
                      }
                    `}
                  />
                  {yongHuMingJiaoYan && (
                    <p
                      className={`font-mono text-[11px] leading-relaxed ${
                        yongHuMingJiaoYan.keYong
                          ? "text-[var(--xian-primary)]"
                          : "text-[var(--xian-danger)]"
                      }`}
                    >
                      {yongHuMingJiaoYan.keYong ? "✓ " : "✗ "}
                      {yongHuMingJiaoYan.tiShi}
                    </p>
                  )}
                </div>

                {/* 仙元密钥 */}
                <div className="flex flex-col gap-2">
                  <label className="font-mono text-xs text-[var(--xian-muted)] tracking-wider">
                    仙元密钥
                  </label>
                  <input
                    type="password"
                    value={miMa}
                    onChange={(e) => setMiMa(e.target.value)}
                    placeholder="输入密码（最少8位，含字母和数字）"
                    className={`
                      w-full px-4 py-3
                      bg-[var(--xian-paper)]
                      border
                      text-[var(--xian-primary)] font-mono text-sm
                      placeholder:text-[var(--xian-muted)]/50
                      clip-card
                      outline-none
                      transition-colors duration-200
                      ${
                        !miMa
                          ? "border-[var(--xian-line)] focus:border-[var(--xian-primary)]"
                          : miMaJiaoYan.heGe
                            ? "border-[var(--xian-primary)] focus:border-[var(--xian-primary)]"
                            : "border-[var(--xian-danger)] focus:border-[var(--xian-danger)]"
                      }
                    `}
                  />
                  {miMa && (
                    <p
                      className={`font-mono text-[11px] leading-relaxed ${
                        miMaJiaoYan.heGe
                          ? "text-[var(--xian-primary)]"
                          : "text-[var(--xian-danger)]"
                      }`}
                    >
                      {miMaJiaoYan.heGe ? "✓ " : "✗ "}
                      {miMaJiaoYan.tiShi}
                    </p>
                  )}
                </div>

                {/* 确认密钥 */}
                <div className="flex flex-col gap-2">
                  <label className="font-mono text-xs text-[var(--xian-muted)] tracking-wider">
                    确认密钥
                  </label>
                  <input
                    type="password"
                    value={miMaQueRen}
                    onChange={(e) => setMiMaQueRen(e.target.value)}
                    placeholder="再次输入仙元密钥"
                    className={`
                      w-full px-4 py-3
                      bg-[var(--xian-paper)]
                      border
                      text-[var(--xian-primary)] font-mono text-sm
                      placeholder:text-[var(--xian-muted)]/50
                      clip-card
                      outline-none
                      transition-colors duration-200
                      ${
                        !miMaQueRen
                          ? "border-[var(--xian-line)] focus:border-[var(--xian-primary)]"
                          : miMaQueRenJiaoYan.heGe
                            ? "border-[var(--xian-primary)] focus:border-[var(--xian-primary)]"
                            : "border-[var(--xian-danger)] focus:border-[var(--xian-danger)]"
                      }
                    `}
                  />
                  {miMaQueRen && (
                    <p
                      className={`font-mono text-[11px] leading-relaxed ${
                        miMaQueRenJiaoYan.heGe
                          ? "text-[var(--xian-primary)]"
                          : "text-[var(--xian-danger)]"
                      }`}
                    >
                      {miMaQueRenJiaoYan.heGe ? "✓ " : "✗ "}
                      {miMaQueRenJiaoYan.tiShi}
                    </p>
                  )}
                </div>

                <div className="pt-2">
                  <div className="p-3 border border-[var(--xian-line)]/50 bg-[var(--xian-paper)]/50">
                    <p className="font-mono text-[11px] text-[var(--xian-muted)] leading-relaxed">
                      <span className="text-[var(--xian-gold)]">提示：</span>
                      仙网道号用于登录，游戏内展示使用仙籍编号 + 称号。
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* 第二步：选择出身 */}
            {dangQianBuZhou === 2 && (
              <div className="space-y-4">
                <h2 className="title-serif text-lg text-[var(--xian-primary)] mb-4">
                  第二步·选择出身
                </h2>
                <div className="grid grid-cols-2 gap-3">
                  {CHU_SHEN_XUAN_XIANG.map((xiang) => {
                    const isSelected = xianJi.chuShen === xiang.id;
                    return (
                      <GuCard
                        key={xiang.id}
                        variant={isSelected ? "green" : "default"}
                        glow={isSelected}
                        onClick={() => handleChuShenXuanZe(xiang.id)}
                        className="p-3 h-full"
                      >
                        <div className="flex flex-col h-full">
                          <h3
                            className={`
                              title-serif text-base mb-1.5
                              ${isSelected ? "text-[var(--xian-primary)]" : "text-[var(--xian-primary)]"}
                            `}
                          >
                            {xiang.mingCheng}
                          </h3>
                          <p className="text-xs text-[var(--xian-muted)] leading-relaxed flex-1">
                            {xiang.miaoShu}
                          </p>
                          <div className="mt-2 pt-2 border-t border-[var(--xian-line)] flex justify-between text-xs font-mono">
                            <span
                              className={
                                xiang.shengWang > 0
                                  ? "text-[var(--xian-primary)]"
                                  : xiang.shengWang < 0
                                    ? "text-[var(--xian-danger)]"
                                    : "text-[var(--xian-muted)]"
                              }
                            >
                              声望 {xiang.shengWang > 0 ? "+" : ""}
                              {xiang.shengWang}
                            </span>
                            {xiang.xianYuanShi > 0 && (
                              <span className="text-[var(--xian-gold)]">
                                仙元石+{xiang.xianYuanShi}
                              </span>
                            )}
                          </div>
                        </div>
                      </GuCard>
                    );
                  })}
                </div>

                {/* 家族子弟：选择五域 */}
                <AnimatePresence>
                  {dangQianChuShen?.xuYaoXuanZeWuYu && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.25 }}
                      className="overflow-hidden"
                    >
                      <GuCard className="p-4" variant="default">
                        <h3 className="title-serif text-sm text-[var(--xian-gold)] mb-3">
                          选择籍贯·五域
                        </h3>
                        <div className="grid grid-cols-5 gap-2">
                          {WU_YU_MING_CHENG.map((yu) => {
                            const isSelected = xianJi.wuYu === yu;
                            return (
                              <button
                                key={yu}
                                onClick={() => handleWuYuXuanZe(yu)}
                                className={`
                                  clip-card py-2 px-1 text-xs font-mono
                                  transition-colors duration-200
                                  ${isSelected
                                    ? "bg-[var(--xian-primary)]/20 border border-[var(--xian-primary)] text-[var(--xian-primary)] glow-green"
                                    : "bg-[var(--xian-paper)] border border-[var(--xian-line)] text-[var(--xian-muted)] hover:border-[var(--xian-primary)]/50 hover:text-[var(--xian-primary)]"
                                  }
                                `}
                              >
                                {yu}
                              </button>
                            );
                          })}
                        </div>
                      </GuCard>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}

            {/* 第三步：主修流派 */}
            {dangQianBuZhou === 3 && (
              <div className="space-y-4">
                <h2 className="title-serif text-lg text-[var(--xian-primary)] mb-4">
                  第三步·主修流派
                </h2>

                {/* 筛选标签 */}
                <div className="flex gap-2 mb-4">
                  {[
                    { key: "yiKaiChuang", label: "已开创" },
                    { key: "weiKaiChuang", label: "未开创" },
                    { key: "quanBu", label: "全部" },
                  ].map((shai) => {
                    const isActive = liuPaiShaiXuan === (shai.key as LiuPaiFilter);
                    return (
                      <button
                        key={shai.key}
                        onClick={() =>
                          setLiuPaiShaiXuan(shai.key as LiuPaiFilter)
                        }
                        className={`
                          clip-card px-4 py-1.5 text-xs font-mono
                          transition-colors duration-200
                          ${isActive
                            ? "bg-[var(--xian-primary)]/20 border border-[var(--xian-primary)] text-[var(--xian-primary)]"
                            : "bg-[var(--xian-paper)] border border-[var(--xian-line)] text-[var(--xian-muted)] hover:border-[var(--xian-primary)]/50"
                          }
                        `}
                      >
                        {shai.label}
                      </button>
                    );
                  })}
                </div>

                {/* 流派网格 */}
                <div className="grid grid-cols-4 gap-2">
                  {shaiXuanHouLiuPai.map((liuPai: LiuPai) => {
                    const isSelected = xianJi.zhuXiuLiuPai === liuPai.id;
                    const isShiJueTi = xianJi.shiJueTi !== null && isSelected;
                    return (
                      <motion.button
                        key={liuPai.id}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => handleLiuPaiXuanZe(liuPai.id)}
                        className={`
                          clip-card p-2 text-center transition-all duration-200
                          ${isSelected
                            ? "bg-[var(--xian-primary)]/20 border border-[var(--xian-primary)] glow-green"
                            : "bg-[var(--xian-paper)] border border-[var(--xian-line)] hover:border-[var(--xian-primary)]/50"
                          }
                          ${liuPai.weiKaiChuang ? "opacity-60" : ""}
                        `}
                      >
                        <span
                          className={`
                            text-sm font-mono
                            ${isSelected ? "text-[var(--xian-primary)]" : "text-[var(--xian-primary)]"}
                          `}
                        >
                          {liuPai.mingCheng}
                        </span>
                        {liuPai.weiKaiChuang && (
                          <div className="text-[10px] text-[var(--xian-gold)] mt-0.5">
                            未开创
                          </div>
                        )}
                        {isShiJueTi && (
                          <div className="text-[10px] text-[var(--xian-danger)] mt-0.5">
                            绝体
                          </div>
                        )}
                      </motion.button>
                    );
                  })}
                </div>

                {/* 十绝体 */}
                <div className="mt-6">
                  <button
                    onClick={() => setShiJueTiZhanKai((prev) => !prev)}
                    className="w-full text-left"
                  >
                    <GuCard className="p-3" variant="blood">
                      <div className="flex items-center justify-between">
                        <span className="title-serif text-sm text-[var(--xian-danger)]">
                          特殊体质：十绝体
                        </span>
                        <span className="text-[var(--xian-danger)] text-sm font-mono">
                          {shiJueTiZhanKai ? "▲" : "▼"}
                        </span>
                      </div>
                    </GuCard>
                  </button>

                  <AnimatePresence>
                    {shiJueTiZhanKai && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.25 }}
                        className="overflow-hidden"
                      >
                        <div className="mt-2 p-3 border border-[var(--xian-danger)]/30 bg-[var(--xian-danger)]/5 clip-card">
                          <p className="text-xs text-[var(--xian-danger)] mb-3 font-mono">
                            ⚠ 此体多不得好死夭折半途
                          </p>
                          <div className="grid grid-cols-5 gap-2">
                            {SHI_JUE_TI_LIST.map((jueTi) => {
                              const isSelected =
                                xianJi.shiJueTi === jueTi.id;
                              return (
                                <button
                                  key={jueTi.id}
                                  onClick={() =>
                                    handleShiJueTiXuanZe(
                                      jueTi.id,
                                      jueTi.liuPaiId,
                                    )
                                  }
                                  className={`
                                    clip-card py-2 px-1 text-xs font-mono
                                    transition-colors duration-200
                                    ${isSelected
                                      ? "bg-[var(--xian-danger)]/20 border border-[var(--xian-danger)] text-[var(--xian-danger)] glow-blood"
                                      : "bg-[var(--xian-paper)] border border-[var(--xian-line)] text-[var(--xian-muted)] hover:border-[var(--xian-danger)]/50 hover:text-[var(--xian-danger)]"
                                    }
                                  `}
                                >
                                  {jueTi.mingCheng.replace("体", "")}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            )}

            {/* 第四步：测骨开窍 */}
            {dangQianBuZhou === 4 && (
              <div className="space-y-4">
                <h2 className="title-serif text-lg text-[var(--xian-primary)] mb-4">
                  第四步·测骨开窍
                </h2>

                <p className="font-mono text-xs text-[var(--xian-muted)] leading-relaxed">
                  测骨观资质，开窍定仙途。天赋由天定，非人力所能强取。
                </p>

                {/* 测骨开窍按钮 */}
                <div className="py-6">
                  <div className="relative">
                    {!ceGuJieGuo && (
                      <div className="absolute inset-0 animate-breathe glow-gold clip-card" />
                    )}
                    <GuButton
                      variant="gold"
                      size="lg"
                      onClick={handleCeGuKaiQiao}
                      disabled={ceGuZhong || !!ceGuJieGuo}
                      className="w-full relative z-10 tracking-widest"
                    >
                      {ceGuZhong ? "测骨中..." : ceGuJieGuo ? "骨相已定" : "测骨开窍"}
                    </GuButton>
                  </div>
                  <p className="text-[11px] text-[var(--xian-muted)] font-mono text-center mt-2">
                    丁等 50% · 丙等 30% · 乙等 15% · 甲等 4.9% · 十绝体 0.1%
                  </p>
                  <p className="text-[10px] text-[var(--xian-danger)]/70 font-mono text-center mt-1">
                    骨相天定，测骨只此一次，不可复测
                  </p>
                </div>

                {/* 测骨中动画 */}
                <AnimatePresence>
                  {ceGuZhong && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      className="py-8 text-center"
                    >
                      <div className="inline-block">
                        <div className="w-20 h-20 border-2 border-[var(--xian-gold)] rounded-full mx-auto animate-spin"
                          style={{ borderTopColor: "transparent", borderRightColor: "transparent" }} />
                        <p className="mt-4 font-mono text-sm text-[var(--xian-gold)]">
                          正在探查根骨...
                        </p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* 测骨结果 */}
                <AnimatePresence mode="wait">
                  {ceGuJieGuo && !ceGuZhong && (
                    <motion.div
                      key="result"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      transition={{ duration: 0.5 }}
                      className="space-y-4"
                    >
                      {/* 十绝体特殊展示 */}
                      {ceGuJieGuo.ziZhiId === "shiJueTi" ? (
                        <GuCard variant="gold" glow className="p-6 relative overflow-hidden">
                          {/* 金光闪烁效果 */}
                          <div className="absolute inset-0 pointer-events-none">
                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[var(--xian-gold)]/20 to-transparent animate-shimmer" />
                          </div>
                          <div className="relative z-10 text-center">
                            <p className="text-[11px] text-[var(--xian-danger)] font-mono mb-2 tracking-widest">
                              ⚠ 天现异象 ⚠
                            </p>
                            <h3 className="title-serif text-2xl text-[var(--xian-gold)] mb-2">
                              {ceGuJieGuo.shiJueTiMingCheng}
                            </h3>
                            <p className="text-xs text-[var(--xian-gold)]/80 font-mono mb-3">
                              十绝体·万中无一
                            </p>
                            <p className="text-sm text-[var(--xian-primary)] leading-relaxed">
                              {ceGuJieGuo.shiJueTiMiaoShu}
                            </p>
                            <div className="mt-4 pt-4 border-t border-[var(--xian-gold)]/30">
                              <p className="text-[11px] text-[var(--xian-danger)] font-mono">
                                此体天妒，多不得好死，夭折半途者不知凡几
                              </p>
                            </div>
                          </div>
                        </GuCard>
                      ) : (
                        <GuCard
                          variant={
                            ceGuJieGuo.ziZhiId === "jiaDeng"
                              ? "gold"
                              : ceGuJieGuo.ziZhiId === "yiDeng"
                                ? "green"
                                : "default"
                          }
                          glow={ceGuJieGuo.ziZhiId === "jiaDeng"}
                          className="p-6 text-center"
                        >
                          <h3
                            className={`title-serif text-3xl mb-3 ${
                              ceGuJieGuo.ziZhiId === "jiaDeng"
                                ? "text-[var(--xian-gold)]"
                                : ceGuJieGuo.ziZhiId === "yiDeng"
                                  ? "text-[var(--xian-primary)]"
                                  : "text-[var(--xian-primary)]"
                            }`}
                          >
                            {ceGuJieGuo.mingCheng}资质
                          </h3>
                          <p className="text-sm text-[var(--xian-muted)] leading-relaxed">
                            {ceGuJieGuo.miaoShu}
                          </p>
                          {ceGuJieGuo.ziZhiId === "jiaDeng" && (
                            <p className="text-[11px] text-[var(--xian-gold)] font-mono mt-3">
                              · 天庭关注名录 ·
                            </p>
                          )}
                        </GuCard>
                      )}

                      {/* 初始真元显示 */}
                      <GuCard className="p-4" variant="default">
                        <h3 className="title-serif text-sm text-[var(--xian-gold)] mb-3">
                          初始真元
                        </h3>
                        <div className="flex items-end gap-3">
                          <span className="text-3xl font-mono text-[var(--xian-primary)]">
                            {chuShiZhenYuan}
                          </span>
                          <span className="text-xs text-[var(--xian-muted)] mb-1 font-mono">
                            / 一转·初阶
                          </span>
                        </div>
                        <div className="mt-3 h-2 bg-[var(--xian-line)] clip-card overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${(chuShiZhenYuan / 120) * 100}%` }}
                            transition={{ duration: 0.6, delay: 0.2 }}
                            className="h-full bg-[var(--xian-primary)] glow-green skew-progress"
                          />
                        </div>
                        <p className="text-[11px] text-[var(--xian-muted)] mt-2 font-mono">
                          修为境界：一转·初阶
                        </p>
                      </GuCard>

                      {/* 寿元显示 */}
                      <GuCard className="p-4" variant="default">
                        <h3 className="title-serif text-sm text-[var(--xian-gold)] mb-3">
                          寿元
                        </h3>
                        <div className="flex items-end gap-3">
                          <span className="text-3xl font-mono text-[var(--xian-primary)]">
                            {dangQianZiZhi?.shouYuan ?? "--"}
                          </span>
                          <span className="text-xs text-[var(--xian-muted)] mb-1 font-mono">
                            载
                          </span>
                        </div>
                        <p className="text-[11px] text-[var(--xian-muted)] mt-2 font-mono">
                          寿元耗尽则身死道消，可通过延寿蛊、生死道等手段延长
                        </p>
                      </GuCard>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}

            {/* 第五步：确认仙籍 */}
            {dangQianBuZhou === 5 && (
              <div className="space-y-4">
                <h2 className="title-serif text-lg text-[var(--xian-primary)] mb-4">
                  第五步·确认仙籍
                </h2>

                {/* 仙籍编号 */}
                <GuCard variant="gold" glow className="p-4">
                  <div className="text-center">
                    <p className="text-xs text-[var(--xian-gold)] font-mono mb-2">
                      仙籍编号
                    </p>
                    <p className="text-2xl font-mono text-[var(--xian-gold)] tracking-widest">
                      {xianJiBianHao}
                    </p>
                    <p className="text-[11px] text-[var(--xian-gold)]/60 font-mono mt-1">
                      {xianJi.wuYu ?? "中洲"}·
                      {dangQianLiuPai?.mingCheng ?? "未知流派"}
                    </p>
                  </div>
                </GuCard>

                {/* 信息汇总 */}
                <GuCard className="p-4" variant="default">
                  <h3 className="title-serif text-sm text-[var(--xian-gold)] mb-4">
                    仙籍详情
                  </h3>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center py-2 border-b border-[var(--xian-line)]">
                      <span className="text-sm text-[var(--xian-muted)] font-mono">
                        出身
                      </span>
                      <span className="text-sm text-[var(--xian-primary)] font-mono">
                        {dangQianChuShen?.mingCheng ?? "--"}
                        {xianJi.wuYu && ` · ${xianJi.wuYu}`}
                      </span>
                    </div>
                    <div className="flex justify-between items-center py-2 border-b border-[var(--xian-line)]">
                      <span className="text-sm text-[var(--xian-muted)] font-mono">
                        主修流派
                      </span>
                      <span className="text-sm text-[var(--xian-primary)] font-mono">
                        {dangQianLiuPai?.mingCheng ?? "--"}
                        {dangQianShiJueTi && (
                          <span className="text-[var(--xian-danger)] ml-2">
                            [{dangQianShiJueTi.mingCheng}]
                          </span>
                        )}
                      </span>
                    </div>
                    <div className="flex justify-between items-center py-2 border-b border-[var(--xian-line)]">
                      <span className="text-sm text-[var(--xian-muted)] font-mono">
                        资质
                      </span>
                      <span className="text-sm text-[var(--xian-primary)] font-mono">
                        {dangQianZiZhi?.mingCheng ?? "--"}
                      </span>
                    </div>
                    <div className="flex justify-between items-center py-2 border-b border-[var(--xian-line)]">
                      <span className="text-sm text-[var(--xian-muted)] font-mono">
                        初始境界
                      </span>
                      <span className="text-sm text-[var(--xian-primary)] font-mono">
                        一转·初阶
                      </span>
                    </div>
                    <div className="flex justify-between items-center py-2 border-b border-[var(--xian-line)]">
                      <span className="text-sm text-[var(--xian-muted)] font-mono">
                        初始真元
                      </span>
                      <span className="text-sm text-[var(--xian-primary)] font-mono">
                        {chuShiZhenYuan}
                      </span>
                    </div>
                    <div className="flex justify-between items-center py-2 border-b border-[var(--xian-line)]">
                      <span className="text-sm text-[var(--xian-muted)] font-mono">
                        寿元
                      </span>
                      <span className="text-sm text-[var(--xian-primary)] font-mono">
                        {dangQianZiZhi?.shouYuan ?? "--"}载
                      </span>
                    </div>
                    <div className="flex justify-between items-center py-2 border-b border-[var(--xian-line)]">
                      <span className="text-sm text-[var(--xian-muted)] font-mono">
                        声望
                      </span>
                      <span
                        className={`text-sm font-mono ${
                          (dangQianChuShen?.shengWang ?? 0) > 0
                            ? "text-[var(--xian-primary)]"
                            : (dangQianChuShen?.shengWang ?? 0) < 0
                              ? "text-[var(--xian-danger)]"
                              : "text-[var(--xian-muted)]"
                        }`}
                      >
                        {(dangQianChuShen?.shengWang ?? 0) > 0 ? "+" : ""}
                        {dangQianChuShen?.shengWang ?? 0}
                      </span>
                    </div>
                    <div className="flex justify-between items-center py-2">
                      <span className="text-sm text-[var(--xian-muted)] font-mono">
                        初始仙元石
                      </span>
                      <span className="text-sm text-[var(--xian-gold)] font-mono">
                        {dangQianChuShen?.xianYuanShi ?? 0}块
                      </span>
                    </div>
                  </div>
                </GuCard>

                {/* 势力归属 */}
                {dangQianChuShen?.shiLi && (
                  <GuCard className="p-4" variant="default">
                    <h3 className="title-serif text-sm text-[var(--xian-gold)] mb-2">
                      初始势力归属
                    </h3>
                    <p className="text-sm text-[var(--xian-primary)] font-mono">
                      {dangQianChuShen.shiLi}
                    </p>
                  </GuCard>
                )}

                {/* 警告提示 */}
                <div className="text-center py-2">
                  <p className="text-xs text-[var(--xian-muted)] font-mono">
                    ※ 仙籍一经录入，不可更改
                  </p>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* 底部按钮栏 */}
      <div className="fixed bottom-0 left-0 right-0 bg-[var(--xian-base)] border-t border-[var(--xian-line)] px-4 py-3">
        <div className="flex gap-3 max-w-md mx-auto">
          {dangQianBuZhou > 1 ? (
            <GuButton
              variant="ghost"
              size="md"
              onClick={handleShangYiBu}
              className="flex-1"
            >
              上一步
            </GuButton>
          ) : (
            <div className="flex-1" />
          )}

          {dangQianBuZhou < 5 ? (
            <GuButton
              variant="primary"
              size="md"
              onClick={handleXiaYiBu}
              disabled={!keYiJinRuXiaYiBu}
              className="flex-1"
            >
              下一步
            </GuButton>
          ) : (
            <GuButton
              variant="gold"
              size="md"
              onClick={handleQueRenLuRu}
              className="flex-1"
            >
              确认录入，接入仙网
            </GuButton>
          )}
        </div>
      </div>
      </div>
    </>
  );
}
