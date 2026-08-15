import { auth } from './firebase';
import { 
  signInWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  createUserWithEmailAndPassword
} from 'firebase/auth';

export const DEFAULT_ADMIN_EMAIL = "Bashmannaturalmedicine@gmail.com";
export const DEFAULT_ADMIN_PASSWORD = "Bashmed@2026";

export const authService = {
  /**
   * Log in with Email & Password
   */
  async login(email, password) {
    if (!auth) {
      throw new Error("Authentication service is uninitialized.");
    }

    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      return userCredential.user;
    } catch (err) {
      console.warn("Firebase Auth Error Code:", err.code, err.message);

      if (err.code === 'auth/api-key-not-valid' || err.code === 'auth/invalid-api-key' || (err.message && err.message.includes('api-key-not-valid'))) {
        throw new Error(
          "API Key Required: Please copy your Web API Key from Firebase Console (Project Settings > General > Your Apps) and paste it into your .env file as VITE_FIREBASE_API_KEY."
        );
      } else if (err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') {
        throw new Error("Email or password is incorrect.");
      } else if (err.code === 'auth/invalid-email') {
        throw new Error("Please enter a valid email address.");
      } else if (err.code === 'auth/too-many-requests') {
        throw new Error("Access temporarily disabled due to repeated failed login attempts. Please try again later.");
      } else {
        throw new Error(`Authentication error: ${err.message}`);
      }
    }
  },

  /**
   * Helper to create the default admin user if not created yet
   */
  async setupAdminAccount(email = DEFAULT_ADMIN_EMAIL, password = DEFAULT_ADMIN_PASSWORD) {
    if (!auth) throw new Error("Auth service uninitialized.");
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      return userCredential.user;
    } catch (err) {
      if (err.code === 'auth/api-key-not-valid' || (err.message && err.message.includes('api-key-not-valid'))) {
        throw new Error(
          "API Key Required: Please copy your Web API Key from Firebase Console (Project Settings > General > Your Apps) into your .env file as VITE_FIREBASE_API_KEY."
        );
      }
      if (err.code === 'auth/email-already-in-use') {
        return this.login(email, password);
      }
      throw err;
    }
  },

  async logout() {
    if (!auth) return;
    try {
      await signOut(auth);
    } catch (e) {
      console.warn("Logout note:", e);
    }
  },

  onAuthChange(callback) {
    if (!auth) {
      callback(null);
      return () => {};
    }
    return onAuthStateChanged(auth, callback);
  }
};
