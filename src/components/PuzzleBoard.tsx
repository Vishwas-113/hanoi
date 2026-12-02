import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import type { PuzzleSnapshot } from '../core/PuzzleEngine';
import { PEG_ROLES } from '../core/Peg';
import type { DiskCount, ExecutionEvent, Move, PegId } from '../core/types';
import { Disk } from '../core/Disk';

interface PuzzleBoardProps {
  pegs: PuzzleSnapshot;
  diskCount: DiskCount;
  activeMove?: Move;
  currentEvent?: ExecutionEvent | null;
  animationDurationSec?: number;
  interactive?: boolean;
  selectedPeg?: PegId | null;
  invalidPeg?: PegId | null;
  onPegClick?: (pegId: PegId) => void;
  onDiskDrop?: (sourcePeg: PegId, destPeg: PegId) => void;
  compact?: boolean;
}

const PEG_IDS: readonly PegId[] = ['A', 'B', 'C'];
const BOARD_WIDTH = 740;
const BOARD_HEIGHT = 296;
const BASE_Y = 246;
const PEG_TOP_Y = 64;
const LIFT_Y = 24;
const DISK_HEIGHT = 23;
const DISK_GAP = 2;

const PEG_X: Record<PegId, number> = {
  A: 140,
  B: 370,
  C: 600,
};

function getDiskWidth(size: number, maxDisks: number): number {
  const minWidth = 56;
  const maxWidth = 184;
  if (maxDisks <= 1) return minWidth;
  return minWidth + ((size - 1) / (maxDisks - 1)) * (maxWidth - minWidth);
}

interface PositionedDisk {
  disk: Disk;
  pegId: PegId;
  x: number;
  y: number;
  width: number;
  isTop: boolean;
}

