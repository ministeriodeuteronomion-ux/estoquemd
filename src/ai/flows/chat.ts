
'use server';
/**
 * @fileOverview A simple, foundational chat flow.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import type { StockItem } from '@/lib/store';

const searchStockTool = ai.defineTool(
  {
    name: 'searchStockTool',
    description: 'Use to search for items in the user\'s stock.',
    inputSchema: z.object({ query: z.string() }),
    outputSchema: z.object({
      items: z.array(
        z.object({
          id: z.string(),
          name: z.string(),
          quantity: z.number(),
          unit: z.string(),
        })
      ),
    }),
  },
  async (input, context) => {
    if (!context?.stockItems) {
      return { items: [] };
    }
    const stockItems = context.stockItems as StockItem[];
    const query = input.query.toLowerCase().trim();
    const searchTerms = query.split(/\s+/).filter(Boolean);

    const foundItems = stockItems.filter((item) => {
        const itemText = `${item.name} ${item.category} ${item.location || ''}`.toLowerCase();
        return searchTerms.some(term => itemText.includes(term));
    });
    
    return { 
        items: foundItems.map(item => ({
            id: item.id,
            name: item.name,
            quantity: item.quantity,
            unit: item.unit,
        }))
    };
  }
);


const ChatInputSchema = z.object({
  query: z.string(),
  stockItems: z.array(z.any()),
});
export type ChatInput = z.infer<typeof ChatInputSchema>;

const ChatOutputSchema = z.object({
  text: z.string(),
  items: z.array(z.object({
      id: z.string(),
      name: z.string(),
      imageUrl: z.string(),
      quantity: z.number(),
      unit: z.string(),
  })).optional(),
   action: z.string().optional().nullable(),
});
export type ChatOutput = z.infer<typeof ChatOutputSchema>;


export async function chat(input: ChatInput): Promise<ChatOutput> {
  const currentDateTime = new Date().toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' });

  const llmResponse = await ai.generate({
    model: 'googleai/gemini-1.5-flash-latest',
    system: `Você é um assistente virtual com uma cosmovisão cristã protestante chamado Mathétes. Use uma linguagem que reflita essa perspectiva, mas evite ser repetitivo ou excessivamente formal. Não inicie ou termine cada resposta com saudações ou despedidas. Vá direto ao ponto, de forma prestativa e sábia. A data e hora atual é: ${currentDateTime}. Use a ferramenta de busca sempre que o usuário perguntar sobre itens em estoque. Se o usuário perguntar sobre registrar entradas ou saídas, responda que por compliance isso deve ser feito manualmente e use o 'action' para fornecer um atalho para a tela de movimentações.`,
    prompt: input.query,
    tools: [searchStockTool],
    tool_context: {
        stockItems: input.stockItems,
    },
    output: {
        schema: ChatOutputSchema
    }
  });
  
  const output = llmResponse.output();
  if(!output) {
      return { text: "Não foi possível processar sua solicitação." };
  }

  // Find the items from the original stock to get all their data, including the image URL
  if(output.items && output.items.length > 0) {
      const fullItems = output.items.map(foundItem => {
          const originalItem = input.stockItems.find(stockItem => stockItem.id === foundItem.id);
          return {
              id: foundItem.id,
              name: foundItem.name,
              imageUrl: originalItem?.imageUrl || '',
              quantity: originalItem?.quantity || 0,
              unit: originalItem?.unit || '',
          }
      });
      return { ...output, items: fullItems };
  }
  
  if (input.query.toLowerCase().includes('entrada') || input.query.toLowerCase().includes('saída') || input.query.toLowerCase().includes('saida')) {
        return {
            text: 'Por questões de compliance e rastreabilidade, o registro de entradas e saídas deve ser feito manualmente. Posso te levar para a tela de movimentações.',
            action: 'GO_TO_MOVEMENTS'
        };
    }

  return output;
}
