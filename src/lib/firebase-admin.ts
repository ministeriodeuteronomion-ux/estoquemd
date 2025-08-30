
/**
 * @fileOverview Configuração do Firebase Admin SDK (lado do servidor).
 * Este arquivo NÃO deve ser importado em componentes do lado do cliente.
 */

import admin from 'firebase-admin';
import { config } from 'dotenv';

config(); // Carrega as variáveis de ambiente do arquivo .env

function getAdminApp(): admin.app.App {
    // Se já houver um app inicializado, retorne-o.
    if (admin.apps.length > 0) {
        return admin.apps[0]!;
    }

    // Pega o JSON completo da variável de ambiente.
    const serviceAccountJson = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
    if (!serviceAccountJson) {
        throw new Error("A variável de ambiente FIREBASE_SERVICE_ACCOUNT_JSON não está definida. Cole o conteúdo completo do arquivo JSON da sua conta de serviço nesta variável no arquivo .env.");
    }

    try {
        const serviceAccount = JSON.parse(serviceAccountJson);

        // Inicializa o Firebase Admin SDK com as credenciais do objeto.
        return admin.initializeApp({
            credential: admin.credential.cert(serviceAccount),
        });
    } catch (error: any) {
        console.error("Erro ao fazer o parse do JSON da conta de serviço do Firebase. Verifique se o conteúdo em .env está correto.", error);
        throw new Error("Falha ao inicializar o Firebase Admin SDK.");
    }
}

export { getAdminApp };
