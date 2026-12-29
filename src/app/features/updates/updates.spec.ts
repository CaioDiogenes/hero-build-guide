import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';

import updates from '../../../../public/data/updates.json';
import { HeroService } from '../../core/services/hero.service';
import { provideTestServices } from '../../testing/test-providers';
import { createTestHero } from '../../testing/test-hero';
import { Updates } from './updates';

describe('Updates', () => {
  const setup = (heroes = [createTestHero({ slug: 'evta', name: 'Evta' })]) => {
    TestBed.configureTestingModule({
      providers: [
        provideTestServices(),
        {
          provide: HeroService,
          useValue: { getHeroes: () => of(heroes) },
        },
      ],
    });

    const fixture = TestBed.createComponent(Updates);
    fixture.detectChanges();

    return {
      fixture,
      request: TestBed.inject(HttpTestingController).expectOne((request) =>
        request.url.endsWith('data/updates.json'),
      ),
    };
  };

  it('lists the updates with links to the heroes that exist', async () => {
    const { fixture, request } = setup();
    request.flush(updates);
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;

    expect(element.querySelectorAll('article').length).toBe(updates.length);
    expect(element.querySelector('.updates__heroes a')?.getAttribute('href')).toBe('/heroes/evta');
    expect(element.querySelectorAll('.updates__heroes a').length).toBe(1);
  });

  it('adds newly created heroes without an edit to the file', async () => {
    const { fixture, request } = setup([
      createTestHero({ slug: 'nova', name: 'Nova', addedAt: '2099-01-02' }),
      createTestHero({ slug: 'ghost', name: 'Ghost', addedAt: '2099-01-03', hidden: true }),
    ]);
    request.flush(updates);
    await fixture.whenStable();
    const newest = (fixture.nativeElement as HTMLElement).querySelector('article')!;

    expect(newest.textContent).toContain('January 2, 2099');
    expect(newest.textContent).toContain('Nova');
  });

  it('says when the updates cannot be loaded', async () => {
    const { fixture, request } = setup();
    request.flush('', { status: 500, statusText: 'Error' });
    await fixture.whenStable();

    expect(fixture.nativeElement.textContent).toContain('Unable to load updates');
  });

  it('keeps one entry per date, newest first', () => {
    const dates = updates.map((update) => update.date);

    expect(dates).toEqual([...new Set(dates)].sort().reverse());
  });
});
