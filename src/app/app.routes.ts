import { Routes } from '@angular/router';

export const routes: Routes = [
  // The hero directory is the home page. /heroes is kept as a redirect so old links
  // and bookmarks (including ?search=/?faction= filters, which redirects preserve)
  // still work; hero details stay at /heroes/:slug.
  {
    path: '',
    title: 'Heroes | Hero Build Guide',
    loadComponent: () =>
      import('./features/heroes/hero-directory/hero-directory').then(
        (component) => component.HeroDirectory,
      ),
  },
  {
    path: 'heroes',
    pathMatch: 'full',
    redirectTo: '',
  },
  {
    path: 'heroes/:slug',
    title: 'Hero Details | Hero Build Guide',
    loadComponent: () =>
      import('./features/heroes/hero-detail/hero-detail').then((component) => component.HeroDetail),
  },
  {
    path: 'match-draft',
    title: 'Match Draft | Hero Build Guide',
    loadComponent: () =>
      import('./features/match-draft/match-draft').then((component) => component.MatchDraft),
  },
  {
    path: 'factions/:slug',
    title: 'Faction | Hero Build Guide',
    loadComponent: () =>
      import('./features/factions/faction-details/faction-details').then(
        (component) => component.FactionDetails,
      ),
  },
  {
    path: 'about',
    title: 'About | Hero Build Guide',
    loadComponent: () =>
      import('./features/about/about/about').then((component) => component.About),
  },
  {
    path: 'style-guide',
    title: 'Style Guide | Hero Build Guide',
    loadComponent: () =>
      import('./features/style-guide/style-guide').then((component) => component.StyleGuide),
  },
  {
    path: 'guide',
    title: 'Guide Library | Hero Build Guide',
    loadComponent: () =>
      import('./features/guide/guide-index/guide-index').then((component) => component.GuideIndex),
  },
  {
    path: 'guide/team-building',
    title: 'Beginner Team Building | Hero Build Guide',
    loadComponent: () =>
      import('./features/guide/beginner-team/beginner-team').then(
        (component) => component.BeginnerTeam,
      ),
  },
  {
    path: 'guide/a-hero-pve',
    title: 'A-Hero Skills for PVE | Hero Build Guide',
    loadComponent: () =>
      import('./features/guide/a-hero-pve/a-hero-pve').then((component) => component.AHeroPve),
  },
  {
    path: 'guide/cc-dot',
    title: 'CC and DOT Glossary | Hero Build Guide',
    loadComponent: () =>
      import('./features/guide/cc-dot/cc-dot').then((component) => component.CcDot),
  },
  {
    path: 'guide/acronyms-faq',
    title: 'Acronyms and FAQ | Hero Build Guide',
    loadComponent: () =>
      import('./features/guide/acronyms-faq/acronyms-faq').then(
        (component) => component.AcronymsFaq,
      ),
  },
  {
    path: 'guide/credits',
    title: 'Credits | Hero Build Guide',
    loadComponent: () =>
      import('./features/guide/credits/credits').then((component) => component.Credits),
  },
  {
    path: '**',
    redirectTo: '',
  },
];
