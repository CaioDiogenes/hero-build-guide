import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';

import { HeroChange } from '../../../core/models/hero-change.model';
import { Hero } from '../../../core/models/hero.model';
import { HeroService } from '../../../core/services/hero.service';
import { changedFields } from '../../../core/utils/hero.util';
import { Modal } from '../../../shared/components/modal/modal';

const DATE_FORMAT = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeStyle: 'short' });

interface HistoryEntry {
  change: HeroChange;
  when: string;
  summary: string;
}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-hero-history',
  imports: [Modal],
  templateUrl: './hero-history.html',
  styleUrl: './hero-history.scss',
})
export class HeroHistory implements OnInit {
  private readonly heroService = inject(HeroService);

  readonly hero = input.required<Hero>();
  readonly closed = output<void>();

  private readonly modal = viewChild.required(Modal);

  readonly entries = signal<HistoryEntry[] | undefined>(undefined);
  readonly confirming = signal<string | undefined>(undefined);
  readonly saving = signal(false);
  readonly errorMessage = signal<string | undefined>(undefined);

  async ngOnInit(): Promise<void> {
    try {
      const changes = await this.heroService.getHistory(this.hero().slug);
      this.entries.set(changes.map((change) => this.toEntry(change)));
    } catch (error) {
      console.error('Loading the history failed:', error);
      this.errorMessage.set('The history could not be loaded.');
    }
  }

  async restore({ previous }: HeroChange): Promise<void> {
    if (!previous) {
      return;
    }

    this.saving.set(true);
    this.errorMessage.set(undefined);

    try {
      if (await this.heroService.restoreHero(this.hero(), previous)) {
        await this.modal().dismiss();
      } else {
        this.errorMessage.set('This hero was just changed. Close this popup and try again.');
      }
    } catch (error) {
      console.error('Restoring the hero failed:', error);
      this.errorMessage.set('Failed to restore that version. Please try again.');
    } finally {
      this.saving.set(false);
    }
  }

  private toEntry(change: HeroChange): HistoryEntry {
    return {
      change,
      when: change.at ? DATE_FORMAT.format(change.at) : 'Unknown time',
      summary: change.previous
        ? `Changed: ${changedFields(change.previous, change.next).join(', ') || 'nothing'}`
        : 'Added the hero',
    };
  }
}
