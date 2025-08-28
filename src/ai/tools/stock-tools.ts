'use server';

/**
 * @fileOverview This file defines Genkit tools for interacting with the stock management store.
 * These tools allow the AI agent to perform CRUD operations on stock items and movements.
 */
import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import {
  getStockItems,
  findStockItems,
  addStockMovement,
  StockItem,
} from '@/lib/store-server';

// Note: We use store-server functions because tools run server-side.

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
    const items = await getStockItems();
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
        name: z.string(),
        category: z.string(),
        quantity: z.number(),
        location: z.string(),
      })
    ),
  },
  async ({ query }) => {
    console.log(`[Tool Call]: findItems with query: ${query}`);
    return await findStockItems(query);
  }
);

export const registerMovement = ai.defineTool(
  {
    name: 'registerMovement',
    description:
      'Registra uma entrada (compra/recebimento) ou saída (uso/venda) de um item do estoque. Use para comandos como "Dar entrada de 10 unidades de Seringa" ou "Registrar saída de 5 caixas de Gaze".',
    inputSchema: z.object({
      itemName: z.string().describe('O nome exato do item a ser movimentado.'),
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
    }),
  },
  async ({ itemName, type, quantity }) => {
    console.log(
      `[Tool Call]: registerMovement for ${itemName}, type: ${type}, quantity: ${quantity}`
    );
    const result = await addStockMovement(itemName, type, quantity);
    return result;
  }
);
