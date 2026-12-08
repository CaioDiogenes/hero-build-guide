import { TestBed } from '@angular/core/testing';

import { stubDialog } from '../../../testing/stub-dialog';
import { provideTestServices } from '../../../testing/test-providers';
import { ArtifactPicker } from './artifact-picker';

describe('ArtifactPicker', () => {
  it('lists recommended artifacts once, first, and can remove the current one', async () => {
    stubDialog();
    TestBed.configureTestingModule({ providers: [provideTestServices()] });
    const fixture = TestBed.createComponent(ArtifactPicker);
    const chosen: (string | null)[] = [];
    fixture.componentInstance.chosen.subscribe((name) => chosen.push(name));
    fixture.componentRef.setInput('hero', {
      slug: 'anna',
      name: 'Anna',
      kind: 'hero',
      artifacts: ['Pit Spear'],
    });
    fixture.componentRef.setInput('current', 'Pit Spear');
    await fixture.whenStable();

    const element = fixture.nativeElement as HTMLElement;
    const options = [...element.querySelectorAll<HTMLButtonElement>('.artifact-picker__option')];
    const names = options.map((option) => option.querySelector('span:last-child')!.textContent);
    expect(names[0]).toBe('Pit Spear');
    expect(new Set(names).size).toBe(27);
    expect(names.length).toBe(27);

    options[0].click();
    element.querySelector<HTMLButtonElement>('button.button--ghost')!.click();
    expect(chosen).toEqual(['Pit Spear', null]);
  });
});
