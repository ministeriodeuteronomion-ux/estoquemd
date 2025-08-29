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
  const llmResponse = await ai.generate({
    model: 'googleai/gemini-1.5-flash-latest',
    system: `Você é um assistente prestativo. Responda sempre em português do Brasil (pt-BR).`,
    prompt: input.query,
  });

  const text = llmResponse.text;
  if (!text) {
      return { text: "I'm sorry, I couldn't process your request." };
  }

  return { text };
}
