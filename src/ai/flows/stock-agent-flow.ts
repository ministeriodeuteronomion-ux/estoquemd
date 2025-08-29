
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
  action: z.string().optional().describe('Uma ação sugerida para o frontend realizar, como "show_movement_buttons".'),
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

      Se o usuário pedir para registrar uma entrada ou saída de item, você DEVE usar a ferramenta 'findItems' para localizar o item primeiro.
      Se o item for encontrado, sua resposta DEVE ser:
      {
        "text": "Encontrei o item. Por favor, confirme os detalhes para a movimentação.",
        "action": "open_movement_dialog",
        "item": <item_encontrado>
      }
      Se o item não for encontrado, responda que não encontrou o item.

      Para todas as outras solicitações, use as ferramentas disponíveis para responder.
      Quando você encontrar um item que tenha uma 'imageUrl', você DEVE formatar sua resposta da seguinte maneira: primeiro a descrição completa do item, depois o separador '|||', e então a URL da imagem.
      Exemplo de formato: "Encontrei o item Seringa Descartável. Quantidade: 150. Local: CX M 01.|||https://example.com/image.jpg"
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

    // Se a ação for para abrir o diálogo de movimentação, o item já deve estar no output.
    if(output.action === 'open_movement_dialog') {
        // A IA já deve ter encontrado o item e colocado no output
        return output;
    }


    // Handle regular text or item card responses
    if (output.text.includes('|||')) {
      return { text: output.text };
    }
    
    // Se a IA usou a ferramenta findItems, mas não para abrir o diálogo.
    const findItemsCall = llmResponse.toolCalls?.find(tc => tc.tool.name === 'findItems');
    if (findItemsCall && findItemsCall.output && findItemsCall.output.length > 0) {
      const foundItem = findItemsCall.output[0];
      const itemText = `Encontrei o item ${foundItem.name}. Quantidade: ${foundItem.quantity}. Local: ${foundItem.location}.|||${foundItem.imageUrl}`;
      return { text: itemText };
    }

    return { text: output.text };
  }
);

// We need a separate function to be callable from the client component.
export async function runStockAgentFlow(query: string): Promise<AgentOutput> {
  return stockAgentFlow(query);
}
