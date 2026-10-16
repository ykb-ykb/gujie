"use client";

import { motion } from "framer-motion";
import type { GuChong, HeLianLuXian } from "@/types";

/**
 * 合炼树组件
 * 以当前蛊虫为起点，渲染树形结构的合炼路线图
 * 纯 CSS/SVG 绘制树形连接线，竖向布局，从上到下展开
 */

interface HeLianTreeProps {
  guChongId: string;
  guChongList: GuChong[];
}

// ========== 工具函数 ==========

/** 通过 ID 或名称查找蛊虫 */
function findGuChong(identifier: string, list: GuChong[]): GuChong | undefined {
  return list.find((g) => g.id === identifier || g.mingCheng === identifier);
}

/** 统计除当前蛊虫外的材料及其数量 */
function getAdditionalMaterials(
  yuanGuChong: string[],
  currentMingCheng: string
): { mingCheng: string; count: number }[] {
  const others = yuanGuChong.filter((n) => n !== currentMingCheng);
  const counts: Record<string, number> = {};
  others.forEach((n) => {
    counts[n] = (counts[n] || 0) + 1;
  });
  return Object.entries(counts).map(([mingCheng, count]) => ({
    mingCheng,
    count,
  }));
}

/** 风险等级对应颜色 */
function getFengXianColor(level: "低" | "中" | "高"): string {
  switch (level) {
    case "低":
      return "var(--xian-primary)";
    case "中":
      return "var(--xian-gold)";
    case "高":
      return "var(--xian-danger)";
  }
}

// ========== 树节点组件 ==========

interface TreeNodeProps {
  guChong: GuChong;
  guChongList: GuChong[];
  isRoot?: boolean;
  depth: number;
}

function TreeNode({ guChong, guChongList, isRoot = false, depth }: TreeNodeProps) {
  const heLianLuXianList = guChong.heLianLuXian || [];
  const hasChildren = heLianLuXianList.length > 0;

  return (
    <div className="relative">
      {/* 当前蛊虫节点卡片 */}
      <motion.div
        initial={{ opacity: 0, x: -12 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.35, delay: depth * 0.1 }}
      >
        <div
          className={`
            clip-card bg-[var(--xian-paper)] px-3 py-2 inline-block
            border
            ${isRoot ? "border-[var(--xian-primary)] glow-green" : "border-[var(--xian-line)]"}
          `}
        >
          <div className="flex items-center gap-1.5">
            <span
              className={`font-mono text-xs ${
                isRoot ? "text-[var(--xian-primary)] font-bold" : "text-[var(--xian-primary)]"
              }`}
            >
              {guChong.mingCheng}
            </span>
            <span className="font-mono text-[10px] text-[var(--xian-muted)]">
              （{guChong.zhuanShu}转）
            </span>
          </div>
        </div>
      </motion.div>

      {/* 子分支：合炼路线 */}
      {hasChildren && (
        <div className="relative ml-5 mt-2 pl-5 border-l border-[var(--xian-line)]">
          {heLianLuXianList.map((luXian, index) => {
            const target = findGuChong(luXian.muBiaoGuChong, guChongList);
            const materials = getAdditionalMaterials(
              luXian.yuanGuChong,
              guChong.mingCheng
            );
            const fengXianColor = getFengXianColor(luXian.fengXianDengJi);
            const isLastChild = index === heLianLuXianList.length - 1;

            return (
              <motion.div
                key={`${luXian.muBiaoGuChong}-${index}`}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{
                  duration: 0.35,
                  delay: (depth + 1) * 0.1 + index * 0.08,
                }}
                className="relative pb-3 last:pb-0"
              >
                {/* 横向连接线（从左侧竖线延伸到节点） */}
                <div
                  className="absolute -left-[1px] top-4 w-5 h-px bg-[var(--xian-line)]"
                />

                {/* 最后一个节点：缩短左侧竖线 */}
                {isLastChild && (
                  <div
                    className="absolute -left-[1px] top-4 w-px bg-[var(--xian-base)]"
                    style={{ bottom: 0 }}
                  />
                )}

                {/* 材料 + 箭头 + 标签行 */}
                <div className="flex items-center gap-1.5 flex-wrap mb-1.5">
                  {/* 额外材料 */}
                  {materials.length > 0 && (
                    <>
                      <span className="font-mono text-[10px] text-[var(--xian-muted)]">
                        +
                      </span>
                      {materials.map((m, i) => (
                        <span
                          key={i}
                          className="font-mono text-[10px] text-[var(--xian-primary)]/70"
                        >
                          {m.mingCheng}
                          {m.count > 1 ? ` ×${m.count}` : ""}
                          {i < materials.length - 1 ? (
                            <span className="text-[var(--xian-muted)]"> +</span>
                          ) : null}
                        </span>
                      ))}
                      <span className="font-mono text-[10px] text-[var(--xian-muted)]">
                        →
                      </span>
                    </>
                  )}
                  {materials.length === 0 && (
                    <span className="font-mono text-[10px] text-[var(--xian-muted)]">
                      →
                    </span>
                  )}

                  {/* 合炼类型标签 */}
                  <span
                    className="px-1.5 py-px border font-mono text-[9px] tracking-wide"
                    style={{
                      borderColor: "var(--xian-line)",
                      color: "var(--xian-muted)",
                      backgroundColor:
                        "color-mix(in srgb, var(--xian-primary) 15%, transparent)",
                    }}
                  >
                    {luXian.heLianLeiXing}
                  </span>

                  {/* 风险等级标签 */}
                  <span
                    className="px-1.5 py-px border font-mono text-[9px] tracking-wide"
                    style={{
                      borderColor: fengXianColor,
                      color: fengXianColor,
                      backgroundColor: `${fengXianColor}15`,
                    }}
                  >
                    风险·{luXian.fengXianDengJi}
                  </span>
                </div>

                {/* 目标蛊虫节点（递归） */}
                {target ? (
                  <TreeNode
                    guChong={target}
                    guChongList={guChongList}
                    depth={depth + 1}
                  />
                ) : (
                  <div className="clip-card bg-[var(--xian-paper)] border border-[var(--xian-line)] px-3 py-2 inline-block">
                    <span className="font-mono text-xs text-[var(--xian-muted)]">
                      {luXian.muBiaoGuChong}（未知）
                    </span>
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ========== 主组件 ==========

export default function HeLianTree({ guChongId, guChongList }: HeLianTreeProps) {
  const currentGu = findGuChong(guChongId, guChongList);

  // 蛊虫不存在
  if (!currentGu) {
    return (
      <div className="text-center py-8">
        <span className="font-mono text-sm text-[var(--xian-muted)]">
          暂无已知合炼路线
        </span>
      </div>
    );
  }

  const hasRoutes =
    currentGu.heLianLuXian && currentGu.heLianLuXian.length > 0;

  // 没有合炼路线
  if (!hasRoutes) {
    return (
      <div className="text-center py-8">
        <span className="font-mono text-sm text-[var(--xian-muted)]">
          暂无已知合炼路线
        </span>
      </div>
    );
  }

  return (
    <div className="py-2 overflow-x-auto">
      <TreeNode
        guChong={currentGu}
        guChongList={guChongList}
        isRoot={true}
        depth={0}
      />
    </div>
  );
}
