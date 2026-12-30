import { TestBed } from '@angular/core/testing';

import { provideTestServices } from '../../testing/test-providers';
import { Sidebar } from './sidebar';

describe('Sidebar', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideTestServices()] });
  });

  const render = async () => {
    const fixture = TestBed.createComponent(Sidebar);
    await fixture.whenStable();

    const element: HTMLElement = fixture.nativeElement;
    const toggle = () => element.querySelector<HTMLButtonElement>('.sidebar__toggle')!;
    const factionTitle = () =>
      element.querySelector('a[data-faction="god"]')!.getAttribute('title');

    return { fixture, element, toggle, factionTitle };
  };

  it('collapses to icons that keep their names, and expands again', async () => {
    const { fixture, element, toggle, factionTitle } = await render();
    expect(toggle().getAttribute('aria-expanded')).toBe('true');
    expect(factionTitle()).toBeNull();

    toggle().click();
    await fixture.whenStable();
    expect(element.classList).toContain('collapsed');
    expect(toggle().getAttribute('aria-label')).toBe('Expand sidebar');
    expect(factionTitle()).toBe('God');

    toggle().click();
    await fixture.whenStable();
    expect(element.classList).not.toContain('collapsed');
  });

  it('remembers that it was collapsed', async () => {
    const first = await render();
    first.toggle().click();
    await first.fixture.whenStable();
    first.fixture.destroy();

    const second = await render();
    expect(second.element.classList).toContain('collapsed');
  });
});
