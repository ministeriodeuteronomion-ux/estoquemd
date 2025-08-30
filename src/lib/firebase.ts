
// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp, FirebaseOptions } from "firebase/app";
import { getFirestore, connectFirestoreEmulator, collection, doc } from "firebase/firestore";
import { getStorage, connectStorageEmulator } from "firebase/storage";
import { getAuth, connectAuthEmulator } from "firebase/auth";

// --- Firebase Configuration ---
// !! CRITICAL: PLEASE DOUBLE-CHECK EVERY VALUE HERE !!
// A single typo or incorrect value will cause the app to fail.
// Get these values from your Firebase project console:
// Project settings > General > Your apps > Firebase SDK snippet > Config
const firebaseConfig: FirebaseOptions = {
    apiKey: "AIzaSyD5Yjkn9ifDkoZlsHz8EPgt5onW3bcE7CA",
    authDomain: "SEU_AUTH_DOMAIN_AQUI",
    projectId: "SEU_PROJECT_ID_AQUI",
    storageBucket: "estoque-md-web-app.firebasestorage.app",
    messagingSenderId: "SEU_MESSAGING_SENDER_ID_AQUI",
    appId: "SEU_APP_ID_AQUI",
};

// --- Helper function to check configuration ---
const isFirebaseConfigured = () => {
    for (const [key, value] of Object.entries(firebaseConfig)) {
        if (!value || value.includes('SUA_') || value.includes('SEU_')) {
            console.warn(`Firebase config key "${key}" is missing or invalid. Firebase services will be disabled.`);
            return false;
        }
    }
    return true;
};

// --- Firebase App Initialization (Singleton) ---
let app;
let auth: ReturnType<typeof getAuth>;
let db: ReturnType<typeof getFirestore>;
let storage: ReturnType<typeof getStorage>;

const configured = isFirebaseConfigured();

if (configured) {
    if (!getApps().length) {
        console.log("Initializing Firebase with Project ID:", firebaseConfig.projectId);
        app = initializeApp(firebaseConfig);
    } else {
        app = getApp();
        console.log("Reusing existing Firebase app instance.");
    }

    auth = getAuth(app);
    db = getFirestore(app);
    storage = getStorage(app);

    // --- Emulator Connection (for development environment) ---
    if (process.env.NEXT_PUBLIC_USE_FIREBASE_EMULATOR === 'true') {
        console.log("Connecting to Firebase Emulators");
        try {
            connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
            connectFirestoreEmulator(db, "127.0.0.1", 8080);
            connectStorageEmulator(storage, "127.0.0.1", 9199);
        } catch (e) {
            console.error("Failed to connect to emulators, they may not be running.", e);
        }
    }
} else {
    console.warn("FIREBASE IS NOT CONFIGURED. App will run in offline mode.");
    // Create dummy instances if not configured to prevent crashes on import
    app = {};
    auth = {} as ReturnType<typeof getAuth>;
    db = {} as ReturnType<typeof getFirestore>;
    storage = {} as ReturnType<typeof getStorage>;
}

// --- Exports ---
// Export the initialized Firebase services to be used throughout the app.
export { app, auth, db, storage, configured as isFirebaseInitialized };
