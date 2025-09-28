// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

// IMPORTANT: Replace the placeholder values below with your actual
// Firebase project configuration.
// You can find this in your Firebase project settings.
const firebaseConfig = {
  apiKey: "AIzaSyCj584vJp522e5a-Bv9N94u2A08DRaFAKE",
  authDomain: "iku-disparbud-2.firebaseapp.com",
  projectId: "iku-disparbud-2",
  storageBucket: "iku-disparbud-2.appspot.com",
  messagingSenderId: "550309999999",
  appId: "1:550309999999:web:355c70a800d07a5111FAKE"
};

// Validate the configuration
for (const [key, value] of Object.entries(firebaseConfig)) {
  if (!value) {
    throw new Error(`Firebase config error: Missing environment variable for ${key}. Please check your .env file or Vercel environment variables.`);
  }
}


// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const db = getFirestore(app);
const auth = getAuth(app);

export { app, db, auth };
