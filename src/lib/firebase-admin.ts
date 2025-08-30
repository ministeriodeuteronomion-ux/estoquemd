/**
 * @fileOverview Configuração do Firebase Admin SDK (lado do servidor).
 * Este arquivo NÃO deve ser importado em componentes do lado do cliente.
 */

import admin from 'firebase-admin';
import { config } from 'dotenv';

// Carrega as variáveis de ambiente do arquivo .env
config();

// Evita a re-inicialização em ambientes de hot-reload
if (!admin.apps.length) {
  try {
    const privateKey = process.env.FIREBASE_PRIVATE_KEY;
    if (!privateKey) {
        throw new Error("A variável de ambiente FIREBASE_PRIVATE_KEY não está definida.");
    }
    admin.initializeApp({
      credential: admin.credential.cert({
        projectId: process.env.FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        privateKey: privateKey.replace(/\\n/g, '\n'), // Formata a chave privada
      }),
    });
    console.log('Firebase Admin SDK inicializado com sucesso.');
  } catch (error: any) {
    console.error('Erro ao inicializar Firebase Admin SDK:', error.message);
  }
}

export const adminApp = admin.app();
