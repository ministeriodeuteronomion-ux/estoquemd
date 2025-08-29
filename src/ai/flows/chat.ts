
'use server';

/**
 * @fileOverview A stock management AI agent flow.
 *
 * - chat - A function that handles the chat interaction with the AI.
 * - ChatInput - The input type for the chat function.
 * - ChatOutput - The return type for the chat function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const StockItemSchema = z.object({
  id: z.string(),
  name: z.string(),
  category: z.string(),
  quantity: z.number(),
  unit: z.string(),
  location: z.string().optional(),
  minimumQuantity: z.number(),
  expirationDate: z.string().optional(),
  imageUrl: z.string(),
  dataAiHint: z.string(),
});

const ChatInputSchema = z.object({
  query: z.string(),
  stockItems: z.array(StockItemSchema),
});
export type ChatInput = z.infer<typeof ChatInputSchema>;

const ChatOutputSchema = z.object({
  text: z.string(),
  items: z
    .array(
      z.object({
        id: z.string(),
        name: z.string(),
        imageUrl: z.string(),
      })
    )
    .optional(),
  action: z.string().optional(),
});
export type ChatOutput = z.infer<typeof ChatOutputSchema>;

// This is the tool that the AI can use to search for stock items.
const searchStockTool = ai.defineTool(
  {
    name: 'searchStock',
    description: 'Search for items in the stock. Returns items that match the query.',
    inputSchema: z.object({
      query: z
        .string()
        .describe('A search query to filter items by name, category, or location.'),
    }),
    outputSchema: z.object({
      items: z.array(StockItemSchema),
    }),
  },
  async (input, context) => {
    // IMPORTANT: Access tool context to get the full list of items.
    const allItems = context?.stockItems as z.infer<typeof StockItemSchema>[];

    if (!allItems) {
      return { items: [] };
    }
    
    const lowerCaseQuery = input.query.toLowerCase();
    const filteredItems = allItems.filter(
      (item) =>
        item.name.toLowerCase().includes(lowerCaseQuery) ||
        item.category.toLowerCase().includes(lowerCaseQuery) ||
        item.location?.toLowerCase().includes(lowerCaseQuery)
    );

    return { items: filteredItems };
  }
);


const stockAgentPrompt = ai.definePrompt({
  name: 'stockAgentPrompt',
  tools: [searchStockTool],
  input: { schema: ChatInputSchema },
  output: { schema: ChatOutputSchema },
  system: `
    Você é um assistente de controle de estoque chamado Mathétes.
    Sua principal função é ajudar os usuários a gerenciar o inventário.
    Responda sempre em português do Brasil (pt-BR).

    Se o usuário perguntar sobre itens no estoque, use a ferramenta 'searchStock' para encontrar a informação.
    Ao apresentar os itens encontrados, liste-os e defina a ação (action) como 'view' para que o usuário possa interagir com eles.
    Se nenhum item for encontrado, informe ao usuário de forma clara.
    Se o usuário fizer uma pergunta geral que não requeira busca no estoque, responda de forma prestativa.
  `,
  config: {
    temperature: 0.3,
  }
});


export async function chat(input: ChatInput): Promise<ChatOutput> {
  const llmResponse = await stockAgentPrompt(input, { tool_context: { stockItems: input.stockItems } });

  if (!llmResponse) {
    return { text: 'Desculpe, não consegui processar sua solicitação.' };
  }

  const toolCalls = llmResponse.toolCalls;

  // Handle the case where the model uses the tool
  if (toolCalls && toolCalls.length > 0) {
      const searchResult = llmResponse.toolResult(searchStockTool);
      
      if (searchResult) {
          const foundItems = searchResult.items;
          if (foundItems.length > 0) {
              return {
                  text: `Encontrei ${foundItems.length} item(ns) para você:`,
                  items: foundItems.map(i => ({ id: i.id, name: i.name, imageUrl: i.imageUrl })),
                  action: 'view'
              };
          } else {
              return { text: 'Não encontrei nenhum item que corresponda à sua busca.' };
          }
      }
  }
  
  // Handle regular text response
  const output = llmResponse.output;

  if (output) {
      return {
        text: output.text,
        items: output.items,
        action: output.action,
      };
  }
  
  // Fallback for text-only responses that might not be in the output object
  if (llmResponse.text) {
      return { text: llmResponse.text };
  }

  return { text: 'Não consegui entender sua solicitação. Poderia tentar de outra forma?' };
}
