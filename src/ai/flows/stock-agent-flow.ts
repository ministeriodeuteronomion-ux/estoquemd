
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
      Seja claro sobre as ações que você está tomando em segundo plano (por exemplo, "Consultando o estoque para você..." ou "Registrando a movimentação...").
      Sempre se baseie nos resultados das ferramentas para responder a perguntas sobre o estoque ou confirmar ações.
      Quando você encontrar um item que tenha uma 'imageUrl', você DEVE formatar sua resposta da seguinte maneira: primeiro a descrição completa do item, depois o separador '|||', e então a URL da imagem.
      Exemplo de formato: "Encontrei o item Seringa Descartável. Quantidade: 150. Local: CX M 01.|||https://example.com/image.jpg"
      Para registrar movimentações, use a ferramenta 'registerMovement'. Seja explícito na sua resposta sobre o que foi feito. Por exemplo: "Entrada de 10 unidades de Seringa registrada com sucesso. O novo total é de 160 unidades."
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
