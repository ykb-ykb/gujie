"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { guChongList, chiLingList, tianDiMiJingList } from "@/data/mock";
import { useXiuShiStore } from "@/store/useXiuShiStore";
import {
  BAO_HUANG_TIAN_FAN_JING_JIN_RU,
  isLiangTianShengLing,
} from "@/types/baoHuangTian";

/**
 * 全局搜索组件（扩展包六·第五十七章 + 第七号强制覆盖包·60.1 入口三）
 * 关键词「宝黄天 / 交易 / 拍卖」时，第一条必须显示宝黄天入口。
 */

/** 搜索索引条目 */
interface SouSuoSuoYin {
  id: string;
  biaoTi: string;
  fuTi: string;
  leiXing: string;
  lianJie: string;
  /** 附加关键词，命中任一即视为匹配 */
  guanJianCi: string[];
  /** 排序权重，越大越靠前 */
  quanZhong: number;
}

/** 无结果文案（扩展包六·第五十七章） */
const WU_JIE_GUO_WEN_AN = "天道茫茫，未寻得此物。";

/** 关键词高亮 */
function gaoLiang(wenBen: string, guanJian: string) {
  if (!guanJian) return wenBen;
  const xiaoWen = wenBen.toLowerCase();
  const xiaoGuan = guanJian.toLowerCase();
  const chu = xiaoWen.indexOf(xiaoGuan);
  if (chu < 0) return wenBen;
  return (
    <>
      {wenBen.slice(0, chu)}
      <span className="text-[var(--xian-gold)] font-bold">
        {wenBen.slice(chu, chu + guanJian.length)}
      </span>
      {wenBen.slice(chu + guanJian.length)}
    </>
  );
}

