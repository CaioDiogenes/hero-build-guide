import { IsActiveMatchOptions } from '@angular/router';

import type { NavIconName } from '../../shared/components/nav-icon/nav-icon';

export interface NavigationLink {
  label: string;
  route: string;
  icon: NavIconName;
  activeOptions: IsActiveMatchOptions | { exact: boolean };
}

export const HOME_LINK_ACTIVE_OPTIONS: IsActiveMatchOptions = {
  paths: 'exact',
  queryParams: 'ignored',
  matrixParams: 'ignored',
  fragment: 'ignored',
};

const section = (label: string, route: string, icon: NavIconName): NavigationLink => ({
  label,
  route,
  icon,
  activeOptions: { exact: false },
});

export const MAIN_LINKS: NavigationLink[] = [
  { label: 'Heroes', route: '/', icon: 'heroes', activeOptions: HOME_LINK_ACTIVE_OPTIONS },
  section('Match draft', '/match-draft', 'draft'),
  section('Tools', '/tools', 'tools'),
  section('Updates', '/updates', 'updates'),
];

export const HEADER_LINKS: NavigationLink[] = [
  ...MAIN_LINKS,
  section('Guide', '/guide', 'library'),
];

export const GUIDE_LINKS: NavigationLink[] = [
  { label: 'Guide library', route: '/guide', icon: 'library', activeOptions: { exact: true } },
  section('Introduction', '/about', 'info'),
  section('Team building', '/guide/team-building', 'team'),
  section('A-Hero PVE', '/guide/a-hero-pve', 'battle'),
  section('CC and DOT', '/guide/cc-dot', 'effects'),
  section('Acronyms and FAQ', '/guide/acronyms-faq', 'help'),
  section('Credits', '/guide/credits', 'credits'),
];
