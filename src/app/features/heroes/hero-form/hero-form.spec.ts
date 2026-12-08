import { TestBed } from '@angular/core/testing';

import { Hero } from '../../../core/models/hero.model';
import { createTestHero } from '../../../testing/test-hero';
import { provideTestServices } from '../../../testing/test-providers';
import { HeroDraft, HeroForm } from './hero-form';

describe('HeroForm', () => {
  const setup = async (hero?: Hero) => {
    TestBed.configureTestingModule({ providers: [provideTestServices()] });

    const fixture = TestBed.createComponent(HeroForm);
    const drafts: HeroDraft[] = [];
    fixture.componentInstance.submitHero.subscribe((draft) => drafts.push(draft));
    fixture.componentRef.setInput('hero', hero);
    await fixture.whenStable();

    const element = fixture.nativeElement as HTMLElement;
    const submit = async () => {
      element.querySelector('form')!.dispatchEvent(new Event('submit'));
      await fixture.whenStable();
    };
    const fill = (selector: string, value: string, event = 'input') => {
      const field = element.querySelector<HTMLInputElement>(selector)!;
      field.value = value;
      field.dispatchEvent(new Event(event));
    };

    return { fixture, element, drafts, submit, fill };
  };

  it('saves every field of an existing hero unchanged', async () => {
    const hero = createTestHero({
      title: 'The Brave',
      portrait: 'data:image/webp;base64,AAAA',
      minimumRelics: 0,
      placement: 'Back',
      stigmataTwoSet: ['Two'],
      collections: ['Cup'],
      generalTalentsPvp: ['Speed'],
      gems: ['Ruby'],
      gemTalents: ['Crit'],
      notes: ['Note'],
    });
    const { drafts, submit } = await setup(hero);
    await submit();

    const { id, slug, ...fields } = hero;
    expect(drafts).toEqual([fields]);
  });

  it('does not save the old image field', async () => {
    const hero = { ...createTestHero(), image: 'old/path.webp' } as Hero;
    const { drafts, submit } = await setup(hero);
    await submit();

    expect(drafts.length).toBe(1);
    expect(Object.keys(drafts[0])).not.toContain('image');
    expect(Object.keys(drafts[0])).not.toContain('slug');
  });

  it('trims text and leaves out emptied optional fields', async () => {
    const { drafts, submit, fill } = await setup(
      createTestHero({ title: 'The Brave', placement: 'Back' }),
    );
    fill('#hero-name', '  Annie ');
    fill('#hero-title', ' ');
    fill('#hero-placement', '');
    await submit();

    expect(drafts[0]).toMatchObject({ name: 'Annie', title: undefined, placement: undefined });
  });

  it('asks for the required fields, then saves a new hero', async () => {
    const { element, drafts, submit, fill } = await setup();
    await submit();
    expect(drafts).toEqual([]);
    expect(element.querySelector('[role=alert]')?.textContent).toContain('Enter a name');

    fill('#hero-name', 'Solari');
    fill('#hero-faction', 'god', 'change');
    fill('#hero-tier', 'S+', 'change');
    await submit();
    expect(drafts).toEqual([]);
    expect(element.textContent).toContain('Select at least one type.');

    element.querySelector<HTMLInputElement>('.hero-form__checkbox-input')!.click();
    await submit();
    expect(drafts[0]).toMatchObject({
      name: 'Solari',
      faction: 'god',
      tier: 'S+',
      types: ['Tank'],
    });
  });

  it('saves an uploaded picture and keeps edits when the live hero changes', async () => {
    const { fixture, drafts, submit, fill } = await setup(createTestHero());
    fixture.componentInstance.uploadedImage.set('data:image/webp;base64,BBBB');
    fill('#hero-name', 'Annie');
    fixture.componentRef.setInput('hero', createTestHero({ tier: 'B' }));
    await fixture.whenStable();
    await submit();

    expect(drafts[0]).toMatchObject({ name: 'Annie', portrait: 'data:image/webp;base64,BBBB' });
  });
});
