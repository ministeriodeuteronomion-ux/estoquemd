
// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp, FirebaseOptions } from "firebase/app";
import { getFirestore, connectFirestoreEmulator } from "firebase/firestore";
import { getStorage, connectStorageEmulator } from "firebase/storage";
import { getAuth, connectAuthEmulator } from "firebase/auth";

// --- Firebase Configuration ---
// !! CRITICAL: PLEASE DOUBLE-CHECK EVERY VALUE HERE !!
// A single typo or incorrect value will cause the app to fail, often with an
// error message like "client is offline".
// Get these values from your Firebase project console:
// Project settings > General > Your apps > Firebase SDK snippet > Config
const firebaseConfig: FirebaseOptions = {
    apiKey: "SUA_API_KEY_AQUI", // Required
    authDomain: "SEU_AUTH_DOMAIN_AQUI", // Required
    projectId: "SEU_PROJECT_ID_AQUI", // Required
    storageBucket: "estoque-md-web-app.firebasestorage.app", // Required - Make sure this is correct!
    messagingSenderId: "SEU_MESSAGING_SENDER_ID_AQUI", // Required
    appId: "SEU_APP_ID_AQUI", // Required
};

// --- Firebase App Initialization (Singleton) ---
let app;
if (!getApps().length) {
    // Basic validation to prevent common errors
    for (const [key, value] of Object.entries(firebaseConfig)) {
        if (!value || value.includes('SUA_') || value.includes('SEU_')) {
            const errorMessage = `Firebase config key "${key}" is missing or invalid. Please check your configuration in src/lib/firebase.ts`;
            console.error(errorMessage);
            // Throw an error to stop initialization if a key is missing
            throw new Error(errorMessage);
        }
    }
    console.log("Initializing Firebase with Project ID:", firebaseConfig.projectId);
    app = initializeApp(firebaseConfig);
} else {
    app = getApp();
    console.log("Reusing existing Firebase app instance.");
}

const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

// --- Emulator Connection (for development environment) ---
// If the NEXT_PUBLIC_USE_FIREBASE_EMULATOR is set to 'true' in your .env.local file,
// the app will connect to local emulators instead of the production Firebase services.
if (process.env.NEXT_PUBLIC_USE_FIREBASE_EMULATOR === 'true') {
    console.log("Connecting to Firebase Emulators");
    connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
    connectFirestoreEmulator(db, "127.0.0.1", 8080);
    connectStorageEmulator(storage, "127.0.0.1", 9199);
}

// --- Exports ---
// Export the initialized Firebase services to be used throughout the app.
export { app, auth, db, storage };
