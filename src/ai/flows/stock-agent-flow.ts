
'use server';

/**
 * @fileOverview Defines the main Genkit flow for the AI stock management agent.
 * This is a simplified version to ensure basic connectivity and response.
 */
import {ai} from '@/ai/genkit';
import {z} from 'zod';
import { getStockSummary, findItems } from '@/ai/tools/stock-tools';
import { StockItem } from '@/lib/store';


const AgentOutputSchema = z.object({
  text: z.string().describe('A resposta em texto para o usuário.'),
  action: z.string().optional().describe('Uma ação sugerida para o frontend realizar.'),
  item: z.object({
      id: z.string(),
      name: z.string(),
      imageUrl: z.string(),
  }).optional().describe('Os detalhes de um item de estoque, se relevante para a ação.'),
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
      Sua função é consultar informações sobre o estoque ou encontrar itens específicos.
      Responda às perguntas do usuário de forma cordial e objetiva.

      Se o usuário pedir para registrar uma entrada ou saída de item, você DEVE usar a ferramenta 'findItems' para localizar o item primeiro.
      Se o item for encontrado, sua resposta DEVE ser um objeto JSON com o campo "text" explicando que encontrou o item e que o usuário deve confirmar, o campo "action" DEVE ter o valor "confirm_movement_item", e o campo "item" DEVE conter o id, nome e imageUrl do item encontrado.
      Exemplo de resposta JSON para esta situação: { "text": "Encontrei o item Seringa Descartável. É este o item que você gostaria de movimentar?", "action": "confirm_movement_item", "item": { "id": "1", "name": "Seringa Descartável 10ml", "imageUrl": "https://picsum.photos/id/10/400/400" } }

      Para todas as outras solicitações de consulta, use as ferramentas disponíveis para responder.
      Se uma consulta usando a ferramenta 'findItems' retornar um item com 'imageUrl', formate a resposta de texto para incluir o nome, quantidade, local e a URL da imagem REAL do item, separados por '|||'.
      Exemplo de formato para consulta: "Encontrei o item Seringa Descartável. Quantidade: 150. Local: CX M 01.|||https://picsum.photos/id/10/400/400"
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
    
    // Assegura que se a resposta textual mencionar movimentação, a ação correta seja enviada.
    const lowerCaseText = output.text.toLowerCase();
    if ( (lowerCaseText.includes('entrada') || lowerCaseText.includes('saída') || lowerCaseText.includes('movimentação')) && !output.action ) {
        if(llmResponse.usage.toolCalls.length === 0){
             return {
                text: "Por questões de governança e para garantir a segurança dos registros, todas as entradas e saídas de estoque devem ser realizadas manually na tela de movimentações. Posso te levar até lá.",
                action: "show_movements_link"
            }
        }
    }


    return output;
  }
);

// We need a separate function to be callable from the client component.
export async function runStockAgentFlow(query: string): Promise<AgentOutput> {
  return stockAgentFlow(query);
}
