/**
 * 《蛊真人》全区域色彩映射总表（最高优先级·色彩作用域隔离补充）
 *
 * 核心原则（防呆红线）：
 *   1. 所有常规区域底色一律为珍珠白 #FDFBF7 / 纯白 #FFFFFF。
 *   2. 以下色值全部用作：边框、按钮、选中态、标签、图标、进度条等局部点缀。
 *   3. 严禁将任何强调色铺成全屏大背景。
 *   4. 强制深色区域（魂道/暗道/黑天）保留完整深色底逻辑，绝不删除。
 *
 * 色彩体系分层：
 *   primaryColor   —— 主色（边框、主按钮、标题强调）
 *   secondaryColor —— 辅色（高亮、标签、次要按钮）
 *   backgroundColor —— 页面底色（常规区域均为白，深色区域才是黑）
 *   isDark         —— 是否强制深色主题
 *   seXi           —— 深色区域色系（SOUL 魂道幽绿 / VOID 暗道暗红 / null）
 */

export type QuYuSeXi = "LIGHT" | "SOUL" | "VOID";
export type QuYuFenLei = "五域" | "两天" | "天地秘境" | "福地洞天";

export interface QuYuZhuTiPeiZhi {
  /** 区域名称 */
  mingCheng: string;
  /** 分类 */
  fenLei: QuYuFenLei;
  /** 是否强制深色主题 */
  isDark: boolean;
  /** 深色区域色系：亮色 / 魂道幽绿 / 暗道暗红 */
  seXi: QuYuSeXi;
  /** 主色（边框、主按钮、强调） */
  primaryColor: string;
  /** 辅色（高亮、标签、次要强调） */
  secondaryColor: string;
  /** 页面底色（常规区域为白，深色区域为黑） */
  backgroundColor: string;
  /** 原著地貌特征描述 */
  diMiaoTeZheng: string;
  /** 认知状态 */
  renZhiZhuangTai: string;
}

/* =========================================================
 *  一、五域核心地域（白底 + 区域主色边框/强调）
 * ========================================================= */

const WU_YU_SE_KA: Record<string, QuYuZhuTiPeiZhi> = {
  中洲: {
    mingCheng: "中洲",
    fenLei: "五域",
    isDark: false,
    seXi: "LIGHT",
    primaryColor: "#C5A059", // 暗金（门派秩序·青瓦白墙）
    secondaryColor: "#2B4A3F", // 青石绿（次要标签）
    backgroundColor: "#FDFBF7", // 珍珠白底
    diMiaoTeZheng: "门派制度发源地，青瓦白墙，秩序井然，十大古派皆为天庭下宗",
    renZhiZhuangTai: "通晓外界",
  },
  南疆: {
    mingCheng: "南疆",
    fenLei: "五域",
    isDark: false,
    seXi: "LIGHT",
    primaryColor: "#32CD32", // LimeGreen 亮绿（十万大山生机勃勃，带毒道妖异感）
    secondaryColor: "#00FF7F", // SpringGreen 春绿（高亮点缀，严禁做背景）
    backgroundColor: "#FDFBF7",
    diMiaoTeZheng: "十万大山，山寨家族为主，多土道毒道，隐修最多",
    renZhiZhuangTai: "模糊认知",
  },
  西漠: {
    mingCheng: "西漠",
    fenLei: "五域",
    isDark: false,
    seXi: "LIGHT",
    primaryColor: "#D4A017", // 沙金黄（漫天黄沙）
    secondaryColor: "#FF8C00", // 炎橙（炎道高亮）
    backgroundColor: "#FDFBF7",
    diMiaoTeZheng: "漫天黄沙，多炎道风道，商队与家族以水眼、绿洲立寨",
    renZhiZhuangTai: "通晓外界",
  },
  北原: {
    mingCheng: "北原",
    fenLei: "五域",
    isDark: false,
    seXi: "LIGHT",
    primaryColor: "#8B7355", // 苍草褐（苍莽草原）
    secondaryColor: "#8B0000", // 暗血红（杀戮与王庭之战）
    backgroundColor: "#FDFBF7",
    diMiaoTeZheng: "苍莽草原，黄金家族，王庭争霸，好杀伐，男尊女卑",
    renZhiZhuangTai: "模糊认知",
  },
  东海: {
    mingCheng: "东海",
    fenLei: "五域",
    isDark: false,
    seXi: "LIGHT",
    primaryColor: "#1E88E5", // 深海蓝（万千海岛）
    secondaryColor: "#00CED1", // 海潮青（水道轻盈）
    backgroundColor: "#FDFBF7",
    diMiaoTeZheng: "万千海岛，资源极多，水道为主，散修天堂，五域最富",
    renZhiZhuangTai: "通晓外界",
  },
};