export default function QuanJuSouSuo() {
  const router = useRouter();
  const xiuShi = useXiuShiStore((s) => s.xiuShi);
  const chuShengQuYu = useXiuShiStore((s) => s.chuShengQuYu);
  const [shuRu, setShuRu] = useState("");
  const [jiaoJie, setJiaoJie] = useState("");
  // 宝黄天凡境禁入弹窗
  const [bhtJinRu, setBhtJinRu] = useState(false);
  const bhtKeRu = xiuShi.zhuanShu >= 6 || isLiangTianShengLing(chuShengQuYu);

  const handleTiaoZhuan = (tiao: SouSuoSuoYin) => {
    if (tiao.id === "gn-bao-huang-tian" && !bhtKeRu) {
      setBhtJinRu(true);
      return;
    }
    router.push(tiao.lianJie);
  };

  // 300ms 防抖（第五十七章）
  useEffect(() => {
    const jiShi = setTimeout(() => setJiaoJie(shuRu.trim()), 300);
    return () => clearTimeout(jiShi);
  }, [shuRu]);

  // 构建全局搜索索引
  const suoYin = useMemo<SouSuoSuoYin[]>(() => {
    const jiChu: SouSuoSuoYin[] = [
      {
        id: "gn-bao-huang-tian",
        biaoTi: "宝黄天",
        fuTi: "万宝流通，神识入界 · 仙材/蛊虫/情报/传承残方",
        leiXing: "功能入口",
        lianJie: "/bao-huang-tian",
        guanJianCi: ["宝黄天", "交易", "拍卖", "竞拍", "仙材", "情报", "求购", "蛊虫"],
        quanZhong: 1000,
      },
      {
        id: "gn-lun-dao",
        biaoTi: "仙网论道",
        fuTi: "五板块论坛 · 论道/悬赏/情报/万宝/杂谈",
        leiXing: "功能入口",
        lianJie: "/lun-dao",
        guanJianCi: ["论道", "论坛", "帖子", "板块", "茶馆", "悬赏榜", "情报阁"],
        quanZhong: 400,
      },
      {
        id: "gn-tian-dao-chi-ling",
        biaoTi: "天道敕令台",
        fuTi: "领取敕令 · 悬赏任务",
        leiXing: "功能入口",
        lianJie: "/tian-dao-chi-ling",
        guanJianCi: ["敕令", "任务", "悬赏"],
        quanZhong: 400,
      },
      {
        id: "gn-wan-gu-tu-lu",
        biaoTi: "万蛊图录",
        fuTi: "全蛊虫图鉴",
        leiXing: "功能入口",
        lianJie: "/wan-gu-tu-lu",
        guanJianCi: ["蛊虫", "图鉴", "图录"],
        quanZhong: 400,
      },
      {
        id: "gn-sha-zhao",
        biaoTi: "杀招图录",
        fuTi: "杀招组合图谱",
        leiXing: "功能入口",
        lianJie: "/sha-zhao",
        guanJianCi: ["杀招", "组合"],
        quanZhong: 400,
      },
      {
        id: "gn-en-yuan-lu",
        biaoTi: "恩怨录",
        fuTi: "仇杀榜 · 恩怨情仇",
        leiXing: "功能入口",
        lianJie: "/en-yuan-lu",
        guanJianCi: ["恩怨", "仇杀", "复仇"],
        quanZhong: 400,
      },
      {
        id: "gn-mi-jing",
        biaoTi: "秘境探索",
        fuTi: "福地洞天 · 天地秘境",
        leiXing: "功能入口",
        lianJie: "/tian-di-mi-jing",
        guanJianCi: ["秘境", "福地", "洞天", "探索"],
        quanZhong: 400,
      },
    ];

    const guChongSuoYin: SouSuoSuoYin[] = guChongList.map((g) => {
      const zhuanWen = g.zhuanShu === 0 ? "转数未考" : `${g.zhuanShu}转`;
      const fuTi = [zhuanWen, g.liuPai, g.leiXing].filter(Boolean).join(" · ");
      return {
        id: `gc-${g.id}`,
        biaoTi: g.mingCheng,
        fuTi,
        leiXing: "蛊虫",
        lianJie: "/wan-gu-tu-lu",
        guanJianCi: [g.mingCheng, g.liuPai, zhuanWen].filter(Boolean),
        quanZhong: 100,
      };
    });

    const chiLingSuoYin: SouSuoSuoYin[] = chiLingList.map((c) => ({
      id: `cl-${c.id}`,
      biaoTi: c.biaoTi,
      fuTi: `${c.fengXianDengJi} · ${c.weiTuoRen}`,
      leiXing: "敕令",
      lianJie: "/tian-dao-chi-ling",
      guanJianCi: [c.biaoTi, c.weiTuoRen, c.muBiaoQuYu],
      quanZhong: 100,
    }));

    const miJingSuoYin: SouSuoSuoYin[] = tianDiMiJingList.map((m) => ({
      id: `mj-${m.id}`,
      biaoTi: m.mingCheng,
      fuTi: `${m.daoTu} · ${m.gongNengLeiXing}`,
      leiXing: "秘境",
      lianJie: "/tian-di-mi-jing",
      guanJianCi: [m.mingCheng, m.daoTu],
      quanZhong: 100,
    }));

    return [...jiChu, ...guChongSuoYin, ...chiLingSuoYin, ...miJingSuoYin];
  }, []);

  // 搜索匹配 + 相关度排序
  const jieGuo = useMemo(() => {
    if (!jiaoJie) return [];
    const guanJian = jiaoJie.toLowerCase();
    return suoYin
      .filter((tiao) => {
        const keMing =
          tiao.biaoTi.toLowerCase().includes(guanJian) ||
          tiao.fuTi.toLowerCase().includes(guanJian) ||
          tiao.leiXing.toLowerCase().includes(guanJian) ||
          tiao.guanJianCi.some((c) => c.toLowerCase().includes(guanJian));
        return keMing;
      })
      .sort((a, b) => {
        // 权重优先，其次标题命中优先
        if (a.quanZhong !== b.quanZhong) return b.quanZhong - a.quanZhong;
        const aBiao = a.biaoTi.toLowerCase().includes(guanJian) ? 1 : 0;
        const bBiao = b.biaoTi.toLowerCase().includes(guanJian) ? 1 : 0;
        return bBiao - aBiao;
      })
      .slice(0, 12);
  }, [jiaoJie, suoYin]);

  return (
    <div className="relative">
      {/* 搜索栏 */}
      <div className="flex items-center gap-2 px-3 py-2.5 border border-[var(--xian-line)] bg-[var(--xian-paper)] clip-card">
        <span className="text-[var(--xian-muted)] text-sm">⌕</span>
        <input
          type="text"
          value={shuRu}
          onChange={(e) => setShuRu(e.target.value)}
          placeholder="搜索蛊虫、敕令、秘境、宝黄天…"
          className="flex-1 bg-transparent outline-none font-mono text-xs text-[var(--xian-primary)] tracking-wider placeholder:text-[var(--xian-muted)]"
        />
        {shuRu && (
          <button
            type="button"
            onClick={() => setShuRu("")}
            className="text-[var(--xian-muted)] text-xs hover:text-[var(--xian-primary)]"
          >
            ✕
          </button>
        )}
      </div>

      {/* 结果列表 */}
      {jiaoJie && (
        <div className="mt-2 border border-[var(--xian-line)] bg-[var(--xian-paper)] clip-card max-h-80 overflow-y-auto">
          {jieGuo.length === 0 ? (
            <div className="px-3 py-6 text-center font-mono text-xs text-[var(--xian-muted)] tracking-wider">
              {WU_JIE_GUO_WEN_AN}
            </div>
          ) : (
            jieGuo.map((tiao, index) => {
                const isBht = tiao.id === "gn-bao-huang-tian";
                const bhtDisabled = isBht && !bhtKeRu;
                return (
                  <button
                    key={tiao.id}
                    type="button"
                    onClick={() => handleTiaoZhuan(tiao)}
                    disabled={bhtDisabled}
                    className={`w-full text-left px-3 py-2.5 flex items-center justify-between transition-colors ${
                      index !== 0 ? "border-t border-[var(--xian-line)]/50" : ""
                    } ${
                      bhtDisabled
                        ? "opacity-40 cursor-not-allowed"
                        : "hover:bg-[var(--xian-gold)]/10"
                    }`}
                  >
                <div className="min-w-0">
                  <div className="font-mono text-xs text-[var(--xian-primary)] tracking-wider truncate">
                    {gaoLiang(tiao.biaoTi, jiaoJie)}
                  </div>
                  <div className="font-mono text-[10px] text-[var(--xian-muted)] tracking-wider truncate">
                    {tiao.fuTi}
                  </div>
                </div>
                    <span className="ml-3 flex-shrink-0 font-mono text-[10px] text-[var(--xian-gold)] border border-[var(--xian-gold)]/40 px-1.5 py-0.5">
                      {tiao.leiXing}
                    </span>
                  </button>
                );
              })
          )}
        </div>
      )}

      {/* 宝黄天凡境禁入弹窗 */}
      {bhtJinRu && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-6"
          onClick={() => setBhtJinRu(false)}
        >
          <div className="w-full max-w-sm" onClick={(e) => e.stopPropagation()}>
            <div className="p-6 text-center border border-[var(--xian-gold)]/40 bg-[var(--xian-paper)]">
              <div className="text-3xl text-[var(--xian-danger)] mb-3">⊘</div>
              <p className="font-mono text-sm text-[var(--xian-danger)] leading-relaxed tracking-wider">
                {BAO_HUANG_TIAN_FAN_JING_JIN_RU}
              </p>
              <p className="font-mono text-[11px] text-[var(--xian-muted)] mt-3 leading-relaxed">
                宝黄天为仙道交易圣地，非仙不能入。
              </p>
              <div className="mt-5">
                <button
                  type="button"
                  onClick={() => setBhtJinRu(false)}
                  className="px-5 py-1.5 font-mono text-xs tracking-wider border border-[var(--xian-line)] text-[var(--xian-muted)] hover:border-[var(--xian-gold)] hover:text-[var(--xian-gold)] transition-all"
                >
                  知晓
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
