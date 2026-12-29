import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { of } from 'rxjs';

import { HeroService } from '../../core/services/hero.service';
import { createTestHero } from '../../testing/test-hero';
import { provideTestServices } from '../../testing/test-providers';
import { HeroSearch } from './hero-search';

describe('HeroSearch', () => {
  let fixture: ComponentFixture<HeroSearch>;
  let element: HTMLElement;
  let router: Router;

  beforeEach(async () => {
    const heroes = [
      createTestHero({ slug: 'joanna', name: 'Joanna' }),
      createTestHero(),
      createTestHero({ slug: 'zeus', name: 'Zeus' }),
    ];
    TestBed.configureTestingModule({
      providers: [
        provideTestServices(),
        provideRouter([{ path: '**', children: [] }]),
        { provide: HeroService, useValue: { getHeroes: () => of(heroes) } },
      ],
    });
    router = TestBed.inject(Router);
    fixture = TestBed.createComponent(HeroSearch);
    element = fixture.nativeElement;
    await router.navigateByUrl('/tools');
    await fixture.whenStable();
  });

  const field = () => element.querySelector('input')!;

  const type = async (text: string) => {
    field().value = text;
    field().dispatchEvent(new Event('input'));
    await fixture.whenStable();
  };

  const press = async (key: string) => {
    field().dispatchEvent(new KeyboardEvent('keydown', { key }));
    await fixture.whenStable();
  };

  const active = () =>
    element.querySelector('[role=option][aria-selected=true] strong')?.textContent;

  it('suggests matching heroes, names that start with the text first', async () => {
    await type('ann');
    const names = [...element.querySelectorAll('[role=option] strong')];

    expect(names.map((name) => name.textContent)).toEqual(['Anna', 'Joanna']);
  });

  it('opens the hero picked with the arrow keys', async () => {
    await type('ann');
    await press('ArrowDown');
    await press('ArrowDown');
    expect(active()).toBe('Joanna');

    await press('ArrowDown');
    expect(active()).toBe('Anna');

    await press('ArrowUp');
    expect(active()).toBe('Joanna');

    await press('Enter');
    await vi.waitFor(() => expect(router.url).toBe('/heroes/joanna'));
    await fixture.whenStable();
    expect(field().value).toBe('');
  });

  it('starts at the last hero when the first key is arrow up', async () => {
    await type('ann');
    await press('ArrowUp');

    expect(active()).toBe('Joanna');
  });

  it('shows all results on plain Enter and keeps the text', async () => {
    await type('ann');
    await press('Enter');
    await vi.waitFor(() => expect(router.url).toBe('/?search=ann'));
    await fixture.whenStable();

    expect(field().value).toBe('ann');
    expect(element.querySelector('[role=listbox]')).toBeNull();
  });

  it('filters the hero list while typing there, without suggestions', async () => {
    await router.navigateByUrl('/?tier=S');
    await type('ann');
    await vi.waitFor(() => expect(router.url).toBe('/?tier=S&search=ann'));
    await fixture.whenStable();

    expect(field().value).toBe('ann');
    expect(element.querySelector('[role=listbox]')).toBeNull();
  });

  it('closes on Escape and when the focus leaves', async () => {
    await type('ann');
    await press('Escape');
    expect(element.querySelector('[role=listbox]')).toBeNull();

    await type('anna');
    expect(element.querySelector('[role=listbox]')).not.toBeNull();
    field().dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
    await fixture.whenStable();
    expect(element.querySelector('[role=listbox]')).toBeNull();
  });
});
