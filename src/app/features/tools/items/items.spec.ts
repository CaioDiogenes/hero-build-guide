import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';

import { AuthService } from '../../../core/services/auth.service';
import { HeroService } from '../../../core/services/hero.service';
import { stubDialog } from '../../../testing/stub-dialog';
import { createTestHero } from '../../../testing/test-hero';
import { provideTestServices } from '../../../testing/test-providers';
import { Items } from './items';

describe('Items', () => {
  const setup = async (isEditor: boolean) => {
    stubDialog();
    TestBed.configureTestingModule({
      providers: [
        provideTestServices(),
        { provide: AuthService, useValue: { isEditor$: of(isEditor) } },
        {
          provide: HeroService,
          useValue: {
            getHeroes: () => of([createTestHero()]),
            getDistinctValues: () => of(['Pit Spear']),
          },
        },
      ],
    });

    const fixture = TestBed.createComponent(Items);
    fixture.componentInstance.type.set('artifacts');
    fixture.componentInstance.query.set('pit sp');
    await fixture.whenStable();

    const element = fixture.nativeElement as HTMLElement;
    const openItem = async () => {
      element.querySelector<HTMLButtonElement>('.items__card')!.click();
      await fixture.whenStable();
    };

    return { element, openItem };
  };

  it('shows visitors which heroes use an item, without edit buttons', async () => {
    const { element, openItem } = await setup(false);

    expect(element.querySelectorAll('app-item-card').length).toBe(1);
    expect(element.textContent).not.toContain('New artifact');

    await openItem();
    expect(element.querySelector('.items__heroes a')?.getAttribute('href')).toBe('/heroes/anna');
    expect(element.textContent).not.toContain('Change picture');
  });

  it('lets editors add and update items', async () => {
    const { element, openItem } = await setup(true);
    expect(element.textContent).toContain('New artifact');

    await openItem();
    expect(element.textContent).toContain('Change picture');
  });
});
