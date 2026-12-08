import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CdkDragDrop } from '@angular/cdk/drag-drop';
import { By } from '@angular/platform-browser';
import { provideTestServices } from '../../testing/test-providers';

import { DraftHero } from '../../core/models/draft-hero.model';
import { DraftRoster } from './draft-roster/draft-roster';
import { MatchDraft } from './match-draft';
import { DragPayload, SlotRef } from './match-draft.types';

const hero = (slug: string): DraftHero => ({ slug, name: slug, kind: 'hero', artifacts: [] });

const drop = (target: SlotRef, payload: DragPayload) =>
  ({ container: { data: target }, item: { data: payload } }) as unknown as CdkDragDrop<
    SlotRef,
    unknown,
    DragPayload
  >;

describe('MatchDraft', () => {
  let component: MatchDraft;
  let fixture: ComponentFixture<MatchDraft>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MatchDraft],
      providers: [provideTestServices()],
    }).compileComponents();

    fixture = TestBed.createComponent(MatchDraft);
    component = fixture.componentInstance;
    await fixture.whenStable();
    component.startEditing();
  });

  const ally = () => component.lineup()!.ally.map((slot) => slot?.hero ?? null);
  const enemy = () => component.lineup()!.enemy.map((slot) => slot?.hero ?? null);

  it('places a roster hero into the dropped slot', () => {
    component.onDrop(drop({ side: 'ally', index: 2 }, { slug: 'anna', from: null }));

    expect(ally()[2]).toBe('anna');
    expect(component.dirty()).toBe(true);
  });

  it('swaps two heroes when one slot is dragged onto another', () => {
    component.onDrop(drop({ side: 'ally', index: 0 }, { slug: 'anna', from: null }));
    component.onDrop(drop({ side: 'ally', index: 1 }, { slug: 'zeus', from: null }));
    component.onDrop(
      drop({ side: 'ally', index: 1 }, { slug: 'anna', from: { side: 'ally', index: 0 } }),
    );

    expect(ally().slice(0, 2)).toEqual(['zeus', 'anna']);
  });

  it('places a new copy from the roster, so a hero can fill several slots', () => {
    component.onDrop(drop({ side: 'ally', index: 0 }, { slug: 'anna', from: null }));
    component.onDrop(drop({ side: 'ally', index: 4 }, { slug: 'anna', from: null }));
    component.onDrop(drop({ side: 'enemy', index: 0 }, { slug: 'anna', from: null }));

    expect(ally()[0]).toBe('anna');
    expect(ally()[4]).toBe('anna');
    expect(enemy()[0]).toBe('anna');

    component.onDrop(drop({ side: 'ally', index: 4 }, { slug: 'zeus', from: null }));
    expect(ally()[0]).toBe('anna');
    expect(ally()[4]).toBe('zeus');
  });

  it('removes a hero given back by the roster', async () => {
    component.onDrop(drop({ side: 'enemy', index: 3 }, { slug: 'anna', from: null }));
    await fixture.whenStable();
    fixture.debugElement
      .query(By.directive(DraftRoster))
      .triggerEventHandler('returned', { side: 'enemy', index: 3 });

    expect(enemy()[3]).toBeNull();
  });

  it('places via click: selected slot, else first empty slot on your side', () => {
    component.onRosterClick(hero('anna'));
    expect(ally()[0]).toBe('anna');

    component.onSlotClick('enemy', 5);
    component.onRosterClick(hero('zeus'));
    expect(enemy()[5]).toBe('zeus');
    expect(component.selectedSlot()).toBeNull();
  });

  it('discards changes on cancel', () => {
    component.onRosterClick(hero('anna'));
    component.cancelEditing();

    expect(component.editing()).toBe(false);
    expect(ally().every((slug) => slug === null)).toBe(true);
  });

  it('equips an artifact that moves with the hero when swapped', () => {
    component.onDrop(drop({ side: 'ally', index: 0 }, { slug: 'anna', from: null }));
    component.openEquip('ally', 0);
    component.onEquipChosen("Hunter's Scythe");
    component.onDrop(
      drop({ side: 'ally', index: 5 }, { slug: 'anna', from: { side: 'ally', index: 0 } }),
    );

    expect(component.slotAt('ally', 5)).toEqual({ hero: 'anna', artifact: "Hunter's Scythe" });
    expect(component.slotAt('ally', 0)).toBeNull();
    expect(component.equipSlot()).toBeNull();
  });

  it('unequips when the picker chooses nothing', () => {
    component.onRosterClick(hero('anna'));
    component.openEquip('ally', 0);
    component.onEquipChosen('Devouring Wand');
    component.openEquip('ally', 0);
    component.onEquipChosen(null);

    expect(component.slotAt('ally', 0)).toEqual({ hero: 'anna' });
  });

  it('asks before leaving only when there are unsaved changes', () => {
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false);

    expect(component.canLeave()).toBe(true);
    expect(confirm).not.toHaveBeenCalled();

    component.onRosterClick(hero('anna'));
    expect(component.canLeave()).toBe(false);

    component.cancelEditing();
    expect(component.canLeave()).toBe(true);
    confirm.mockRestore();
  });

  it('does not open the picker for an empty slot', () => {
    component.openEquip('enemy', 2);

    expect(component.equipSlot()).toBeNull();
  });
});
