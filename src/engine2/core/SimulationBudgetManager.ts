import { SimulationBudgetConfig } from '../types';

export const DEFAULT_SIMULATION_BUDGET: SimulationBudgetConfig = {
  maxDetailedNpcsPerTick: 60,
  maxStandardNpcsPerTick: 160,
  maxNpcCandidatesPerAgent: 6,
  maxStoryletCandidatesPerTick: 18,
  maxCausalHistoryRetained: 400,
  maxDomainEventHistoryRetained: 300,
  maxArbitrationTracesRetained: 120
};

/**
 * Simulation Budget Manager (Phase 11 Section 46).
 * Bounds optional planning/search workloads so mobile and large worlds stay smooth,
 * while NEVER skipping mandatory lifecycle, aging, inheritance, salaries, Age 12 blessing,
 * First Gate, or scheduled consequences.
 */
export class SimulationBudgetManager {
  private config: SimulationBudgetConfig;

  constructor(overrides?: Partial<SimulationBudgetConfig>) {
    this.config = { ...DEFAULT_SIMULATION_BUDGET, ...(overrides || {}) };
  }

  public getConfig(): SimulationBudgetConfig {
    return { ...this.config };
  }

  public selectNpcBatchIndices(
    totalCount: number,
    maxPerTick: number,
    worldMonth: number
  ): number[] {
    if (totalCount <= maxPerTick) {
      return Array.from({ length: totalCount }, (_, i) => i);
    }
    // Rotating stride ensures every agent gets evaluated fairly over time without full-scan spikes
    const offset = (worldMonth * maxPerTick) % totalCount;
    const indices: number[] = [];
    for (let i = 0; i < maxPerTick; i++) {
      indices.push((offset + i) % totalCount);
    }
    return indices;
  }
}
