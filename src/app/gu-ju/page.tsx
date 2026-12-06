"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import GuCard from "@/components/GuCard";
import GuButton from "@/components/GuButton";
import DiBuDaoHang from "@/components/DiBuDaoHang";
import { useXiuShiStore } from "@/store/useXiuShiStore";
import {
  GU_JU_JIAO_XUE_SHUN_XU,
  GU_JU_JIAO_XUE_WEN_AN,
  GU_JU_MEI_RI_SHOU_SHENG_DAO_HEN,
  GU_JU_PEI_ZHI,
  GU_JU_SHA_ZHAO,
  GU_JU_SHI_XING,
  type GuJuDongZuo,
  type GuJuJiaoXueDuan,
  type GuJuShiXing,
  type GuJuYunZhuan,
  type GuJuZhiShi,
  chuShiYunZhuan,
  cuiGu,
  fenPeiWeiShi,
  jiSuanCaiShiFenShu,
  jiSuanDiRenYiTu,
  jiSuanGuJuMeiRiShouShengDaoHen,
  jiSuanShaZhaoBaoShiZongHaoFei,
  jieShaZhao,
  jieSuanKeTongGuan,
  jieXiYunZhuan,
  jinRuXiaYiXun,
  lieChuShiKongFengXian,
  panDuanJiaoXueDuan,
  quDeBenDiRiQi,
  quZaiJieDiRen,
  shengChengJuZhongZhiShi,
  shiFouXiQueShiXing,
  shiFouZaiJieDiRen,
  shiFouZaiJieXun,
  taoPao,
  tiaoXi,
  tongJiShiLiao,
  tuPo,
  yuCeShaZhao,
  zhiXingDong,
} from "@/lib/guJu";

/**
 * 蛊局 —— 养蛊·饥饿 Roguelite（网页先行版）
 *
 * 一局十二旬：选行动 → 分配食料 → 遇劫开战 → 蛊会饿死 → 春秋蝉回溯。
 * 所有数值均为【游戏化补全】，原著依据为「蛊有食性、会反噬、杀招需多蛊配合、春秋蝉可回溯」。
 * 局内状态只存在浏览器本地独立键，不读写玩家存档里的蛊与资源。
 */

const CUN_DANG_JIAN = "gujie-gu-ju-v1";
const SHOU_TONG_JIAN = "gujie-gu-ju-shou-tong";
// P5 教学「已展示段」独立键：不进蛊局存档，新局清除后可重新触发（AGENTS 红线：不污染存档）
const JIAO_XUE_JIAN = "gujie-gu-ju-jiao-xue-v1";

const HE_FA_JIAO_XUE = new Set<string>(GU_JU_JIAO_XUE_SHUN_XU);

// P6 局终蛊识独立键：不进蛊局存档、不碰玩家数据；新局保留，跨局可读
const ZHI_SHI_JIAN = "gujie-gu-ju-zhi-shi-v1";
const ZHI_SHI_SHANG_XIAN = 20;

function duZhiShi(): GuJuZhiShi[] {
  try {
    const raw = window.localStorage.getItem(ZHI_SHI_JIAN);
    const arr = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(arr)) return [];
    return arr.filter(
      (item): item is GuJuZhiShi =>
        Boolean(item) &&
        typeof item === "object" &&
        typeof item.jian === "string" &&
        (item.leiXing === "guFang" || item.leiXing === "diRen") &&
        typeof item.biaoTi === "string" &&
        typeof item.zhengWen === "string",
    );
  } catch {
    return [];
  }
}

function duJiaoXueZhanShi(): GuJuJiaoXueDuan[] {
  try {
    const raw = window.localStorage.getItem(JIAO_XUE_JIAN);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr)
      ? (arr.filter((duan) => HE_FA_JIAO_XUE.has(duan)) as GuJuJiaoXueDuan[])
      : [];
  } catch {
    return [];
  }
}

interface ShiLiaoFenPei {
  [guChongId: string]: number;
}

