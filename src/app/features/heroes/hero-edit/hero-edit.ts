import { ChangeDetectionStrategy, Component, inject, input, output, signal } from '@angular/core';
import { Hero } from '../../../core/models/hero.model';
import { HeroService } from '../../../core/services/hero.service';
import { Modal } from '../../../shared/components/modal/modal';
import { HeroDraft, HeroForm } from '../hero-form/hero-form';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-hero-edit',
  imports: [Modal, HeroForm],
  templateUrl: './hero-edit.html',
  styleUrl: './hero-edit.scss',
})
export class HeroEdit {
  private readonly heroService = inject(HeroService);

  readonly hero = input.required<Hero>();
  readonly saved = output<void>();
  readonly cancelled = output<void>();

  readonly saving = signal(false);
  readonly errorMessage = signal<string | undefined>(undefined);

  async onSave(draft: HeroDraft): Promise<void> {
    const { id, slug } = this.hero();

    this.saving.set(true);
    this.errorMessage.set(undefined);

    try {
      if (await this.heroService.updateHero({ ...draft, id, slug })) {
        this.saved.emit();
      } else {
        this.errorMessage.set('This hero no longer exists.');
      }
    } catch (error) {
      console.error('updateHero failed:', error);
      this.errorMessage.set('Failed to save changes. Please try again.');
    } finally {
      this.saving.set(false);
    }
  }
}
