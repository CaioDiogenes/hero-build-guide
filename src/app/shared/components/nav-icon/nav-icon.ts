import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

const NAV_ICON_PATHS = {
  heroes: 'M4 4h6v6H4zm10 0h6v6h-6zM4 14h6v6H4zm10 0h6v6h-6z',
  draft: 'M4 5h16v14H4zm8 0v14M4 12h16',
  tools: 'M14.7 6.3a4 4 0 0 0-5.2 5.2L3 18l3 3 6.5-6.5a4 4 0 0 0 5.2-5.2l-2.6 2.6-2.4-.6-.6-2.4z',
  updates: 'M6 9a6 6 0 0 1 12 0c0 6 2 8 2 8H4s2-2 2-8m4 11a2 2 0 0 0 4 0',
  library: 'M12 7C10 5 7 4.5 3 5v13c4-.5 7 0 9 2 2-2 5-2.5 9-2V5c-4-.5-7 0-9 2zm0 0v13',
  info: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zm0-10v5m0-8.5v.01',
  team: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zm-6 9a6 6 0 0 1 12 0m1-15.7a3.5 3.5 0 0 1 0 6.4m2 3.9a6 6 0 0 1 3 5.4',
  battle: 'M14.5 17.5 3 6V3h3l11.5 11.5M13 19l6-6m-3 3 4 4m-1 1 2-2',
  effects: 'M13 2 4 14h7l-1 8 9-12h-7z',
  help: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.5 9.5A2.5 2.5 0 1 1 13 11.8c-.7.3-1 .9-1 1.7m0 3v.01',
  credits: 'm12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9z',
  collapse: 'm11 17-5-5 5-5m7 10-5-5 5-5',
  close: 'M6 6l12 12M18 6 6 18',
  menu: 'M4 7h16M4 12h16M4 17h16',
  up: 'm6 11 6-6 6 6m-6-6v14',
} as const;

export type NavIconName = keyof typeof NAV_ICON_PATHS;

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-nav-icon',
  template: '<svg viewBox="0 0 24 24"><path [attr.d]="path()" /></svg>',
  styleUrl: './nav-icon.scss',
  host: {
    'aria-hidden': 'true',
  },
})
export class NavIcon {
  readonly name = input.required<NavIconName>();

  readonly path = computed(() => NAV_ICON_PATHS[this.name()]);
}