export default function GuJuPage() {
  const [yunZhuan, setYunZhuan] = useState<GuJuYunZhuan | null>(null);
  const [fenPei, setFenPei] = useState<ShiLiaoFenPei>({});
  const [tiShi, setTiShi] = useState("");
  const [shouTong, setShouTong] = useState(false);
  // P8 每日首胜道痕：本局结算文案（领过当日则保持空，由存档字段推导「今日已领」）
  const [meiRiWenAn, setMeiRiWenAn] = useState("");
  // P8 本地日期在 effect 里取，避免 Next.js 预渲染期读取 new Date() 触发构建报错
  const [jinTianRiQi, setJinTianRiQi] = useState("");
  const [caiShiXing, setCaiShiXing] = useState<GuJuShiXing>("灵气");
  // P5 教学：会话态「已展示段」，独立键持有，不进 GuJuYunZhuan 存档
  const [yiZhanShiJiaoXue, setYiZhanShiJiaoXue] = useState<GuJuJiaoXueDuan[]>([]);
  // P6 跨局蛊识：独立键持有，下局在首页可看
  const [zhiShiList, setZhiShiList] = useState<GuJuZhiShi[]>([]);
  const yiJiLuZhiShi = useRef(false);
  const yiJiaZai = useRef(false);
  const updateXiuShi = useXiuShiStore((s) => s.updateXiuShi);
  // P8：每日首胜道痕发到主修流派，日限记在玩家存档可选字段 guJuDaoHenMeiRi
  const zhuanShu = useXiuShiStore((s) => s.xiuShi.zhuanShu);
  const guJuDaoHenJiLu = useXiuShiStore((s) => s.xiuShi.guJuDaoHenMeiRi);

  // 读档：只读独立本地键，坏档直接丢弃，不触碰玩家存档
  useEffect(() => {
    if (yiJiaZai.current) return;
    yiJiaZai.current = true;
    try {
      const raw = window.localStorage.getItem(CUN_DANG_JIAN);
      const jieGuo = jieXiYunZhuan(raw ? JSON.parse(raw) : null);
      if (jieGuo) {
        setYunZhuan(jieGuo);
        const zhuShiXing = jieGuo.guList.find((g) => g.baoShiDu > 0)?.shiXing;
        if (zhuShiXing) setCaiShiXing(zhuShiXing);
      }
      setShouTong(window.localStorage.getItem(SHOU_TONG_JIAN) === "1");
    } catch {
      setYunZhuan(null);
    }
    setYiZhanShiJiaoXue(duJiaoXueZhanShi());
    setZhiShiList(duZhiShi());
    setJinTianRiQi(quDeBenDiRiQi());
  }, []);

  // 存档：每次状态变化写回独立键
  useEffect(() => {
    if (!yunZhuan) return;
    try {
      window.localStorage.setItem(CUN_DANG_JIAN, JSON.stringify(yunZhuan));
    } catch {
      /* 本地空间不足时静默，不影响本局继续 */
    }
  }, [yunZhuan]);

  // P6：局终（通关/失败）记 1 条蛊识到独立键；同一局只记一次，跨局按 jian 去重
  useEffect(() => {
    if (!yunZhuan || yunZhuan.jieDuan !== "zhongJu" || yiJiLuZhiShi.current) return;
    yiJiLuZhiShi.current = true;
    const zhi = shengChengJuZhongZhiShi(yunZhuan);
    if (!zhi) return;
    setZhiShiList((prev) => {
      const next = [zhi, ...prev.filter((item) => item.jian !== zhi.jian)].slice(
        0,
        ZHI_SHI_SHANG_XIAN,
      );
      try {
        window.localStorage.setItem(ZHI_SHI_JIAN, JSON.stringify(next));
      } catch {
        /* 本地空间不足时静默，不影响本局 */
      }
      return next;
    });
  }, [yunZhuan]);

  const shiLiaoZong = yunZhuan ? tongJiShiLiao(yunZhuan) : 0;
  // 断粮濒死（P0-c）：饱食归零但未满两旬的蛊，本旬喂回可救
  const binSiMing = yunZhuan
    ? yunZhuan.guList
        .filter((gu) => gu.baoShiDu <= 0 && (gu.binSi ?? 0) < 2)
        .map((gu) => gu.mingCheng)
    : [];
  // P3：灾劫强敌不可遁走（既有口径「死在本旬灾劫手里要重打」）
  const zaiJieZhan = shiFouZaiJieDiRen(yunZhuan?.diRen ?? null);
  // P7：敌人意图按当前气血比例派生，UI 与敌人回合同源；旧档无需新字段
  const diRenYiTu =
    yunZhuan?.diRen
      ? jiSuanDiRenYiTu(yunZhuan.diRen, yunZhuan.diRenXueLiang)
      : null;
  // P4：饥饿失控风险与旬末结算同源（饱食 1~29 的活蛊）
  const shiKongFengXian = yunZhuan ? lieChuShiKongFengXian(yunZhuan) : [];
  const shiKongMing = shiKongFengXian.map((gu) => gu.mingCheng);

  // P5：同一刻只展示优先级最高且未看过的一条，与结算同源；不建独立引导页
  const jiaoXueDuan = yunZhuan
    ? panDuanJiaoXueDuan(yunZhuan, yiZhanShiJiaoXue)
    : null;
  const jiaoXueWenAn = jiaoXueDuan ? GU_JU_JIAO_XUE_WEN_AN[jiaoXueDuan] : null;

  function kaiJu() {
    const xin = chuShiYunZhuan();
    yiJiLuZhiShi.current = false;
    setYunZhuan(xin);
    setCaiShiXing(xin.guList[0]?.shiXing ?? "灵气");
    setFenPei({});
    setTiShi("");
    setMeiRiWenAn("");
    // 新局重置教学，让五段可重新触发
    setYiZhanShiJiaoXue([]);
    try {
      window.localStorage.removeItem(JIAO_XUE_JIAN);
    } catch {
      /* 忽略 */
    }
  }

  function chongZhuan() {
    yiJiLuZhiShi.current = false;
    setYunZhuan(null);
    setFenPei({});
    setTiShi("");
    setMeiRiWenAn("");
    try {
      window.localStorage.removeItem(CUN_DANG_JIAN);
    } catch {
      /* 忽略 */
    }
  }

  /** 看过即记入会话态并持久化，避免同段反复弹 */
  function guanBiJiaoXue(duan: GuJuJiaoXueDuan) {
    setYiZhanShiJiaoXue((prev) => {
      if (prev.includes(duan)) return prev;
      const next = [...prev, duan];
      try {
        window.localStorage.setItem(JIAO_XUE_JIAN, JSON.stringify(next));
      } catch {
        /* 忽略 */
      }
      return next;
    });
  }

  function zhiXing(dongZuo: GuJuDongZuo) {
    if (!yunZhuan) return;
    const jieGuo = zhiXingDong(yunZhuan, dongZuo, caiShiXing);
    // 未遇敌则直接进入分配食料；遇敌则先打
    const xiaYiBu =
      jieGuo.state.jieDuan === "xuanZe"
        ? { ...jieGuo.state, jieDuan: "weiShi" as const }
        : jieGuo.state;
    setYunZhuan(xiaYiBu);
    setTiShi(jieGuo.msg);
    if (xiaYiBu.jieDuan === "weiShi") setFenPei({});
  }

  function jinRuWeiShi() {
    if (!yunZhuan) return;
    setYunZhuan({ ...yunZhuan, jieDuan: "weiShi" });
    setFenPei({});
    setTiShi("先喂蛊，再走下一旬。饿到 0 的蛊先濒死，喂回可救；下旬仍饿才死。");
  }

  function queRenWeiShi() {
    if (!yunZhuan) return;
    const fenPeiLie = Object.entries(fenPei).map(([guChongId, fenShu]) => ({
      guChongId,
      fenShu,
    }));
    const jieGuo = fenPeiWeiShi(yunZhuan, fenPeiLie);
    const xiaYiXun = jinRuXiaYiXun(jieGuo.state);
    setYunZhuan(xiaYiXun.state);
    setFenPei({});
    setTiShi(`${jieGuo.msg} ${xiaYiXun.msg}`);
  }

  function zhanDouDongZuo(dongZuo: "cuiGu" | "shaZhao" | "tiaoXi" | "taoPao", id?: string) {
    if (!yunZhuan) return;
    let jieGuo;
    if (dongZuo === "cuiGu" && id) jieGuo = cuiGu(yunZhuan, id);
    else if (dongZuo === "shaZhao" && id) jieGuo = jieShaZhao(yunZhuan, id);
    else if (dongZuo === "tiaoXi") jieGuo = tiaoXi(yunZhuan);
    else jieGuo = taoPao(yunZhuan);
    setYunZhuan(jieGuo.state);
    setTiShi(jieGuo.msg);
    if (jieGuo.state.jieDuan === "weiShi") {
      setFenPei({});
      setTiShi(`${jieGuo.msg}。先分配食料，再进下一旬。`);
    }
  }

  const keTongGuan = yunZhuan ? jieSuanKeTongGuan(yunZhuan) : false;
  // P6：局终蛊识与落盘同源，直接由终局状态派生
  const benJuZhiShi = yunZhuan ? shengChengJuZhongZhiShi(yunZhuan) : null;
  // P8：今日是否已领每日首胜道痕（与存档字段同源，跨局/重载都不会重复发）
  const jinRiShouShengYiLing =
    jinTianRiQi !== "" && guJuDaoHenJiLu?.riQi === jinTianRiQi;
  const fanJingKeLing = zhuanShu >= 1 && zhuanShu <= 5;

  // 首通奖励只发一次；重复通关不再产元石，避免刷子。
  // 发奖前再读一次落盘键，防 StrictMode 双执行/同帧重入导致重复入账。
  useEffect(() => {
    if (!keTongGuan || shouTong) return;
    let yiLingGuo = false;
    try {
      yiLingGuo = window.localStorage.getItem(SHOU_TONG_JIAN) === "1";
      if (!yiLingGuo) window.localStorage.setItem(SHOU_TONG_JIAN, "1");
    } catch {
      /* 本地不可用时仅影响本机去重，不影响本局 */
    }
    setShouTong(true);
    if (yiLingGuo) return;
    updateXiuShi({ yuanShi: useXiuShiStore.getState().xiuShi.yuanShi + 30 });
  }, [keTongGuan, shouTong, updateXiuShi]);

  // P8 每日首胜道痕：通关当天首次 +1 主修道痕；日限在玩家存档可选字段（旧档缺省按 0）
  useEffect(() => {
    if (!keTongGuan) return;
    const xiuShi = useXiuShiStore.getState().xiuShi;
    const now = new Date().toLocaleString("zh-CN", { hour12: false });
    setJinTianRiQi(quDeBenDiRiQi(now));
    const jieGuo = jiSuanGuJuMeiRiShouShengDaoHen(xiuShi, now);
    if (!jieGuo.wenAn) return;
    updateXiuShi(jieGuo.patch);
    setMeiRiWenAn(jieGuo.wenAn);
  }, [keTongGuan, updateXiuShi]);

  function huiSuHouJiXu() {
    if (!yunZhuan) return;
    // 死在本旬灾劫手里的，回溯后还要把这场灾劫打完
    if (yunZhuan.diRen) {
      setYunZhuan({ ...yunZhuan, jieDuan: "zhanDou" });
      setTiShi("灾劫未过，再战。");
      return;
    }
    setYunZhuan({ ...yunZhuan, jieDuan: "weiShi" });
    setFenPei({});
  }

  const shiLiaoLie = useMemo(() => {
    if (!yunZhuan) return [];
    return (Object.keys(yunZhuan.shiLiao) as Array<keyof typeof yunZhuan.shiLiao>)
      .filter((xing) => yunZhuan.shiLiao[xing] > 0)
      .map((xing) => ({ xing, shu: yunZhuan.shiLiao[xing] }));
  }, [yunZhuan]);

  // 按钮预计产量与结算同源：稀缺食性会打折，避免标注不符（P0-b）
  const fenWenAn = (di: number, gao: number) => (di === gao ? `${di}` : `${di}~${gao}`);
  const miShiFen = yunZhuan
    ? fenWenAn(
        jiSuanCaiShiFenShu(yunZhuan, 2, caiShiXing),
        jiSuanCaiShiFenShu(yunZhuan, 3, caiShiXing),
      )
    : "2~3";
  const jieLueFen = yunZhuan
    ? fenWenAn(
        jiSuanCaiShiFenShu(yunZhuan, 5, caiShiXing),
        jiSuanCaiShiFenShu(yunZhuan, 8, caiShiXing),
      )
    : "5~8";

  return (
    <div className="min-h-screen pb-28 px-4 pt-6 max-w-md mx-auto">
      <div className="flex items-center justify-between mb-4">
        <Link
          href="/shen-shi-zhong-shu"
          className="font-mono text-[10px] text-[var(--xian-muted)] hover:text-[var(--xian-primary)]"
        >
          ‹ 回神识中枢
        </Link>
        <h1 className="title-serif text-lg text-[var(--xian-gold)] tracking-widest">
          蛊局
        </h1>
        <span className="font-mono text-[10px] text-[var(--xian-muted)]">
          {yunZhuan ? `${yunZhuan.xun}/${GU_JU_PEI_ZHI.ZONG_XUN} 旬` : "未开局"}
        </span>
      </div>

      {!yunZhuan && (
        <GuCard variant="gold" className="p-5">
          <p className="title-serif text-base text-[var(--xian-gold)] mb-2 tracking-wider">
            一局十二旬，养三只蛊
          </p>
          <p className="font-mono text-[11px] text-[var(--xian-primary)] leading-relaxed mb-3">
            蛊会饿。每旬你要选一件事做，再决定把有限的食料喂给谁；饿到 0 的蛊先濒死一旬，下旬还没喂上才死。
          </p>
          <div className="border-t border-[var(--xian-line)] pt-3 space-y-1 mb-4">
            <p className="font-mono text-[10px] text-[var(--xian-muted)]">
              · 30 秒：选觅食/劫掠/静修 → 看蛊的饱食度 → 分配食料
            </p>
            <p className="font-mono text-[10px] text-[var(--xian-muted)]">
              · 反馈：喂养恢复饱食；断粮先濒死一旬、不可出战，再断才陨落；第 4/8/12 旬有灾劫强敌
            </p>
            <p className="font-mono text-[10px] text-[var(--xian-muted)]">
              · 再来一次：春秋蝉回溯三次，死一次只掉蛊的饱食，不掉你的时间
            </p>
            <p className="font-mono text-[10px] text-[var(--xian-muted)]">
              · 原著依据：蛊有食性、会反噬；杀招为多蛊配合；春秋蝉可回溯。
              饱食度/真元/伤害数值为游戏化补全。
            </p>
          </div>
          <GuButton variant="gold" className="w-full" onClick={kaiJu}>
            开始蛊局
          </GuButton>
          {zhiShiList.length > 0 && (
            <div className="border-t border-[var(--xian-line)] mt-3 pt-3">
              <p className="font-mono text-[10px] text-[var(--xian-gold)] mb-1">
                前尘蛊识 · 已记 {zhiShiList.length} 条（上个蛊局留下的）
              </p>
              {zhiShiList.slice(0, 2).map((zhi) => (
                <p
                  key={zhi.jian}
                  className="font-mono text-[10px] text-[var(--xian-primary)] leading-relaxed"
                >
                  {zhi.biaoTi}：{zhi.zhengWen}
                </p>
              ))}
            </div>
          )}
          {shouTong && (
            <p className="font-mono text-[10px] text-[var(--xian-gold)] text-center mt-3">
              已通关过一次：首通元石奖励不再重复发放。
            </p>
          )}
          <p className="font-mono text-[10px] text-[var(--xian-muted)] text-center mt-2">
            每日首胜：主修道痕 +{GU_JU_MEI_RI_SHOU_SHENG_DAO_HEN}（每日一次，凡境一至五转；游戏化补全）。
          </p>
        </GuCard>
      )}

      {yunZhuan && (
        <div className="space-y-3">
          {/* 顶部状态 */}
          <GuCard className="p-3">
            <div className="grid grid-cols-4 gap-2 text-center">
              <div>
                <p className="font-mono text-[9px] text-[var(--xian-muted)]">转数</p>
                <p className="font-mono text-sm text-[var(--xian-gold)]">
                  {yunZhuan.zhuanShu}
                </p>
              </div>
              <div>
                <p className="font-mono text-[9px] text-[var(--xian-muted)]">气血</p>
                <p className="font-mono text-sm text-[var(--xian-danger)]">
                  {yunZhuan.xueLiang}/{yunZhuan.xueLiangShangXian}
                </p>
              </div>
              <div>
                <p className="font-mono text-[9px] text-[var(--xian-muted)]">食料</p>
                <p className="font-mono text-sm text-[var(--xian-primary)]">
                  {shiLiaoZong}
                </p>
              </div>
              <div>
                <p className="font-mono text-[9px] text-[var(--xian-muted)]">春秋蝉</p>
                <p className="font-mono text-sm text-[var(--xian-gold)]">
                  {yunZhuan.chunQiuChan}
                </p>
              </div>
            </div>
          </GuCard>

          {/* P5 教学：就地一条，不建独立引导页；看完即记入会话态，不打断操作 */}
          {jiaoXueDuan && jiaoXueWenAn && (
            <GuCard variant="gold" className="p-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-mono text-[10px] text-[var(--xian-gold)] mb-1">
                    教学 · {jiaoXueWenAn.biaoTi}
                  </p>
                  <p className="font-mono text-[10px] text-[var(--xian-primary)] leading-relaxed">
                    {jiaoXueWenAn.zhengWen}
                  </p>
                </div>
                <button
                  className="shrink-0 border border-[var(--xian-line)] px-2 py-1 font-mono text-[9px] text-[var(--xian-muted)]"
                  onClick={() => guanBiJiaoXue(jiaoXueDuan)}
                >
                  知道了
                </button>
              </div>
            </GuCard>
          )}

          {tiShi && (
            <p className="font-mono text-[10px] text-[var(--xian-muted)] leading-relaxed px-1">
              {tiShi}
            </p>
          )}

          {/* 行动选择 */}
          {yunZhuan.jieDuan === "xuanZe" && (
            <GuCard className="p-4">
              <p className="title-serif text-sm text-[var(--xian-gold)] mb-2">
                第 {yunZhuan.xun} 旬 · 这一旬做什么
              </p>
              <p className="font-mono text-[9px] text-[var(--xian-muted)] mb-1">
                先选食性：觅食/劫掠只捞这一口；紧缺的食性产量更低
              </p>
              <div className="grid grid-cols-5 gap-1 mb-3">
                {GU_JU_SHI_XING.map((xing) => {
                  const xiQue = shiFouXiQueShiXing(yunZhuan, xing);
                  const xuan = caiShiXing === xing;
                  return (
                    <button
                      key={xing}
                      onClick={() => setCaiShiXing(xing)}
                      className={`border py-1 text-center font-mono text-[10px] transition-colors ${
                        xuan
                          ? "border-[var(--xian-gold)] text-[var(--xian-gold)]"
                          : "border-[var(--xian-line)] text-[var(--xian-muted)]"
                      }`}
                    >
                      {xing}
                      {xiQue && (
                        <span className="block text-[8px] text-[var(--xian-danger)]">
                          稀缺
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
              {binSiMing.length > 0 && (
                <p className="font-mono text-[10px] text-[var(--xian-danger)] leading-relaxed mb-2">
                  濒死：{binSiMing.join("、")} · 不可出战，本旬喂回可救；下旬仍为 0 即死
                </p>
              )}
              {shiKongFengXian.length > 0 && (
                <p className="font-mono text-[10px] text-[var(--xian-danger)] leading-relaxed mb-2">
                  饥饿失控风险：{shiKongMing.join("、")} · 本旬末饿完仍在 1~
                  {GU_JU_PEI_ZHI.JI_E_SHI_KONG_BAO_SHI_MEN - 1}，每只每旬{" "}
                  {Math.round(GU_JU_PEI_ZHI.JI_E_SHI_KONG_GAI_LV * 100)}% 失控（噬主或自伤），喂饱可免
                </p>
              )}
              <div className="space-y-2">
                <GuButton variant="primary" className="w-full" onClick={() => zhiXing("miShi")}>
                  觅食（稳，得 {miShiFen} 份{caiShiXing}）
                </GuButton>
                <GuButton variant="blood" className="w-full" onClick={() => zhiXing("jieLue")}>
                  劫掠（险，得 {jieLueFen} 份{caiShiXing}，必遇敌）
                </GuButton>
                <GuButton variant="ghost" className="w-full" onClick={() => zhiXing("jingXiu")}>
                  静修（回气血，只给主蛊 1 份）
                </GuButton>
                {shiFouZaiJieXun(yunZhuan.xun) && (
                  <p className="font-mono text-[10px] text-[var(--xian-danger)] text-center">
                    本旬灾劫：{quZaiJieDiRen(yunZhuan.xun)?.mingCheng} 必至
                  </p>
                )}
              </div>
            </GuCard>
          )}

          {/* 分配食料 */}
          {yunZhuan.jieDuan === "weiShi" && (
            <GuCard className="p-4">
              <div className="flex items-center justify-between mb-3">
                <p className="title-serif text-sm text-[var(--xian-gold)]">
                  分配食料
                </p>
                <p className="font-mono text-[10px] text-[var(--xian-muted)]">
                  余 {shiLiaoLie.map((s) => `${s.xing}${s.shu}`).join(" · ") || "无"}
                </p>
              </div>
              {binSiMing.length > 0 && (
                <p className="font-mono text-[10px] text-[var(--xian-danger)] leading-relaxed mb-2">
                  濒死：{binSiMing.join("、")} · 本旬喂回可救；下旬仍为 0 即死
                </p>
              )}
              {shiKongFengXian.length > 0 && (
                <p className="font-mono text-[10px] text-[var(--xian-danger)] leading-relaxed mb-2">
                  饥饿失控风险：{shiKongMing.join("、")} · 本旬末饿完仍在 1~
                  {GU_JU_PEI_ZHI.JI_E_SHI_KONG_BAO_SHI_MEN - 1} 的每只{" "}
                  {Math.round(GU_JU_PEI_ZHI.JI_E_SHI_KONG_GAI_LV * 100)}% 失控（噬主气血 −
                  {GU_JU_PEI_ZHI.SHI_KONG_SHI_ZHU_SHANG_HAI}/自伤饱食 −
                  {GU_JU_PEI_ZHI.SHI_KONG_ZI_SHANG_BAO_SHI}），喂饱可免
                </p>
              )}
              <div className="space-y-2 mb-4">
                {yunZhuan.guList.map((gu) => {
                  const siLe = (gu.binSi ?? 0) >= 2;
                  const binSi = !siLe && gu.baoShiDu <= 0;
                  // P4：旬末扣完 20 后仍在 1~29 的活蛊有失控风险，喂饱即免（与结算同源）
                  const jiE = shiKongFengXian.some(
                    (fengXianGu) => fengXianGu.guChongId === gu.guChongId,
                  );
                  const shu = fenPei[gu.guChongId] ?? 0;
                  // 同食性共享一个池子：扣除已分给同食性其它蛊的份数
                  const tongXingYiYong = Object.entries(fenPei).reduce(
                    (sum, [id, n]) =>
                      id !== gu.guChongId &&
                      yunZhuan.guList.find((g) => g.guChongId === id)?.shiXing === gu.shiXing
                        ? sum + n
                        : sum,
                    0,
                  );
                  const keYong = Math.max(
                    0,
                    (yunZhuan.shiLiao[gu.shiXing] ?? 0) - tongXingYiYong,
                  );
                  const xuYao = Math.max(
                    0,
                    Math.ceil((100 - gu.baoShiDu) / GU_JU_PEI_ZHI.MEI_FEN_HUI_FU),
                  );
                  const shangXian = Math.min(keYong, xuYao);
                  return (
                    <div
                      key={gu.guChongId}
                      className="flex items-center justify-between border border-[var(--xian-line)] px-2 py-1.5"
                    >
                      <div>
                        <p className="font-mono text-[11px] text-[var(--xian-primary)]">
                          {gu.mingCheng}
                          {gu.daoShang && (
                            <span className="text-[var(--xian-danger)]"> · 道伤</span>
                          )}
                        </p>
                        <p className="font-mono text-[9px] text-[var(--xian-muted)]">
                          {gu.shiXing} · 饱食 {gu.baoShiDu}
                          {siLe && " · 已陨落"}
                          {binSi && " · 濒死（喂回可救）"}
                          {jiE && " · 饥饿（旬末失控风险）"}
                        </p>
                      </div>
                      {!siLe && (
                        <div className="flex items-center gap-1">
                          <button
                            className="w-6 h-6 border border-[var(--xian-line)] font-mono text-xs text-[var(--xian-primary)]"
                            onClick={() =>
                              setFenPei((prev) => ({
                                ...prev,
                                [gu.guChongId]: Math.max(0, (prev[gu.guChongId] ?? 0) - 1),
                              }))
                            }
                          >
                            −
                          </button>
                          <span className="font-mono text-xs w-5 text-center text-[var(--xian-gold)]">
                            {shu}
                          </span>
                          <button
                            className="w-6 h-6 border border-[var(--xian-line)] font-mono text-xs text-[var(--xian-primary)] disabled:opacity-30"
                            disabled={shu >= shangXian}
                            onClick={() =>
                              setFenPei((prev) => ({
                                ...prev,
                                [gu.guChongId]: (prev[gu.guChongId] ?? 0) + 1,
                              }))
                            }
                          >
                            +
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
              <GuButton variant="gold" className="w-full" onClick={queRenWeiShi}>
                确认喂食，进入下一旬
              </GuButton>
              {yunZhuan.xun % 4 === 0 &&
                yunZhuan.jieDuan === "weiShi" &&
                yunZhuan.zhuanShu < GU_JU_PEI_ZHI.ZUI_GAO_ZHUAN &&
                (yunZhuan.yiTuPoXun ?? 0) !== yunZhuan.xun && (
                  <GuButton
                    variant="ghost"
                    className="w-full mt-2"
                    onClick={() => {
                      const jieGuo = tuPo(yunZhuan);
                      setYunZhuan(jieGuo.state);
                      setTiShi(jieGuo.msg);
                    }}
                  >
                    借灾劫之势突破（转数 +1，气血真元上限提升，两只蛊各掉 20 饱食）
                  </GuButton>
                )}
              <p className="font-mono text-[9px] text-[var(--xian-muted)] text-center mt-2">
                一份食料 +{GU_JU_PEI_ZHI.MEI_FEN_HUI_FU} 饱食；旬末每只蛊 −
                {GU_JU_PEI_ZHI.MEI_XUN_XIAO_HAO}（2 只每旬吃 1 份；养 7 只以上得靠劫掠）
              </p>
            </GuCard>
          )}

          {/* 战斗 */}
          {yunZhuan.jieDuan === "zhanDou" && yunZhuan.diRen && (
            <GuCard variant="blood" className="p-4">
              <div className="flex items-center justify-between mb-1">
                <p className="title-serif text-sm text-[var(--xian-danger)]">
                  {yunZhuan.diRen.mingCheng}
                </p>
                <p className="font-mono text-[10px] text-[var(--xian-muted)]">
                  敌血 {yunZhuan.diRenXueLiang}/{yunZhuan.diRen.xueLiang}
                </p>
              </div>
              {diRenYiTu && (
                <div className="border border-[var(--xian-line)] px-2 py-1.5 mb-2">
                  <p className="font-mono text-[10px] text-[var(--xian-gold)] leading-relaxed">
                    意图 · {diRenYiTu.biaoTi}：{diRenYiTu.zhengWen}
                  </p>
                  <p className="font-mono text-[9px] text-[var(--xian-muted)] leading-relaxed mt-0.5">
                    反制：{diRenYiTu.keZhiTiShi}
                  </p>
                  <p className="font-mono text-[9px] text-[var(--xian-danger)] leading-relaxed">
                    失策：{diRenYiTu.beiKeTiShi}
                  </p>
                </div>
              )}
              <p className="font-mono text-[10px] text-[var(--xian-primary)] mb-2">
                真元 {yunZhuan.zhenYuan}/{yunZhuan.zhenYuanShangXian} · 气血{" "}
                {yunZhuan.xueLiang}/{yunZhuan.xueLiangShangXian}
              </p>

              <div className="border border-[var(--xian-line)] p-2 mb-3 max-h-40 overflow-y-auto space-y-1">
                {yunZhuan.zhanBao.slice(0, 8).map((line, i) => (
                  <p
                    key={`${i}-${line.slice(0, 6)}`}
                    className={`font-mono text-[10px] leading-relaxed ${
                      i === 0 ? "text-[var(--xian-gold)]" : "text-[var(--xian-muted)]"
                    }`}
                  >
                    · {line}
                  </p>
                ))}
              </div>

              <p className="font-mono text-[9px] text-[var(--xian-muted)] mb-1">
                催蛊
                {diRenYiTu?.keZhiDongZuo === "cuiGu" && (
                  <span className="text-[var(--xian-gold)]"> · 本回合反制</span>
                )}
                {diRenYiTu?.beiKeDongZuo === "cuiGu" && (
                  <span className="text-[var(--xian-danger)]"> · 硬拼受伤 ×1.15</span>
                )}
              </p>
              <div className="grid grid-cols-3 gap-2 mb-3">
                {yunZhuan.guList.map((gu) => (
                  <button
                    key={gu.guChongId}
                    disabled={gu.baoShiDu <= 0}
                    onClick={() => zhanDouDongZuo("cuiGu", gu.guChongId)}
                    className={`border px-1 py-2 text-center transition-colors ${
                      gu.baoShiDu <= 0
                        ? "border-[var(--xian-line)] opacity-30"
                        : "border-[var(--xian-line)] hover:border-[var(--xian-gold)]"
                    }`}
                  >
                    <span className="block font-mono text-[10px] text-[var(--xian-primary)]">
                      {gu.mingCheng}
                    </span>
                    <span className="block font-mono text-[9px] text-[var(--xian-muted)]">
                      饱 {gu.baoShiDu}
                      {gu.baoShiDu <= 0 && (gu.binSi ?? 0) < 2 ? " · 濒死" : ""}
                    </span>
                  </button>
                ))}
              </div>

              <p className="font-mono text-[9px] text-[var(--xian-muted)] mb-1">
                {diRenYiTu?.keZhiDongZuo === "shaZhao" && (
                  <span className="text-[var(--xian-gold)]">本回合反制 · </span>
                )}
                {"杀招 · 每只参与蛊扣饱食，按钮显示总成本；饱食 <15 濒饿时伤害 ×1.3，但成功率骤降、反噬更重"}
              </p>
              <div className="grid grid-cols-2 gap-2 mb-3">
                {GU_JU_SHA_ZHAO.map((shaZhao) => {
                  // 与结算同源：按钮上的成功率/反噬就是真打出去的数（P0-d）
                  const yuCe = yuCeShaZhao(yunZhuan, shaZhao.id);
                  // 总成本 = 单只饱食 × 参与蛊数（P1），与 jieShaZhao 的逐只扣减同源
                  const zongBaoShi = jiSuanShaZhaoBaoShiZongHaoFei(shaZhao);
                  return (
                    <button
                      key={shaZhao.id}
                      onClick={() => zhanDouDongZuo("shaZhao", shaZhao.id)}
                      className="border border-[var(--xian-line)] px-1 py-2 text-center hover:border-[var(--xian-danger)]"
                    >
                      <span className="block font-mono text-[10px] text-[var(--xian-danger)]">
                        {shaZhao.mingCheng}
                      </span>
                      <span className="block font-mono text-[9px] text-[var(--xian-muted)]">
                        真元 {shaZhao.zhenYuanHaoFei} · 饱食 {zongBaoShi}（每只
                        {shaZhao.baoShiHaoFei}）
                      </span>
                      <span className="block font-mono text-[9px] text-[var(--xian-muted)]">
                        {yuCe
                          ? `成功率 ${Math.round(
                              yuCe.chengGongLv * 100,
                            )}% · 反噬 ${yuCe.fanShiShangHai}`
                          : "蛊方不齐"}
                      </span>
                      {yuCe && yuCe.binEGuShu > 0 && (
                        <span className="block font-mono text-[9px] text-[var(--xian-danger)]">
                          含 {yuCe.binEGuShu} 只濒饿 · 伤害 ×1.30
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-2 gap-2">
                <GuButton variant="ghost" size="sm" onClick={() => zhanDouDongZuo("tiaoXi")}>
                  调息回元{diRenYiTu?.keZhiDongZuo === "tiaoXi" ? " · 反制" : ""}
                </GuButton>
                <GuButton
                  variant="ghost"
                  size="sm"
                  disabled={zaiJieZhan}
                  onClick={() => zhanDouDongZuo("taoPao")}
                >
                  {zaiJieZhan ? "灾劫临身·不可遁走" : "遁走"}
                </GuButton>
              </div>
            </GuCard>
          )}

          {/* 春秋蝉回溯 */}
          {yunZhuan.jieDuan === "siWang" && (
            <GuCard variant="gold" className="p-5">
              <p className="title-serif text-base text-[var(--xian-gold)] mb-2">
                春秋蝉振翅
              </p>
              <p className="font-mono text-[11px] text-[var(--xian-primary)] leading-relaxed mb-4">
                你被拽回这一旬的开头。蛊各掉 {GU_JU_PEI_ZHI.HUI_SU_DIAO_BAO_SHI} 饱食，有的还带了道伤。
                还剩 {yunZhuan.chunQiuChan} 次回溯。
              </p>
              <GuButton variant="gold" className="w-full" onClick={huiSuHouJiXu}>
                重新分配食料
              </GuButton>
            </GuCard>
          )}

          {/* 局终 / 通关 */}
          {yunZhuan.jieDuan === "zhongJu" && (
            <GuCard variant={keTongGuan ? "gold" : "blood"} className="p-5">
              <p
                className={`title-serif text-base mb-2 ${
                  keTongGuan ? "text-[var(--xian-gold)]" : "text-[var(--xian-danger)]"
                }`}
              >
                {keTongGuan ? "十二旬已过" : "这一世到此为止"}
              </p>
              <p className="font-mono text-[11px] text-[var(--xian-primary)] leading-relaxed mb-2">
                {yunZhuan.jieJu || "蛊尽人亡。"}
              </p>
              {benJuZhiShi && (
                <div className="border border-[var(--xian-line)] p-2 mb-3">
                  <p className="font-mono text-[9px] text-[var(--xian-gold)] mb-1">
                    本局所得蛊识 · 已记下，下局可看
                  </p>
                  <p className="font-mono text-[10px] text-[var(--xian-primary)] leading-relaxed">
                    {benJuZhiShi.biaoTi}：{benJuZhiShi.zhengWen}
                  </p>
                </div>
              )}
              {keTongGuan && (
                <div className="mb-3">
                  <p className="font-mono text-[10px] text-[var(--xian-gold)]">
                    {shouTong ? "首通元石已领过，重复通关不再发放。" : "首通元石 +30 已入账。"}
                  </p>
                  <p className="font-mono text-[10px] text-[var(--xian-primary)] leading-relaxed">
                    {meiRiWenAn
                      ? meiRiWenAn
                      : !fanJingKeLing
                        ? "每日首胜道痕：仅凡境（一至五转）产出。"
                        : jinRiShouShengYiLing
                          ? "每日首胜：今日主修道痕已领，明日再来。"
                          : `每日首胜：主修道痕 +${GU_JU_MEI_RI_SHOU_SHENG_DAO_HEN}。`}
                  </p>
                </div>
              )}
              <GuButton variant="gold" className="w-full mb-2" onClick={kaiJu}>
                再开一局
              </GuButton>
              <GuButton variant="ghost" className="w-full" onClick={chongZhuan}>
                回到蛊局首页
              </GuButton>
            </GuCard>
          )}

          {/* 底部操作 */}
          {yunZhuan.jieDuan === "xuanZe" && (
            <button
              className="w-full font-mono text-[10px] text-[var(--xian-muted)] underline"
              onClick={chongZhuan}
            >
              放弃本局（清除本地进度，不影响存档）
            </button>
          )}
        </div>
      )}

      <DiBuDaoHang />
    </div>
  );
}
