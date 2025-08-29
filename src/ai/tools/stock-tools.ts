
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
