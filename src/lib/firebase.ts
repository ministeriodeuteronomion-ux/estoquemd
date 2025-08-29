
// Import the functions you need from the SDKs you need
import { initializeApp, getApps } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  "projectId": "estoque-md-web-app",
  "appId": "1:224024420602:web:bb10abd864384e9d6fa943",
  "storageBucket": "estoque-md-web-app.firebasestorage.app",
  "apiKey": "AIzaSyD5Yjkn9ifDkoZlsHz8EPgt5onW3bcE7CA",
  "authDomain": "estoque-md-web-app.firebaseapp.com",
  "measurementId": "",
  "messagingSenderId": "224024420602"
};

// Initialize Firebase
let app;
if (!getApps().length) {
  app = initializeApp(firebaseConfig);
} else {
  app = getApps()[0];
}

const db = getFirestore(app);
const storage = getStorage(app);

export { app, db, storage };
