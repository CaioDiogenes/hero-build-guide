import { CdkDropList } from '@angular/cdk/drag-drop';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import { DraftHero } from '../../../core/models/draft-hero.model';
import { provideTestServices } from '../../../testing/test-providers';
import { SlotRef } from '../match-draft.types';
import { DraftRoster } from './draft-roster';

describe('DraftRoster', () => {
  const heroes: DraftHero[] = [
    { slug: 'a-hero:wolf', name: 'Wolf', kind: 'a-hero', artifacts: [] },
    { slug: 'bella', name: 'Bella', kind: 'hero', faction: 'dark', tier: 'A', artifacts: [] },
    { slug: 'zeus', name: 'Zeus', kind: 'hero', faction: 'god', tier: 'S+', artifacts: [] },
  ];
  let fixture: ComponentFixture<DraftRoster>;
  let element: HTMLElement;

  beforeEach(async () => {
    TestBed.configureTestingModule({ providers: [provideTestServices()] });
    fixture = TestBed.createComponent(DraftRoster);
    fixture.componentRef.setInput('heroes', heroes);
    element = fixture.nativeElement;
    await fixture.whenStable();
  });

  const names = () =>
    [...element.querySelectorAll('.draft-hero-card__name')].map((name) => name.textContent);

  const choose = async (label: string) => {
    element.querySelector<HTMLButtonElement>(`[aria-label="${label}"]`)!.click();
    await fixture.whenStable();
  };

  it('sorts by tier and filters by faction, A-heroes and name', async () => {
    expect(names()).toEqual(['Zeus', 'Bella', 'Wolf']);

    await choose('Dark');
    expect(names()).toEqual(['Bella']);

    await choose('A-heroes');
    expect(names()).toEqual(['Wolf']);

    fixture.componentInstance.search.set('zeus');
    await fixture.whenStable();
    expect(element.textContent).toContain('No heroes match.');
  });

  it('gives back a hero dragged from the board, not one dragged within the roster', () => {
    const returned: SlotRef[] = [];
    fixture.componentInstance.returned.subscribe((slot) => returned.push(slot));
    const list = fixture.debugElement.query(By.directive(CdkDropList));
    const drop = (from: SlotRef | null) =>
      list.triggerEventHandler('cdkDropListDropped', { item: { data: { slug: 'zeus', from } } });

    drop(null);
    drop({ side: 'enemy', index: 3 });

    expect(returned).toEqual([{ side: 'enemy', index: 3 }]);
  });
});
