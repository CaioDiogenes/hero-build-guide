import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { Observable, of, throwError } from 'rxjs';

import { Hero } from '../../../core/models/hero.model';
import { HeroService } from '../../../core/services/hero.service';
import { createTestHero } from '../../../testing/test-hero';
import { provideTestServices } from '../../../testing/test-providers';
import { FactionDetails } from './faction-details';

describe('FactionDetails', () => {
  const open = async (slug: string, heroes$: Observable<Hero[]>) => {
    TestBed.configureTestingModule({
      providers: [
        provideTestServices(),
        { provide: ActivatedRoute, useValue: { paramMap: of(convertToParamMap({ slug })) } },
      ],
    });
    vi.spyOn(TestBed.inject(HeroService), 'getHeroesByFaction').mockReturnValue(heroes$);

    const fixture = TestBed.createComponent(FactionDetails);
    await fixture.whenStable();

    return fixture.nativeElement as HTMLElement;
  };

  afterEach(() => vi.restoreAllMocks());

  it('shows the faction, its heroes and the tier counts', async () => {
    const element = await open(
      'dark',
      of([createTestHero(), createTestHero({ slug: 'bella', name: 'Bella' })]),
    );
    const counts = [...element.querySelectorAll('.faction-detail__tier-item strong')];

    expect(element.querySelector('h1')?.textContent?.trim()).toBe('Dark Faction');
    expect(element.textContent).toContain('recommended builds from the Dark faction.');
    expect(element.querySelectorAll('app-hero-card').length).toBe(2);
    expect(counts.map((count) => count.textContent)).toEqual(['0', '2', '0', '0']);
    expect(document.title).toBe('Dark Faction | Hero Build Guide');
  });

  it('explains when the faction is unknown', async () => {
    const element = await open('pirates', of([]));

    expect(element.textContent).toContain('Faction not found');
    expect(document.title).toBe('Faction Not Found | Hero Build Guide');
  });

  it('explains when loading fails', async () => {
    const failed$ = throwError(() => new Error('offline'));
    const element = await open('dark', failed$);

    expect(element.textContent).toContain('Unable to load faction');
  });
});
