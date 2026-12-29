const KEY = 'hbg-signed-in';
const AUTH_DATABASE = 'firebaseLocalStorageDb';

export function rememberSignIn(signedIn: boolean): void {
  try {
    localStorage.setItem(KEY, signedIn ? '1' : '0');
  } catch {
    return;
  }
}

export async function mayBeSignedIn(): Promise<boolean> {
  try {
    const stored = localStorage.getItem(KEY);

    if (stored !== null) {
      return stored === '1';
    }

    const databases = (await indexedDB.databases?.()) ?? [];

    return databases.some(({ name }) => name === AUTH_DATABASE);
  } catch {
    return false;
  }
}
