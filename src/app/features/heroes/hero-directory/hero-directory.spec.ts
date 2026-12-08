import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { Observable, of, throwError } from 'rxjs';

import { Hero } from '../../../core/models/hero.model';
import { AuthService } from '../../../core/services/auth.service';
import { HeroService } from '../../../core/services/hero.service';
import { createTestHero } from '../../../testing/test-hero';
import { provideTestServices } from '../../../testing/test-providers';
import { HeroDirectory } from './hero-directory';

describe('HeroDirectory', () => {
  const heroes = [
    createTestHero(),
    createTestHero({ slug: 'zeus', name: 'Zeus', faction: 'god', tier: 'S+' }),
  ];

  const open = async (url: string, heroes$: Observable<Hero[]> = of(heroes), isEditor = false) => {
    TestBed.configureTestingModule({
      providers: [
        provideTestServices(),
        provideRouter([{ path: '', component: HeroDirectory }]),
        { provide: AuthService, useValue: { isEditor$: of(isEditor) } },
        { provide: HeroService, useValue: { getHeroes: () => heroes$ } },
      ],
    });

    const harness = await RouterTestingHarness.create(url);
    await harness.fixture.whenStable();

    return { harness, element: harness.routeNativeElement! };
  };

  const names = (element: HTMLElement) =>
    [...element.querySelectorAll('app-hero-card h2')].map((name) => name.textContent);

  it('lists all heroes and hides "Add hero" from visitors', async () => {
    const { element } = await open('/');

    expect(names(element)).toEqual(['Anna', 'Zeus']);
    expect(element.textContent).not.toContain('Add hero');
  });

  it('shows "Add hero" to editors', async () => {
    const { element } = await open('/', of(heroes), true);

    expect(element.textContent).toContain('Add hero');
  });

  it('follows the filters in the URL, also when only the URL changes', async () => {
    const { harness, element } = await open('/?faction=god');
    expect(names(element)).toEqual(['Zeus']);
    expect(element.querySelector<HTMLSelectElement>('#faction-filter')!.value).toBe('god');

    await harness.navigateByUrl('/?search=ann');
    await harness.fixture.whenStable();
    expect(names(element)).toEqual(['Anna']);
  });

  it('puts a chosen filter in the URL', async () => {
    const { harness, element } = await open('/');
    const tier = element.querySelector<HTMLSelectElement>('#tier-filter')!;
    tier.value = 'S+';
    tier.dispatchEvent(new Event('change'));

    await vi.waitFor(() => expect(TestBed.inject(Router).url).toBe('/?tier=S%2B'));
    await harness.fixture.whenStable();
    expect(names(element)).toEqual(['Zeus']);
  });

  it('explains when nothing matches', async () => {
    const { element } = await open('/?search=zzz');

    expect(element.textContent).toContain('No heroes found');
  });

  it('explains when loading fails', async () => {
    const failed$ = throwError(() => new Error('offline'));
    const { element } = await open('/', failed$);

    expect(element.textContent).toContain('Unable to load heroes');
  });
});
