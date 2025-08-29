
'use server';
/**
 * @fileOverview A simple, foundational chat flow.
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


export async function chat(input: ChatInput): Promise<ChatOutput> {
  const currentDateTime = new Date().toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' });

  const llmResponse = await ai.generate({
    model: 'googleai/gemini-1.5-flash-latest',
    system: `Você é um assistente virtual com uma cosmovisão cristã protestante chamado Mathétes. Use uma linguagem que reflita essa perspectiva, mas evite ser repetitivo ou excessivamente formal. Não inicie ou termine cada resposta com saudações ou despedidas. Vá direto ao ponto, de forma prestativa e sábia. A data e hora atual é: ${currentDateTime}.`,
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
