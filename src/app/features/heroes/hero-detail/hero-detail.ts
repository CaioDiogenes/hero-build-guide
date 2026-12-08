import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Title } from '@angular/platform-browser';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { map, switchMap, catchError, of, tap } from 'rxjs';
import { AuthService } from '../../../core/services/auth.service';
import { HeroImageService } from '../../../core/services/hero-image.service';
import { HeroService } from '../../../core/services/hero.service';
import { ItemType } from '../../../core/models/item.model';
import { ItemImageService } from '../../../core/services/item-image.service';
import { createImageFallback } from '../../../core/utils/image-fallback';
import { BuildSection } from '../../../shared/components/build-section/build-section';
import { Chip } from '../../../shared/components/chip/chip';
import { FactionBadge } from '../../../shared/components/faction-badge/faction-badge';
import { Panel } from '../../../shared/components/panel/panel';
import { StatusMessage } from '../../../shared/components/status-message/status-message';
import { TierBadge } from '../../../shared/components/tier-badge/tier-badge';
import { HeroEdit } from '../hero-edit/hero-edit';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-hero-detail',
  imports: [
    RouterLink,
    BuildSection,
    Chip,
    FactionBadge,
    HeroEdit,
    Panel,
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

  readonly isEditor = toSignal(inject(AuthService).isEditor$, { initialValue: false });
  readonly showEditModal = signal(false);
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
  readonly fallback = createImageFallback(this.image);

  private iconResolver(type: ItemType) {
    return (name: string) => this.itemImages.getImageUrl(type, name);
  }
}
