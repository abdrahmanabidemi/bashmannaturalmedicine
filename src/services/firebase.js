import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import { getStorage } from 'firebase/storage';

/**
 * Centralized Firebase Web SDK Initialization
 * Target Project: Bashman Natural Medicine (project ID: bashman-af0e8).
 */
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSy_bashman_natural_medicine_key",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "bashman-af0e8.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "bashman-af0e8",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "bashman-af0e8.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || ""
};

export const isFirebaseConfigured = Boolean(
  firebaseConfig.projectId && 
  firebaseConfig.projectId.trim() !== ""
);

let app = null;
let db = null;
let auth = null;
let storage = null;

if (isFirebaseConfigured) {
  try {
    app = initializeApp(firebaseConfig);
    db = getFirestore(app);
    auth = getAuth(app);
    storage = getStorage(app);
  } catch (err) {
    console.warn("Firebase initialization warning:", err.message);
  }
}

export { app, db, auth, storage };
