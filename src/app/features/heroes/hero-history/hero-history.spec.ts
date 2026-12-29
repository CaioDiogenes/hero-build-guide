import { TestBed } from '@angular/core/testing';

import { HeroService } from '../../../core/services/hero.service';
import { stubDialog } from '../../../testing/stub-dialog';
import { createTestHero } from '../../../testing/test-hero';
import { provideTestServices } from '../../../testing/test-providers';
import { HeroHistory } from './hero-history';

describe('HeroHistory', () => {
  const before = { ...createTestHero(), name: 'Old name', image: 'unused' };

  const open = async () => {
    stubDialog();
    TestBed.configureTestingModule({ providers: [provideTestServices()] });
    const heroes = TestBed.inject(HeroService);
    vi.spyOn(heroes, 'getHistory').mockResolvedValue([
      { id: 'edit', editor: 'editor@example.com', at: null, previous: before, next: {} },
      { id: 'first', editor: null, at: null, previous: null, next: before },
    ]);
    const restore = vi.spyOn(heroes, 'restoreHero').mockResolvedValue(false);

    const fixture = TestBed.createComponent(HeroHistory);
    fixture.componentRef.setInput('hero', createTestHero());
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;
    const click = async (label: string) => {
      const buttons = Array.from(element.querySelectorAll('button'));
      buttons.find((button) => button.textContent?.trim() === label)!.click();
      await fixture.whenStable();
    };

    return { element, restore, click };
  };

  afterEach(() => vi.restoreAllMocks());

  it('says only that loading failed when the history cannot be read', async () => {
    stubDialog();
    TestBed.configureTestingModule({ providers: [provideTestServices()] });
    vi.spyOn(TestBed.inject(HeroService), 'getHistory').mockRejectedValue(new Error('denied'));
    vi.spyOn(console, 'error').mockImplementation(() => undefined);

    const fixture = TestBed.createComponent(HeroHistory);
    fixture.componentRef.setInput('hero', createTestHero());
    await fixture.whenStable();

    expect(fixture.nativeElement.textContent).toContain('could not be loaded');
    expect(fixture.nativeElement.textContent).not.toContain('No changes recorded');
  });

  it('lists the changes and restores only after confirming', async () => {
    const { element, restore, click } = await open();
    expect(element.textContent).toContain('editor@example.com');
    expect(element.textContent).toContain('Added the hero');

    await click('Undo this change');
    expect(restore).not.toHaveBeenCalled();

    await click('Restore');
    expect(restore).toHaveBeenCalledWith(createTestHero(), before);
    expect(element.textContent).toContain('This hero was just changed');
  });
});
