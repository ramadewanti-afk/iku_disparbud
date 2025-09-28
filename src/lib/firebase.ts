// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

// IMPORTANT: Replace the placeholder values below with your actual
// Firebase project configuration.
// You can find this in your Firebase project settings.
const firebaseConfig = {
  apiKey: "AIzaSyDFG3jTqSHGZ9CoWxG-m53gFAKE",
  authDomain: "iku-disparbud-2-f8ad7.firebaseapp.com",
  projectId: "iku-disparbud-2-f8ad7",
  storageBucket: "iku-disparbud-2-f8ad7.appspot.com",
  messagingSenderId: "587399999999",
  appId: "1:587399999999:web:1d62c728330761a1FAKE"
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