export const PuzzleBoard: React.FC<PuzzleBoardProps> = ({
  pegs,
  diskCount,
  activeMove,
  animationDurationSec = 0.42,
  interactive = false,
  selectedPeg = null,
  invalidPeg = null,
  onPegClick,
  compact = false,
}) => {
  const positionedDisks = useMemo<PositionedDisk[]>(() => {
    const list: PositionedDisk[] = [];
    for (const pegId of PEG_IDS) {
      const stackDisks = pegs[pegId];
      stackDisks.forEach((disk, indexFromBottom) => {
        const width = getDiskWidth(disk.size, diskCount);
        const x = PEG_X[pegId] - width / 2;
        const y = BASE_Y - (indexFromBottom + 1) * (DISK_HEIGHT + DISK_GAP);
        const isTop = indexFromBottom === stackDisks.length - 1;
        list.push({ disk, pegId, x, y, width, isTop });
      });
    }
    return list;
  }, [pegs, diskCount]);

  const transferArc = useMemo(() => {
    if (!activeMove) return null;
    const x1 = PEG_X[activeMove.sourcePeg];
    const x2 = PEG_X[activeMove.destinationPeg];
    const midX = (x1 + x2) / 2;
    return `M ${x1} ${LIFT_Y + 18} Q ${midX} 4 ${x2} ${LIFT_Y + 18}`;
  }, [activeMove]);

  return (
    <div className="w-full overflow-x-auto rounded-lg bg-[#090d16] border border-slate-800 p-2">
      <svg
        viewBox={`0 0 ${BOARD_WIDTH} ${BOARD_HEIGHT}`}
        className="w-full block h-auto select-none"
        style={{
          minWidth: compact ? '320px' : '480px',
          maxHeight: compact ? '220px' : '320px',
        }}
        role="img"
        aria-label="Tower of Hanoi puzzle board"
      >
        <defs>
          <linearGradient id="darkPegGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#334155" />
            <stop offset="45%" stopColor="#64748b" />
            <stop offset="100%" stopColor="#1e293b" />
          </linearGradient>
          <linearGradient id="darkBaseGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#334155" />
            <stop offset="100%" stopColor="#1e293b" />
          </linearGradient>
          <marker
            id="hanoiTransferArrow"
            viewBox="0 0 10 10"
            refX="7"
            refY="5"
            markerWidth="5.5"
            markerHeight="5.5"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#10b981" />
          </marker>
        </defs>

        {transferArc && (
          <path
            d={transferArc}
            fill="none"
            stroke="#10b981"
            strokeWidth="1.75"
            strokeDasharray="4 3"
            markerEnd="url(#hanoiTransferArrow)"
          />
        )}

        {/* Base Plinth */}
        <rect x="32" y={BASE_Y} width={BOARD_WIDTH - 64} height="15" rx="4" fill="url(#darkBaseGrad)" stroke="#475569" strokeWidth="0.75" />

        {PEG_IDS.map((pegId) => {
          const cx = PEG_X[pegId];
          const isSelected = selectedPeg === pegId;
          const isInvalid = invalidPeg === pegId;
          const isMoveSource = activeMove?.sourcePeg === pegId;
          const isMoveDest = activeMove?.destinationPeg === pegId;

          return (
            <g
              key={pegId}
              style={{ cursor: interactive ? 'pointer' : 'default' }}
              onClick={() => interactive && onPegClick?.(pegId)}
            >
              <rect
                x={cx - 98}
                y={22}
                width={196}
                height={BASE_Y - 16}
                rx="8"
                fill={
                  isInvalid
                    ? 'rgba(239, 68, 68, 0.08)'
                    : isSelected
                      ? 'rgba(59, 130, 246, 0.1)'
                      : isMoveDest
                        ? 'rgba(16, 185, 129, 0.08)'
                        : isMoveSource
                          ? 'rgba(59, 130, 246, 0.06)'
                          : 'transparent'
                }
                stroke={
                  isInvalid
                    ? '#ef4444'
                    : isSelected
                      ? '#3b82f6'
                      : isMoveDest
                        ? 'rgba(16, 185, 129, 0.45)'
                        : 'transparent'
                }
                strokeWidth="1.25"
              />

              <rect x={cx - 14} y={BASE_Y - 4} width="28" height="5" rx="2" fill="#475569" />
              <rect
                x={cx - 6}
                y={PEG_TOP_Y}
                width="12"
                height={BASE_Y - PEG_TOP_Y}
                rx="6"
                fill="url(#darkPegGrad)"
                stroke={isMoveDest ? '#10b981' : isMoveSource ? '#3b82f6' : '#475569'}
                strokeWidth={isMoveDest || isMoveSource ? 1.4 : 0.75}
              />

              <text
                x={cx}
                y={BASE_Y + 34}
                textAnchor="middle"
                style={{
                  fontFamily: 'var(--font-sans)',
                  fontSize: '11.5px',
                  fontWeight: 600,
                  fill: isMoveDest ? '#34d399' : isMoveSource ? '#60a5fa' : '#94a3b8',
                  letterSpacing: '0.04em',
                }}
              >
                {pegId} — {PEG_ROLES[pegId]}
              </text>
            </g>
          );
        })}

        {positionedDisks.map(({ disk, pegId, x, y, width, isTop }) => {
          const isBeingMoved = activeMove?.diskId === disk.id;
          const isSelectedTop = interactive && selectedPeg === pegId && isTop;
          const sourceX = activeMove ? PEG_X[activeMove.sourcePeg] - width / 2 : x;

          const animateProps =
            isBeingMoved && activeMove
              ? { x: [sourceX, sourceX, x, x], y: [y, LIFT_Y, LIFT_Y, y] }
              : { x, y: isSelectedTop ? y - 10 : y };

          const transitionProps =
            isBeingMoved && activeMove
              ? { duration: animationDurationSec, times: [0, 0.28, 0.72, 1], ease: 'easeInOut' as const }
              : { duration: 0.22, ease: [0.22, 1, 0.36, 1] as const };

          return (
            <motion.g key={disk.id} initial={false} animate={animateProps} transition={transitionProps}>
              <rect
                x={0}
                y={0}
                width={width}
                height={DISK_HEIGHT}
                rx="7"
                fill={disk.color}
                stroke={isSelectedTop || isBeingMoved ? '#f8fafc' : disk.borderColor}
                strokeWidth={isSelectedTop || isBeingMoved ? 2 : 1.1}
              />
              <rect x={6} y={2.5} width={Math.max(0, width - 12)} height={3} rx="1.5" fill="rgba(255, 255, 255, 0.28)" />
              <text
                x={width / 2}
                y={DISK_HEIGHT / 2 + 4.2}
                textAnchor="middle"
                className="mono"
                style={{ fontSize: '11.5px', fontWeight: 700, fill: '#FFFFFF', pointerEvents: 'none' }}
              >
                {disk.size}
              </text>
            </motion.g>
          );
        })}
      </svg>
    </div>
  );
};
