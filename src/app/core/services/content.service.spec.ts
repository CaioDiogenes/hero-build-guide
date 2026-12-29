import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { BehaviorSubject, of } from 'rxjs';

import { AuthService } from './auth.service';
import { ContentService } from './content.service';
import { FirebaseService } from './firebase.service';

describe('ContentService', () => {
  const setup = (signedIn: boolean) => {
    const signedIn$ = new BehaviorSubject(signedIn);
    const load = vi.fn(async () => ({ collection$: () => of(['live']) }));

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: AuthService, useValue: { signedIn$ } },
        { provide: FirebaseService, useValue: { load } },
      ],
    });

    const seen: unknown[] = [];
    TestBed.inject(ContentService)
      .watch<string>('heroes', (snapshot) => snapshot.heroes as unknown as string[])
      .subscribe((content) => seen.push(content));

    return { signedIn$, load, seen, http: TestBed.inject(HttpTestingController) };
  };

  const isCopy = ({ url }: { url: string }) => url.endsWith('api/data');

  it('gives visitors the cached copy without loading the database', () => {
    const { http, load, seen } = setup(false);
    http.expectOne(isCopy).flush({ heroes: ['cached'] });

    expect(seen).toEqual([{ docs: ['cached'], live: false }]);
    expect(load).not.toHaveBeenCalled();
  });

  it('reads the database when the copy is not available', async () => {
    const { http, seen } = setup(false);
    http.expectOne(isCopy).flush('<html></html>');

    await vi.waitFor(() => expect(seen).toEqual([{ docs: ['live'], live: true }]));
  });

  it('switches to live data after signing in', async () => {
    const { http, signedIn$, seen } = setup(false);
    http.expectOne(isCopy).flush({ heroes: ['cached'] });
    signedIn$.next(true);

    await vi.waitFor(() => expect(seen.at(-1)).toEqual({ docs: ['live'], live: true }));
  });
});