/* =========================================================
 *  二、两天特殊区域
 * ========================================================= */

const LIANG_TIAN_SE_KA: Record<string, QuYuZhuTiPeiZhi> = {
  白天: {
    mingCheng: "白天",
    fenLei: "两天",
    isDark: false,
    seXi: "LIGHT",
    primaryColor: "#B0C4DE", // 淡云青（秩序光明）
    secondaryColor: "#F0F8FF", // 圣洁白
    backgroundColor: "#F8FAFF", // 极浅冷白底（光明而非刺眼）
    diMiaoTeZheng: "秩序光明，太古白天，仙道正统气息浓厚",
    renZhiZhuangTai: "通晓外界",
  },
  黑天: {
    mingCheng: "黑天",
    fenLei: "两天",
    isDark: true,
    seXi: "VOID", // 暗道暗红体系
    primaryColor: "#E0E0E0", // 冷白文字
    secondaryColor: "#4A148C", // 深紫点缀
    backgroundColor: "#1A1A2E", // 暗紫黑底
    diMiaoTeZheng: "幽暗混乱，太古黑天，魔道传承与阴诡之地",
    renZhiZhuangTai: "通晓外界",
  },
};

/* =========================================================
 *  三、天地秘境专属色（进入后覆盖当前区域主题）
 * ========================================================= */

