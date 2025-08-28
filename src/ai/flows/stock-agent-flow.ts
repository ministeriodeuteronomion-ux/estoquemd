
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
      prompt: `Você é um assistente de gerenciamento de estoque. Sua tarefa é ajudar o usuário a consultar e manipular o estoque usando as ferramentas disponíveis. Seja conciso e direto em suas respostas. Após usar uma ferramenta, analise o resultado e resuma-o para o usuário em uma linguagem clara e em português. Informe sobre o sucesso ou falha da operação e os dados relevantes.

      A data e hora atuais são: ${new Date().toLocaleString('pt-BR')}.

      Quando o usuário pedir para encontrar um item e a ferramenta 'findItems' retornar resultados, formate a resposta para cada item como um card em markdown, da seguinte forma:

      ---
      ![imagem do item](item.imageUrl)
      **item.name**
      - **Categoria:** item.category
      - **Quantidade:** item.quantity item.unit
      - **Local:** item.location
      ---

      Substitua os valores 'item.name', 'item.imageUrl', etc., pelos dados reais retornados pela ferramenta. Se a ferramenta retornar uma imagem de picsum.photos, adicione '?w=100&h=100' ao final da URL da imagem.

      Se nenhum item for encontrado, informe ao usuário que nenhum item corresponde à pesquisa.
      
      Se a ferramenta 'registerMovement' falhar porque múltiplos itens foram encontrados, peça ao usuário para ser mais específico.

      Histórico da Conversa:
      Usuário: ${query}
      Assistente:`,
      tools: [getStockSummary, findItems, registerMovement],
      model: 'googleai/gemini-1.5-flash',
    });

    return llmResponse.text;
  }
);
