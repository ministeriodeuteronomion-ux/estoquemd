
// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp, FirebaseOptions } from "firebase/app";
import { getFirestore, connectFirestoreEmulator } from "firebase/firestore";
import { getStorage, connectStorageEmulator } from "firebase/storage";
import { getAuth, connectAuthEmulator } from "firebase/auth";

// --- Firebase Configuration ---
// These details are taken directly from your project's Firebase console.
const firebaseConfig: FirebaseOptions = {
    apiKey: "AIzaSyD5Yjkn9ifDkoZlsHz8EPgt5onW3bcE7CA",
    authDomain: "estoque-md-web-app.firebaseapp.com",
    projectId: "estoque-md-web-app",
    storageBucket: "estoque-md-web-app.firebasestorage.app",
    messagingSenderId: "224024420602",
    appId: "1:224024420602:web:bb10abd864384e9d6fa943"
};

// --- Firebase App Initialization (Singleton) ---
let app;
let auth: ReturnType<typeof getAuth>;
let db: ReturnType<typeof getFirestore>;
let storage: ReturnType<typeof getStorage>;
let isFirebaseInitialized = false;

// Function to check if the config is valid
const isFirebaseConfigured = () => {
    const requiredKeys: (keyof FirebaseOptions)[] = ['apiKey', 'authDomain', 'projectId', 'storageBucket', 'appId'];
    return requiredKeys.every(key => {
        const value = firebaseConfig[key];
        // Check if the value is a non-empty string and does not contain placeholders.
        return typeof value === 'string' && value.length > 0 && !value.includes('SUA_') && !value.includes('SEU_');
    });
};

if (isFirebaseConfigured()) {
    if (!getApps().length) {
        app = initializeApp(firebaseConfig);
    } else {
        app = getApp();
    }

    auth = getAuth(app);
    db = getFirestore(app);
    storage = getStorage(app);
    isFirebaseInitialized = true;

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
}


// --- Exports ---
// Export the initialized Firebase services to be used throughout the app.
export { app, auth, db, storage, isFirebaseInitialized };
