// config/firebase.ts
import { initializeApp } from "firebase/app";
import { initializeAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Firebase config
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyDhVO-Aae3SVCyNURCJio6MU8d6ISaDifM",
  authDomain: "bunksense.firebaseapp.com",
  projectId: "bunksense",
  storageBucket: "bunksense.firebasestorage.app",
  messagingSenderId: "617076184921",
  appId: "1:617076184921:web:6600dc9f28ea14dd7c9e48",
  measurementId: "G-ERPTKKVYRR"
};

// Initialize Firebase App
const app = initializeApp(firebaseConfig);

// ✅ Initialize Auth (without AsyncStorage)
export const auth = initializeAuth(app); // in-memory persistence works in React Native

// Firestore
export const db = getFirestore(app);
