import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

import { AWAKENING_LEVELS, AwakeningMaterial } from '../../../core/constants/upgrade-costs';
import { storedSignal } from '../../../core/utils/stored-signal';
import { planAwakening, sumSteps, toAmount } from '../../../core/utils/upgrade-cost.util';
import { ToolItem } from '../item-search/item-search';

const MAX_LEVEL = AWAKENING_LEVELS.length - 1;

interface HeroProgress {
  from: number;
  to: number;
  same: number;
}

const NEW_HERO: HeroProgress = { from: 0, to: MAX_LEVEL, same: 0 };

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-awakening-calculator',
  imports: [DecimalPipe],
  templateUrl: './awakening-calculator.html',
  styleUrl: '../calculator.scss',
})
export class AwakeningCalculator {
  readonly hero = input.required<Pick<ToolItem, 'id' | 'name' | 'crystals'>>();

  private readonly levels = AWAKENING_LEVELS.map((name, index) => ({ name, index }));
  readonly currentLevels = this.levels.slice(0, MAX_LEVEL);
  readonly targetLevels = computed(() => this.levels.slice(this.progress().from + 1));

  private readonly stored = storedSignal('hbg-tools-awakening', {
    heroes: {} as Record<string, HeroProgress | undefined>,
    other: 0,
  });

  readonly progress = computed(() => this.stored().heroes[this.hero().id] ?? NEW_HERO);
  readonly otherOwned = computed(() => this.stored().other);

  readonly steps = computed(() => {
    const { from, to, same } = this.progress();

    return planAwakening(from, to, { same, other: this.otherOwned() });
  });

  readonly same = computed(() => this.totalOf('same'));
  readonly other = computed(() => this.totalOf('other'));

  readonly crystals = computed(() => this.hero().crystals ?? 0);

  setFrom(value: string): void {
    const from = Number(value);
    const { to } = this.progress();

    this.update({ from, to: to > from ? to : MAX_LEVEL });
  }

  setTo(value: string): void {
    this.update({ to: Number(value) });
  }

  setSame(value: string): void {
    this.update({ same: toAmount(value) });
  }

  setOther(value: string): void {
    this.stored.update((stored) => ({ ...stored, other: toAmount(value) }));
  }

  private update(changes: Partial<HeroProgress>): void {
    const progress = { ...this.progress(), ...changes };

    this.stored.update((stored) => ({
      ...stored,
      heroes: { ...stored.heroes, [this.hero().id]: progress },
    }));
  }

  private totalOf(material: AwakeningMaterial) {
    return sumSteps(this.steps().filter((step) => step.material === material));
  }
}
