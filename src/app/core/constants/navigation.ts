import { IsActiveMatchOptions } from '@angular/router';

// routerLinkActive options for links to the home page (the hero directory): only
// an exact "/" counts, but directory filters in the query string (?search=,
// ?faction=, …) must not switch the highlight off.
export const HOME_LINK_ACTIVE_OPTIONS: IsActiveMatchOptions = {
  paths: 'exact',
  queryParams: 'ignored',
  matrixParams: 'ignored',
  fragment: 'ignored',
};
