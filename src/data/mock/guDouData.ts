import type { GuDouDiShou } from "@/types/guDou";

/**
 * 蛊斗对手
 *
 * 强度按一转→五转铺开，保证新号（一转一人一蛊）也能打赢第一个，
 * 而越级挑战有明确的"打不动"感。
 */
export const guDouDuiShouList: GuDouDiShou[] = [
  {
    id: "gd-01",
    mingCheng: "独眼野狼",
    zhuanShu: 1,
    liuPai: "兽",
    xueLiang: 60,
    gongJi: 6,
    fangYu: 1,
    qingBao: "青茅山外围的独眼野狼，被野蛊寄生过，比寻常狼更耐打。",
    jiangLi: { yuanShi: 8, shengWang: 1, caiLiao: { id: "cai-du-chan-su", shuLiang: 1 } },
  },
  {
    id: "gd-02",
    mingCheng: "偷蛊贼",
    zhuanShu: 1,
    liuPai: "暗道",
    xueLiang: 80,
    gongJi: 8,
    fangYu: 2,
    qingBao: "专挑落单蛊师下手的贼人，身上常揣着从别人空窍里抠出来的蛊。",
    teShu: "得手后会先抢一只蛊再打。",
    jiangLi: {
      yuanShi: 15,
      shengWang: 2,
      shouTongGuChongIds: ["xiao-guang-gu", "xiao-guang-gu"],
      guChongId: "tong-pi-gu",
      guChongGaiLv: 0.35,
    },
  },
  {
    id: "gd-03",
    mingCheng: "白家巡山蛊师",
    zhuanShu: 2,
    liuPai: "水道",
    xueLiang: 150,
    gongJi: 12,
    fangYu: 4,
    qingBao: "白家寨的巡山弟子，主修水道，溪流蛊在手，缠人得很。",
    jiangLi: {
      yuanShi: 30,
      shengWang: 4,
      caiLiao: { id: "cai-yue-lan-hua", shuLiang: 2 },
      guChongId: "xi-liu-gu",
      guChongGaiLv: 0.2,
    },
  },
  {
    id: "gd-04",
    mingCheng: "落魄魔道散修",
    zhuanShu: 2,
    liuPai: "血道",
    xueLiang: 180,
    gongJi: 15,
    fangYu: 3,
    qingBao: "被家族逐出的魔道散修，专炼血道邪蛊，打完还要收尸炼料。",
    teShu: "濒死时会疯狂反扑，攻击力大幅提升。",
    jiangLi: { yuanShi: 45, shengWang: 6, caiLiao: { id: "cai-huo-mang-zhi-xue", shuLiang: 1 } },
  },
  {
    id: "gd-05",
    mingCheng: "熊家执事",
    zhuanShu: 3,
    liuPai: "力道",
    xueLiang: 280,
    gongJi: 22,
    fangYu: 8,
    qingBao: "熊家执事房的蛊师，一身熊力蛊淬得皮糙肉厚，硬碰硬不吃亏。",
    jiangLi: {
      yuanShi: 80,
      shengWang: 10,
      guChongId: "xiong-li-gu",
      guChongGaiLv: 0.15,
    },
  },
  {
    id: "gd-06",
    mingCheng: "乱葬坡僵尸",
    zhuanShu: 3,
    liuPai: "魂道",
    xueLiang: 340,
    gongJi: 26,
    fangYu: 6,
    qingBao: "乱葬坡里爬出来的僵尸，皮肉不痛，魂道蛊打它反而更痛。",
    teShu: "不惧疼痛，防御类蛊对它的效果打八折。",
    jiangLi: { yuanShi: 110, shengWang: 12, caiLiao: { id: "cai-you-hun-zhen-shui", shuLiang: 1 } },
  },
  {
    id: "gd-07",
    mingCheng: "古月一族长老",
    zhuanShu: 4,
    liuPai: "月道",
    xueLiang: 520,
    gongJi: 38,
    fangYu: 14,
    qingBao: "古月一族镇族月道修士，月光蛊在外围游走，一出手就是月刃齐发。",
    jiangLi: {
      yuanShi: 200,
      shengWang: 20,
      guChongId: "yue-mang-gu",
      guChongGaiLv: 0.12,
    },
  },
  {
    id: "gd-08",
    mingCheng: "魔道蛊师·血手",
    zhuanShu: 5,
    liuPai: "血道",
    xueLiang: 800,
    gongJi: 55,
    fangYu: 18,
    qingBao: "五转魔道，血颅蛊淬体，杀人如麻。青茅山一带的散修听到名号就绕道。",
    teShu: "每回合吸取造成伤害的三成回复自身。",
    jiangLi: { yuanShi: 400, shengWang: 40, caiLiao: { id: "cai-ba-zhuan-huo-mang-zhi-xue", shuLiang: 1 } },
  },
];

export function getGuDouDuiShou(id: string): GuDouDiShou | undefined {
  return guDouDuiShouList.find((d) => d.id === id);
}
