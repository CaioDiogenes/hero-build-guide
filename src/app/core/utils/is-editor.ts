import { Signal, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';

import { AuthService } from '../services/auth.service';

export function injectIsEditor(): Signal<boolean> {
  return toSignal(inject(AuthService).isEditor$, { initialValue: false });
}
