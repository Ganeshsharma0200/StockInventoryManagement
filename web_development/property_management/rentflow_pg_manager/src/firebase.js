// ============================================
// 🔥 FIREBASE CONFIGURATION
// ============================================
// To enable cloud features (real auth + database):
// 1. Go to https://console.firebase.google.com
// 2. Create a new project called "rentflow"
// 3. Enable Authentication → Email/Password
// 4. Enable Cloud Firestore
// 5. Go to Project Settings → Your apps → Add Web App
// 6. Copy your config below
// ============================================

import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || '',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || '',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || '',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || '',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '',
};

// Check if Firebase is configured
export const isFirebaseEnabled = !!firebaseConfig.apiKey && firebaseConfig.apiKey !== '';

let app = null;
let auth = null;
let db = null;

if (isFirebaseEnabled) {
  try {
    app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    db = getFirestore(app);
    console.log('🔥 Firebase connected successfully');
  } catch (error) {
    console.warn('Firebase init failed, falling back to localStorage:', error.message);
  }
}

export { app, auth, db };
