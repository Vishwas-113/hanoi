/**
 * Generic LIFO Stack abstraction.
 * Encapsulates internal storage so callers must interact strictly through stack operations.
 */
export class Stack<T> {
  private readonly items: T[] = [];

  public push(item: T): void {
    this.items.push(item);
  }

  public pop(): T | undefined {
    return this.items.pop();
  }

  public peek(): T | undefined {
    if (this.items.length === 0) {
      return undefined;
    }
    return this.items[this.items.length - 1];
  }

  public isEmpty(): boolean {
    return this.items.length === 0;
  }

  public size(): number {
    return this.items.length;
  }

  /**
   * Returns a shallow copy ordered from bottom (index 0) to top (last element).
   */
  public toArray(): T[] {
    return [...this.items];
  }

  public clear(): void {
    this.items.length = 0;
  }
}
