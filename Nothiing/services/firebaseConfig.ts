
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { initializeFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import { getAnalytics } from 'firebase/analytics';

// Your web app's Firebase configuration (Linked to 'nothiing')
const firebaseConfig = {
  apiKey: "AIzaSyBOpxawym507p_FastToq6o6uAjeIsLaec",
  authDomain: "nothiing.firebaseapp.com",
  projectId: "nothiing",
  storageBucket: "nothiing.firebasestorage.app",
  messagingSenderId: "473893522",
  appId: "1:473893522:web:6a0c3c14d662f2a4a6b44b",
  measurementId: "G-ES69DCY79G"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);

/**
 * FIX: Using initializeFirestore with experimentalForceLongPolling to solve
 * the 'code=unavailable' and Firestore backend reachability issues.
 */
export const db = initializeFirestore(app, {
  experimentalForceLongPolling: true,
  useFetchStreams: false,
});

export const storage = getStorage(app);

// Analytics is optional
export const analytics = typeof window !== 'undefined' ? getAnalytics(app) : null;

/**
 * Checks if the vault is currently connected to a real Firebase instance.
 */
export const isFirebaseConfigured = () => {
  return firebaseConfig.apiKey !== "AIzaSy..." && !!firebaseConfig.apiKey;
};
