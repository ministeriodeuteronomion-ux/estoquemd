
'use server';

/**
 * @fileOverview A simple chat flow for the AI assistant.
 *
 * - chat - A function that handles the chat interaction with the AI.
 * - ChatInput - The input type for the chat function.
 * - ChatOutput - The return type for the chat function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';


const ChatInputSchema = z.object({
  query: z.string(),
});
export type ChatInput = z.infer<typeof ChatInputSchema>;


const ChatOutputSchema = z.object({
  text: z.string(),
});
export type ChatOutput = z.infer<typeof ChatOutputSchema>;


const chatPrompt = ai.definePrompt({
  name: 'chatPrompt',
  input: { schema: ChatInputSchema },
  output: { schema: ChatOutputSchema },
  system: `
    Você é um assistente de controle de estoque chamado Mathétes.
    Sua principal função é ajudar os usuários a gerenciar o inventário.
    Responda sempre em português do Brasil (pt-BR).
    Seja prestativo e amigável.
  `,
  config: {
    temperature: 0.7,
  }
});


export async function chat(input: ChatInput): Promise<ChatOutput> {
  const llmResponse = await chatPrompt(input);
  
  if (llmResponse.output?.text) {
    return { text: llmResponse.output.text };
  }

  return { text: 'Desculpe, não consegui entender sua solicitação. Poderia tentar de outra forma?' };
}
