import { inject } from '@angular/core';
import { NavigationError } from '@angular/router';

import { AppPathService } from '../services/app-path.service';

const CHUNK_ERROR = /dynamically imported module|importing a module script failed/i;
const RELOADED_KEY = 'hbg-reloaded-for';

export function reloadOnMissingChunk({ error, url }: NavigationError): void {
  const address = inject(AppPathService).getUrl(url.slice(1));

  if (CHUNK_ERROR.test(String(error)) && sessionStorage.getItem(RELOADED_KEY) !== address) {
    sessionStorage.setItem(RELOADED_KEY, address);
    location.assign(address);
  }
}
