import { Observable, catchError, map, of } from 'rxjs';

export interface GuideResult<T> {
  guide?: T;
  error: boolean;
}

export function toGuideResult<T>(guide$: Observable<T>): Observable<GuideResult<T>> {
  return guide$.pipe(
    map((guide): GuideResult<T> => ({ guide, error: false })),
    catchError(() => of({ error: true })),
  );
}
