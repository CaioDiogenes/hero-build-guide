import { Injectable, inject } from '@angular/core';
import { Hero } from '../models/hero.model';
import { AppPathService } from './app-path.service';

@Injectable({
  providedIn: 'root',
})
export class HeroImageService {
  private readonly appPath = inject(AppPathService);

  getImageUrl({ slug, portrait }: Pick<Hero, 'slug' | 'portrait'>): string {
    return portrait ?? this.appPath.getUrl(`data/assets/heroes/${slug}.webp`);
  }
}
