
// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp, FirebaseOptions } from "firebase/app";
import { getFirestore, connectFirestoreEmulator } from "firebase/firestore";
import { getStorage, connectStorageEmulator } from "firebase/storage";
import { getAuth, connectAuthEmulator } from "firebase/auth";

// --- Firebase Configuration ---
// IMPORTANT: Replace with your project's credentials.
const firebaseConfig: FirebaseOptions = {
    apiKey: "AIzaSyD5Yjkn9ifDkoZlsHz8EPgt5onW3bcE7CA",
    authDomain: "estoque-md-web-app.firebaseapp.com",
    projectId: "estoque-md-web-app",
    storageBucket: "estoque-md-web-app.appspot.com",
    messagingSenderId: "224024420602",
    appId: "1:224024420602:web:bb10abd864384e9d6fa943"
};

// --- Firebase App Initialization (Singleton) ---
let app;
let auth: ReturnType<typeof getAuth>;
let db: ReturnType<typeof getFirestore>;
let storage: ReturnType<typeof getStorage>;
let isFirebaseInitialized = false;

const isFirebaseConfigured = () => {
    // Check if all required keys are present and not placeholders
    const requiredKeys: (keyof FirebaseOptions)[] = ['apiKey', 'authDomain', 'projectId', 'storageBucket'];
    const isConfigured = requiredKeys.every(key => {
        const value = firebaseConfig[key];
        return value && !value.includes('SUA_') && !value.includes('SEU_');
    });

    if (!isConfigured) {
        console.warn("Firebase config key is missing or invalid. Firebase services will be disabled.");
        return false;
    }
    return true;
};

if (isFirebaseConfigured()) {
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
     console.log("FIREBASE IS NOT CONFIGURED. App will run in offline mode.");
}


// --- Exports ---
// Export the initialized Firebase services to be used throughout the app.
export { app, auth, db, storage, isFirebaseInitialized };
