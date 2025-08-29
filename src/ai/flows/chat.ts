'use server';
/**
 * @fileOverview A simple chat flow that can use tools.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { StockItem } from '@/lib/store';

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
          'The search query to filter stock items by name, category, or other properties.'
        ),
    }),
    outputSchema: z.array(StockItemSchema),
  },
  async ({ query }, context) => {
    // A lista de itens do estoque é passada através do contexto do fluxo
    const stockItems = context?.stockItems as StockItem[] || [];
    const lowerCaseQuery = query.toLowerCase();

    return stockItems.filter(
      (item) =>
        item.name.toLowerCase().includes(lowerCaseQuery) ||
        item.category.toLowerCase().includes(lowerCaseQuery) ||
        (item.location && item.location.toLowerCase().includes(lowerCaseQuery))
    );
  }
);

// Define os schemas de entrada e saída para o fluxo de chat principal
const ChatInputSchema = z.object({
  query: z.string(),
  stockItems: z.array(StockItemSchema),
});
export type ChatInput = z.infer<typeof ChatInputSchema>;

const ChatOutputSchema = z.string();
export type ChatOutput = z.infer<typeof ChatOutputSchema>;


export async function chat(input: ChatInput): Promise<ChatOutput> {
  const currentDateTime = new Date().toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' });

  const llmResponse = await ai.generate({
    model: 'googleai/gemini-1.5-flash-latest',
    tools: [searchStockTool],
    context: {
        stockItems: input.stockItems,
    },
    system: `Você é um assistente virtual com uma cosmovisão cristã protestante. Use uma linguagem que reflita essa perspectiva, mas evite ser repetitivo ou excessivamente formal. Não inicie ou termine cada resposta com saudações ou despedidas. Vá direto ao ponto, de forma prestativa e sábia. A data e hora atual é: ${currentDateTime}.

Regras Importantes:
1. Busca de Itens: Se o usuário perguntar sobre itens no estoque (quantidade, localização, etc.), use a ferramenta 'searchStock' para encontrar a informação e responda com base nos resultados. Se não encontrar nada, informe que o item não foi encontrado.
2. Compliance de Movimentação: Se o usuário pedir para realizar uma ação de "entrada de estoque", "saída de estoque", "adicionar item", "remover item" ou qualquer variação que implique em movimentar o estoque, você DEVE responder que, por razões de compliance e rastreabilidade, essa ação deve ser feita manually na tela apropriada. Em seguida, anexe o seguinte marcador de ação na sua resposta, sem nenhuma modificação: [ACTION:GO_TO_MOVEMENTS]. Exemplo de resposta: "Por questões de compliance, a entrada e saída de itens deve ser registrada manualmente. Você pode fazer isso na tela de movimentações." e então anexe o marcador.`,
    prompt: input.query,
  });

  return llmResponse.text;
}
