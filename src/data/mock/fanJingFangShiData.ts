/**
 * 凡境坊市货单（游戏化补全）。
 * 仅为力道修士提供确定性的底蛊来源，不宣称原著存在相同物价或常售套餐。
 */
export interface FanJingFangShiShangPin {
  guChongId: string;
  jiaGe: number;
  tuiJianShunXu: number;
  duanWen: string;
}

export const FAN_JING_FANG_SHI_SHANG_PIN: readonly FanJingFangShiShangPin[] = [
  {
    guChongId: "xiong-li-gu",
    jiaGe: 8,
    tuiJianShunXu: 1,
    duanWen: "熊力加身，是力道修行常用的根基凡蛊。",
  },
  {
    guChongId: "li-qi-gu",
    jiaGe: 16,
    tuiJianShunXu: 2,
    duanWen: "蓄养一身力气，可与其他力道底蛊相配。",
  },
  {
    guChongId: "quan-li-yi-fu-gu",
    jiaGe: 32,
    tuiJianShunXu: 3,
    duanWen: "催人全力出手；更深门道，须自行推演。",
  },
  {
    guChongId: "zi-li-geng-sheng-gu",
    jiaGe: 20,
    tuiJianShunXu: 4,
    duanWen: "用于调养伤势，掌柜也常将它与力道底蛊同备。",
  },
] as const;

export function getFanJingFangShiShangPin(
  guChongId: string,
): FanJingFangShiShangPin | undefined {
  return FAN_JING_FANG_SHI_SHANG_PIN.find(
    (shangPin) => shangPin.guChongId === guChongId,
  );
}

export function jiSuanFangShiHeJi(): number {
  return FAN_JING_FANG_SHI_SHANG_PIN.reduce(
    (heJi, shangPin) => heJi + shangPin.jiaGe,
    0,
  );
}
