import { GameState } from '../types/game';

export class TimeEngine {
  private static isProcessingTick = false;

  public static canAdvanceMonth(state: GameState): { allowed: boolean; reason?: string } {
    if (this.isProcessingTick) {
      return { allowed: false, reason: 'กำลังประมวลผลเดือนปัจจุบันอยู่' };
    }
    if (state.status !== 'PLAYING' || !state.character.alive) {
      return { allowed: false, reason: 'ชีวิตนี้สิ้นสุดลงแล้ว' };
    }
    if (state.lastOutcomeBanner) {
      return { allowed: false, reason: 'กรุณาอ่านผลการตัดสินใจให้จบก่อนเดินเวลาต่อ' };
    }
    if (state.pendingEvent !== null) {
      return { allowed: false, reason: 'กรุณาตัดสินใจเลือกทางเลือกในเหตุการณ์ปัจจุบันก่อนเดินเวลาต่อ' };
    }
    if (
      (state.phase104?.activeMilestonePresentation &&
        state.phase104.activeMilestonePresentation.acknowledgementStatus !== 'ACKNOWLEDGED') ||
      state.playbackMode === 'PAUSED_BY_MILESTONE' ||
      state.phase104?.schedulerLockState?.activePauseReasons?.includes('MILESTONE_ACKNOWLEDGEMENT')
    ) {
      return {
        allowed: false,
        reason: 'กรุณาอ่านและกดรับทราบรายละเอียดพรสวรรค์หรือเหตุการณ์สำคัญของชีวิตก่อนเดินเวลาต่อ'
      };
    }
    return { allowed: true };
  }

  public static lockTick(): boolean {
    if (this.isProcessingTick) return false;
    this.isProcessingTick = true;
    return true;
  }

  public static unlockTick(): void {
    this.isProcessingTick = false;
  }

  public static advanceOneMonth(state: GameState): void {
    state.tick += 1;
    state.worldMonth = state.tick;
    if (state.world) {
      state.world.worldMonth = state.tick;
    }
    if (typeof state.character.birthWorldMonth === 'number') {
      state.character.ageMonths = Math.max(0, state.tick - state.character.birthWorldMonth);
    } else {
      state.character.ageMonths += 1;
    }
    state.character.careerMonthsServed += 1;
  }

  public static getWorldMonth(state: GameState): number {
    if (typeof state.worldMonth === 'number' && state.worldMonth >= 0) {
      return state.worldMonth;
    }
    return Math.max(0, state.tick || 0);
  }

  public static getWorldYear(worldMonth: number): number {
    return Math.floor(Math.max(0, worldMonth) / 12) + 1;
  }

  public static getWorldDisplayMonth(worldMonth: number): number {
    return (Math.max(0, Math.floor(worldMonth || 0)) % 12) + 1;
  }

  public static computeCharacterAgeMonths(worldMonth: number, birthWorldMonth: number): number {
    return Math.max(0, Math.floor(worldMonth) - Math.floor(birthWorldMonth));
  }

  public static getAgeYears(ageMonths: number): number {
    return Math.floor(Math.max(0, ageMonths) / 12);
  }

  public static getRemainingMonths(ageMonths: number): number {
    return Math.max(0, ageMonths) % 12;
  }

  public static getDisplayMonth(ageMonths: number): number {
    const safeMonths = Math.max(0, Math.floor(ageMonths || 0));
    return (safeMonths % 12) + 1;
  }

  public static formatLifeAge(ageMonths: number): string {
    return formatLifeAge(ageMonths);
  }

  public static formatLifeAgeFromParts(
    ageYears: number,
    ageMonthsZeroBased: number,
    tick?: number
  ): string {
    if (
      typeof ageYears === 'number' &&
      !Number.isNaN(ageYears) &&
      ageYears >= 0 &&
      typeof ageMonthsZeroBased === 'number' &&
      !Number.isNaN(ageMonthsZeroBased) &&
      ageMonthsZeroBased >= 0
    ) {
      const safeY = Math.floor(ageYears);
      const safeM = Math.floor(ageMonthsZeroBased) % 12;
      return formatLifeAge(safeY * 12 + safeM);
    }
    if (typeof tick === 'number' && !Number.isNaN(tick) && tick >= 0) {
      return formatLifeAge(tick);
    }
    return formatLifeAge(0);
  }

  public static formatAgeThai(ageMonths: number): string {
    return formatLifeAge(ageMonths);
  }
}

export function formatLifeAge(ageMonths: number): string {
  const safeMonths = Math.max(0, Math.floor(ageMonths || 0));
  const years = Math.floor(safeMonths / 12);
  const displayMonth = (safeMonths % 12) + 1;
  return `${years} ปี เดือนที่ ${displayMonth}`;
}

