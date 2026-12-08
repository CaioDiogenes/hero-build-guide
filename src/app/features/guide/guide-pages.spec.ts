import { HttpTestingController } from '@angular/common/http/testing';
import { Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import aHeroPve from '../../../../public/data/guide/a-hero-pve.json';
import acronymsFaq from '../../../../public/data/guide/acronyms-faq.json';
import beginnerTeam from '../../../../public/data/guide/beginner-team-building.json';
import ccDot from '../../../../public/data/guide/cc-dot.json';
import credits from '../../../../public/data/guide/credits.json';
import introduction from '../../../../public/data/guide/introduction.json';
import navigation from '../../../../public/data/guide/navigation.json';
import { provideTestServices } from '../../testing/test-providers';
import { About } from '../about/about/about';
import { AHeroPve } from './a-hero-pve/a-hero-pve';
import { AcronymsFaq } from './acronyms-faq/acronyms-faq';
import { BeginnerTeam } from './beginner-team/beginner-team';
import { CcDot } from './cc-dot/cc-dot';
import { Credits } from './credits/credits';
import { GuideIndex } from './guide-index/guide-index';

interface GuidePage {
  page: Type<unknown>;
  file: string;
  data: object;
  text: string;
  option?: string;
}

const PAGES: GuidePage[] = [
  { page: About, file: 'introduction', data: introduction, text: introduction.title },
  { page: GuideIndex, file: 'navigation', data: navigation, text: navigation.items[0].title },
  {
    page: BeginnerTeam,
    file: 'beginner-team-building',
    data: beginnerTeam,
    text: beginnerTeam.roles[0].title,
  },
  { page: Credits, file: 'credits', data: credits, text: credits.contributors[0].name },
  {
    page: AHeroPve,
    file: 'a-hero-pve',
    data: aHeroPve,
    text: aHeroPve.heroes[1].name,
    option: 'Healing',
  },
  {
    page: CcDot,
    file: 'cc-dot',
    data: ccDot,
    text: ccDot.crowdControl[0].name,
    option: 'Ultimate',
  },
  {
    page: AcronymsFaq,
    file: 'acronyms-faq',
    data: acronymsFaq,
    text: acronymsFaq.faq[0].question,
    option: 'Role',
  },
];

describe('guide pages', () => {
  const open = async ({ page, file, data }: GuidePage, fails = false) => {
    TestBed.configureTestingModule({ providers: [provideTestServices()] });
    const fixture = TestBed.createComponent(page);
    fixture.detectChanges();

    const request = TestBed.inject(HttpTestingController).expectOne(({ url }) =>
      url.endsWith(`data/guide/${file}.json`),
    );
    request.flush(fails ? '' : data, fails ? { status: 500, statusText: 'Failed' } : undefined);
    await fixture.whenStable();

    const element = fixture.nativeElement as HTMLElement;
    const fill = async (selector: string, value: string) => {
      const field = element.querySelector<HTMLInputElement>(selector)!;
      field.value = value;
      field.dispatchEvent(new Event(selector === 'select' ? 'change' : 'input'));
      await fixture.whenStable();
    };
    const clear = async () => {
      element.querySelector<HTMLButtonElement>('button.button--ghost')!.click();
      await fixture.whenStable();
    };

    return { element, fill, clear };
  };

  for (const guidePage of PAGES) {
    it(`shows the content of ${guidePage.file}`, async () => {
      const { element } = await open(guidePage);

      expect(element.textContent).toContain(guidePage.text);
    });

    it(`explains when ${guidePage.file} cannot be loaded`, async () => {
      const { element } = await open(guidePage, true);

      expect(element.textContent).toContain('Unable to load');
    });
  }

  for (const guidePage of PAGES.filter(({ option }) => option)) {
    it(`filters ${guidePage.file} by text and option, and clears the filters`, async () => {
      const { element, fill, clear } = await open(guidePage);
      const cards = () => element.querySelectorAll('app-panel').length;
      const all = cards();

      await fill('input', 'zzzz');
      expect(cards()).toBeLessThan(all);
      expect(element.textContent).not.toContain(guidePage.text);

      await fill('input', ` ${guidePage.text.toUpperCase()} `);
      expect(element.textContent).toContain(guidePage.text);

      await clear();
      expect(cards()).toBe(all);

      await fill('select', guidePage.option!);
      expect(cards()).toBeGreaterThan(0);
      expect(cards()).toBeLessThan(all);
    });
  }
});
