import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';

import { AuthService } from '../../../core/services/auth.service';
import { provideTestServices } from '../../../testing/test-providers';
import { Items } from './items';

describe('Items', () => {
  const setup = async (isEditor: boolean) => {
    TestBed.configureTestingModule({
      providers: [
        provideTestServices(),
        { provide: AuthService, useValue: { isEditor$: of(isEditor) } },
      ],
    });

    const fixture = TestBed.createComponent(Items);
    fixture.componentInstance.type.set('artifacts');
    fixture.componentInstance.query.set('pit sp');
    await fixture.whenStable();

    return fixture.nativeElement as HTMLElement;
  };

  it('lists matching items without edit buttons for visitors', async () => {
    const element = await setup(false);

    expect(element.querySelectorAll('app-item-card').length).toBe(1);
    expect(element.textContent).toContain('Pit Spear');
    expect(element.querySelector('.items__card--editable')).toBeNull();
    expect(element.textContent).not.toContain('New artifact');
  });

  it('lets editors add and update items', async () => {
    const element = await setup(true);

    expect(element.querySelector('.items__card--editable')).not.toBeNull();
    expect(element.textContent).toContain('New artifact');
  });
});
