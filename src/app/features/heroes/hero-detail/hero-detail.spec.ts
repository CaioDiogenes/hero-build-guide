import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { BehaviorSubject, Observable, of, throwError } from 'rxjs';

import { HeroNavigation } from '../../../core/models/hero-navigation.model';
import { AuthService } from '../../../core/services/auth.service';
import { HeroService } from '../../../core/services/hero.service';
import { stubDialog } from '../../../testing/stub-dialog';
import { createTestHero } from '../../../testing/test-hero';
import { provideTestServices } from '../../../testing/test-providers';
import { HeroDetail } from './hero-detail';

describe('HeroDetail', () => {
  let fixture: ComponentFixture<HeroDetail>;
  let element: HTMLElement;

  const open = async (navigation$: Observable<HeroNavigation | undefined>, isEditor = false) => {
    stubDialog();
    TestBed.configureTestingModule({
      providers: [
        provideTestServices(),
        { provide: AuthService, useValue: { isEditor$: of(isEditor) } },
        {
          provide: ActivatedRoute,
          useValue: { paramMap: of(convertToParamMap({ slug: 'anna' })) },
        },
      ],
    });
    vi.spyOn(TestBed.inject(HeroService), 'getHeroNavigationBySlug').mockReturnValue(navigation$);

    fixture = TestBed.createComponent(HeroDetail);
    element = fixture.nativeElement;
    await fixture.whenStable();
  };

  afterEach(() => vi.restoreAllMocks());

  it('shows the build, the neighbours and the page title', async () => {
    await open(
      of({ hero: createTestHero(), nextHero: createTestHero({ slug: 'zeus', name: 'Zeus' }) }),
    );

    expect(element.querySelector('h1')?.textContent).toBe('Anna');
    expect(element.textContent).toContain('Pit Spear');
    expect(element.textContent).toContain('Next hero');
    expect(element.textContent).not.toContain('Previous hero');
    expect(element.textContent).not.toContain('Edit hero');
    expect(document.title).toBe('Anna Build | Hero Build Guide');
  });

  it('opens the edit popup for editors', async () => {
    await open(of({ hero: createTestHero() }), true);
    element.querySelector<HTMLButtonElement>('.hero-detail__actions button')!.click();
    await fixture.whenStable();

    expect(element.querySelector('.modal__header h2')?.textContent).toBe('Edit Anna');
    expect(element.querySelector<HTMLInputElement>('#hero-name')!.value).toBe('Anna');
  });

  it('replaces a missing portrait by the initial until one is uploaded', async () => {
    const navigation$ = new BehaviorSubject<HeroNavigation>({ hero: createTestHero() });
    await open(navigation$);
    element.querySelector('.hero-detail__portrait img')!.dispatchEvent(new Event('error'));
    await fixture.whenStable();
    expect(element.querySelector('.hero-detail__portrait span')?.textContent?.trim()).toBe('A');

    navigation$.next({ hero: createTestHero({ portrait: 'data:,uploaded' }) });
    await fixture.whenStable();
    expect(element.querySelector<HTMLImageElement>('.hero-detail__portrait img')?.src).toBe(
      'data:,uploaded',
    );
  });

  it('explains when the hero is unknown', async () => {
    await open(of(undefined));

    expect(element.textContent).toContain('Hero not found');
    expect(document.title).toBe('Hero Not Found | Hero Build Guide');
  });

  it('explains when loading fails', async () => {
    await open(throwError(() => new Error('offline')));

    expect(element.textContent).toContain('Unable to load hero');
  });
});