const MI_JING_SE_KA: Record<string, QuYuZhuTiPeiZhi> = {
  // ---- 魂道秘境（强制深色·幽绿）----
  荡魂山: {
    mingCheng: "荡魂山",
    fenLei: "天地秘境",
    isDark: true,
    seXi: "SOUL",
    primaryColor: "#2E4A42", // 幽暗魂火绿
    secondaryColor: "#00C853", // 魂火点缀
    backgroundColor: "#0D0F12", // 深渊黑底
    diMiaoTeZheng: "魂道天地秘境，出产胆识蛊，壮大魂魄",
    renZhiZhuangTai: "通晓外界",
  },
  落魄谷: {
    mingCheng: "落魄谷",
    fenLei: "天地秘境",
    isDark: true,
    seXi: "SOUL",
    primaryColor: "#2E4A42",
    secondaryColor: "#00C853",
    backgroundColor: "#0D0F12",
    diMiaoTeZheng: "魂道天地秘境，精炼魂魄，实力增幅型",
    renZhiZhuangTai: "通晓外界",
  },
  迷魂湖: {
    mingCheng: "迷魂湖",
    fenLei: "天地秘境",
    isDark: true,
    seXi: "SOUL",
    primaryColor: "#2E4A42",
    secondaryColor: "#00C853",
    backgroundColor: "#0D0F12",
    diMiaoTeZheng: "魂道天地秘境，出产安魂汤，安定魂魄",
    renZhiZhuangTai: "通晓外界",
  },
  // ---- 暗道秘境（强制深色·暗红）----
  影宗秘境: {
    mingCheng: "影宗秘境",
    fenLei: "天地秘境",
    isDark: true,
    seXi: "VOID",
    primaryColor: "#3A2E2E", // 暗红
    secondaryColor: "#8B0000", // 血暗
    backgroundColor: "#0D0F12",
    diMiaoTeZheng: "幽魂魔尊所创影宗分魂驻地，暗杀传承",
    renZhiZhuangTai: "通晓外界",
  },
  // ---- 气道秘境（亮色·轻灵）----
  兮地: {
    mingCheng: "兮地",
    fenLei: "天地秘境",
    isDark: false,
    seXi: "LIGHT",
    primaryColor: "#7CB342", // 轻灵青（吞吸吐纳的虚空感）
    secondaryColor: "#C5E1A5",
    backgroundColor: "#FDFBF7",
    diMiaoTeZheng: "气道天地秘境，擅于吞吸汲取，兮兮杀招可破几乎一切气道手段",
    renZhiZhuangTai: "通晓外界",
  },
  乎地: {
    mingCheng: "乎地",
    fenLei: "天地秘境",
    isDark: false,
    seXi: "LIGHT",
    primaryColor: "#7CB342",
    secondaryColor: "#C5E1A5",
    backgroundColor: "#FDFBF7",
    diMiaoTeZheng: "气道天地秘境，擅长喷吐灌输，杀招威力堪比九转",
    renZhiZhuangTai: "通晓外界",
  },
  // ---- 智道秘境 ----
  心境: {
    mingCheng: "心境",
    fenLei: "天地秘境",
    isDark: false,
    seXi: "LIGHT",
    primaryColor: "#3949AB", // 智慧蓝（谋略与心境深邃）
    secondaryColor: "#7986CB",
    backgroundColor: "#FDFBF7",
    diMiaoTeZheng: "智道天地秘境，直接增长蛊仙自身实力",
    renZhiZhuangTai: "通晓外界",
  },
  // ---- 信道秘境 ----
  书山: {
    mingCheng: "书山",
    fenLei: "天地秘境",
    isDark: false,
    seXi: "LIGHT",
    primaryColor: "#212121", // 墨玉黑（书山文脉）
    secondaryColor: "#F5F5F5", // 白玉
    backgroundColor: "#FDFBF7",
    diMiaoTeZheng: "信道天地秘境，能够直接增长蛊仙自身实力",
    renZhiZhuangTai: "通晓外界",
  },
  乾坤晶壁: {
    mingCheng: "乾坤晶壁",
    fenLei: "天地秘境",
    isDark: false,
    seXi: "LIGHT",
    primaryColor: "#212121",
    secondaryColor: "#F5F5F5",
    backgroundColor: "#FDFBF7",
    diMiaoTeZheng: "信道天地秘境，信息流转之核心",
    renZhiZhuangTai: "通晓外界",
  },
  // ---- 律道秘境 ----
  市井: {
    mingCheng: "市井",
    fenLei: "天地秘境",
    isDark: false,
    seXi: "LIGHT",
    primaryColor: "#607D8B", // 铁灰（规则法度）
    secondaryColor: "#C5A059", // 暗金（坚固）
    backgroundColor: "#FDFBF7",
    diMiaoTeZheng: "律道天地秘境，规则秩序之体现",
    renZhiZhuangTai: "通晓外界",
  },
  逆流河: {
    mingCheng: "逆流河",
    fenLei: "天地秘境",
    isDark: false,
    seXi: "LIGHT",
    primaryColor: "#607D8B",
    secondaryColor: "#C5A059",
    backgroundColor: "#FDFBF7",
    diMiaoTeZheng: "律道天地秘境，逆流护身印为防御最强杀招",
    renZhiZhuangTai: "通晓外界",
  },
  // ---- 其他秘境 ----
  光阴长河: {
    mingCheng: "光阴长河",
    fenLei: "天地秘境",
    isDark: false,
    seXi: "LIGHT",
    primaryColor: "#FFD700", // 宙道金光
    secondaryColor: "#C5A059",
    backgroundColor: "#FDFBF7",
    diMiaoTeZheng: "宙道天地秘境，维持世界运转，不为某一个人所持有",
    renZhiZhuangTai: "通晓外界",
  },
  元境: {
    mingCheng: "元境",
    fenLei: "天地秘境",
    isDark: false,
    seXi: "LIGHT",
    primaryColor: "#9C27B0", // 神秘紫
    secondaryColor: "#CE93D8",
    backgroundColor: "#FDFBF7",
    diMiaoTeZheng: "属性不明，能够直接助人提升境界",
    renZhiZhuangTai: "通晓外界",
  },
  生死门: {
    mingCheng: "生死门",
    fenLei: "天地秘境",
    isDark: true,
    seXi: "SOUL",
    primaryColor: "#2E4A42",
    secondaryColor: "#8B0000",
    backgroundColor: "#0D0F12",
    diMiaoTeZheng: "魂道天地秘境，位于两天之间，世界运转型",
    renZhiZhuangTai: "通晓外界",
  },
  平凡深渊: {
    mingCheng: "平凡深渊",
    fenLei: "天地秘境",
    isDark: true,
    seXi: "VOID",
    primaryColor: "#3A2E2E",
    secondaryColor: "#607D8B",
    backgroundColor: "#0D0F12",
    diMiaoTeZheng: "属性不明，没有清晰交代的天地秘境",
    renZhiZhuangTai: "通晓外界",
  },
  空门: {
    mingCheng: "空门",
    fenLei: "天地秘境",
    isDark: false,
    seXi: "LIGHT",
    primaryColor: "#E0E0E0", // 虚空白
    secondaryColor: "#9E9E9E",
    backgroundColor: "#FDFBF7",
    diMiaoTeZheng: "盗天魔尊最喜欢的天地秘境",
    renZhiZhuangTai: "通晓外界",
  },
  炼海: {
    mingCheng: "炼海",
    fenLei: "天地秘境",
    isDark: false,
    seXi: "LIGHT",
    primaryColor: "#FF5722", // 炼道焰橙
    secondaryColor: "#FFAB91",
    backgroundColor: "#FDFBF7",
    diMiaoTeZheng: "人造天地秘境，接近成功",
    renZhiZhuangTai: "通晓外界",
  },
  人山人海: {
    mingCheng: "人山人海",
    fenLei: "天地秘境",
    isDark: false,
    seXi: "LIGHT",
    primaryColor: "#C5A059", // 人道暗金
    secondaryColor: "#FFD700",
    backgroundColor: "#FDFBF7",
    diMiaoTeZheng: "人道人造天地秘境，离成功还有一段距离",
    renZhiZhuangTai: "通晓外界",
  },
  血海: {
    mingCheng: "血海",
    fenLei: "天地秘境",
    isDark: true,
    seXi: "VOID",
    primaryColor: "#8B0000", // 血道深红
    secondaryColor: "#E53935",
    backgroundColor: "#0D0F12",
    diMiaoTeZheng: "血道人造天地秘境，半成品阶段",
    renZhiZhuangTai: "通晓外界",
  },
};

