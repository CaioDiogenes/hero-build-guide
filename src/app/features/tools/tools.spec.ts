import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';

import { HeroService } from '../../core/services/hero.service';
import { provideTestServices } from '../../testing/test-providers';
import { Tools } from './tools';

describe('Tools', () => {
  let fixture: ComponentFixture<Tools>;
  let element: HTMLElement;

  beforeEach(async () => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideTestServices(),
        {
          provide: HeroService,
          useValue: { getHeroes: () => of([{ slug: 'lora', name: 'Lora' }]) },
        },
      ],
    });

    fixture = TestBed.createComponent(Tools);
    element = fixture.nativeElement;
    await fixture.whenStable();
  });

  const change = async (selector: string, value: string, event: string) => {
    const field = element.querySelector<HTMLInputElement | HTMLSelectElement>(selector)!;
    field.value = value;
    field.dispatchEvent(new Event(event));
    await fixture.whenStable();
  };

  const search = async (text: string) => {
    await change('input[type=search]', text, 'input');
    element
      .querySelector('input[type=search]')!
      .dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    await fixture.whenStable();
  };

  const totals = () => element.querySelector('.calculator__totals')?.textContent;

  it('shows no calculator until something is chosen', () => {
    expect(totals()).toBeUndefined();
  });

  it('finds a hero by name and shows the missing copies', async () => {
    await search('lor');
    await change('#awakening-from', '11', 'change');
    await change('#awakening-same', '1', 'input');

    expect(element.querySelector('h2')?.textContent).toBe('Lora');
    expect(element.querySelectorAll('tbody tr').length).toBe(2);
    expect(element.querySelector('.calculator__totals strong')?.textContent).toBe('3');
  });

  it('finds weapons in the same search bar, without needing the apostrophe', async () => {
    await search('hunters scythe');
    expect(totals()).toContain('Source of Evil missing');
    expect(totals()).toContain('15,900');

    await search('angel');
    expect(totals()).toContain('Light of Divine missing');
    expect(totals()).toContain('850');
  });

  it('remembers the level of each weapon', async () => {
    await search('bow of doom');
    await change('#equipment-from', '20', 'change');
    await search('pit spear');
    expect(totals()).toContain('15,900');

    await search('bow of doom');
    expect(totals()).toContain('11,000');
    expect(element.querySelector<HTMLSelectElement>('#equipment-from')?.value).toBe('20');
  });

  it('clears back to the empty page but keeps saved levels', async () => {
    await search('bow of doom');
    await change('#equipment-from', '20', 'change');
    element.querySelector<HTMLButtonElement>('.tools__selected button')!.click();
    await fixture.whenStable();

    expect(element.querySelector('.tools__selected')).toBeNull();
    expect(totals()).toBeUndefined();

    await search('bow of doom');
    expect(totals()).toContain('11,000');
  });

  it('keeps the current calculator when nothing matches', async () => {
    await search('lora');
    await search('zzz');

    expect(element.querySelector('h2')?.textContent).toBe('Lora');
    expect(element.textContent).toContain('No hero or weapon matches');
  });

  it('has an icon for every weapon except the ones without artwork yet', () => {
    const weapons = fixture.componentInstance.weapons();

    expect(weapons.length).toBe(27);
    expect(weapons.filter((weapon) => !weapon.image).map((weapon) => weapon.name)).toEqual([
      "Prophet's Blessing",
    ]);
  });
});
