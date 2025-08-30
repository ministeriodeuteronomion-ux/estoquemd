'use server';
/**
 * @fileOverview Ações do servidor para manipulação de estoque.
 */

import { db } from '@/lib/firebase';
import { collection, doc, writeBatch } from 'firebase/firestore';

type MovementType = 'entry' | 'exit';

interface StockMovementInput {
    itemId: string;
    quantity: number;
    type: MovementType;
    itemName: string;
}

/**
 * Executa uma movimentação de estoque (entrada ou saída) no Firestore.
 * @param input - Os detalhes da movimentação.
 * @returns Uma mensagem de sucesso ou erro.
 */
export async function performStockMovement(input: StockMovementInput): Promise<{ success: boolean; message: string }> {
    const { itemId, quantity, type, itemName } = input;

    if (!itemId || !quantity || !type || !itemName) {
        return { success: false, message: 'Dados de entrada inválidos.' };
    }
     if (quantity <= 0) {
        return { success: false, message: 'A quantidade deve ser positiva.' };
    }

    try {
        const batch = writeBatch(db);
        const itemRef = doc(db, 'items', itemId);
        const itemDoc = await db.runTransaction(async (transaction) => {
            const doc = await transaction.get(itemRef);
            if (!doc.exists()) {
                throw new Error(`Item com ID ${itemId} não encontrado.`);
            }
            const currentQuantity = doc.data().quantity || 0;
            const newQuantity = type === 'entry' ? currentQuantity + quantity : currentQuantity - quantity;

            if (newQuantity < 0) {
                throw new Error(`Estoque insuficiente para ${itemName}.`);
            }
            
            transaction.update(itemRef, { quantity: newQuantity });
            return { ...doc.data(), quantity: newQuantity };
        });

        const newMovement = { 
            itemId, 
            itemName, 
            type, 
            quantity, 
            date: new Date().toISOString() 
        };
        const movementRef = doc(collection(db, 'movements'));
        batch.set(movementRef, newMovement);

        await batch.commit();

        return { success: true, message: `Movimentação de ${type} para ${itemName} registrada com sucesso.` };

    } catch (error: any) {
        console.error("Erro ao executar a movimentação de estoque:", error);
        return { success: false, message: error.message || 'Ocorreu um erro desconhecido.' };
    }
}
