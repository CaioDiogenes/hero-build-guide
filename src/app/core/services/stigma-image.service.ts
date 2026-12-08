import { Injectable, computed, inject } from '@angular/core';
import { toSlug } from '../utils/slug.util';
import { AppPathService } from './app-path.service';
import { StigmaService } from './stigma.service';

@Injectable({
  providedIn: 'root',
})
export class StigmaImageService {
  private readonly appPath = inject(AppPathService);
  private readonly stigmata = inject(StigmaService).stigmata;

  private readonly uploaded = computed(
    () => new Map(this.stigmata().map(({ name, image }) => [toSlug(name), image])),
  );

  getImageUrl(stigmaName: string): string {
    const slug = toSlug(stigmaName);

    return this.uploaded().get(slug) ?? this.appPath.getUrl(`data/assets/stigmas/${slug}.webp`);
  }
}
