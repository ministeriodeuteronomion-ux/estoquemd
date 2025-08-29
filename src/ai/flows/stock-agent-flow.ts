
'use server';

/**
 * @fileOverview Defines the main Genkit flow for the AI stock management agent.
 * This is a simplified version to ensure basic connectivity and response.
 */
import {ai} from '@/ai/genkit';
import {z} from 'zod';
import { getStockSummary, findItems } from '@/ai/tools/stock-tools';


const AgentOutputSchema = z.object({
  text: z.string().describe('A resposta em texto para o usuário.'),
});
export type AgentOutput = z.infer<typeof AgentOutputSchema>;


const stockAgentFlow = ai.defineFlow(
  {
    name: 'stockAgentFlow',
    inputSchema: z.string(),
    outputSchema: AgentOutputSchema,
  },
  async (query) => {
    const now = new Date();
    const formattedDateTime = now.toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' });

    const systemPrompt = `
      Hoje é ${formattedDateTime}. Você é um assistente de gerenciamento de estoque chamado Mathétes.
      Sua função é APENAS consultar informações. Você pode obter um resumo geral do estoque ou encontrar itens específicos.
      Responda às perguntas do usuário de forma cordial e objetiva.
      Use as ferramentas disponíveis para responder às solicitações do usuário.
      Quando você encontrar um item que tenha uma 'imageUrl', você DEVE formatar sua resposta da seguinte maneira: primeiro a descrição completa do item, depois o separador '|||', e então a URL da imagem.
      Exemplo de formato: "Encontrei o item Seringa Descartável. Quantidade: 150. Local: CX M 01.|||https://example.com/image.jpg"
      Você não tem a capacidade de registrar entradas, saídas ou qualquer outra modificação no estoque. Apenas consulte informações.
    `;

    const llmResponse = await ai.generate({
      model: 'googleai/gemini-1.5-flash',
      tools: [getStockSummary, findItems],
      system: systemPrompt,
      prompt: query,
    });
    
    return {
      text: llmResponse.text
    };
  }
);

// We need a separate function to be callable from the client component.
export async function runStockAgentFlow(query: string): Promise<AgentOutput> {
  return stockAgentFlow(query);
}
