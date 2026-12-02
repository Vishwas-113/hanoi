import React, { useMemo } from 'react';
import type { RecursionTreeNode } from '../core/types';

interface RecursionTreeProps {
  root: RecursionTreeNode;
  activeNodeId: string | null;
  completedNodeIds: ReadonlySet<string>;
  visitedNodeIds: ReadonlySet<string>;
}

interface PositionedNode {
  node: RecursionTreeNode;
  x: number;
  y: number;
  parentX?: number;
  parentY?: number;
}

export const RecursionTree: React.FC<RecursionTreeProps> = ({
  root,
  activeNodeId,
  completedNodeIds,
  visitedNodeIds,
}) => {
  const { nodes, width, height } = useMemo(() => {
    const leafSpacing = 82;
    const levelHeight = 62;
    let leafCounter = 0;
    const positioned: PositionedNode[] = [];
    const coordMap = new Map<string, { x: number; y: number }>();

    const computeCoords = (node: RecursionTreeNode): { x: number; y: number } => {
      const y = 34 + (node.depth - 1) * levelHeight;
      let x: number;
      if (node.children.length === 0) {
        x = 50 + leafCounter * leafSpacing;
        leafCounter += 1;
      } else {
        const childCoords = node.children.map(computeCoords);
        x = (childCoords[0]!.x + childCoords[childCoords.length - 1]!.x) / 2;
      }
      coordMap.set(node.id, { x, y });
      return { x, y };
    };

    computeCoords(root);

    const collect = (node: RecursionTreeNode) => {
      const self = coordMap.get(node.id)!;
      const parent = node.parentId ? coordMap.get(node.parentId) : undefined;
      positioned.push({
        node,
        x: self.x,
        y: self.y,
        parentX: parent?.x,
        parentY: parent?.y,
      });
      node.children.forEach(collect);
    };

    collect(root);

    const maxX = Math.max(460, leafCounter * leafSpacing + 36);
    const maxY = Math.max(190, root.n * levelHeight + 28);

    return { nodes: positioned, width: maxX, height: maxY };
  }, [root]);

  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex justify-between items-center text-xs text-slate-400">
        <span>Dynamic tree (n = {root.n})</span>
        <div className="flex gap-3 text-[11px]">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-blue-500" />
            Active
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            Completed
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-slate-600" />
            Pending
          </span>
        </div>
      </div>

      <div className="overflow-auto max-h-[380px] border border-slate-800 rounded-lg bg-[#090d16] p-2">
        <svg
          width={width}
          height={height}
          viewBox={`0 0 ${width} ${height}`}
          className="block mx-auto"
        >
          {nodes.map(({ node, x, y, parentX, parentY }) => {
            if (parentX === undefined || parentY === undefined) return null;
            const isActive = activeNodeId === node.id;
            const isCompleted = completedNodeIds.has(node.id);
            const isVisited = visitedNodeIds.has(node.id);
            return (
              <line
                key={`edge-${node.id}`}
                x1={parentX}
                y1={parentY + 15}
                x2={x}
                y2={y - 15}
                stroke={
                  isActive
                    ? '#3b82f6'
                    : isCompleted
                      ? '#10b981'
                      : isVisited
                        ? '#60a5fa'
                        : '#334155'
                }
                strokeWidth={isActive ? 2 : 1.25}
              />
            );
          })}

          {nodes.map(({ node, x, y }) => {
            const isActive = activeNodeId === node.id;
            const isCompleted = completedNodeIds.has(node.id);
            const isVisited = visitedNodeIds.has(node.id);

            let fill = '#111827';
            let stroke = '#334155';
            let textColor = '#94a3b8';

            if (isActive) {
              fill = '#2563eb';
              stroke = '#60a5fa';
              textColor = '#ffffff';
            } else if (isCompleted) {
              fill = 'rgba(16, 185, 129, 0.14)';
              stroke = '#10b981';
              textColor = '#6ee7b7';
            } else if (isVisited) {
              fill = 'rgba(59, 130, 246, 0.14)';
              stroke = '#3b82f6';
              textColor = '#93c5fd';
            }

            return (
              <g key={node.id}>
                <rect
                  x={x - 35}
                  y={y - 14}
                  width={70}
                  height={28}
                  rx={6}
                  fill={fill}
                  stroke={stroke}
                  strokeWidth={isActive ? 1.8 : 1.15}
                />
                <text
                  x={x}
                  y={y - 1}
                  textAnchor="middle"
                  className="mono"
                  style={{ fontSize: '9.5px', fontWeight: 600, fill: textColor }}
                >
                  H({node.n},{node.source}→{node.destination})
                </text>
                <text
                  x={x}
                  y={y + 9.5}
                  textAnchor="middle"
                  className="mono"
                  style={{
                    fontSize: '8px',
                    fill: isActive ? 'rgba(255,255,255,0.85)' : '#64748b',
                  }}
                >
                  d={node.depth}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
};