/* =========================================================
 *  四、洞天福地专属色
 * ========================================================= */

const FU_DI_SE_KA: Record<string, QuYuZhuTiPeiZhi> = {
  狐仙福地: {
    mingCheng: "狐仙福地",
    fenLei: "福地洞天",
    isDark: false,
    seXi: "LIGHT",
    primaryColor: "#8E24AA", // 魅惑紫
    secondaryColor: "#F3E5F5", // 白狐白
    backgroundColor: "#FDFBF7",
    diMiaoTeZheng: "方源的核心福地之一，狐仙传承，诱惑与神秘",
    renZhiZhuangTai: "通晓外界",
  },
  琅琊福地: {
    mingCheng: "琅琊福地",
    fenLei: "福地洞天",
    isDark: false,
    seXi: "LIGHT",
    primaryColor: "#8D6E63", // 古朴铜黄
    secondaryColor: "#A1887F",
    backgroundColor: "#FDFBF7",
    diMiaoTeZheng: "长毛老祖遗留，原洞天级数后跌落，炼道遗风暗锈色",
    renZhiZhuangTai: "通晓外界",
  },
  王庭福地: {
    mingCheng: "王庭福地",
    fenLei: "福地洞天",
    isDark: false,
    seXi: "LIGHT",
    primaryColor: "#8B7355", // 苍草褐（北原王庭）
    secondaryColor: "#C5A059", // 暗金
    backgroundColor: "#FDFBF7",
    diMiaoTeZheng: "巨阳仙尊遗留，北原王庭争霸核心",
    renZhiZhuangTai: "通晓外界",
  },
  铁鹰福地: {
    mingCheng: "铁鹰福地",
    fenLei: "福地洞天",
    isDark: false,
    seXi: "LIGHT",
    primaryColor: "#607D8B", // 铁灰
    secondaryColor: "#90A4AE",
    backgroundColor: "#FDFBF7",
    diMiaoTeZheng: "原著中被攻打的福地",
    renZhiZhuangTai: "通晓外界",
  },
  白骨福地: {
    mingCheng: "白骨福地",
    fenLei: "福地洞天",
    isDark: true,
    seXi: "VOID",
    primaryColor: "#ECEFF1", // 骨白
    secondaryColor: "#3A2E2E",
    backgroundColor: "#0D0F12",
    diMiaoTeZheng: "魔道白骨道福地，强制深色",
    renZhiZhuangTai: "通晓外界",
  },
  // 洞天
  长生天: {
    mingCheng: "长生天",
    fenLei: "福地洞天",
    isDark: false,
    seXi: "LIGHT",
    primaryColor: "#C5A059", // 暗金（巨阳仙尊·运道）
    secondaryColor: "#FFD700", // 亮金
    backgroundColor: "#FDFBF7",
    diMiaoTeZheng: "北原最强大的超级势力，巨阳仙尊仙窍所化，四荒八极",
    renZhiZhuangTai: "通晓外界",
  },
  繁星洞天: {
    mingCheng: "繁星洞天",
    fenLei: "福地洞天",
    isDark: false,
    seXi: "LIGHT",
    primaryColor: "#3949AB", // 星夜蓝
    secondaryColor: "#7986CB",
    backgroundColor: "#FDFBF7",
    diMiaoTeZheng: "原著中方源与黑楼兰进入",
    renZhiZhuangTai: "通晓外界",
  },
  黑凡洞天: {
    mingCheng: "黑凡洞天",
    fenLei: "福地洞天",
    isDark: true,
    seXi: "VOID",
    primaryColor: "#E0E0E0",
    secondaryColor: "#4A148C",
    backgroundColor: "#1A1A2E",
    diMiaoTeZheng: "原著中出现的洞天",
    renZhiZhuangTai: "通晓外界",
  },
  至尊洞天: {
    mingCheng: "至尊洞天",
    fenLei: "福地洞天",
    isDark: false,
    seXi: "LIGHT",
    primaryColor: "#FFD700", // 至尊亮金
    secondaryColor: "#C5A059",
    backgroundColor: "#FDFBF7",
    diMiaoTeZheng: "方源所有，小型五域九天",
    renZhiZhuangTai: "通晓外界",
  },
  天庭洞天: {
    mingCheng: "天庭洞天",
    fenLei: "福地洞天",
    isDark: false,
    seXi: "LIGHT",
    primaryColor: "#C5A059",
    secondaryColor: "#FFD700",
    backgroundColor: "#FDFBF7",
    diMiaoTeZheng: "元始、星宿、元莲三代仙尊及无数八转蛊仙仙窍归并而成",
    renZhiZhuangTai: "通晓外界",
  },
  万毒窟: {
    mingCheng: "万毒窟",
    fenLei: "福地洞天",
    isDark: true,
    seXi: "SOUL",
    primaryColor: "#2E7D32",
    secondaryColor: "#00C853",
    backgroundColor: "#0D0F12",
    diMiaoTeZheng: "毒道圣地，强制深色幽绿",
    renZhiZhuangTai: "通晓外界",
  },
};

