import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Title } from '@angular/platform-browser';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { map, switchMap, catchError, of, tap } from 'rxjs';
import { DirectoryStateService } from '../../../core/services/directory-state.service';
import { Hero } from '../../../core/models/hero.model';
import { HeroImageService } from '../../../core/services/hero-image.service';
import { HeroService } from '../../../core/services/hero.service';
import { ItemType } from '../../../core/models/item.model';
import { ItemImageService } from '../../../core/services/item-image.service';
import { injectIsEditor } from '../../../core/utils/is-editor';
import { BuildSection } from '../../../shared/components/build-section/build-section';
import { Chip } from '../../../shared/components/chip/chip';
import { Modal } from '../../../shared/components/modal/modal';
import { FactionBadge } from '../../../shared/components/faction-badge/faction-badge';
import { Panel } from '../../../shared/components/panel/panel';
import { Portrait } from '../../../shared/components/portrait/portrait';
import { ShareButton } from '../../../shared/components/share-button/share-button';
import { StatusMessage } from '../../../shared/components/status-message/status-message';
import { TierBadge } from '../../../shared/components/tier-badge/tier-badge';
import { HeroEdit } from '../hero-edit/hero-edit';
import { HeroHistory } from '../hero-history/hero-history';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-hero-detail',
  imports: [
    RouterLink,
    BuildSection,
    Chip,
    FactionBadge,
    HeroEdit,
    HeroHistory,
    Modal,
    Panel,
    Portrait,
    ShareButton,
    StatusMessage,
    TierBadge,
  ],
  templateUrl: './hero-detail.html',
  styleUrl: './hero-detail.scss',
})
export class HeroDetail {
  private readonly route = inject(ActivatedRoute);
  private readonly heroService = inject(HeroService);
  private readonly title = inject(Title);

  readonly isEditor = injectIsEditor();
  readonly directoryParams = inject(DirectoryStateService).queryParams;
  readonly showEditModal = signal(false);
  readonly showHistory = signal(false);
  readonly confirmingVisibility = signal(false);
  readonly visibilityError = signal<string | undefined>(undefined);
  private readonly heroImages = inject(HeroImageService);

  private readonly itemImages = inject(ItemImageService);
  readonly gemIcon = this.iconResolver('gems');
  readonly artifactIcon = this.iconResolver('artifacts');
  readonly stigmaIcon = this.iconResolver('stigmata');
  readonly collectionIcon = this.iconResolver('collections');

  readonly viewModel = toSignal(
    this.route.paramMap.pipe(
      switchMap((params) =>
        this.heroService.getHeroNavigationBySlug(params.get('slug') ?? '').pipe(
          map((navigation) => ({ navigation, error: false })),
          catchError(() => of({ navigation: undefined, error: true })),
        ),
      ),
      tap(({ navigation }) =>
        this.title.setTitle(
          navigation
            ? `${navigation.hero.name} Build | Hero Build Guide`
            : 'Hero Not Found | Hero Build Guide',
        ),
      ),
    ),
  );

  readonly image = computed(() => {
    const hero = this.viewModel()?.navigation?.hero;

    return hero && this.heroImages.getImageUrl(hero);
  });

  async toggleHidden(hero: Hero, dialog: Modal): Promise<void> {
    this.visibilityError.set(undefined);

    try {
      if (await this.heroService.setHidden(hero, !hero.hidden)) {
        await dialog.dismiss();
      } else {
        this.visibilityError.set('This hero was just changed. Close this popup and try again.');
      }
    } catch (error) {
      console.error('Changing visibility failed:', error);
      this.visibilityError.set('Failed to save. Please try again.');
    }
  }

  private iconResolver(type: ItemType) {
    return (name: string) => this.itemImages.getImageUrl(type, name);
  }
}
