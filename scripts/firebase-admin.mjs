import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { cert, initializeApp } from 'firebase-admin/app';

export async function initFirebaseAdmin() {
  const credentialsPath = process.env.GOOGLE_APPLICATION_CREDENTIALS;

  if (!credentialsPath) {
    console.error(
      'Set GOOGLE_APPLICATION_CREDENTIALS to the path of a Firebase service account key JSON file.',
    );
    process.exit(1);
  }

  const serviceAccount = JSON.parse(await readFile(resolve(credentialsPath), 'utf8'));

  initializeApp({
    credential: cert(serviceAccount),
  });
}
