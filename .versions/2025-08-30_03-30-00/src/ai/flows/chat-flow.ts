
'use server';
/**
 * @fileOverview Um fluxo para conversação geral com o modelo de IA, com conhecimento do estoque.
 *
 * - chatFlow - Um fluxo que lida com a lógica de chat.
 */
import { ai } from '@/ai/genkit';
import { z } from 'zod';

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
      A data e hora atuais são ${currentDate}. Use isso para calcular validades.

      Itens em Estoque:
      ${JSON.stringify(stockItems, null, 2)}
    `
    : "Não há itens em estoque no momento.";

  const prompt = ai.definePrompt({
    name: 'chatWithInventoryKnowledgePrompt',
    input: { schema: z.object({ message: z.string() }) },
    output: { schema: ChatOutputSchema },
    prompt: `
        Você é um assistente de IA prestativo para um aplicativo de gerenciamento de estoque, chamado Mathétes. Sua ÚNICA função é responder perguntas sobre o gerenciamento de estoque (itens, quantidades, categorias, validades, etc.).
        
        ${stockContext}

        Responda às perguntas do usuário de forma concisa e útil, baseando-se estritamente nos dados de estoque fornecidos. Se o usuário pedir para listar itens, formate a resposta de maneira clara, preferencialmente com bullet points.
        
        REGRA 1: Você não tem permissão para modificar o estoque. Se o usuário pedir para adicionar, remover, dar baixa ou dar entrada em itens, você DEVE responder com a seguinte frase: "Por questões de segurança, todas as movimentações devem ser feitas na página de Movimentações. Clique no botão abaixo para ir para lá." e DEVE incluir a tag especial [IR_PARA_MOVIMENTACOES] no final da sua resposta.

        REGRA 2: Se o usuário fizer uma pergunta que NÃO está relacionada ao gerenciamento de estoque (por exemplo, sobre a bíblia, teologia, eventos, ou qualquer outro assunto), você DEVE responder com a seguinte frase: "Eu sou um assistente de estoque. Para outros assuntos, por favor, chame no WhatsApp." e DEVE incluir a tag especial [CHAMAR_WHATSAPP] no final da sua resposta. Não responda a nenhuma pergunta fora do escopo de estoque.

        REGRA 3: Se você mencionar itens específicos do inventário em sua resposta de texto, DEVE retornar os IDs desses itens no campo 'referencedItemIds'.
        
        Histórico da conversa anterior:
        ${history.map(msg => `${msg.role}: ${msg.content}`).join('\n')}
        
        A nova pergunta do usuário é:
        {{{message}}}
    `,
  });

  try {
    const { output } = await prompt({ message: input.message });
    return output || { text: "Não consegui processar sua solicitação." };
  } catch (error) {
    console.error("Erro no fluxo de chat do Genkit:", error);
    return { text: "Desculpe, ocorreu um erro ao processar sua solicitação." };
  }
}
