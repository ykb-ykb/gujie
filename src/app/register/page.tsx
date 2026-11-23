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
import { SHI_JUE_TI_JI_CHU_YA_LI } from "@/types/jingJieTuPo";
import {
  quKeRuMenShiLi,
  jieXiRuMenShiLi,
  getShiLiChuChu,
  type RuMenChuShenId,
} from "@/lib/ruMenShiLi";

/* ========== 类型定义 ========== */

interface ChuShenXuanXiang {
  id: RuMenChuShenId;
  mingCheng: string;
  miaoShu: string;
  shengWang: number;
  xianYuanShi: number;
}

/* ========== 常量定义 ========== */

/** 出身选项 */
const CHU_SHEN_XUAN_XIANG: ChuShenXuanXiang[] = [
  {
    id: "sanXiu",
    mingCheng: "散修",
    miaoShu: "无宗门家族可依，籍贯五域自择，初始声望为0",
    shengWang: 0,
    xianYuanShi: 0,
  },
  {
    id: "zhengDao",
    mingCheng: "正道弟子",
    miaoShu: "择籍贯五域，拜入该域正道宗门，声望+20",
    shengWang: 20,
    xianYuanShi: 0,
  },
  {
    id: "moDao",
    mingCheng: "魔道传人",
    miaoShu: "择籍贯五域，投入影宗、僵盟等魔道势力，声望-20，另得仙元石",
    shengWang: -20,
    xianYuanShi: 100,
  },
  {
    id: "jiaZu",
    mingCheng: "家族子弟",
    miaoShu: "择籍贯五域，承袭该域家族血脉，声望+10",
    shengWang: 10,
    xianYuanShi: 50,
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

/** 十绝体数据（原著共十一种；纯梦求真体为后天完善的第十一种） */
const SHI_JUE_TI_LIST = [
  { id: "taiRiYangMang", mingCheng: "太日阳莽体", liuPaiId: "yuDao", daoShu: "宇道" },
  { id: "guYueYinHuang", mingCheng: "古月阴荒体", liuPaiId: "zhouDao", daoShu: "宙道" },
  { id: "beiMingBingPo", mingCheng: "北冥冰魄体", liuPaiId: "bingXueDao", daoShu: "冰雪道" },
  { id: "senHaiLunHui", mingCheng: "森海轮回体", liuPaiId: "muDao", daoShu: "木道" },
  { id: "yanHuangLeiZe", mingCheng: "炎煌雷泽体", liuPaiId: "yanDao", daoShu: "炎道" },
  { id: "wanJinMiaoHua", mingCheng: "万金妙华体", liuPaiId: "jinDao", daoShu: "金道" },
  { id: "daLiZhenWu", mingCheng: "大力真武体", liuPaiId: "liDao", daoShu: "力道" },
  { id: "xiaoYaoZhiXin", mingCheng: "逍遥智心体", liuPaiId: "zhiDao", daoShu: "智道" },
  { id: "houTuYuanYang", mingCheng: "厚土元央体", liuPaiId: "tuDao", daoShu: "土道" },
  { id: "yuZhouDaYan", mingCheng: "宇宙大衍体", liuPaiId: "lvDao", daoShu: "律道" },
  { id: "chunMengQiuZhen", mingCheng: "纯梦求真体", liuPaiId: "mengDao", daoShu: "梦道" },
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

/** 步骤标题 */
const BU_ZHOU_BIAO_TI = ["账户信息", "选择出身", "主修流派", "确认仙籍"];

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

type ChuShenId = string;
type LiuPaiFilter = "yiKaiChuang" | "weiKaiChuang" | "quanBu";

interface XianJiState {
  chuShen: ChuShenId | null;
  wuYu: string | null;
  /** 已选家族/宗门 ID（散修留空） */
  shiLiId: string | null;
  zhuXiuLiuPai: string | null;
  shiJueTi: string | null;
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
  // 测骨开窍结果（已移至出生地「开窍大典」，注册不再测定）
  const [xianJi, setXianJi] = useState<XianJiState>({
    chuShen: null,
    wuYu: null,
    shiLiId: null,
    zhuXiuLiuPai: null,
    shiJueTi: null,
  });

  /* ---- 账户信息实时校验（第六十八章 68.1 用户名唯一性） ---- */
  const yongHuMingFangDouRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const yongHuMingQingQiuRef = useRef(0);

  const handleYongHuMingBianHua = (zhi: string) => {
    setYongHuMing(zhi);
    if (yongHuMingFangDouRef.current) clearTimeout(yongHuMingFangDouRef.current);
    if (!zhi) {
      setYongHuMingJiaoYan(null);
      return;
    }
    yongHuMingFangDouRef.current = setTimeout(async () => {
      const geShiJieGuo = jianChaYongHuMingGeShi(zhi);
      if (!geShiJieGuo.keYong) {
        setYongHuMingJiaoYan(geShiJieGuo);
        return;
      }
      // 先问服务端（云端唯一性）；本机离线存档只作数据库不可用时的兜底
      const ming = zhi.trim();
      const benDiZhanYong = daoHaoYiZhanYong(ming);
      const qingQiuHao = ++yongHuMingQingQiuRef.current;
      const huiLuoBenDi = () => {
        if (qingQiuHao !== yongHuMingQingQiuRef.current) return;
        setYongHuMingJiaoYan(
          benDiZhanYong
            ? { keYong: false, tiShi: "此仙网道号已被占用" }
            : { keYong: true, tiShi: "此仙网道号可用" },
        );
      };
      try {
        const r = await fetch(
          `/api/auth/check-dao-hao?daoHao=${encodeURIComponent(ming)}`,
          { cache: "no-store" },
        );
        if (qingQiuHao !== yongHuMingQingQiuRef.current) return;
        if (!r.ok) {
          huiLuoBenDi();
          return;
        }
        const j = (await r.json().catch(() => ({}))) as { keYong?: unknown };
        if (typeof j.keYong !== "boolean") {
          huiLuoBenDi();
          return;
        }
        setYongHuMingJiaoYan(
          j.keYong
            ? {
                keYong: true,
                tiShi: benDiZhanYong
                  ? "云端可用；本机另有同名离线存档，登录可续旧档"
                  : "此仙网道号可用",
              }
            : { keYong: false, tiShi: "此仙网道号已被占用" },
        );
      } catch {
        huiLuoBenDi();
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

  const dangQianShiJueTi = useMemo(
    () => SHI_JUE_TI_LIST.find((s) => s.id === xianJi.shiJueTi) ?? null,
    [xianJi.shiJueTi],
  );

  /** 当前籍贯与出身下可加入的家族/宗门 */
  const keXuanShiLi = useMemo(
    () => quKeRuMenShiLi(xianJi.wuYu, (xianJi.chuShen as RuMenChuShenId) || null),
    [xianJi.wuYu, xianJi.chuShen],
  );

  const dangQianRuMenShiLi = useMemo(
    () => keXuanShiLi.find((s) => s.id === xianJi.shiLiId) ?? null,
    [keXuanShiLi, xianJi.shiLiId],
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
        if (!xianJi.wuYu) return false;
        // 散修无势力；其余出身须在籍贯内选定家族/宗门
        if (dangQianChuShen?.id !== "sanXiu" && !dangQianRuMenShiLi) return false;
        return true;
      case 3:
        return !!xianJi.zhuXiuLiuPai;
      case 4:
        return true;
      default:
        return false;
    }
  }, [dangQianBuZhou, xianJi, dangQianChuShen, dangQianRuMenShiLi, yongHuMingJiaoYan, miMaJiaoYan, miMaQueRenJiaoYan]);

  /* ---- 事件处理 ---- */

  const handleChuShenXuanZe = (id: ChuShenId) => {
    setXianJi((prev) => ({
      ...prev,
      chuShen: id,
      // 换出身会改变可入势力范围，清空旧选择
      shiLiId: null,
    }));
  };

  const handleWuYuXuanZe = (wuYu: string) => {
    setXianJi((prev) => ({ ...prev, wuYu, shiLiId: null }));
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

  const handleShangYiBu = () => {
    if (dangQianBuZhou > 1) {
      setDangQianBuZhou((prev) => prev - 1);
    }
  };

  const handleXiaYiBu = () => {
    if (dangQianBuZhou < 4 && keYiJinRuXiaYiBu) {
      setDangQianBuZhou((prev) => prev + 1);
    }
  };

  const handleQueRenLuRu = async () => {
    // 资质由出生地「开窍大典」唯一测定，注册时先占位
    // 十绝体为注册时选定的先天体质，需带入存档由大典确认
    const shiJueTiMingCheng = dangQianShiJueTi?.mingCheng ?? "无";
    const ziZhiDengJi = ZiZhiDengJi.BING_DENG;
    const shouYuan = 80;
    // 初始真元：一转·乙等为 10，按资质系数放大（甲12/乙10/丙8/丁6）
    const chuShiZhenYuanShu = getNengLiangShangXian(1, ziZhiDengJi);

    // 入籍势力：散修归散修联盟，其余须落在籍贯内的家族/宗门
    const ruMen = jieXiRuMenShiLi(
      xianJi.wuYu,
      (xianJi.chuShen as RuMenChuShenId) || null,
      xianJi.shiLiId,
    );
    if (!ruMen.ok) {
      alert(ruMen.cuoWu ?? "请选择要加入的家族/宗门。");
      return;
    }

    const xiuShiData: XiuShi = {
      xianJiBianHao: xianJiBianHao,
      mingCheng: yongHuMing.trim(),
      chuShen: (dangQianChuShen?.mingCheng as XiuShi["chuShen"]) ?? "散修",
      suoShuShiLi: ruMen.mingCheng,
      suoShuShiLiId: ruMen.shiLiId,
      suoShuWuYu: xianJi.wuYu ?? undefined,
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
      // 青茅山为南疆地标；其余五域/两天只落区域名，避免张冠李戴
      dangQianWeiZhi: (xianJi.wuYu ?? "中洲") === "南疆" ? "南疆 · 青茅山" : (xianJi.wuYu ?? "中洲"),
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
      // 开窍尚未完成，资质待出生地大典测定
      kaiQiao: false,
    };

    // 十绝体：气运为0；初始化空窍基础压力（仅新档，不回填旧档）
    if (shiJueTiMingCheng !== "无") {
      xiuShiData.qiYun = 0;
      xiuShiData.qiYunShangXian = 0;
      xiuShiData.kongQiaoYaLi = SHI_JUE_TI_JI_CHU_YA_LI[xiuShiData.zhuanShu] ?? 0;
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

                {/* 籍贯五域：所有出身均需选择 */}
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

                {/* 家族/宗门：随出身与籍贯筛选 */}
                {dangQianChuShen && dangQianChuShen.id !== "sanXiu" && xianJi.wuYu && (
                  <GuCard className="p-4" variant="default">
                    <h3 className="title-serif text-sm text-[var(--xian-gold)] mb-3">
                      {dangQianChuShen.id === "jiaZu" ? "择家族入籍" : "择宗门拜入"}
                    </h3>
                    {dangQianChuShen.id === "jiaZu" && (
                      <p className="font-mono text-[10px] text-[var(--xian-muted)] mb-3 leading-relaxed">
                        本域若无本家家族，可择宗门送读，身份记为「家族送读弟子」。
                      </p>
                    )}
                    {keXuanShiLi.length === 0 ? (
                      <p className="font-mono text-[11px] text-[var(--xian-danger)] leading-relaxed">
                        此域暂无该出身可入的势力，请改选籍贯或出身。
                      </p>
                    ) : (
                      <>
                        <div className="grid grid-cols-2 gap-2">
                          {keXuanShiLi.map((shiLi) => {
                            const isSelected = xianJi.shiLiId === shiLi.id;
                            return (
                              <button
                                key={shiLi.id}
                                onClick={() =>
                                  setXianJi((prev) => ({
                                    ...prev,
                                    shiLiId: shiLi.id,
                                  }))
                                }
                                className={`
                                  clip-card px-2 py-2 text-left transition-colors duration-200
                                  ${isSelected
                                    ? "bg-[var(--xian-primary)]/20 border border-[var(--xian-primary)] glow-green"
                                    : "bg-[var(--xian-paper)] border border-[var(--xian-line)] hover:border-[var(--xian-primary)]/50"
                                  }
                                `}
                              >
                                <span
                                  className={`block font-mono text-sm ${
                                    isSelected
                                      ? "text-[var(--xian-primary)]"
                                      : "text-[var(--xian-primary)]/85"
                                  }`}
                                >
                                  {shiLi.mingCheng}
                                </span>
                                <span className="block font-mono text-[10px] text-[var(--xian-muted)] mt-0.5">
                                  {shiLi.leiXing}
                                  {shiLi.jieYuan ? ` · ${shiLi.jieYuan.zhenYing}` : ""}
                                </span>
                              </button>
                            );
                          })}
                        </div>

                        {dangQianRuMenShiLi && (
                          <div className="mt-3 p-3 bg-[var(--xian-paper)] border border-[var(--xian-line)]">
                            <p className="font-mono text-[10px] text-[var(--xian-gold)]">
                              {getShiLiChuChu(dangQianRuMenShiLi.id)}
                            </p>
                            <p className="font-mono text-[11px] text-[var(--xian-muted)] leading-relaxed mt-1.5">
                              {dangQianRuMenShiLi.miaoShu}
                            </p>
                          </div>
                        )}
                      </>
                    )}
                  </GuCard>
                )}

                {dangQianChuShen?.id === "sanXiu" && xianJi.wuYu && (
                  <GuCard className="p-4" variant="default">
                    <p className="font-mono text-[11px] text-[var(--xian-muted)] leading-relaxed">
                      散修无宗门家族可依，仙籍录入后归入
                      <span className="text-[var(--xian-primary)]"> 散修联盟</span>
                      ，日后可自行结缘势力。
                    </p>
                  </GuCard>
                )}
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

            {/* 第四步：确认仙籍 */}
            {dangQianBuZhou === 4 && (
              <div className="space-y-4">
                <h2 className="title-serif text-lg text-[var(--xian-primary)] mb-4">
                  第四步·确认仙籍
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
                      <span className="text-sm text-[var(--xian-gold)] font-mono">
                        待开窍大典测定
                      </span>
                    </div>
                    <div className="flex justify-between items-center py-2 border-b border-[var(--xian-line)]">
                      <span className="text-sm text-[var(--xian-muted)] font-mono">
                        初始境界
                      </span>
                      <span className="text-sm text-[var(--xian-primary)] font-mono">
                        开窍后方入一转
                      </span>
                    </div>
                    <div className="flex justify-between items-center py-2 border-b border-[var(--xian-line)]">
                      <span className="text-sm text-[var(--xian-muted)] font-mono">
                        初始真元
                      </span>
                      <span className="text-sm text-[var(--xian-primary)] font-mono">
                        开窍后测定
                      </span>
                    </div>
                    <div className="flex justify-between items-center py-2 border-b border-[var(--xian-line)]">
                      <span className="text-sm text-[var(--xian-muted)] font-mono">
                        寿元
                      </span>
                      <span className="text-sm text-[var(--xian-primary)] font-mono">
                        开窍后测定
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
                <GuCard className="p-4" variant="default">
                  <h3 className="title-serif text-sm text-[var(--xian-gold)] mb-2">
                    初始势力归属
                  </h3>
                  <p className="text-sm text-[var(--xian-primary)] font-mono">
                    {dangQianChuShen?.id === "sanXiu"
                      ? "散修联盟"
                      : dangQianRuMenShiLi?.mingCheng ?? "--"}
                  </p>
                  {dangQianRuMenShiLi && (
                    <p className="font-mono text-[10px] text-[var(--xian-muted)] mt-1">
                      {getShiLiChuChu(dangQianRuMenShiLi.id)}
                    </p>
                  )}
                </GuCard>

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

          {dangQianBuZhou < 4 ? (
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