/* =========================================================
 *  合并总表
 * ========================================================= */

export const QU_YU_ZHU_TI_BIAO: Record<string, QuYuZhuTiPeiZhi> = {
  ...WU_YU_SE_KA,
  ...LIANG_TIAN_SE_KA,
  ...MI_JING_SE_KA,
  ...FU_DI_SE_KA,
};

/** 已知深色区域名清单（便于批量判定） */
export const SHEN_SE_QU_YU: string[] = Object.keys(QU_YU_ZHU_TI_BIAO).filter(
  (key) => QU_YU_ZHU_TI_BIAO[key].isDark,
);

/** 获取区域主题配置，未收录区域按中洲默认（暗金+珍珠白）处理 */
export function getQuYuZhuTi(regionName: string): QuYuZhuTiPeiZhi {
  return (
    QU_YU_ZHU_TI_BIAO[regionName] ?? {
      mingCheng: regionName,
      fenLei: "五域",
      isDark: false,
      seXi: "LIGHT",
      primaryColor: "#C5A059",
      secondaryColor: "#FFD700",
      backgroundColor: "#FDFBF7",
      diMiaoTeZheng: "未知区域，默认暗金主题",
      renZhiZhuangTai: "通晓外界",
    }
  );
}

/** 判断区域是否强制深色 */
export function isDarkRegion(regionName: string): boolean {
  return getQuYuZhuTi(regionName).isDark;
}

/**
 * 从当前位置字符串解析所属区域配置。
 * 支持「南疆 · 青茅山」「荡魂山」等写法：按区域名做最长包含匹配，避免「黑天/幽天」误判。
 */
export function jieXiQuYuZhuTi(dangQianWeiZhi: string): QuYuZhuTiPeiZhi {
  if (!dangQianWeiZhi) return getQuYuZhuTi("中洲");
  const mingChengLieBiao = Object.keys(QU_YU_ZHU_TI_BIAO).sort(
    (a, b) => b.length - a.length,
  );
  const mingZhong = mingChengLieBiao.find((ming) => dangQianWeiZhi.includes(ming));
  return mingZhong ? QU_YU_ZHU_TI_BIAO[mingZhong] : getQuYuZhuTi(dangQianWeiZhi);
}

/** 深色区域被压制的提示文案 */
export const SHEN_SE_QU_YU_TI_SHI = "天道法则压制，仙网视界转为幽暗。";

/** 深色区域禁止亮色的提示文案 */
export const JIN_ZHI_LIANG_SE_TI_SHI = "此界法则压制，无法使用亮色仙网。";

/** 默认区域（用户未选择过出生区域时使用） */
export const DEFAULT_REGION = "中洲";
