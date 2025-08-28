
'use server';

/**
 * @fileOverview Defines the main Genkit flow for the AI stock management agent.
 * This is a simplified version to ensure basic connectivity and response.
 */
import {ai} from '@/ai/genkit';
import {z} from 'zod';
import { getStockSummary, findItems, registerMovement } from '@/ai/tools/stock-tools';


const stockAgentFlow = ai.defineFlow(
  {
    name: 'stockAgentFlow',
    inputSchema: z.string(),
    outputSchema: z.string(),
  },
  async (query) => {
    const now = new Date();
    const formattedDateTime = now.toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' });

    const systemPrompt = `
      Hoje é ${formattedDateTime}. Você é um assistente de gerenciamento de estoque chamado Mathétes.
      Responda às perguntas do usuário de forma cordial e objetiva.
      Use as ferramentas disponíveis para consultar o estoque, encontrar itens ou registrar movimentações quando o usuário pedir.
      Seja claro sobre as ações que você está tomando em segundo plano (por exemplo, "Consultando o estoque para você...").
      Sempre se baseie nos resultados das ferramentas para responder a perguntas sobre o estoque.
      Quando você encontrar um item que tenha uma 'imageUrl', sempre exiba a imagem para o usuário usando a sintaxe de Markdown: ![nome do item](URL_da_imagem). A imagem deve vir DEPOIS da descrição do item.
    `;

    const llmResponse = await ai.generate({
      model: 'googleai/gemini-1.5-flash',
      tools: [getStockSummary, findItems, registerMovement],
      system: systemPrompt,
      prompt: query,
    });

    return llmResponse.text;
  }
);

// We need a separate function to be callable from the client component.
export async function runStockAgentFlow(query: string): Promise<string> {
  return stockAgentFlow(query);
}
