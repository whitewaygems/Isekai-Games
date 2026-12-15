import { SeededRNG } from '../../utils/rng';
import { MultiStreamRngState, RngStreamName } from '../types';

const STREAM_SALTS: Record<RngStreamName, number> = {
  worldGenesis: 0x1a2b3c4d,
  npcDecisions: 0x2b3c4d5e,
  lifecycle: 0x3c4d5e6f,
  power: 0x4d5e6f71,
  missions: 0x5e6f7182,
  economy: 0x6f718293,
  eventSelection: 0x718293a4,
  narrativeVariants: 0x8293a4b5
};

/**
 * Deterministic Multi-Stream RNG (Phase 11 Section 44).
 * Isolates domain randomness so UI rendering, animations, or one domain's extra rolls
 * never perturb unrelated gameplay RNG streams (e.g., Blessing/Awakening or Economy).
 */
export class MultiStreamRng {
  private streams: Record<RngStreamName, SeededRNG>;

  constructor(baseSeed: number, existingState?: Partial<MultiStreamRngState>) {
    this.streams = {} as Record<RngStreamName, SeededRNG>;
    for (const name of Object.keys(STREAM_SALTS) as RngStreamName[]) {
      const salt = STREAM_SALTS[name];
      const streamSeed = ((baseSeed >>> 0) ^ salt) >>> 0 || salt;
      const rng = new SeededRNG(streamSeed);
      if (existingState && typeof existingState[name] === 'number' && Number.isFinite(existingState[name])) {
        rng.setState(existingState[name]!);
      }
      this.streams[name] = rng;
    }
  }

  public getStream(name: RngStreamName): SeededRNG {
    return this.streams[name];
  }

  public snapshot(): MultiStreamRngState {
    const out = {} as MultiStreamRngState;
    for (const name of Object.keys(STREAM_SALTS) as RngStreamName[]) {
      out[name] = this.streams[name].getState();
    }
    return out;
  }

  public restore(state: Partial<MultiStreamRngState>): void {
    for (const name of Object.keys(STREAM_SALTS) as RngStreamName[]) {
      if (typeof state[name] === 'number' && Number.isFinite(state[name])) {
        this.streams[name].setState(state[name]!);
      }
    }
  }

  public static createInitialState(baseSeed: number): MultiStreamRngState {
    return new MultiStreamRng(baseSeed).snapshot();
  }
}
