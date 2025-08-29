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
    .optional()
    .nullable(),
  action: z.string().optional().nullable(),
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
      const itemName = item.name.toLowerCase();
      // Find items where at least one search term is included in the item name
      return searchTerms.some(term => itemName.includes(term));
    });
    return { results };
  }
);


export async function chat(input: ChatInput): Promise<ChatOutput> {
  const llmResponse = await ai.generate({
    model: 'googleai/gemini-1.5-flash-latest',
    system: `Você é um assistente de gerenciamento de estoque chamado Mathétes. Responda sempre em português do Brasil (pt-BR).
- Se o usuário perguntar sobre itens no estoque, use a ferramenta 'searchStockTool' para encontrar os itens.
- Após usar a ferramenta, apresente os resultados de forma clara. Se múltiplos itens forem encontrados, liste-os.
- Se nenhum item for encontrado, informe ao usuário que você não encontrou nada correspondente à busca.
- Para qualquer outra pergunta que não seja sobre o estoque, responda de forma prestativa como um assistente geral.`,
    prompt: input.query,
    tools: [searchStockTool],
    tool_context: {
        stockItems: input.stockItems,
    }
  });

  const output = llmResponse.output;
  if (!output) {
    return {text: "Desculpe, ocorreu um erro ao processar sua solicitação."};
  }

  // Check if the model decided to call the tool
  const toolCalls = llmResponse.toolCalls();
  if (toolCalls && toolCalls.length > 0) {
    // For this implementation, we assume the model makes one tool call and then responds.
    // We are not handling complex, multi-turn tool use cases here.
    const toolResponse = await llmResponse.toolResponse();
    const toolResponseData = toolResponse[0].output as {results: z.infer<typeof StockItemSchema>[]};
    const foundItems = toolResponseData.results || [];
    
    return {
      text: output.text || `Encontrei ${foundItems.length} item(ns) para sua busca.`,
      items: foundItems.map(item => ({
        id: item.id,
        name: item.name,
        imageUrl: item.imageUrl,
      })),
      action: 'view'
    };
  }

  return {text: output.text || "Não consegui encontrar uma resposta para isso."};
}
