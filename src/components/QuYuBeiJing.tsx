"use client";

/**
 * 五域地域底纹
 * 在珍珠白底色上铺一层极淡的地貌意象：南疆绿意、西漠黄沙、东海潮光、北原苍草、中洲青石。
 * 仅作氛围层，不承载任何交互，也不覆盖卡片底色。
 */
const BEI_JING: Record<string, string> = {
  南疆:
    "radial-gradient(120% 60% at 50% 0%, rgba(50, 205, 50, 0.16), transparent 70%), radial-gradient(100% 50% at 50% 100%, rgba(0, 255, 127, 0.10), transparent 75%), repeating-linear-gradient(115deg, rgba(50, 205, 50, 0.05) 0 2px, transparent 2px 26px)",
  西漠:
    "radial-gradient(120% 60% at 50% 0%, rgba(212, 160, 23, 0.18), transparent 70%), radial-gradient(100% 55% at 50% 100%, rgba(255, 140, 0, 0.10), transparent 75%), repeating-linear-gradient(100deg, rgba(212, 160, 23, 0.05) 0 3px, transparent 3px 30px)",
  东海:
    "radial-gradient(120% 60% at 50% 0%, rgba(30, 136, 229, 0.14), transparent 70%), radial-gradient(100% 55% at 50% 100%, rgba(0, 206, 209, 0.10), transparent 75%), repeating-linear-gradient(95deg, rgba(30, 136, 229, 0.04) 0 2px, transparent 2px 24px)",
  北原:
    "radial-gradient(120% 60% at 50% 0%, rgba(139, 115, 85, 0.16), transparent 70%), repeating-linear-gradient(110deg, rgba(139, 0, 0, 0.04) 0 2px, transparent 2px 28px)",
  中洲:
    "radial-gradient(120% 60% at 50% 0%, rgba(197, 160, 89, 0.14), transparent 70%), radial-gradient(100% 55% at 50% 100%, rgba(43, 74, 63, 0.08), transparent 75%)",
};

export default function QuYuBeiJing({ mingCheng }: { mingCheng: string }) {
  const beiJing = BEI_JING[mingCheng];
  if (!beiJing) return null;
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0"
      style={{ backgroundImage: beiJing }}
    />
  );
}
