import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

import {
  EQUIPMENT_COSTS,
  EQUIPMENT_MAX_LEVEL,
  EquipmentType,
} from '../../../core/constants/upgrade-costs';
import { storedSignal } from '../../../core/utils/stored-signal';
import { planEquipment, sumSteps, toAmount } from '../../../core/utils/upgrade-cost.util';

interface WeaponProgress {
  from: number;
  to: number;
}

const NEW_WEAPON: WeaponProgress = { from: 1, to: EQUIPMENT_MAX_LEVEL };

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-equipment-calculator',
  imports: [DecimalPipe],
  templateUrl: './equipment-calculator.html',
  styleUrl: '../calculator.scss',
})
export class EquipmentCalculator {
  readonly weapon = input.required<string>();
  readonly type = input.required<EquipmentType>();

  readonly currentLevels = Array.from({ length: EQUIPMENT_MAX_LEVEL - 1 }, (_, i) => i + 1);
  readonly targetLevels = computed(() =>
    this.currentLevels.map((level) => level + 1).filter((level) => level > this.progress().from),
  );

  private readonly stored = storedSignal('hbg-tools-equipment', {
    weapons: {} as Record<string, WeaponProgress | undefined>,
    evil: 0,
    divine: 0,
  });

  readonly progress = computed(() => this.stored().weapons[this.weapon()] ?? NEW_WEAPON);
  readonly owned = computed(() => this.stored()[this.type()]);
  readonly material = computed(() => EQUIPMENT_COSTS[this.type()].material);

  readonly steps = computed(() => {
    const { from, to } = this.progress();

    return planEquipment(this.type(), from, to, this.owned());
  });

  readonly total = computed(() => sumSteps(this.steps()));

  setFrom(value: string): void {
    const from = Number(value);
    const { to } = this.progress();

    this.update({ from, to: to > from ? to : EQUIPMENT_MAX_LEVEL });
  }

  setTo(value: string): void {
    this.update({ from: this.progress().from, to: Number(value) });
  }

  setOwned(value: string): void {
    this.stored.update((stored) => ({ ...stored, [this.type()]: toAmount(value) }));
  }

  private update(progress: WeaponProgress): void {
    this.stored.update((stored) => ({
      ...stored,
      weapons: { ...stored.weapons, [this.weapon()]: progress },
    }));
  }
}
