
// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp, FirebaseOptions } from "firebase/app";
import { getFirestore, connectFirestoreEmulator } from "firebase/firestore";
import { getStorage, connectStorageEmulator } from "firebase/storage";
import { getAuth, connectAuthEmulator } from "firebase/auth";

// --- Firebase Configuration ---
// This configuration is used for both client-side and server-side operations.
// It's safe to expose this on the client-side as security is enforced by Firebase Rules.
const firebaseConfig: FirebaseOptions = {
    apiKey: "SUA_API_KEY_AQUI",
    authDomain: "SEU_AUTH_DOMAIN_AQUI",
    projectId: "SEU_PROJECT_ID_AQUI",
    storageBucket: "estoque-md-web-app.firebasestorage.app", // Corrigido
    messagingSenderId: "SEU_MESSAGING_SENDER_ID_AQUI",
    appId: "SEU_APP_ID_AQUI",
};

// --- Firebase App Initialization (Singleton) ---
// This pattern ensures that we only initialize the app once.
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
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
