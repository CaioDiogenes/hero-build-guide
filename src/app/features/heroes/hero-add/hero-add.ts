import {
  ChangeDetectionStrategy,
  Component,
  inject,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { toSlug } from '../../../core/utils/slug.util';
import { HeroService } from '../../../core/services/hero.service';
import { Modal } from '../../../shared/components/modal/modal';
import { HeroDraft, HeroForm } from '../hero-form/hero-form';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-hero-add',
  imports: [Modal, HeroForm],
  templateUrl: './hero-add.html',
})
export class HeroAdd {
  private readonly heroService = inject(HeroService);

  readonly created = output<string>();
  readonly cancelled = output<void>();

  private readonly modal = viewChild(Modal);

  readonly saving = signal(false);
  readonly errorMessage = signal<string | undefined>(undefined);

  async onSave(draft: HeroDraft): Promise<void> {
    const slug = toSlug(draft.name);

    if (!slug) {
      this.errorMessage.set('Enter a valid name to generate a hero slug.');
      return;
    }

    this.saving.set(true);
    this.errorMessage.set(undefined);

    try {
      if (await this.heroService.addHero({ ...draft, id: slug, slug })) {
        await this.modal()?.dismiss();
        this.created.emit(slug);
      } else {
        this.errorMessage.set(
          `A hero with the slug "${slug}" already exists. Choose a different name.`,
        );
      }
    } catch (error) {
      console.error('addHero failed:', error);
      this.errorMessage.set('Failed to add hero. Please try again.');
    } finally {
      this.saving.set(false);
    }
  }
}
