import { Injectable, Signal, computed, inject } from '@angular/core';

import artifactIcons from '../constants/artifact-icons.json';
import { ItemType, SavedItem } from '../models/item.model';
import { toSlug } from '../utils/slug.util';
import { AppPathService } from './app-path.service';
import { ItemService } from './item.service';

@Injectable({
  providedIn: 'root',
})
export class ItemImageService {
  private readonly appPath = inject(AppPathService);
  private readonly saved = inject(ItemService).saved;

  private readonly uploaded: Record<ItemType, Signal<Map<string, string>>> = {
    stigmata: bySlug(this.saved.stigmata),
    artifacts: bySlug(this.saved.artifacts),
    collections: bySlug(this.saved.collections),
    gems: bySlug(this.saved.gems),
  };

  getImageUrl(type: ItemType, name: string): string | undefined {
    const slug = toSlug(name);
    const path = builtInPath(type, slug);

    return this.uploaded[type]().get(slug) ?? (path && this.appPath.getUrl(`data/assets/${path}`));
  }
}

function bySlug(items: Signal<SavedItem[]>): Signal<Map<string, string>> {
  return computed(() => new Map(items().map(({ name, image }) => [toSlug(name), image])));
}

function builtInPath(type: ItemType, slug: string): string | undefined {
  if (type === 'artifacts') {
    const filename = (artifactIcons as Record<string, string | undefined>)[slug];

    return filename && `artifacts/${filename}`;
  }

  return `${type === 'stigmata' ? 'stigmas' : type}/${slug}.webp`;
}
