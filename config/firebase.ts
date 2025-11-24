// config/firebase.ts
import { initializeApp } from "firebase/app";
import { initializeAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// ✅ Ensure API key is defined
const apiKey = process.env.EXPO_PUBLIC_FIREBASE_API_KEY;
if (!apiKey) {
  throw new Error("EXPO_PUBLIC_FIREBASE_API_KEY is not defined in environment variables");
}

// Firebase configuration
const firebaseConfig = {
  apiKey,
  authDomain: "bunksense.firebaseapp.com",
  projectId: "bunksense",
  storageBucket: "bunksense.firebasestorage.app",
  messagingSenderId: "617076184921",
  appId: "1:617076184921:web:6600dc9f28ea14dd7c9e48",
  measurementId: "G-ERPTKKVYRR",
};

// Initialize Firebase App
const app = initializeApp(firebaseConfig);

// Initialize Auth (in-memory persistence)
export const auth = initializeAuth(app);

// Firestore
export const db = getFirestore(app);
