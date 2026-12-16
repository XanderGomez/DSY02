/**
 * @file client.ts
 * @brief Source module for firestore functionality.
 */

import { initializeApp } from 'firebase/app';
import { initializeAuth, inMemoryPersistence } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

/**
 * initializeCloud provides an application operation.
 * @param props Input values and callbacks; see the function signature.
 * @return The operation result.
 */
export function initializeCloud() {
  const options = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
    appId: import.meta.env.VITE_FIREBASE_APP_ID,
  };
  if (Object.values(options).some((value) => !value?.trim())) {
    throw new Error('Missing Firebase web configuration. Check .env.local and restart the app.');
  }
  const app = initializeApp(options);
  return { auth: initializeAuth(app, { persistence: inMemoryPersistence }), db: getFirestore(app) };
}
