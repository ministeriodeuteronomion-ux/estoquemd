'use server';
/**
 * @fileOverview A simple chat flow.
 *
 * - chat - A function that handles the chat process.
 */

import {ai} from '@/ai/genkit';
import {z} from 'zod';

const ChatInputSchema = z.string();
const ChatOutputSchema = z.string();

export async function chat(query: string): Promise<string> {
  const llmResponse = await ai.generate({
    prompt: query,
    model: 'googleai/gemini-1.5-flash-latest',
  });

  return llmResponse.text();
}
