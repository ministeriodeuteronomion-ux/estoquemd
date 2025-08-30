/**
 * @fileOverview Configuração do Firebase Admin SDK (lado do servidor).
 * Este arquivo NÃO deve ser importado em componentes do lado do cliente.
 */

import admin from 'firebase-admin';
import { config } from 'dotenv';

config(); // Carrega as variáveis de ambiente do arquivo .env

let adminApp: admin.app.App;

function initializeAdminApp() {
    const privateKey = process.env.FIREBASE_PRIVATE_KEY;
    if (!privateKey) {
        throw new Error("A variável de ambiente FIREBASE_PRIVATE_KEY não está definida.");
    }
     if (!process.env.FIREBASE_PROJECT_ID) {
        throw new Error("A variável de ambiente FIREBASE_PROJECT_ID não está definida.");
    }
     if (!process.env.FIREBASE_CLIENT_EMAIL) {
        throw new Error("A variável de ambiente FIREBASE_CLIENT_EMAIL não está definida.");
    }

    const serviceAccount = {
        projectId: process.env.FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        privateKey: privateKey.replace(/\\n/g, '\n'),
    };

    adminApp = admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
    });
    console.log('Firebase Admin SDK inicializado com sucesso.');
}

export function getAdminApp(): admin.app.App {
    if (!admin.apps.length) {
        initializeAdminApp();
    }
    return admin.apps[0];
}
