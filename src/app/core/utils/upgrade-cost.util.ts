import {
  AWAKENING_STEPS,
  AwakeningMaterial,
  AwakeningStep,
  EQUIPMENT_COSTS,
  EquipmentType,
  SUMMON_STORE,
} from '../constants/upgrade-costs';
import { Hero } from '../models/hero.model';

export interface UpgradeStep {
  needed: number;
  missing: number;
}

export type AwakeningPlanStep = AwakeningStep & UpgradeStep;
export type EquipmentPlanStep = { level: number } & UpgradeStep;

export function planAwakening(
  from: number,
  to: number,
  owned: Record<AwakeningMaterial, number>,
): AwakeningPlanStep[] {
  const left = { ...owned };

  return AWAKENING_STEPS.slice(from, to).map((step) => {
    const used = Math.min(left[step.material], step.needed);
    left[step.material] -= used;

    return { ...step, missing: step.needed - used };
  });
}

export function crystalsPerCopy({
  slug,
  faction,
}: Pick<Hero, 'slug' | 'faction'>): number | undefined {
  const store = SUMMON_STORE[faction];

  return store?.heroes.includes(slug) ? store.crystals : undefined;
}

export function planEquipment(
  type: EquipmentType,
  from: number,
  to: number,
  owned: number,
): EquipmentPlanStep[] {
  const steps: EquipmentPlanStep[] = [];
  let left = owned;

  for (let level = from + 1; level <= to; level++) {
    const needed = EQUIPMENT_COSTS[type].bands.find((band) => level <= band.upTo)?.cost ?? 0;
    const used = Math.min(left, needed);
    left -= used;
    steps.push({ level, needed, missing: needed - used });
  }

  return steps;
}

export function sumSteps(steps: readonly UpgradeStep[]): UpgradeStep {
  return {
    needed: steps.reduce((total, step) => total + step.needed, 0),
    missing: steps.reduce((total, step) => total + step.missing, 0),
  };
}

export function toAmount(value: string): number {
  return Math.max(0, Math.floor(Number(value) || 0));
}
