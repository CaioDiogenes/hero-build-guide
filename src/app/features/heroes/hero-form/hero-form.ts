import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  HERO_FACTION_OPTIONS,
  HERO_TIER_OPTIONS,
  HERO_TYPE_OPTIONS,
} from '../../../core/constants/hero-options';
import { HeroFaction } from '../../../core/models/faction.model';
import { Hero, HeroTier, HeroType } from '../../../core/models/hero.model';
import { HeroImageService } from '../../../core/services/hero-image.service';
import { injectItemNames } from '../../../core/utils/item-names';
import { ImagePicker } from '../../../shared/components/image-picker/image-picker';
import { TagListInput } from '../../../shared/components/tag-list-input/tag-list-input';
import { ItemAdd } from '../item-add/item-add';

export type HeroDraft = Omit<Hero, 'id' | 'slug'>;

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-hero-form',
  imports: [ImagePicker, ItemAdd, ReactiveFormsModule, TagListInput],
  templateUrl: './hero-form.html',
  styleUrl: './hero-form.scss',
  host: {
    '(window:beforeunload)': 'onBeforeUnload($event)',
  },
})
export class HeroForm {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly heroImages = inject(HeroImageService);

  readonly hero = input<Hero>();
  readonly submitLabel = input('Save changes');
  readonly saving = input(false);
  readonly error = input<string>();
  readonly submitHero = output<HeroDraft>();
  readonly cancelled = output<void>();

  readonly showInvalid = signal(false);
  readonly uploadedImage = signal<string | undefined>(undefined);
  readonly imageFailed = signal(false);

  readonly picture = computed(() => {
    const hero = this.hero();

    return this.uploadedImage() ?? (hero && this.heroImages.getImageUrl(hero));
  });

  readonly factionOptions = HERO_FACTION_OPTIONS;
  readonly tierOptions = HERO_TIER_OPTIONS;
  readonly typeOptions = HERO_TYPE_OPTIONS;

  readonly stigmaOptions = injectItemNames('stigmata');
  readonly collectionOptions = injectItemNames('collections');
  readonly artifactOptions = injectItemNames('artifacts');
  readonly gemOptions = injectItemNames('gems');

  readonly form = this.fb.group({
    name: this.fb.control('', { validators: [Validators.required, Validators.pattern(/\S/)] }),
    title: this.fb.control(''),
    faction: this.fb.control<HeroFaction | ''>('', { validators: [Validators.required] }),
    types: this.fb.control<HeroType[]>([]),
    tier: this.fb.control<HeroTier | ''>('', { validators: [Validators.required] }),
    minimumRelics: this.fb.control<number | null>(null, { validators: [Validators.min(0)] }),
    minimumExclusiveEquipment: this.fb.control(0, {
      validators: [Validators.required, Validators.min(0)],
    }),
    placement: this.fb.control(''),
    statFocus: this.fb.control<string[]>([]),
    stigmataFourSet: this.fb.control<string[]>([]),
    stigmataTwoSet: this.fb.control<string[]>([]),
    collections: this.fb.control<string[]>([]),
    artifacts: this.fb.control<string[]>([]),
    generalTalentsPvp: this.fb.control<string[]>([]),
    gems: this.fb.control<string[]>([]),
    gemTalents: this.fb.control<string[]>([]),
    notes: this.fb.control<string[]>([]),
  });

  private initializedSlug: string | undefined;

  readonly confirmDiscard = (): boolean =>
    !this.hasUnsavedChanges() || confirm('Discard your unsaved changes?');

  constructor() {
    effect(() => {
      const hero = this.hero();

      if (!hero || hero.slug === this.initializedSlug) {
        return;
      }

      this.initializedSlug = hero.slug;

      this.form.patchValue({
        ...hero,
        title: hero.title ?? '',
        minimumRelics: hero.minimumRelics ?? null,
        placement: hero.placement ?? '',
        notes: hero.notes ?? [],
      });
    });
  }

  hasUnsavedChanges(): boolean {
    return this.form.dirty || this.uploadedImage() !== undefined;
  }

  onBeforeUnload(event: BeforeUnloadEvent): void {
    if (this.hasUnsavedChanges()) {
      event.preventDefault();
    }
  }

  get hasNoTypeSelected(): boolean {
    return this.form.controls.types.value.length === 0;
  }

  isTypeSelected(type: HeroType): boolean {
    return this.form.controls.types.value.includes(type);
  }

  toggleType(type: HeroType, checked: boolean): void {
    const current = this.form.controls.types.value;

    this.form.controls.types.setValue(
      checked ? [...current, type] : current.filter((value) => value !== type),
    );
    this.form.controls.types.markAsDirty();
  }

  onSubmit(): void {
    if (this.form.invalid || this.hasNoTypeSelected) {
      this.form.markAllAsTouched();
      this.showInvalid.set(true);
      return;
    }

    const value = this.form.getRawValue();

    this.submitHero.emit({
      ...value,
      name: value.name.trim(),
      title: value.title.trim() || undefined,
      portrait: this.uploadedImage() ?? this.hero()?.portrait,
      faction: value.faction as HeroFaction,
      tier: value.tier as HeroTier,
      minimumRelics: value.minimumRelics ?? undefined,
      placement: value.placement.trim() || undefined,
      notes: value.notes.length > 0 ? value.notes : undefined,
    });
  }
}
