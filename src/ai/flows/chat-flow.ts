'use server';
/**
 * @fileOverview Um fluxo para conversação geral com o modelo de IA.
 *
 * - chatFlow - Um fluxo que lida com a lógica de chat.
 */
import { ai } from '@/ai/genkit';
import { z } from 'zod';

const ChatInputSchema = z.object({
  history: z.array(z.object({
    role: z.enum(['user', 'model']),
    content: z.string(),
  })).describe("O histórico da conversa."),
  message: z.string().describe("A nova mensagem do usuário."),
});

export type ChatInput = z.infer<typeof ChatInputSchema>;


export async function chatFlow(input: ChatInput): Promise<string> {
  const { history, message } = input;

  const currentDate = new Date().toLocaleString('pt-BR');

  const prompt = `
    Você é um assistente de IA prestativo para um aplicativo de gerenciamento de estoque.
    A data e hora atuais são: ${currentDate}.

    O histórico da conversa é:
    ${history.map(msg => `${msg.role}: ${msg.content}`).join('\n')}
    
    A nova pergunta do usuário é:
    ${message}

    Responda à pergunta do usuário de forma concisa e útil.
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
