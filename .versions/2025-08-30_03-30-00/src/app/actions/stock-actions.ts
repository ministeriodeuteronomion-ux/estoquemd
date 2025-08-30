
'use server';
/**
 * @fileOverview Ações do servidor para manipulação de estoque.
 */

import { db } from '@/lib/firebase';
import { collection, doc, writeBatch, getDoc } from 'firebase/firestore';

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
        const itemRef = doc(db, 'items', itemId);
        
        // Read the current item data first
        const itemDoc = await getDoc(itemRef);
        if (!itemDoc.exists()) {
            throw new Error(`Item com ID ${itemId} não encontrado.`);
        }
        const currentQuantity = itemDoc.data().quantity || 0;

        // Calculate the new quantity
        const newQuantity = type === 'entry' ? currentQuantity + quantity : currentQuantity - quantity;

        if (newQuantity < 0) {
            return { success: false, message: `Estoque insuficiente para ${itemName}.` };
        }

        // Create a batch to perform atomic writes
        const batch = writeBatch(db);

        // 1. Update item quantity
        batch.update(itemRef, { quantity: newQuantity });

        // 2. Create new movement record
        const newMovement = { 
            itemId, 
            itemName, 
            type, 
            quantity, 
            date: new Date().toISOString() 
        };
        const movementRef = doc(collection(db, 'movements'));
        batch.set(movementRef, newMovement);

        // Commit the batch
        await batch.commit();

        return { success: true, message: `Movimentação de ${type} para ${itemName} registrada com sucesso.` };

    } catch (error: any) {
        console.error("Erro ao executar a movimentação de estoque:", error);
        return { success: false, message: error.message || 'Ocorreu um erro desconhecido.' };
    }
}
