'use server';
/**
 * @fileOverview Ferramentas de IA para interagir com o sistema de estoque.
 */
import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { performStockMovement } from '@/app/actions/stock-actions';


export const registerEntry = ai.defineTool(
    {
        name: 'registerEntry',
        description: 'Registra a entrada de um ou mais itens no estoque. Use isso quando o usuário quiser adicionar, incluir ou dar entrada em itens.',
        inputSchema: z.object({
            itemId: z.string().describe('O ID do item de estoque a ser atualizado.'),
            quantity: z.number().positive().describe('A quantidade de itens a serem adicionados.'),
            itemName: z.string().describe('O nome do item para confirmação.'),
        }),
        outputSchema: z.string(),
    },
    async (input) => {
        const result = await performStockMovement({ ...input, type: 'entry' });
        return JSON.stringify(result);
    }
);

export const registerExit = ai.defineTool(
    {
        name: 'registerExit',
        description: 'Registra a saída (baixa) de um ou mais itens do estoque. Use isso quando o usuário quiser remover, usar, retirar ou dar baixa em itens.',
        inputSchema: z.object({
            itemId: z.string().describe('O ID do item de estoque a ser atualizado.'),
            quantity: z.number().positive().describe('A quantidade de itens a serem removidos.'),
            itemName: z.string().describe('O nome do item para confirmação.'),
        }),
        outputSchema: z.string(),
    },
    async (input) => {
         const result = await performStockMovement({ ...input, type: 'exit' });
        return JSON.stringify(result);
    }
);
