import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import type { EngineState } from '../core/ExecutionEngine';
import { adaptEngineStateToWarehouse, type WarehousePallet } from '../core/warehouseAdapter';
import type { PegId } from '../core/types';

interface WarehouseBoardProps {
  engineState: EngineState;
  animationDurationSec?: number;
}

const ZONE_IDS: readonly PegId[] = ['A', 'B', 'C'];
const SVG_W = 800;
const SVG_H = 356;
const FLOOR_Y = 276;
const GANTRY_Y = 38;
const RAIL_Y = 58;
const PALLET_H = 24;
const PALLET_GAP = 4;

const ZONE_X: Record<PegId, number> = {
  A: 150,
  B: 400,
  C: 650,
};

function getPalletWidth(size: number, maxPallets: number): number {
  const minW = 86;
  const maxW = 190;
  if (maxPallets <= 1) return minW;
  return minW + ((size - 1) / (maxPallets - 1)) * (maxW - minW);
}

interface PositionedPallet {
  pallet: WarehousePallet;
  zoneId: PegId;
  x: number;
  y: number;
  width: number;
}

export const WarehouseBoard: React.FC<WarehouseBoardProps> = ({
  engineState,
  animationDurationSec = 0.48,
}) => {
  const warehouse = useMemo(() => adaptEngineStateToWarehouse(engineState), [engineState]);
  const { zones, activeTransfer, telemetry } = warehouse;

  const positionedPallets = useMemo<PositionedPallet[]>(() => {
    const list: PositionedPallet[] = [];
    for (const zoneId of ZONE_IDS) {
      zones[zoneId].pallets.forEach((pallet, idxFromBottom) => {
        const width = getPalletWidth(pallet.diskSize, telemetry.totalPallets);
        const x = ZONE_X[zoneId] - width / 2;
        const y = FLOOR_Y - (idxFromBottom + 1) * (PALLET_H + PALLET_GAP);
        list.push({ pallet, zoneId, x, y, width });
      });
    }
    return list;
  }, [zones, telemetry.totalPallets]);

  const trolleyTargetX = activeTransfer ? ZONE_X[activeTransfer.destinationZone] : ZONE_X.A;
  const trolleySourceX = activeTransfer ? ZONE_X[activeTransfer.sourceZone] : trolleyTargetX;

  const transferPath = useMemo(() => {
    if (!activeTransfer) return null;
    const x1 = ZONE_X[activeTransfer.sourceZone];
    const x2 = ZONE_X[activeTransfer.destinationZone];
    return `M ${x1} ${RAIL_Y + 26} L ${x2} ${RAIL_Y + 26}`;
  }, [activeTransfer]);

  return (
    <div className="flex flex-col gap-3.5">
      <div className="w-full overflow-x-auto rounded-lg bg-[#090d16] border border-slate-800 p-2">
        <svg
          viewBox={`0 0 ${SVG_W} ${SVG_H}`}
          className="w-full block h-auto select-none min-w-[540px] max-h-[360px]"
          role="img"
          aria-label="2.5D Enterprise Warehouse Gantry Relocation Simulation"
        >
          <defs>
            <linearGradient id="darkGantryBeam" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#475569" />
              <stop offset="100%" stopColor="#1e293b" />
            </linearGradient>
            <pattern id="darkSafetyStripe" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <rect width="6" height="12" fill="#f59e0b" fillOpacity="0.32" />
              <rect x="6" width="6" height="12" fill="#0f172a" fillOpacity="0.4" />
            </pattern>
            <marker
              id="gantryArrow"
              viewBox="0 0 10 10"
              refX="7"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#10b981" />
            </marker>
          </defs>

          <rect x="10" y="10" width={SVG_W - 20} height={SVG_H - 20} rx="8" fill="#0d1322" stroke="#1e293b" strokeWidth="1.2" />
          <rect x="24" y="20" width="12" height={FLOOR_Y - 12} rx="2" fill="#334155" />
          <rect x={SVG_W - 36} y="20" width="12" height={FLOOR_Y - 12} rx="2" fill="#334155" />

          <rect x="20" y={GANTRY_Y} width={SVG_W - 40} height="16" rx="3" fill="url(#darkGantryBeam)" />
          <rect x="24" y={GANTRY_Y + 3} width={SVG_W - 48} height="3" fill="#64748b" />
          <text
            x="44"
            y={GANTRY_Y - 7}
            className="mono"
            style={{ fontSize: '9.5px', fontWeight: 600, fill: '#94a3b8', letterSpacing: '0.06em' }}
          >
            OVERHEAD GANTRY TRANSFER BRIDGE · LIFO BAY CONSTRAINED
          </text>

          {transferPath && (
            <path
              d={transferPath}
              fill="none"
              stroke="#10b981"
              strokeWidth="2.2"
              strokeDasharray="6 3"
              markerEnd="url(#gantryArrow)"
            />
          )}

          {ZONE_IDS.map((zoneId) => {
            const cx = ZONE_X[zoneId];
            const zone = zones[zoneId];
            const isSource = activeTransfer?.sourceZone === zoneId;
            const isDest = activeTransfer?.destinationZone === zoneId;

            return (
              <g key={zoneId}>
                <polygon
                  points={`${cx - 105},${FLOOR_Y} ${cx + 105},${FLOOR_Y} ${cx + 115},${FLOOR_Y + 14} ${cx - 95},${FLOOR_Y + 14}`}
                  fill="#1e293b"
                  stroke="#334155"
                  strokeWidth="1"
                />

                <rect
                  x={cx - 105}
                  y={104}
                  width={210}
                  height={FLOOR_Y - 104}
                  rx="4"
                  fill={
                    isDest
                      ? 'rgba(16, 185, 129, 0.08)'
                      : isSource
                        ? 'rgba(59, 130, 246, 0.08)'
                        : '#111827'
                  }
                  stroke={isDest ? '#10b981' : isSource ? '#3b82f6' : '#334155'}
                  strokeWidth={isDest || isSource ? 1.8 : 1}
                />

                <rect x={cx - 100} y={FLOOR_Y - 7} width={200} height={7} fill="url(#darkSafetyStripe)" />

                <text
                  x={cx - 93}
                  y={122}
                  style={{
                    fontFamily: 'var(--font-sans)',
                    fontSize: '10.5px',
                    fontWeight: 700,
                    fill: isDest ? '#34d399' : isSource ? '#60a5fa' : '#f8fafc',
                  }}
                >
                  {zone.title.toUpperCase()}
                </text>
                <text
                  x={cx + 93}
                  y={122}
                  textAnchor="end"
                  className="mono"
                  style={{ fontSize: '9.5px', fontWeight: 600, fill: '#94a3b8' }}
                >
                  {zone.pallets.length} PLT
                </text>

                <text
                  x={cx}
                  y={FLOOR_Y + 34}
                  textAnchor="middle"
                  style={{ fontFamily: 'var(--font-sans)', fontSize: '11px', fontWeight: 600, fill: '#94a3b8' }}
                >
                  {zone.role}
                </text>
              </g>
            );
          })}

          <motion.g
            initial={false}
            animate={
              activeTransfer
                ? { x: [trolleySourceX - 28, trolleyTargetX - 28], y: GANTRY_Y - 4 }
                : { x: trolleyTargetX - 28, y: GANTRY_Y - 4 }
            }
            transition={{ duration: activeTransfer ? animationDurationSec * 0.72 : 0.25, ease: 'easeInOut' }}
          >
            <rect x="4" y="0" width="48" height="24" rx="4" fill="#d97706" stroke="#f59e0b" strokeWidth="1.2" />
            <circle cx="14" cy="4" r="3.5" fill="#0f172a" />
            <circle cx="42" cy="4" r="3.5" fill="#0f172a" />
            <line x1="16" y1="24" x2="16" y2="42" stroke="#94a3b8" strokeWidth="1.5" />
            <line x1="40" y1="24" x2="40" y2="42" stroke="#94a3b8" strokeWidth="1.5" />
            <rect x="10" y="42" width="36" height="5" rx="1.5" fill="#cbd5e1" />
          </motion.g>

          {positionedPallets.map(({ pallet, x, y, width }) => {
            const isMoving = activeTransfer?.palletId === pallet.palletId;
            const sourceX = activeTransfer ? ZONE_X[activeTransfer.sourceZone] - width / 2 : x;

            const animateProps = isMoving
              ? { x: [sourceX, sourceX, x, x], y: [y, RAIL_Y + 26, RAIL_Y + 26, y] }
              : { x, y };

            const transitionProps = isMoving
              ? { duration: animationDurationSec, times: [0, 0.28, 0.72, 1], ease: 'easeInOut' as const }
              : { duration: 0.2, ease: 'easeOut' as const };

            return (
              <motion.g key={pallet.palletId} initial={false} animate={animateProps} transition={transitionProps}>
                <polygon
                  points={`0,0 5,-4 ${width + 5},-4 ${width},0`}
                  fill={pallet.color}
                  fillOpacity="0.82"
                  stroke={pallet.borderColor}
                  strokeWidth="0.8"
                />
                <polygon
                  points={`${width},0 ${width + 5},-4 ${width + 5},${PALLET_H - 9} ${width},${PALLET_H - 5}`}
                  fill={pallet.borderColor}
                />
                <rect
                  x={0}
                  y={0}
                  width={width}
                  height={PALLET_H - 5}
                  rx="2"
                  fill={pallet.color}
                  stroke={isMoving ? '#f8fafc' : pallet.borderColor}
                  strokeWidth={isMoving ? 1.8 : 1}
                />
                <rect x={0} y={PALLET_H - 5} width={width} height={5} rx="1" fill="#a16207" />
                <text
                  x={width / 2}
                  y={13}
                  textAnchor="middle"
                  className="mono"
                  style={{ fontSize: '10px', fontWeight: 600, fill: '#FFFFFF' }}
                >
                  {pallet.palletId} · {pallet.weightKg}kg
                </text>
              </motion.g>
            );
          })}
        </svg>
      </div>

      {/* Warehouse Telemetry */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 pt-2 border-t border-slate-800 text-xs">
        <div>
          <div className="text-slate-500 text-[11px]">Total Pallets</div>
          <div className="mono font-semibold text-slate-100">{telemetry.totalPallets}</div>
        </div>
        <div>
          <div className="text-slate-500 text-[11px]">Completed</div>
          <div className="mono font-semibold text-slate-100">
            {telemetry.completedTransfers} / {telemetry.minimumTransfers}
          </div>
        </div>
        <div>
          <div className="text-slate-500 text-[11px]">Remaining</div>
          <div className="mono font-semibold text-slate-100">{telemetry.remainingTransfers}</div>
        </div>
        <div>
          <div className="text-slate-500 text-[11px]">Active Pallet</div>
          <div className="mono font-semibold text-emerald-400">
            {telemetry.currentPalletId
              ? `${telemetry.currentPalletId} (${telemetry.sourceZone}→${telemetry.destinationZone})`
              : 'Idle'}
          </div>
        </div>
        <div>
          <div className="text-slate-500 text-[11px]">Zone B Buffer</div>
          <div className="mono font-semibold text-slate-100">{telemetry.bufferOccupancy} pallets</div>
        </div>
        <div>
          <div className="text-slate-500 text-[11px]">Progress</div>
          <div className="mono font-semibold text-blue-400">{telemetry.progressPct}%</div>
        </div>
      </div>
    </div>
  );
};
