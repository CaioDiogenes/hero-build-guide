import { Injectable, Injector, inject, runInInjectionContext } from '@angular/core';
import { Auth } from '@angular/fire/auth';
import {
  Firestore,
  collection,
  doc,
  runTransaction,
  serverTimestamp,
} from '@angular/fire/firestore';

export interface AuditedWrite {
  path: [collection: string, id: string];
  value: object;
  audit: { collection: string; target: Record<string, string> };
  allowed?: (exists: boolean, live: unknown) => boolean;
}

@Injectable({
  providedIn: 'root',
})
export class AuditedWriteService {
  private readonly firestore = inject(Firestore);
  private readonly auth = inject(Auth);
  private readonly injector = inject(Injector);

  write({ path, value, audit, allowed = () => true }: AuditedWrite): Promise<boolean> {
    return runInInjectionContext(this.injector, () => {
      const valueRef = doc(this.firestore, ...path);
      const auditRef = doc(collection(this.firestore, audit.collection));
      const editor = this.auth.currentUser;

      return runTransaction(this.firestore, async (transaction) => {
        const live = await transaction.get(valueRef);

        if (!allowed(live.exists(), live.data())) {
          return false;
        }

        transaction.set(valueRef, value);
        transaction.set(auditRef, {
          ...audit.target,
          editorUid: editor?.uid ?? null,
          editorEmail: editor?.email ?? null,
          previousValue: live.data() ?? null,
          newValue: value,
          timestamp: serverTimestamp(),
        });

        return true;
      });
    });
  }
}
