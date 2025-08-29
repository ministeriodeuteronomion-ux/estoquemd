
'use server';

/**
 * @fileOverview This file defines Genkit tools for interacting with the stock management store.
 * These tools allow the AI agent to perform CRUD operations on stock items and movements.
 * IMPORTANT: This file runs on the server and interacts with the Zustand store state.
 * In a real-world scenario with a proper database, this would be an API or database client.
 */
import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { useStore, StockItem } from '@/lib/store';

// NOTE: We call useStore.getState() inside each tool to ensure we get the
// latest state from the client-side store on every tool invocation.

export const getStockSummary = ai.defineTool(
  {
    name: 'getStockSummary',
    description:
      'Obtém uma lista resumida de todos os itens em estoque, incluindo nome, quantidade e localização. Use para perguntas gerais sobre o que há no estoque.',
    inputSchema: z.void(),
    outputSchema: z.array(
      z.object({
        name: z.string(),
        quantity: z.number(),
        location: z.string(),
      })
    ),
  },
  async () => {
    console.log('[Tool Call]: getStockSummary');
    const state = useStore.getState();
    const items = state.stockItems;
    return items.map((item: StockItem) => ({
      name: item.name,
      quantity: item.quantity,
      location: item.location,
    }));
  }
);

export const findItems = ai.defineTool(
  {
    name: 'findItems',
    description:
      'Encontra itens de estoque com base no nome ou categoria. Use para perguntas como "O que temos na categoria X?" ou "Temos o item Y?".',
    inputSchema: z.object({
      query: z
        .string()
        .describe(
          'O termo de pesquisa (nome do item ou nome da categoria).'
        ),
    }),
    outputSchema: z.array(
      z.object({
        id: z.string(),
        name: z.string(),
        category: z.string(),
        quantity: z.number(),
        location: z.string(),
        unit: z.string(),
        imageUrl: z.string(),
      })
    ),
  },
  async ({ query }) => {
    console.log(`[Tool Call]: findItems with query: ${query}`);
    const state = useStore.getState();
    const lowerCaseQuery = query.toLowerCase();
    
    const results = state.stockItems.filter(item => 
        item.name.toLowerCase().includes(lowerCaseQuery) ||
        item.category.toLowerCase().includes(lowerCaseQuery)
    );
    return results.map(item => ({
        id: item.id,
        name: item.name,
        category: item.category,
        quantity: item.quantity,
        location: item.location,
        unit: item.unit,
        imageUrl: item.imageUrl,
    }))
  }
);

export const registerMovement = ai.defineTool(
  {
    name: 'registerMovement',
    description:
      'Registra uma entrada (compra/recebimento) ou saída (uso/venda) de um item do estoque. Use para comandos como "Dar entrada de 10 unidades de Seringa" ou "Registrar saída de 5 caixas de Gaze".',
    inputSchema: z.object({
      itemName: z.string().describe('O nome ou parte do nome do item a ser movimentado.'),
      type: z.enum(['entry', 'exit']).describe('O tipo de movimentação.'),
      quantity: z
        .number()
        .positive()
        .describe('A quantidade de itens a ser movimentada.'),
    }),
    outputSchema: z.object({
      success: z.boolean(),
      message: z.string(),
      updatedQuantity: z.number().optional(),
      movement: z.object({
        itemId: z.string(),
        itemName: z.string(),
        type: z.enum(['entry', 'exit']),
        quantity: z.number(),
      }).optional(),
    }),
  },
  async ({ itemName, type, quantity }) => {
    console.log(
      `[Tool Call]: registerMovement for ${itemName}, type: ${type}, quantity: ${quantity}`
    );
    const state = useStore.getState();
    const lowerCaseItemName = itemName.toLowerCase();
    const matchingItems = state.stockItems.filter(
        (i: StockItem) => i.name.toLowerCase().includes(lowerCaseItemName)
    );

    if (matchingItems.length === 0) {
        return { success: false, message: `Nenhum item correspondente a "${itemName}" foi encontrado.` };
    }
    
    if (matchingItems.length > 1) {
        return { success: false, message: `Múltiplos itens correspondentes a "${itemName}" foram encontrados. Por favor, seja mais específico.` };
    }
    
    const item = matchingItems[0];
    let newQuantity = item.quantity;
    
    if (type === 'entry') {
        newQuantity += quantity;
    } else {
        if (item.quantity < quantity) {
            return {
                success: false,
                message: `Estoque insuficiente para "${item.name}". Quantidade atual: ${item.quantity}.`,
            };
        }
        newQuantity -= quantity;
    }
    
    // This tool NO LONGER modifies the state directly.
    // It returns the details of the movement to be performed by the client.
    return {
        success: true,
        message: `Movimentação de ${type === 'entry' ? 'entrada' : 'saída'} para "${item.name}" processada. Novo total: ${newQuantity}.`,
        updatedQuantity: newQuantity,
        movement: {
          itemId: item.id,
          itemName: item.name,
          type,
          quantity,
        }
    };
  }
);
