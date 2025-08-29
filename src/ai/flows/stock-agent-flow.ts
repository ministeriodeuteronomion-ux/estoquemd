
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
  item: z.any().optional().describe('O item de estoque encontrado para a ação.'),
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
      Sua função é APENAS consultar informações ou preparar uma movimentação. Você pode obter um resumo geral do estoque ou encontrar itens específicos.
      Responda às perguntas do usuário de forma cordial e objetiva.

      Se o usuário pedir para registrar uma entrada ou saída de item, você DEVE OBRIGATORIAMENTE usar a ferramenta 'findItems' para localizar o item primeiro.
      - Se a ferramenta 'findItems' retornar um item, sua resposta DEVE ser um objeto JSON no seguinte formato, e NADA MAIS:
        {
          "text": "Encontrei o item. Por favor, confirme os detalhes para a movimentação.",
          "action": "open_movement_dialog",
          "item": <item_encontrado_pela_ferramenta>
        }
      - Se a ferramenta 'findItems' não encontrar o item, responda que não encontrou o item e que o usuário deve cadastrá-lo primeiro.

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

    // Caso a IA já retorne a ação correta, passamos adiante.
    if(output.action === 'open_movement_dialog' && output.item) {
        return output;
    }
    
    // Fallback: Se a IA usou a ferramenta 'findItems' mas não formatou a saída como instruído
    const findItemsCall = llmResponse.toolCalls?.find(tc => tc.tool.name === 'findItems');
    if (findItemsCall?.output && Array.isArray(findItemsCall.output) && findItemsCall.output.length > 0) {
        const foundItem = findItemsCall.output[0];
        // Verifica se a intenção era registrar uma movimentação
        const isMovementIntent = /registrar|entrada|saída|saida|retirar|adicionar/i.test(query);

        if (isMovementIntent) {
            return {
                text: "Encontrei o item. Por favor, confirme os detalhes para a movimentação.",
                action: "open_movement_dialog",
                item: foundItem,
            };
        } else {
             // Caso de consulta de item
            const itemText = `Encontrei o item ${foundItem.name}. Quantidade: ${foundItem.quantity}. Local: ${foundItem.location}.|||${foundItem.imageUrl}`;
            return { text: itemText };
        }
    }


    // Handle regular text or item card responses for queries that don't involve movement
    if (output.text.includes('|||')) {
      return { text: output.text };
    }

    return { text: output.text, action: output.action };
  }
);

// We need a separate function to be callable from the client component.
export async function runStockAgentFlow(query: string): Promise<AgentOutput> {
  return stockAgentFlow(query);
}
