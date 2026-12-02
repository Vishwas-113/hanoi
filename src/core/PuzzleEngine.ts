import { Disk } from './Disk';
import { Peg } from './Peg';
import type { DiskCount, PegId } from './types';

export interface PuzzleSnapshot {
  readonly A: readonly Disk[];
  readonly B: readonly Disk[];
  readonly C: readonly Disk[];
}

export interface MoveResult {
  readonly ok: boolean;
  readonly error?: string;
  readonly disk?: Disk;
}

interface HistoryEntry {
  readonly source: PegId;
  readonly destination: PegId;
  readonly diskSize: number;
}

/**
 * Manages the physical Tower of Hanoi puzzle state across Pegs A, B, and C.
 * Enforces all game rules and supports deterministic state restoration.
 */
export class PuzzleEngine {
  private readonly pegs: Record<PegId, Peg>;
  private diskCount: DiskCount;
  private history: HistoryEntry[] = [];

  constructor(diskCount: DiskCount = 3) {
    this.pegs = {
      A: new Peg('A'),
      B: new Peg('B'),
      C: new Peg('C'),
    };
    this.diskCount = diskCount;
    this.initialize(diskCount);
  }

  public initialize(diskCount: DiskCount): void {
    this.diskCount = diskCount;
    this.pegs.A.clear();
    this.pegs.B.clear();
    this.pegs.C.clear();
    this.history = [];

    // Push largest disk first so smallest disk ends up at the top of Peg A
    for (let size = diskCount; size >= 1; size--) {
      this.pegs.A.pushDisk(new Disk(size));
    }
  }

  public getDiskCount(): DiskCount {
    return this.diskCount;
  }

  public getPeg(id: PegId): Peg {
    return this.pegs[id];
  }

  public canMove(sourceId: PegId, destinationId: PegId): MoveResult {
    if (sourceId === destinationId) {
      return { ok: false, error: 'Source and destination pegs must be different.' };
    }
    const sourcePeg = this.pegs[sourceId];
    const destPeg = this.pegs[destinationId];
    const disk = sourcePeg.peekDisk();

    if (!disk) {
      return { ok: false, error: `Peg ${sourceId} is empty.` };
    }
    if (!destPeg.canAccept(disk)) {
      const topDest = destPeg.peekDisk();
      return {
        ok: false,
        error: `Illegal move: Disk ${disk.size} cannot be placed on smaller Disk ${topDest?.size}.`,
      };
    }
    return { ok: true, disk };
  }

  public applyMove(sourceId: PegId, destinationId: PegId): MoveResult {
    const validation = this.canMove(sourceId, destinationId);
    if (!validation.ok) {
      return validation;
    }
    const disk = this.pegs[sourceId].popDisk();
    this.pegs[destinationId].pushDisk(disk);
    this.history.push({
      source: sourceId,
      destination: destinationId,
      diskSize: disk.size,
    });
    return { ok: true, disk };
  }

  public undo(): boolean {
    const last = this.history.pop();
    if (!last) {
      return false;
    }
    const disk = this.pegs[last.destination].popDisk();
    this.pegs[last.source].pushDisk(disk);
    return true;
  }

  public reset(): void {
    this.initialize(this.diskCount);
  }

  public isSolved(): boolean {
    return (
      this.pegs.A.isEmpty() &&
      this.pegs.B.isEmpty() &&
      this.pegs.C.size() === this.diskCount
    );
  }

  public getMoveCount(): number {
    return this.history.length;
  }

  public getSnapshot(): PuzzleSnapshot {
    return {
      A: this.pegs.A.getDisks(),
      B: this.pegs.B.getDisks(),
      C: this.pegs.C.getDisks(),
    };
  }
}
