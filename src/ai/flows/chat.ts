
'use server';
/**
 * @fileOverview A simple chat flow that can use tools.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import type { StockItem } from '@/lib/store';

// Define o schema do item de estoque para ser usado no fluxo
const StockItemSchema = z.object({
    id: z.string(),
    imageUrl: z.string(),
    dataAiHint: z.string(),
    name: z.string(),
    category: z.string(),
    quantity: z.number(),
    unit: z.string(),
    location: z.string().optional(),
    minimumQuantity: z.number(),
    expirationDate: z.string().optional(),
});

// Ferramenta para buscar no estoque
const searchStockTool = ai.defineTool(
  {
    name: 'searchStock',
    description: 'Searches for items in the stock inventory based on a query.',
    inputSchema: z.object({
      query: z
        .string()
        .describe(
          'The search query to filter stock items. Can be a partial name, category, or location.'
        ),
    }),
    outputSchema: z.array(StockItemSchema),
  },
  async ({ query }, context) => {
    const stockItems = context?.stockItems as StockItem[] || [];
    const lowerCaseQuery = query.toLowerCase().trim();

    if (!lowerCaseQuery) {
        return [];
    }
    
    const queryWords = lowerCaseQuery.split(/\s+/).filter(Boolean);

    return stockItems.filter(item => {
        const itemText = `${item.name} ${item.category} ${item.location || ''}`.toLowerCase();
        // Alterado de .every() para .some() para uma busca mais ampla e eficaz
        return queryWords.some(word => itemText.includes(word));
    });
  }
);

// Define os schemas de entrada e saída para o fluxo de chat principal
const ChatInputSchema = z.object({
  query: z.string(),
  stockItems: z.array(StockItemSchema),
});
export type ChatInput = z.infer<typeof ChatInputSchema>;

const ChatOutputSchema = z.object({
  text: z.string(),
  items: z.array(z.object({
    id: z.string(),
    name: z.string(),
    imageUrl: z.string(),
  })).optional(),
  action: z.string().optional().nullable(),
});
export type ChatOutput = z.infer<typeof ChatOutputSchema>;


export async function chat(input: ChatInput): Promise<ChatOutput> {
  const currentDateTime = new Date().toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' });

  const llmResponse = await ai.generate({
    model: 'googleai/gemini-1.5-flash-latest',
    tools: [searchStockTool],
    tool_context: {
        stockItems: input.stockItems
    },
    system: `Você é um assistente virtual com uma cosmovisão cristã protestante. Use uma linguagem que reflita essa perspectiva, mas evite ser repetitivo ou excessivamente formal. Não inicie ou termine cada resposta com saudações ou despedidas. Vá direto ao ponto, de forma prestativa e sábia. A data e hora atual é: ${currentDateTime}.

Regras Importantes:
1.  **Busca de Itens**: Se o usuário perguntar sobre itens no estoque (quantidade, localização, etc.), use a ferramenta 'searchStock' para encontrar a informação.
    *   Se encontrar itens, responda com as informações e liste os itens encontrados no campo 'items' da resposta.
    *   Se não encontrar nada, informe que o item não foi encontrado. Seja direto.
2.  **Compliance de Movimentação**: Se o usuário pedir para realizar uma ação de "entrada de estoque", "saída de estoque", "adicionar item", "remover item" ou qualquer variação que implique em movimentar o estoque, você DEVE responder que, por razões de compliance e rastreabilidade, essa ação deve ser feita manualmente na tela apropriada. Em seguida, popule o campo 'action' com o valor 'GO_TO_MOVEMENTS'. Exemplo de resposta: "Por questões de compliance, a entrada e saída de itens deve ser registrada manualmente. Você pode fazer isso na tela de movimentações." e o campo 'action' como 'GO_TO_MOVEMENTS'.`,
    prompt: input.query,
    output: {
        schema: ChatOutputSchema
    }
  });
  
  if(!llmResponse.output) {
      return { text: "Não foi possível processar sua solicitação." };
  }

  return llmResponse.output;
}
