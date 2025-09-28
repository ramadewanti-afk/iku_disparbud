
// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  "projectId": "studio-6196723523-ecbc2",
  "appId": "1:213038224953:web:10c6fcfd36c3a025329fe8",
  "apiKey": "AIzaSyDxHuCtAmiuJriFy5yZVp-eRxTcCg9g2bQ",
  "authDomain": "studio-6196723523-ecbc2.firebaseapp.com",
  "measurementId": "",
  "messagingSenderId": "213038224953"
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const db = getFirestore(app);

export { app, db };
