'use server';

/**
 * @fileOverview Defines the main Genkit flow for the AI stock management agent.
 * This flow interprets user queries and uses a set of tools to interact with the stock.
 */
import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { getStockSummary, findItems, registerMovement } from '../tools/stock-tools';

export const stockAgentFlow = ai.defineFlow(
  {
    name: 'stockAgentFlow',
    inputSchema: z.string().describe('A consulta do usuário em linguagem natural sobre o estoque.'),
    outputSchema: z.string().describe('A resposta da IA para a consulta do usuário.'),
  },
  async (query) => {

    const llmResponse = await ai.generate({
      prompt: `Você é um assistente de gerenciamento de estoque. Sua tarefa é ajudar o usuário a consultar e manipular o estoque usando as ferramentas disponíveis. Seja conciso e direto em suas respostas. Após usar uma ferramenta, resuma o resultado para o usuário em uma linguagem clara.

      Histórico da Conversa:
      Usuário: ${query}
      Assistente:`,
      tools: [getStockSummary, findItems, registerMovement],
      model: 'googleai/gemini-2.5-flash',
    });

    const choice = llmResponse.choices[0];

    // If the model calls a tool
    if (choice.toolRequest) {
        const toolResponse = await choice.toolRequest.run();
        // Here you could add more logic based on the toolResponse if needed
        return toolResponse.content;
    }

    // If the model generates a direct text response
    return choice.text;
  }
);
