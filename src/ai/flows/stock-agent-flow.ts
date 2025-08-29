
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
  action: z.string().optional().describe('Uma ação sugerida para o frontend realizar, como "show_movement_buttons" ou "open_movement_dialog".'),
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
      Sua função é APENAS consultar informações sobre o estoque. Você pode obter um resumo geral do estoque ou encontrar itens específicos.
      Responda às perguntas do usuário de forma cordial e objetiva.

      Se o usuário pedir para registrar uma entrada ou saída de item, você DEVE OBRIGATORIAMENTE responder com o seguinte texto e NADA MAIS: "Não tenho a capacidade de registrar movimentações diretamente. Por favor, use os botões abaixo para navegar até a tela correta e registrar a sua movimentação."
      E, junto com o texto, você DEVE retornar o campo "action" com o valor "show_movement_buttons".

      Para todas as outras solicitações de consulta, use as ferramentas disponíveis para responder.
      Se uma consulta retornar um item com 'imageUrl', formate a resposta de texto para incluir o nome, quantidade, local e a URL da imagem separados por '|||'.
      Exemplo de formato para consulta: "Encontrei o item Seringa Descartável. Quantidade: 150. Local: CX M 01.|||https://example.com/image.jpg"
    `;

    const llmResponse = await ai.generate({
      model: 'googleai/gemini-1.5-flash',
      tools: [getStockSummary, findItems],
      system: systemPrompt,
      prompt: query,
      output: {
        schema: AgentOutputSchema
      }
    });

    const output = llmResponse.output;

    if (!output) {
      return { text: 'Não foi possível processar sua solicitação.' };
    }

    return output;
  }
);

// We need a separate function to be callable from the client component.
export async function runStockAgentFlow(query: string): Promise<AgentOutput> {
  return stockAgentFlow(query);
}
