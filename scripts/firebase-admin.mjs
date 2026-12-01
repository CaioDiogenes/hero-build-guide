// Shared Firebase Admin SDK bootstrap for the scripts in this directory. Reads the
// service account key path from GOOGLE_APPLICATION_CREDENTIALS and initializes the
// Admin app — callers then use firebase-admin/firestore and firebase-admin/auth as
// usual to get Firestore/Auth instances.
//
// Usage:
//   GOOGLE_APPLICATION_CREDENTIALS=/path/to/service-account.json node scripts/<script>.mjs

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
