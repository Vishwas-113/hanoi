export const DISK_PALETTE: Record<number, { fill: string; border: string; text: string }> = {
  1: { fill: '#C2410C', border: '#9A3412', text: '#FFFFFF' },
  2: { fill: '#D97706', border: '#B45309', text: '#FFFFFF' },
  3: { fill: '#15803D', border: '#166534', text: '#FFFFFF' },
  4: { fill: '#0F766E', border: '#115E59', text: '#FFFFFF' },
  5: { fill: '#1D4ED8', border: '#1E40AF', text: '#FFFFFF' },
  6: { fill: '#6D28D9', border: '#5B21B6', text: '#FFFFFF' },
  7: { fill: '#9F1239', border: '#881337', text: '#FFFFFF' },
};

/**
 * Represents an individual physical disk in the Tower of Hanoi puzzle.
 */
export class Disk {
  public readonly id: string;
  public readonly size: number;
  public readonly color: string;
  public readonly borderColor: string;

  constructor(size: number, color?: string) {
    if (!Number.isInteger(size) || size < 1) {
      throw new Error(`Invalid disk size: ${size}. Size must be a positive integer.`);
    }
    const palette = DISK_PALETTE[size] ?? {
      fill: '#334155',
      border: '#1E293B',
      text: '#FFFFFF',
    };
    this.id = `disk-${size}`;
    this.size = size;
    this.color = color ?? palette.fill;
    this.borderColor = palette.border;
  }

  public getLabel(): string {
    return `${this.size}`;
  }

  public isSmallerThan(other: Disk): boolean {
    return this.size < other.size;
  }
}
