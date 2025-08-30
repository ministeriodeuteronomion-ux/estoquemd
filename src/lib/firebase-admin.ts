'use server';
/**
 * @fileOverview Configuração do Firebase Admin SDK (lado do servidor).
 * Este arquivo NÃO deve ser importado em componentes do lado do cliente.
 */

import admin from 'firebase-admin';

// Evita a re-inicialização em ambientes de hot-reload
if (!admin.apps.length) {
  try {
    admin.initializeApp({
      credential: admin.credential.cert({
        projectId: process.env.FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'), // Formata a chave privada
      }),
    });
    console.log('Firebase Admin SDK inicializado com sucesso.');
  } catch (error: any) {
    console.error('Erro ao inicializar Firebase Admin SDK:', error.message);
  }
}

export const adminApp = admin.app();
