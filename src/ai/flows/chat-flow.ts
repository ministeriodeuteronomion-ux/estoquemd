'use server';
/**
 * @fileOverview Um fluxo para conversação geral com o modelo de IA, com conhecimento do estoque.
 *
 * - chatFlow - Um fluxo que lida com a lógica de chat.
 */
import { ai } from '@/ai/genkit';
import { z } from 'zod';

const StockItemSchema = z.object({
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
  stockItems: z.array(StockItemSchema).optional().describe("A lista atual de itens em estoque."),
});

export type ChatInput = z.infer<typeof ChatInputSchema>;


export async function chatFlow(input: ChatInput): Promise<string> {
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

  const prompt = `
    Você é um assistente de IA prestativo para um aplicativo de gerenciamento de estoque, chamado Mathétes.
    ${stockContext}

    Responda às perguntas do usuário de forma concisa e útil, baseando-se nos dados de estoque fornecidos.
    Se o usuário pedir para listar itens, formate a resposta de maneira clara, preferencialmente com bullet points.
    
    Histórico da conversa anterior:
    ${history.map(msg => `${msg.role}: ${msg.content}`).join('\n')}
    
    A nova pergunta do usuário é:
    ${message}
  `;

  try {
    const { text } = await ai.generate({
      prompt: prompt,
    });
    return text;
  } catch (error) {
    console.error("Erro no fluxo de chat do Genkit:", error);
    return "Desculpe, ocorreu um erro ao processar sua solicitação.";
  }
}
