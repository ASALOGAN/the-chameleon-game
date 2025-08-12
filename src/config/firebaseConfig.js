// npm install firebase
// src/config/firebaseConfig.js
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// Main Firebase config
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID,
};

// Optional: separate storage config (if using a different Firebase project for storage)
const storageConfig = {
  apiKey: import.meta.env.VITE_STORAGE_API_KEY,
  authDomain: import.meta.env.VITE_STORAGE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_STORAGE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_STORAGE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_STORAGE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_STORAGE_APP_ID,
};

// Initialize apps
const app = initializeApp(firebaseConfig);
const storageApp = initializeApp(storageConfig, "storageApp"); // ✅ give a name

// Export services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(storageApp);


