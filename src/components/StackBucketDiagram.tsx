import React from 'react';
import { motion } from 'framer-motion';
import type { ExecutionFrameSnapshot, StackOperation } from '../core/types';

interface StackBucketDiagramProps {
  frames: readonly ExecutionFrameSnapshot[]; // bottom-to-top order
  operation: StackOperation;
  lastPoppedFrame?: ExecutionFrameSnapshot | null;
  accentColor?: string;
  label?: string;
}

const SVG_W = 360;
const SVG_H = 268;
const BUCKET_X = 122;
const BUCKET_W = 116;
const BUCKET_TOP_Y = 76;
const BUCKET_BOT_Y = 244;
const SLOT_H = 26;
const SLOT_GAP = 5;

export const StackBucketDiagram: React.FC<StackBucketDiagramProps> = ({
  frames,
  operation,
  lastPoppedFrame = null,
  accentColor = '#10b981',
  label = 'Stack',
}) => {
  const maxVisible = 5;
  const visibleFrames = frames.slice(-maxVisible);
  const topIndex = visibleFrames.length - 1;

  const getSlotY = (idxFromBottom: number) =>
    BUCKET_BOT_Y - 8 - (idxFromBottom + 1) * SLOT_H - idxFromBottom * SLOT_GAP;

  const topFrameY = topIndex >= 0 ? getSlotY(topIndex) : BUCKET_BOT_Y - 22;
  const topFrame = visibleFrames[topIndex];

  const isPush = operation === 'PUSH' && topFrame;
  const isPop = operation === 'POP';

  const formatFrameLabel = (f: ExecutionFrameSnapshot) =>
    `H(${f.n}, ${f.source}→${f.destination})`;

  return (
    <div className="flex flex-col items-center">
      <svg
        viewBox={`0 0 ${SVG_W} ${SVG_H}`}
        className="w-full max-w-[360px] h-auto select-none"
        role="img"
        aria-label={`${label} LIFO diagram`}
      >
        <defs>
          <marker
            id="stackArrowHead"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#e2e8f0" />
          </marker>
          <marker
            id="stackGreenArrow"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill={accentColor} />
          </marker>
        </defs>

        {/* Push Operation: Dashed incoming box + curved arrow into top */}
        {isPush && (
          <g>
            <rect
              x="12"
              y="14"
              width="92"
              height="26"
              rx="4"
              fill="rgba(16, 185, 129, 0.08)"
              stroke={accentColor}
              strokeWidth="1.5"
              strokeDasharray="4 3"
            />
            <text
              x="58"
              y="31"
              textAnchor="middle"
              className="mono"
              style={{ fontSize: '10.5px', fontWeight: 600, fill: accentColor }}
            >
              {formatFrameLabel(topFrame)}
            </text>
            <text
              x="148"
              y="18"
              textAnchor="middle"
              style={{ fontSize: '11px', fontWeight: 600, fill: '#f8fafc' }}
            >
              Push
            </text>
            <path
              d={`M 104 27 L 172 27 Q 180 27 180 35 L 180 ${Math.max(46, topFrameY - 4)}`}
              fill="none"
              stroke={accentColor}
              strokeWidth="1.6"
              markerEnd="url(#stackGreenArrow)"
            />
          </g>
        )}

        {/* Pop Operation: Curved arrow out of bucket + solid popped box */}
        {isPop && (
          <g>
            {/* Dashed ghost inside bucket where element was */}
            <rect
              x={BUCKET_X + 10}
              y={getSlotY(Math.min(maxVisible - 1, visibleFrames.length))}
              width={BUCKET_W - 20}
              height={SLOT_H}
              rx="4"
              fill="none"
              stroke="#64748b"
              strokeWidth="1.4"
              strokeDasharray="4 3"
            />
            <text
              x="212"
              y="18"
              textAnchor="middle"
              style={{ fontSize: '11px', fontWeight: 600, fill: '#f8fafc' }}
            >
              Pop
            </text>
            <path
              d={`M 180 ${getSlotY(Math.min(maxVisible - 1, visibleFrames.length))} L 180 35 Q 180 27 188 27 L 252 27`}
              fill="none"
              stroke="#a78bfa"
              strokeWidth="1.6"
              markerEnd="url(#stackArrowHead)"
            />
            <rect
              x="256"
              y="14"
              width="92"
              height="26"
              rx="4"
              fill="#7c3aed"
              stroke="#a78bfa"
              strokeWidth="1.2"
            />
            <text
              x="302"
              y="31"
              textAnchor="middle"
              className="mono"
              style={{ fontSize: '10.5px', fontWeight: 600, fill: '#ffffff' }}
            >
              {lastPoppedFrame ? formatFrameLabel(lastPoppedFrame) : 'POPPED'}
            </text>
          </g>
        )}

        {/* Open-Top U-Shaped Stack Bucket */}
        <path
          d={`M ${BUCKET_X + 4} ${BUCKET_TOP_Y} L ${BUCKET_X} ${BUCKET_TOP_Y} L ${BUCKET_X} ${BUCKET_BOT_Y} L ${BUCKET_X + BUCKET_W} ${BUCKET_BOT_Y} L ${BUCKET_X + BUCKET_W} ${BUCKET_TOP_Y} L ${BUCKET_X + BUCKET_W - 4} ${BUCKET_TOP_Y}`}
          fill="none"
          stroke="#64748b"
          strokeWidth="1.8"
          strokeLinecap="round"
        />

        {/* Stack Elements */}
        {visibleFrames.length === 0 ? (
          <text
            x={BUCKET_X + BUCKET_W / 2}
            y={(BUCKET_TOP_Y + BUCKET_BOT_Y) / 2}
            textAnchor="middle"
            className="mono"
            style={{ fontSize: '11px', fill: '#64748b' }}
          >
            EMPTY
          </text>
        ) : (
          visibleFrames.map((frame, idx) => {
            const y = getSlotY(idx);
            const isTop = idx === topIndex;
            return (
              <motion.g
                key={frame.frameId}
                initial={{ opacity: 0, y: -12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
              >
                <rect
                  x={BUCKET_X + 10}
                  y={y}
                  width={BUCKET_W - 20}
                  height={SLOT_H}
                  rx="4"
                  fill={isTop ? accentColor : '#047857'}
                  stroke={isTop ? '#a7f3d0' : '#065f46'}
                  strokeWidth={isTop ? 1.5 : 1}
                />
                <text
                  x={BUCKET_X + BUCKET_W / 2}
                  y={y + 17}
                  textAnchor="middle"
                  className="mono"
                  style={{ fontSize: '10.5px', fontWeight: 600, fill: '#ffffff' }}
                >
                  {formatFrameLabel(frame)}
                </text>
              </motion.g>
            );
          })
        )}

        {/* Top -> Pointer Arrow */}
        {visibleFrames.length > 0 && (
          <g>
            <text
              x="44"
              y={topFrameY + 17}
              textAnchor="end"
              style={{ fontSize: '12px', fontWeight: 600, fill: '#f8fafc' }}
            >
              Top
            </text>
            <line
              x1="50"
              y1={topFrameY + 13}
              x2={BUCKET_X + 6}
              y2={topFrameY + 13}
              stroke="#e2e8f0"
              strokeWidth="1.6"
              markerEnd="url(#stackArrowHead)"
            />
          </g>
        )}

        {/* Bottom Caption */}
        <text
          x={BUCKET_X + BUCKET_W / 2}
          y={SVG_H - 4}
          textAnchor="middle"
          style={{ fontSize: '12.5px', fontWeight: 600, fill: '#cbd5e1' }}
        >
          {label} ({frames.length})
        </text>
      </svg>
    </div>
  );
};
