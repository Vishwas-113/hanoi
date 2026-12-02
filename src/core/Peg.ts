import { Disk } from './Disk';
import { Stack } from './Stack';
import type { PegId } from './types';

export const PEG_ROLES: Record<PegId, string> = {
  A: 'SOURCE',
  B: 'AUXILIARY',
  C: 'DESTINATION',
};

/**
 * Represents a peg owning a Stack<Disk> and enforcing the Tower of Hanoi invariant:
 * a larger disk must never be placed on top of a smaller disk.
 */
export class Peg {
  public readonly id: PegId;
  public readonly role: string;
  private readonly stack: Stack<Disk>;

  constructor(id: PegId) {
    this.id = id;
    this.role = PEG_ROLES[id];
    this.stack = new Stack<Disk>();
  }

  public canAccept(disk: Disk): boolean {
    const topDisk = this.stack.peek();
    if (!topDisk) {
      return true;
    }
    return disk.size < topDisk.size;
  }

  public pushDisk(disk: Disk): void {
    if (!this.canAccept(disk)) {
      const top = this.stack.peek();
      throw new Error(
        `Illegal placement on Peg ${this.id}: cannot place disk ${disk.size} on top of smaller disk ${top?.size}.`
      );
    }
    this.stack.push(disk);
  }

  public popDisk(): Disk {
    const popped = this.stack.pop();
    if (!popped) {
      throw new Error(`Cannot pop from empty Peg ${this.id}.`);
    }
    return popped;
  }

  public peekDisk(): Disk | undefined {
    return this.stack.peek();
  }

  public isEmpty(): boolean {
    return this.stack.isEmpty();
  }

  public size(): number {
    return this.stack.size();
  }

  /**
   * Returns disks ordered from bottom (largest) to top (smallest).
   */
  public getDisks(): Disk[] {
    return this.stack.toArray();
  }

  public clear(): void {
    this.stack.clear();
  }
}
