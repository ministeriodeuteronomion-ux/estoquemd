
'use server';
/**
 * @fileOverview Um fluxo para conversação geral com o modelo de IA, com conhecimento do estoque e capacidade de realizar ações.
 *
 * - chatFlow - Um fluxo que lida com a lógica de chat.
 */
import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { registerEntry, registerExit } from '@/ai/tools/stock-tools';

// This schema represents the "clean" data coming from the client
const ClientStockItemSchema = z.object({
  id: z.string(),
  imageUrl: z.string(),
  name: z.string(),
  category: z.string(),
  quantity: z.number(),
  unit: z.string(),
  location: z.string().optional(),
  minimumQuantity: z.number(),
  expirationDate: z.string().optional(),
  dataAiHint: z.string().optional(),
});


const ChatInputSchema = z.object({
  history: z.array(z.object({
    role: z.enum(['user', 'model']),
    content: z.string(),
  })).describe("O histórico da conversa."),
  message: z.string().describe("A nova mensagem do usuário."),
  stockItems: z.array(ClientStockItemSchema).optional().describe("A lista atual de itens em estoque."),
});

const ChatOutputSchema = z.object({
    text: z.string().describe('A resposta de texto para o usuário.'),
    referencedItemIds: z.array(z.string()).optional().describe('Uma lista de IDs dos itens de estoque mencionados na resposta de texto.'),
});

export type ChatInput = z.infer<typeof ChatInputSchema>;
export type ChatOutput = z.infer<typeof ChatOutputSchema>;


export async function chatFlow(input: ChatInput): Promise<ChatOutput> {
  const { history, message, stockItems } = input;
  const currentDate = new Date().toLocaleString('pt-BR');

  const stockContext = stockItems && stockItems.length > 0
    ? `
      Aqui está a lista completa de itens em estoque no formato JSON. Use-a como a única fonte de verdade para responder perguntas sobre o inventário.
      A data de hoje é ${currentDate}. Use isso para calcular validades.

      Itens em Estoque:
      ${JSON.stringify(stockItems, null, 2)}
    `
    : "Não há itens em estoque no momento.";

  const prompt = ai.definePrompt({
    name: 'chatWithInventoryAndToolsPrompt',
    input: { schema: z.object({ message: z.string() }) },
    output: { schema: ChatOutputSchema },
    tools: [registerEntry, registerExit],
    prompt: `
        Você é um assistente de IA prestativo para um aplicativo de gerenciamento de estoque, chamado Mathétes.
        ${stockContext}

        Responda às perguntas do usuário de forma concisa e útil, baseando-se nos dados de estoque fornecidos.
        Se o usuário pedir para listar itens, formate a resposta de maneira clara, preferencialmente com bullet points.
        Se o usuário pedir para adicionar ou remover itens, use as ferramentas disponíveis para isso. Após usar uma ferramenta, confirme a ação para o usuário de forma amigável e informe o resultado.
        Se você mencionar itens específicos do inventário em sua resposta de texto, DEVE retornar os IDs desses itens no campo 'referencedItemIds'.
        Sempre peça confirmação antes de executar uma ação que modifica o estoque.

        Histórico da conversa anterior:
        ${history.map(msg => `${msg.role}: ${msg.content}`).join('\n')}
        
        A nova pergunta do usuário é:
        {{{message}}}
    `,
  });

  try {
    const { output } = await prompt({ message: input.message });
    // Precisamos recarregar os itens do estoque aqui se uma ação foi executada, mas o fluxo não pode fazer isso.
    // O cliente precisará recarregar os dados após a resposta.
    return output || { text: "Não consegui processar sua solicitação." };
  } catch (error) {
    console.error("Erro no fluxo de chat do Genkit:", error);
    return { text: "Desculpe, ocorreu um erro ao processar sua solicitação." };
  }
}
