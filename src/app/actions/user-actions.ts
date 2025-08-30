
'use server';
/**
 * @fileOverview Ações do servidor para manipulação de usuários e permissões.
 * Este arquivo deve conter SOMENTE código que executa no servidor.
 */

import { getAuth } from 'firebase-admin/auth';
import { getAdminApp } from '@/lib/firebase-admin';
import { db } from '@/lib/firebase';
import { doc, updateDoc } from "firebase/firestore";

interface SetRoleInput {
    uid: string;
    role: 'User' | 'Admin' | 'Super Admin';
}

/**
 * Define um custom claim de 'role' para um usuário no Firebase Auth
 * e atualiza o campo 'role' no documento do Firestore correspondente.
 * @param input - O UID do usuário e o role a ser definido.
 * @returns Um objeto indicando sucesso ou falha.
 */
export async function setUserRole(input: SetRoleInput): Promise<{ success: boolean; message?: string }> {
  try {
    const { uid, role } = input;
    const adminApp = getAdminApp();
    const auth = getAuth(adminApp);

    // 1. Define o Custom Claim no Firebase Auth
    await auth.setCustomUserClaims(uid, { role });

    // 2. Atualiza o documento no Firestore
    const userDocRef = doc(db, "users", uid);
    await updateDoc(userDocRef, { role });
    
    // Força a atualização do token no lado do cliente na próxima vez que for lido
    await auth.revokeRefreshTokens(uid);
    
    return { success: true };
  } catch (error: any) {
    console.error("Erro ao definir a role do usuário:", error);
    return { success: false, message: error.message };
  }
}

interface ResetPasswordInput {
    userId: string;
    newPassword: string;
}

export async function resetPassword({ userId, newPassword }: ResetPasswordInput) {
    try {
        const adminApp = getAdminApp();
        const auth = getAuth(adminApp);
        await auth.updateUser(userId, {
            password: newPassword,
        });

        const userDocRef = doc(db, "users", userId);
        await updateDoc(userDocRef, {
            isTemporaryPassword: true
        });

        return { success: true, message: 'Senha resetada com sucesso.' };
    } catch (error: any) {
        console.error("Erro ao resetar a senha:", error);
        return { success: false, message: error.message };
    }
}
