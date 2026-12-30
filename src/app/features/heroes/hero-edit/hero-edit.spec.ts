import { TestBed } from '@angular/core/testing';

import { Hero } from '../../../core/models/hero.model';
import { HeroService } from '../../../core/services/hero.service';
import { stubDialog } from '../../../testing/stub-dialog';
import { createTestHero } from '../../../testing/test-hero';
import { provideTestServices } from '../../../testing/test-providers';
import { HeroEdit } from './hero-edit';

describe('HeroEdit', () => {
  const open = async (updateHero: HeroService['updateHero']) => {
    stubDialog();
    TestBed.configureTestingModule({ providers: [provideTestServices()] });
    vi.spyOn(TestBed.inject(HeroService), 'updateHero').mockImplementation(updateHero);

    const fixture = TestBed.createComponent(HeroEdit);
    const saved = vi.fn();
    fixture.componentInstance.saved.subscribe(saved);
    fixture.componentRef.setInput('hero', createTestHero());
    await fixture.whenStable();

    return { fixture, saved };
  };

  afterEach(() => vi.restoreAllMocks());

  it('saves a renamed hero under its original slug', async () => {
    const heroes: Hero[] = [];
    const { fixture, saved } = await open(async (hero) => heroes.push(hero) > 0);
    await fixture.componentInstance.onSave({ ...createTestHero(), name: 'Annie' });

    expect(heroes[0]).toMatchObject({ id: 'anna', slug: 'anna', name: 'Annie' });
    expect(saved).toHaveBeenCalledTimes(1);
  });

  it('asks before throwing away unsaved changes', async () => {
    const ask = vi.fn(() => false);
    vi.stubGlobal('confirm', ask);
    const { fixture } = await open(async () => true);
    const element: HTMLElement = fixture.nativeElement;
    const close = () => element.querySelector<HTMLButtonElement>('.modal__close')!.click();
    const name = element.querySelector<HTMLInputElement>('#hero-name')!;

    name.value = 'Annie';
    name.dispatchEvent(new Event('input'));
    close();

    expect(ask).toHaveBeenCalledTimes(1);
    vi.unstubAllGlobals();
  });

  it('keeps the popup open and explains why saving failed', async () => {
    const { fixture, saved } = await open(async () => false);
    await fixture.componentInstance.onSave(createTestHero());
    await fixture.whenStable();

    expect(fixture.nativeElement.textContent).toContain('This hero was changed or removed');
    expect(fixture.componentInstance.saving()).toBe(false);
    expect(saved).not.toHaveBeenCalled();
  });
});
