import { AWAKENING_LEVELS } from '../constants/upgrade-costs';
import {
  crystalsPerCopy,
  planAwakening,
  planEquipment,
  sumSteps,
  toAmount,
} from './upgrade-cost.util';

describe('upgrade costs', () => {
  const needed = (type: 'evil' | 'divine', from: number, to: number) =>
    sumSteps(planEquipment(type, from, to, 0)).needed;

  it('matches the known divine artifact totals', () => {
    expect(needed('divine', 1, 10)).toBe(165);
    expect(needed('divine', 10, 20)).toBe(290);
    expect(needed('divine', 20, 30)).toBe(395);
  });

  it('matches the known evil artifact totals', () => {
    expect(needed('evil', 1, 10)).toBe(900);
    expect(needed('evil', 10, 20)).toBe(4000);
    expect(needed('evil', 20, 30)).toBe(11000);
    expect(needed('evil', 1, 30)).toBe(15900);
  });

  it('spends owned materials on the earliest levels first', () => {
    expect(planEquipment('evil', 1, 4, 150).map((step) => step.missing)).toEqual([0, 50, 100]);
  });

  it('prices copies by faction, only for heroes in the summon store', () => {
    expect(crystalsPerCopy({ slug: 'zeus', faction: 'god' })).toBe(120);
    expect(crystalsPerCopy({ slug: 'shadow', faction: 'universe' })).toBe(120);
    expect(crystalsPerCopy({ slug: 'kinley', faction: 'technology' })).toBe(60);
    expect(crystalsPerCopy({ slug: 'maple', faction: 'superman' })).toBeUndefined();
    expect(crystalsPerCopy({ slug: 'ignis', faction: 'universe' })).toBeUndefined();
  });

  it('counts the copies for a full awakening', () => {
    const steps = planAwakening(0, AWAKENING_LEVELS.length - 1, { same: 0, other: 0 });

    expect(sumSteps(steps.filter((step) => step.material === 'same')).needed).toBe(20);
    expect(sumSteps(steps.filter((step) => step.material === 'other')).needed).toBe(6);
  });

  it('keeps hero copies and other-hero copies separate', () => {
    const steps = planAwakening(0, 4, { same: 3, other: 0 });

    expect(steps.map((step) => step.missing)).toEqual([0, 2, 1, 2]);
  });

  it('reads invalid amounts as zero', () => {
    expect(['', '-5', 'abc', '2.9'].map(toAmount)).toEqual([0, 0, 0, 2]);
  });
});
