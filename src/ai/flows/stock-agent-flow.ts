
'use server';

/**
 * @fileOverview Defines the main Genkit flow for the AI stock management agent.
 * This is a simplified version to ensure basic connectivity and response.
 */
import {ai} from '@/ai/genkit';
import {z} from 'zod';
import { getStockSummary, findItems, registerMovement } from '@/ai/tools/stock-tools';


const AgentOutputSchema = z.object({
  text: z.string().describe('A resposta em texto para o usuário.'),
  movement: z.object({
    itemId: z.string(),
    itemName: z.string(),
    type: z.enum(['entry', 'exit']),
    quantity: z.number(),
  }).optional().describe('Os detalhes de uma movimentação de estoque, se realizada.'),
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
      Responda às perguntas do usuário de forma cordial e objetiva.
      Use as ferramentas disponíveis para consultar o estoque, encontrar itens ou registrar movimentações quando o usuário pedir.
      Seja claro sobre as ações que você está tomando em segundo plano (por exemplo, "Consultando o estoque para você..." ou "Registrando a movimentação...").
      Sempre se baseie nos resultados das ferramentas para responder a perguntas sobre o estoque ou confirmar ações.
      Quando você encontrar um item que tenha uma 'imageUrl', você DEVE formatar sua resposta da seguinte maneira: primeiro a descrição completa do item, depois o separador '|||', e então a URL da imagem.
      Exemplo de formato: "Encontrei o item Seringa Descartável. Quantidade: 150. Local: CX M 01.|||https://example.com/image.jpg"
      Para registrar movimentações, use a ferramenta 'registerMovement'. Sua resposta final para o usuário deve ser a mensagem retornada pela ferramenta.
    `;

    const llmResponse = await ai.generate({
      model: 'googleai/gemini-1.5-flash',
      tools: [getStockSummary, findItems, registerMovement],
      system: systemPrompt,
      prompt: query,
    });
    
    const toolCalls = llmResponse.toolCalls;
    let toolOutput: any;

    if (toolCalls && Array.isArray(toolCalls)) {
        const registerMovementCall = toolCalls.find(tc => tc.tool.name === 'registerMovement');
        if (registerMovementCall) {
            toolOutput = registerMovementCall.output;
        }
    }

    return {
      text: llmResponse.text,
      movement: toolOutput?.movement,
    };
  }
);

// We need a separate function to be callable from the client component.
export async function runStockAgentFlow(query: string): Promise<AgentOutput> {
  return stockAgentFlow(query);
}
