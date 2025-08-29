
// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp, FirebaseOptions } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import { getAuth, connectAuthEmulator } from "firebase/auth";

let app;
let auth;
let db;
let storage;

// Singleton pattern to initialize Firebase app
const initializeFirebaseApp = (config: FirebaseOptions) => {
    if (!getApps().length) {
        app = initializeApp(config);
    } else {
        app = getApp();
    }
    auth = getAuth(app);
    db = getFirestore(app);
    storage = getStorage(app);
};

// Main initialization logic
if (process.env.NEXT_PUBLIC_USE_FIREBASE_EMULATOR === 'true') {
    // In emulator mode, use a dummy config and connect to emulators
    const firebaseConfig = {
      "projectId": "demo-project",
      "appId": "demo-app-id",
      "storageBucket": "demo.appspot.com",
      "apiKey": "demo-api-key",
      "authDomain": "demo.firebaseapp.com",
      "messagingSenderId": "demo-sender-id"
    };
    initializeFirebaseApp(firebaseConfig);
    connectAuthEmulator(auth, "http://localhost:9099", { disableWarnings: true });
} else if (typeof window !== 'undefined') {
    // On the client-side, fetch config from API
    // This avoids exposing server-only credentials to the client
    fetch('/api/firebase-config')
        .then(response => response.json())
        .then(config => {
            if (config.projectId) {
                initializeFirebaseApp(config);
            }
        })
        .catch(error => console.error("Failed to fetch Firebase config:", error));
} else {
    // On the server-side, use environment variables directly
    const firebaseConfig = {
      projectId: process.env.FIREBASE_PROJECT_ID,
      appId: process.env.FIREBASE_APP_ID,
      storageBucket: process.env.FIREBASE_STORAGE_BUCKET,
      apiKey: process.env.FIREBASE_API_KEY,
      authDomain: process.env.FIREBASE_AUTH_DOMAIN,
      messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID,
    };
    initializeFirebaseApp(firebaseConfig);
}


export { app, db, storage, auth };
