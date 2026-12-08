import { TestBed } from '@angular/core/testing';

import { HeroService } from '../../../core/services/hero.service';
import { provideTestServices } from '../../../testing/test-providers';
import { HeroDraft } from '../hero-form/hero-form';
import { HeroAdd } from './hero-add';

describe('HeroAdd', () => {
  const draft = { name: "Cat's Eye" } as HeroDraft;

  beforeEach(() => {
    HTMLDialogElement.prototype.showModal = vi.fn();
    HTMLDialogElement.prototype.close = vi.fn();
  });

  const setup = (addHero: HeroService['addHero']) => {
    TestBed.configureTestingModule({ providers: [provideTestServices()] });
    TestBed.inject(HeroService).addHero = addHero;

    const component = TestBed.createComponent(HeroAdd).componentInstance;
    const created: string[] = [];
    component.created.subscribe((slug) => created.push(slug));

    return { component, created };
  };

  it('creates the hero under a slug made from its name', async () => {
    const { component, created } = setup(async (hero) => hero.slug === 'cats-eye');
    await component.onSave(draft);

    expect(created).toEqual(['cats-eye']);
  });

  it('explains when the slug is taken', async () => {
    const { component, created } = setup(async () => false);
    await component.onSave(draft);

    expect(created).toEqual([]);
    expect(component.errorMessage()).toContain('already exists');
    expect(component.saving()).toBe(false);
  });

  it('stops saving and shows an error when the write fails', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const { component } = setup(() => Promise.reject(new Error('offline')));
    await component.onSave(draft);

    expect(component.errorMessage()).toContain('Failed to add hero');
    expect(component.saving()).toBe(false);
    log.mockRestore();
  });
});
