import { Injectable } from '@angular/core';
import { ReplaySubject } from 'rxjs';

import { FirebaseClient } from '../models/firebase-client.model';

@Injectable({
  providedIn: 'root',
})
export class FirebaseService {
  private client?: Promise<FirebaseClient>;
  private readonly loaded = new ReplaySubject<FirebaseClient>(1);

  readonly client$ = this.loaded.asObservable();

  load(): Promise<FirebaseClient> {
    this.client ??= import('../firebase/firebase-client').then(
      ({ createFirebaseClient }) => {
        const client = createFirebaseClient();
        this.loaded.next(client);

        return client;
      },
      (error) => {
        this.client = undefined;
        throw error;
      },
    );

    return this.client;
  }
}
