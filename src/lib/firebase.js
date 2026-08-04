import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth, signInAnonymously, onAuthStateChanged } from "firebase/auth";

// All values come from your own Firebase project's config.
// Create a .env file at the project root (see .env.example) and fill these in.
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey && firebaseConfig.projectId
);

let app, db, auth;

if (isFirebaseConfigured) {
  app = initializeApp(firebaseConfig);
  db = getFirestore(app);
  auth = getAuth(app);
} else {
  // eslint-disable-next-line no-console
  console.warn(
    "[Rasta] Firebase env vars are missing. The app will run in local demo mode " +
      "using seed data only \u2014 reporting and verification will not persist. " +
      "Add your Firebase config to .env to enable the full backend."
  );
}

/** Ensures every visitor has an anonymous Firebase Auth session, so reports
 *  and verifications can be attributed to a user without a login screen. */
export function ensureAnonymousAuth(callback) {
  if (!isFirebaseConfigured) {
    callback(null);
    return () => {};
  }
  const unsubscribe = onAuthStateChanged(auth, (user) => {
    if (user) {
      callback(user);
    } else {
      signInAnonymously(auth).catch((err) => {
        // eslint-disable-next-line no-console
        console.error("[Rasta] Anonymous sign-in failed:", err);
        callback(null);
      });
    }
  });
  return unsubscribe;
}

export { app, db, auth };
