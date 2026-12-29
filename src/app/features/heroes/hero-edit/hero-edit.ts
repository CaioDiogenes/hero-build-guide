import {
  ChangeDetectionStrategy,
  Component,
  inject,
  OnInit,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { Hero } from '../../../core/models/hero.model';
import { HeroService } from '../../../core/services/hero.service';
import { Modal } from '../../../shared/components/modal/modal';
import { HeroDraft, HeroForm } from '../hero-form/hero-form';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-hero-edit',
  imports: [Modal, HeroForm],
  templateUrl: './hero-edit.html',
})
export class HeroEdit implements OnInit {
  private readonly heroService = inject(HeroService);

  readonly hero = input.required<Hero>();
  readonly saved = output<void>();
  readonly cancelled = output<void>();

  private readonly modal = viewChild(Modal);

  readonly saving = signal(false);
  readonly errorMessage = signal<string | undefined>(undefined);

  private opened!: Hero;

  ngOnInit(): void {
    this.opened = this.hero();
  }

  async onSave(draft: HeroDraft): Promise<void> {
    const { id, slug, addedAt, hidden } = this.opened;

    this.saving.set(true);
    this.errorMessage.set(undefined);

    try {
      if (await this.heroService.updateHero({ ...draft, id, slug, addedAt, hidden }, this.opened)) {
        await this.modal()?.dismiss();
        this.saved.emit();
      } else {
        this.errorMessage.set(
          'This hero was changed or removed since you opened it. Close this popup and try again.',
        );
      }
    } catch (error) {
      console.error('updateHero failed:', error);
      this.errorMessage.set('Failed to save changes. Please try again.');
    } finally {
      this.saving.set(false);
    }
  }
}
