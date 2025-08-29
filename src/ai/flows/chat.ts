
'use server';
/**
 * @fileOverview A simple, foundational chat flow.
 */

import {ai} from '@/ai/genkit';
import {z} from 'zod';

// Define the schema for a single stock item, matching the store definition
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

// Define the input schema for the chat flow, now including stockItems
const ChatInputSchema = z.object({
  query: z.string(),
  stockItems: z.array(StockItemSchema),
});
export type ChatInput = z.infer<typeof ChatInputSchema>;

// Define the output schema, which can include found items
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

// Define the search tool
const searchStockTool = ai.defineTool(
  {
    name: 'searchStockTool',
    description:
      'Searches the inventory for items matching the user query. Use this tool to answer questions about stock levels, availability, locations, or other item details.',
    inputSchema: z.object({
      query: z.string().describe('The user search query, e.g., "luvas" or "paracetamol 500mg"'),
    }),
    outputSchema: z.object({
      results: z.array(StockItemSchema),
    }),
  },
  async (input, context) => {
    // IMPORTANT: Genkit tools access context data passed in the `generate` call.
    // We expect `stockItems` to be in the context.
    const stockItems = context?.stockItems as z.infer<typeof StockItemSchema>[] || [];
    
    if (!stockItems || stockItems.length === 0) {
      return { results: [] };
    }
    
    const searchTerms = input.query.toLowerCase().split(' ');
    const results = stockItems.filter(item => {
      const itemData = `${item.name} ${item.category} ${item.location || ''}`.toLowerCase();
      // Find items where at least one search term is included in the item data
      return searchTerms.some(term => itemData.includes(term));
    });
    return { results };
  }
);


export async function chat(input: ChatInput): Promise<ChatOutput> {
  const llmResponse = await ai.generate({
    model: 'googleai/gemini-1.5-flash-latest',
    system: `Você é um assistente de gerenciamento de estoque chamado Mathétes. Responda sempre em português do Brasil (pt-BR).
- Se o usuário perguntar sobre itens no estoque, use a ferramenta 'searchStockTool' para encontrar os itens.
- Após usar a ferramenta, se encontrar resultados, diga "Encontrei estes itens:" e apresente a lista. Não adicione mais nenhum texto.
- Se a ferramenta for usada mas não encontrar resultados, informe ao usuário que você não encontrou nada correspondente à busca.
- Para qualquer outra pergunta que não seja sobre o estoque, responda de forma prestativa como um assistente geral.`,
    prompt: input.query,
    tools: [searchStockTool],
    tool_context: {
        stockItems: input.stockItems,
    }
  });

  const toolCalls = llmResponse.toolCalls();

  // Scenario 1: The model decided to call the tool
  if (toolCalls && toolCalls.length > 0) {
    const toolResponse = await llmResponse.toolResponse();
    // Assuming one tool call for simplicity, as defined in our agent
    const toolResponseData = toolResponse[0].output as { results: z.infer<typeof StockItemSchema>[] };
    const foundItems = toolResponseData.results || [];
    
    if (foundItems.length > 0) {
       return {
        text: `Encontrei ${foundItems.length} item(ns) para sua busca.`,
        items: foundItems.map(item => ({
          id: item.id,
          name: item.name,
          imageUrl: item.imageUrl,
        })),
        action: 'view'
      };
    } else {
        return { text: "Não encontrei nenhum item correspondente à sua busca no estoque."};
    }
  }

  // Scenario 2: The model did not call a tool and just generated text
  const textResponse = llmResponse.text;
  if (textResponse) {
    return { text: textResponse };
  }

  // Fallback scenario
  return {text: "Desculpe, não consegui processar sua solicitação neste momento."};
}
