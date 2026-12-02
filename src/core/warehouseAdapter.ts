import type { Disk } from './Disk';
import type { EngineState } from './ExecutionEngine';
import type { PegId } from './types';

export interface WarehousePallet {
  readonly palletId: string;
  readonly diskSize: number;
  readonly dimensions: string;
  readonly loadCategory: string;
  readonly weightKg: number;
  readonly color: string;
  readonly borderColor: string;
}

export interface WarehouseZone {
  readonly zoneId: PegId;
  readonly title: string;
  readonly role: string;
  readonly pallets: readonly WarehousePallet[];
}

export interface ForkliftTransfer {
  readonly palletId: string;
  readonly diskSize: number;
  readonly sourceZone: PegId;
  readonly destinationZone: PegId;
}

export interface WarehouseTelemetry {
  readonly totalPallets: number;
  readonly completedTransfers: number;
  readonly remainingTransfers: number;
  readonly minimumTransfers: number;
  readonly currentPalletId: string | null;
  readonly sourceZone: PegId | null;
  readonly destinationZone: PegId | null;
  readonly bufferOccupancy: number;
  readonly progressPct: number;
}

export interface WarehouseState {
  readonly zones: Record<PegId, WarehouseZone>;
  readonly activeTransfer: ForkliftTransfer | null;
  readonly telemetry: WarehouseTelemetry;
}

const PALLET_SPECS: Record<
  number,
  { dimensions: string; loadCategory: string; weightKg: number }
> = {
  1: { dimensions: '80×80 cm', loadCategory: 'Precision Optics', weightKg: 120 },
  2: { dimensions: '90×85 cm', loadCategory: 'Control Electronics', weightKg: 210 },
  3: { dimensions: '100×90 cm', loadCategory: 'Medical Instruments', weightKg: 320 },
  4: { dimensions: '110×95 cm', loadCategory: 'Modular Assemblies', weightKg: 450 },
  5: { dimensions: '120×100 cm', loadCategory: 'Industrial Hardware', weightKg: 600 },
  6: { dimensions: '130×110 cm', loadCategory: 'Turbine Components', weightKg: 780 },
  7: { dimensions: '140×120 cm', loadCategory: 'Base Structural Freight', weightKg: 960 },
};

const ZONE_META: Record<PegId, { title: string; role: string }> = {
  A: { title: 'Zone A', role: 'Source Warehouse' },
  B: { title: 'Zone B', role: 'Temporary Buffer' },
  C: { title: 'Zone C', role: 'Destination Warehouse' },
};

export function diskToPallet(disk: Disk): WarehousePallet {
  const spec = PALLET_SPECS[disk.size] ?? {
    dimensions: `${70 + disk.size * 10}×90 cm`,
    loadCategory: 'Standard Freight',
    weightKg: disk.size * 120,
  };
  return {
    palletId: `PLT-0${disk.size}`,
    diskSize: disk.size,
    dimensions: spec.dimensions,
    loadCategory: spec.loadCategory,
    weightKg: spec.weightKg,
    color: disk.color,
    borderColor: disk.borderColor,
  };
}

/**
 * Presentation adapter that translates ExecutionEngine state into
 * the Enterprise Warehouse Relocation Simulator view-model.
 * Never generates independent moves; strictly reflects EngineState.
 */
export function adaptEngineStateToWarehouse(engineState: EngineState): WarehouseState {
  const zones: Record<PegId, WarehouseZone> = {
    A: {
      zoneId: 'A',
      title: ZONE_META.A.title,
      role: ZONE_META.A.role,
      pallets: engineState.pegs.A.map(diskToPallet),
    },
    B: {
      zoneId: 'B',
      title: ZONE_META.B.title,
      role: ZONE_META.B.role,
      pallets: engineState.pegs.B.map(diskToPallet),
    },
    C: {
      zoneId: 'C',
      title: ZONE_META.C.title,
      role: ZONE_META.C.role,
      pallets: engineState.pegs.C.map(diskToPallet),
    },
  };

  const move = engineState.currentEvent?.move;
  const activeTransfer: ForkliftTransfer | null = move
    ? {
        palletId: `PLT-0${move.diskSize}`,
        diskSize: move.diskSize,
        sourceZone: move.sourcePeg,
        destinationZone: move.destinationPeg,
      }
    : null;

  const progressPct =
    engineState.totalMoves > 0
      ? Math.round((engineState.completedMoves / engineState.totalMoves) * 100)
      : 0;

  return {
    zones,
    activeTransfer,
    telemetry: {
      totalPallets: engineState.diskCount,
      completedTransfers: engineState.completedMoves,
      remainingTransfers: engineState.totalMoves - engineState.completedMoves,
      minimumTransfers: engineState.totalMoves,
      currentPalletId: activeTransfer?.palletId ?? null,
      sourceZone: activeTransfer?.sourceZone ?? null,
      destinationZone: activeTransfer?.destinationZone ?? null,
      bufferOccupancy: zones.B.pallets.length,
      progressPct,
    },
  };
}
