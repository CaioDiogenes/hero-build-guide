import { initializeApp } from 'firebase/app';
import {
  GoogleAuthProvider,
  getAuth,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDocs,
  initializeFirestore,
  onSnapshot,
  persistentLocalCache,
  persistentMultipleTabManager,
  query,
  runTransaction,
  serverTimestamp,
  where,
} from 'firebase/firestore';
import { Observable, shareReplay } from 'rxjs';

import { FIREBASE_CONFIG } from '../constants/firebase.config';
import { FirebaseClient, SessionUser } from '../models/firebase-client.model';

export function createFirebaseClient(): FirebaseClient {
  const app = initializeApp(FIREBASE_CONFIG);
  const database = initializeFirestore(app, {
    localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
  });
  const auth = getAuth(app);

  const user$ = new Observable<SessionUser | null>((subscriber) =>
    onAuthStateChanged(
      auth,
      (user) => subscriber.next(user),
      (error) => subscriber.error(error),
    ),
  ).pipe(shareReplay({ bufferSize: 1, refCount: true }));

  return {
    user$,

    collection$: <T>(name: string, idField?: string) =>
      new Observable<T[]>((subscriber) =>
        onSnapshot(
          collection(database, name),
          (snapshot) =>
            subscriber.next(
              snapshot.docs.map(
                (item) => ({ ...item.data(), ...(idField ? { [idField]: item.id } : {}) }) as T,
              ),
            ),
          (error) => subscriber.error(error),
        ),
      ),

    exists$: (collectionName, id) =>
      new Observable<boolean>((subscriber) =>
        onSnapshot(
          doc(database, collectionName, id),
          (snapshot) => subscriber.next(snapshot.exists()),
          (error) => subscriber.error(error),
        ),
      ),

    async signIn() {
      await signInWithPopup(auth, new GoogleAuthProvider());
    },

    signOut: () => signOut(auth),

    async heroHistory(slug) {
      const edits = await getDocs(
        query(collection(database, 'heroEdits'), where('heroSlug', '==', slug)),
      );

      return edits.docs
        .map((edit) => {
          const data = edit.data();

          return {
            id: edit.id,
            editor: data['editorEmail'] ?? null,
            at: data['timestamp']?.toDate() ?? null,
            previous: data['previousValue'] ?? null,
            next: data['newValue'] ?? {},
          };
        })
        .sort((first, second) => (second.at?.getTime() ?? 0) - (first.at?.getTime() ?? 0));
    },

    write({ path, value, audit, allowed = () => true }) {
      const valueRef = doc(database, ...path);
      const auditRef = doc(collection(database, audit.collection));
      const stampRef = doc(database, 'meta', 'content');
      const editor = auth.currentUser;

      return runTransaction(database, async (transaction) => {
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
        transaction.set(stampRef, { updatedAt: serverTimestamp() });

        return true;
      });
    },
  };
}
