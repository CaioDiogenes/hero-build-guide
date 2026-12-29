import { IsActiveMatchOptions } from '@angular/router';

export interface NavigationLink {
  label: string;
  route: string;
  activeOptions: IsActiveMatchOptions | { exact: boolean };
}

export const HOME_LINK_ACTIVE_OPTIONS: IsActiveMatchOptions = {
  paths: 'exact',
  queryParams: 'ignored',
  matrixParams: 'ignored',
  fragment: 'ignored',
};

const section = (label: string, route: string): NavigationLink => ({
  label,
  route,
  activeOptions: { exact: false },
});

export const MAIN_LINKS: NavigationLink[] = [
  { label: 'Heroes', route: '/', activeOptions: HOME_LINK_ACTIVE_OPTIONS },
  section('Match draft', '/match-draft'),
  section('Tools', '/tools'),
  section('Updates', '/updates'),
];

export const HEADER_LINKS: NavigationLink[] = [...MAIN_LINKS, section('Guide', '/guide')];

export const GUIDE_LINKS: NavigationLink[] = [
  { label: 'Guide library', route: '/guide', activeOptions: { exact: true } },
  section('Introduction', '/about'),
  section('Team building', '/guide/team-building'),
  section('A-Hero PVE', '/guide/a-hero-pve'),
  section('CC and DOT', '/guide/cc-dot'),
  section('Acronyms and FAQ', '/guide/acronyms-faq'),
  section('Credits', '/guide/credits'),
];
