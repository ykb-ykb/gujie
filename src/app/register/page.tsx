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

/** 十绝体数据 */
const SHI_JUE_TI_LIST = [
  { id: "jinJueTi", mingCheng: "金绝体", liuPaiId: "jinDao" },
  { id: "muJueTi", mingCheng: "木绝体", liuPaiId: "muDao" },
  { id: "shuiJueTi", mingCheng: "水绝体", liuPaiId: "shuiDao" },
  { id: "huoJueTi", mingCheng: "火绝体", liuPaiId: "yanDao" },
  { id: "tuJueTi", mingCheng: "土绝体", liuPaiId: "tuDao" },
  { id: "leiJueTi", mingCheng: "雷绝体", liuPaiId: "leiDao" },
  { id: "bingJueTi", mingCheng: "冰绝体", liuPaiId: "bingXueDao" },
  { id: "duJueTi", mingCheng: "毒绝体", liuPaiId: "duDao" },
  { id: "liJueTi", mingCheng: "力绝体", liuPaiId: "liDao" },
  { id: "hunJueTi", mingCheng: "魂绝体", liuPaiId: "hunDao" },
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

/** 用户名约束（第六十八章 68.2） */
const YONG_HU_MING_ZHONG_WEN_REG = /^[\u4e00-\u9fa5a-zA-Z0-9]{3,16}$/;
/** 密码约束（第六十八章 68.1）：最少8位，必须包含字母和数字 */
const MI_MA_QIANG_DU_REG = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/;

/** 模拟已注册用户名（实际项目应从后端/本地存储获取） */
const YI_ZHU_CE_YONG_HU_MING = new Set(["古月方源", "幽魂魔尊", "巨阳仙尊", "test123"]);

/** 检查用户名是否有效（第六十八章 68.2） */
function jianChaYongHuMing(yongHuMing: string): {
  keYong: boolean;
  tiShi: string;
} {
  if (!yongHuMing) return { keYong: false, tiShi: "请输入用户名" };
  if (yongHuMing.length < 3) return { keYong: false, tiShi: "用户名至少 3 个字符" };
  if (yongHuMing.length > 16) return { keYong: false, tiShi: "用户名最多 16 个字符" };
  if (!YONG_HU_MING_ZHONG_WEN_REG.test(yongHuMing)) {
    return { keYong: false, tiShi: "仅允许中文字符、英文字母、数字" };
  }
  if (YI_ZHU_CE_YONG_HU_MING.has(yongHuMing)) {
    return { keYong: false, tiShi: "此仙网道号已被占用" };
  }
  return { keYong: true, tiShi: "此仙网道号可用" };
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
  const [dangQianBuZhou, setDangQianBuZhou] = useState(1);
  const [liuPaiShaiXuan, setLiuPaiShaiXuan] = useState<LiuPaiFilter>("yiKaiChuang");
  const [shiJueTiZhanKai, setShiJueTiZhanKai] = useState(false);
  // 账户信息（第六十八章）
  const [yongHuMing, setYongHuMing] = useState("");
  const [miMa, setMiMa] = useState("");
  const [miMaQueRen, setMiMaQueRen] = useState("");
  // 用户名实时校验状态（防抖）
  const [yongHuMingJiaoYan, setYongHuMingJiaoYan] = useState<{
    keYong: boolean;
    tiShi: string;
  } | null>(null);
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
      setYongHuMingJiaoYan(jianChaYongHuMing(zhi));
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
    // 一转初阶基础真元：100
    return Math.floor(100 * dangQianZiZhi.zhenYuanXiShu);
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
        return !!xianJi.ziZhi;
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

  const handleQueRenLuRu = () => {
    // 第六十八章 68.1：注册完成后强制跳转出生点选择页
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
                    placeholder="输入用户名（3-16位，中文/英文/数字）"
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
                                  {jueTi.mingCheng.replace("绝体", "绝")}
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

            {/* 第四步：分配属性 */}
            {dangQianBuZhou === 4 && (
              <div className="space-y-4">
                <h2 className="title-serif text-lg text-[var(--xian-primary)] mb-4">
                  第四步·分配属性
                </h2>

                {/* 资质选择 */}
                <div className="space-y-3">
                  <h3 className="title-serif text-sm text-[var(--xian-gold)]">
                    资质品级
                  </h3>
                  <div className="grid grid-cols-2 gap-3">
                    {ZI_ZHI_DATA.map((ziZhi) => {
                      const isSelected = xianJi.ziZhi === ziZhi.id;
                      return (
                        <GuCard
                          key={ziZhi.id}
                          variant={isSelected ? "green" : "default"}
                          glow={isSelected}
                          onClick={() => handleZiZhiXuanZe(ziZhi.id)}
                          className="p-3"
                        >
                          <div className="flex items-center justify-between mb-1.5">
                            <span
                              className={`
                                title-serif text-lg
                                ${isSelected ? "text-[var(--xian-primary)]" : "text-[var(--xian-primary)]"}
                              `}
                            >
                              {ziZhi.mingCheng}
                            </span>
                            {ziZhi.teShuTiShi && (
                              <span className="text-[10px] text-[var(--xian-gold)] font-mono border border-[var(--xian-gold)]/50 px-1.5 py-0.5 clip-card">
                                稀世
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-[var(--xian-muted)] leading-relaxed mb-2">
                            {ziZhi.miaoShu}
                          </p>
                          <div className="pt-2 border-t border-[var(--xian-line)] space-y-1">
                            <div className="flex justify-between text-xs font-mono">
                              <span className="text-[var(--xian-muted)]">真元回复</span>
                              <span className="text-[var(--xian-primary)]">
                                x{ziZhi.zhenYuanHuiFu.toFixed(1)}
                              </span>
                            </div>
                            <div className="flex justify-between text-xs font-mono">
                              <span className="text-[var(--xian-muted)]">寿元</span>
                              <span className="text-[var(--xian-primary)]">
                                {ziZhi.shouYuan}载
                              </span>
                            </div>
                          </div>
                        </GuCard>
                      );
                    })}
                  </div>
                </div>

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
                    {dangQianZiZhi?.teShuTiShi && (
                      <span className="text-[var(--xian-gold)] ml-2">
                        · 天庭关注名录
                      </span>
                    )}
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
