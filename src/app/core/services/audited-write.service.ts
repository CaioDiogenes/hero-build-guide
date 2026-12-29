import { Injectable, inject } from '@angular/core';

import { AuditedWrite } from '../models/firebase-client.model';
import { FirebaseService } from './firebase.service';

@Injectable({
  providedIn: 'root',
})
export class AuditedWriteService {
  private readonly firebase = inject(FirebaseService);

  async write(write: AuditedWrite): Promise<boolean> {
    const client = await this.firebase.load();

    return client.write(write);
  }
}
