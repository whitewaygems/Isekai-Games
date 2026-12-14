// Seeded Pseudorandom Number Generator (Mulberry32)
export class SeededRNG {
  private state: number;

  constructor(seed: number | string) {
    if (typeof seed === 'string') {
      this.state = SeededRNG.hashString(seed);
    } else {
      this.state = seed >>> 0;
    }
    if (this.state === 0) {
      this.state = 123456789;
    }
  }

  public static hashString(str: string): number {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  public getState(): number {
    return this.state;
  }

  public setState(state: number): void {
    this.state = state >>> 0;
  }

  // Returns float in [0, 1)
  public next(): number {
    this.state = (this.state + 0x6d2b79f5) >>> 0;
    let t = this.state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  // Integer in [min, max] inclusive
  public nextInt(min: number, max: number): number {
    if (max <= min) return min;
    return Math.floor(this.next() * (max - min + 1)) + min;
  }

  // Float in [min, max)
  public nextFloat(min: number, max: number): number {
    return this.next() * (max - min) + min;
  }

  // Boolean with probability (0.0 to 1.0)
  public chance(probability: number): boolean {
    return this.next() < probability;
  }

  // Pick random item from array
  public pick<T>(arr: readonly T[]): T {
    if (arr.length === 0) {
      throw new Error('Cannot pick from an empty array');
    }
    return arr[this.nextInt(0, arr.length - 1)];
  }

  // Weighted random pick
  public weightedPick<T>(items: readonly { item: T; weight: number }[]): T {
    const valid = items.filter((x) => x.weight > 0);
    if (valid.length === 0) {
      return items[0].item;
    }
    const totalWeight = valid.reduce((acc, cur) => acc + cur.weight, 0);
    let roll = this.next() * totalWeight;
    for (const entry of valid) {
      roll -= entry.weight;
      if (roll <= 0) {
        return entry.item;
      }
    }
    return valid[valid.length - 1].item;
  }
}
