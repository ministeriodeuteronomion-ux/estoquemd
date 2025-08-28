
'use server';

/**
 * @fileOverview Defines the main Genkit flow for the AI stock management agent.
 * This is a simplified version to ensure basic connectivity and response.
 */
import {ai} from '@/ai/genkit';
import {z} from 'zod';

const stockAgentFlow = ai.defineFlow(
  {
    name: 'stockAgentFlow',
    inputSchema: z.string(),
    outputSchema: z.string(),
  },
  async (query) => {
    const now = new Date();
    const formattedDateTime = now.toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' });

    const promptWithDate = `
      Hoje é ${formattedDateTime}. Responda à seguinte pergunta do usuário.
      Pergunta: "${query}"
    `;

    const llmResponse = await ai.generate({
      prompt: promptWithDate,
      model: 'googleai/gemini-1.5-flash',
    });

    return llmResponse.text;
  }
);

// We need a separate function to be callable from the client component.
export async function runStockAgentFlow(query: string): Promise<string> {
  return stockAgentFlow(query);
}
