import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';

import { provideTestServices } from '../../testing/test-providers';
import { AppShell } from './app-shell';

describe('AppShell', () => {
  const setup = async () => {
    TestBed.configureTestingModule({
      providers: [provideTestServices(), provideRouter([{ path: '**', children: [] }])],
    });
    const fixture = TestBed.createComponent(AppShell);
    fixture.componentInstance.openMobileMenu();
    await fixture.whenStable();

    const menu = () => fixture.nativeElement.querySelector('.mobile-navigation');

    return { fixture, menu };
  };

  it('lists every page in the mobile menu and closes it after navigation', async () => {
    const { fixture, menu } = await setup();
    const links = [...menu().querySelectorAll('a')].map((link) => link.getAttribute('href'));
    expect(links).toEqual(expect.arrayContaining(['/', '/tools', '/match-draft', '/factions/god']));

    await TestBed.inject(Router).navigateByUrl('/tools');
    await fixture.whenStable();
    expect(menu()).toBeNull();
  });

  it('closes the mobile menu on Escape', async () => {
    const { fixture, menu } = await setup();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await fixture.whenStable();

    expect(menu()).toBeNull();
  });
});
