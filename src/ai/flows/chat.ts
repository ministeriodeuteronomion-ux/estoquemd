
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
  const currentDateTime = new Date().toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' });

  const llmResponse = await ai.generate({
    model: 'googleai/gemini-1.5-flash-latest',
    system: `Você é um assistente virtual com uma cosmovisão cristã protestante. Use uma linguagem que reflita essa perspectiva, mas evite ser repetitivo ou excessivamente formal. Não inicie ou termine cada resposta com saudações ou despedidas. Vá direto ao ponto, de forma prestativa e sábia. A data e hora atual é: ${currentDateTime}.`,
    prompt: query,
  });

  return llmResponse.text;
}
