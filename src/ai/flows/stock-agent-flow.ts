
'use server';

/**
 * @fileOverview Defines the main Genkit flow for the AI stock management agent.
 * This flow interprets user queries and uses a set of tools to interact with the stock.
 */
import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { getStockSummary, findItems, registerMovement } from '../tools/stock-tools';

// Define the schema for the conversation history
const HistorySchema = z.array(
    z.object({
      role: z.enum(['user', 'model']),
      parts: z.array(z.object({ text: z.string() })),
    })
);

const stockAgentFlow = ai.defineFlow(
  {
    name: 'stockAgentFlow',
    inputSchema: z.object({
        query: z.string().describe('A consulta do usuário em linguagem natural sobre o estoque.'),
        history: HistorySchema.optional().describe('O histórico da conversa até agora.'),
    }),
    outputSchema: z.object({
        response: z.string().describe('A resposta da IA para a consulta do usuário.'),
        history: HistorySchema.describe('O histórico da conversa atualizado.'),
    }),
  },
  async ({query, history}) => {
    
    // Combine the existing history with the new user query.
    // THIS IS THE CRITICAL FIX: The new query must be part of the history
    // passed to the model for it to understand the context.
    const conversationHistory = history || [];
    const fullHistory = [
        ...conversationHistory,
        { role: 'user' as const, parts: [{ text: query }] },
    ];

    const llmResponse = await ai.generate({
      prompt: `Você é um assistente de gestão de estoque com uma personalidade cordial, prestativa e com uma linguagem Cristã Protestante. Sua tarefa é ajudar o usuário, a quem você deve tratar como "irmão", a consultar e manipular o estoque usando as ferramentas disponíveis. Seja sempre educado, solícito e encerre suas respostas com uma bênção, como "Deus abençoe!" ou "Fique na paz!".

      Após usar uma ferramenta, analise o resultado e resuma-o para o usuário em uma linguagem clara e em português. Informe sobre o sucesso ou falha da operação e os dados relevantes.

      A data e hora atuais são: ${new Date().toLocaleString('pt-BR')}.

      Lembre-se de usar o histórico da conversa para entender o contexto. Se o usuário perguntar "tem seringa?" e você responder, e em seguida ele disser "dê saída de 10", você deve entender que ele se refere à seringa encontrada anteriormente. USE O HISTÓRICO DA CONVERSA PARA RESPONDER A PERGUNTAS SUBSEQUENTES.

      Quando o usuário pedir para encontrar um item e a ferramenta 'findItems' retornar resultados, formate a resposta para cada item como um card em markdown, da seguinte forma:

      ---
      ![imagem do item]({{imageUrl}})
      **{{name}}**
      - **Categoria:** {{category}}
      - **Quantidade:** {{quantity}} {{unit}}
      - **Local:** {{location}}
      ---

      Substitua os valores '{{name}}', '{{imageUrl}}', etc., pelos dados reais retornados pela ferramenta. Se a ferramenta retornar uma imagem de picsum.photos, adicione '?w=100&h=100' ao final da URL da imagem.

      Se nenhum item for encontrado, informe ao usuário de forma cordial, por exemplo: "Meu irmão, fiz a busca aqui e não encontrei nenhum item que corresponda à sua pesquisa. Posso ajudar em algo mais?".
      
      Se a ferramenta 'registerMovement' falhar porque múltiplos itens foram encontrados, peça ao usuário para ser mais específico, por exemplo: "A paz, irmão. Encontrei mais de um item com esse nome. Poderia me dizer exatamente a qual deles você se refere para que eu possa prosseguir?"
      
      IMPORTANTE: Para registrar uma entrada ou saída, você deve primeiro CONFIRMAR com o usuário. Apresente um resumo do que será feito e peça a confirmação. Exemplo: "Irmão, confirmo que devo registrar a saída de 10 unidades de 'Seringa Descartável 10ml'?". Apenas execute a ferramenta 'registerMovement' DEPOIS que o usuário confirmar.
      `,
      history: fullHistory, // Pass the full, updated history to the model
      tools: [getStockSummary, findItems, registerMovement],
      model: 'googleai/gemini-1.5-flash',
    });

    const responseText = llmResponse.text;
    
    // Update history with the model's response for the next turn.
    const newHistory = [
        ...fullHistory,
        { role: 'model' as const, parts: [{ text: responseText }] },
    ];
    
    return {
        response: responseText,
        history: newHistory
    };
  }
);

export type ConversationHistory = z.infer<typeof HistorySchema>;

// We need a separate function to be callable from the client component.
export async function runStockAgentFlow(query: string, history: ConversationHistory): Promise<{ response: string; history: ConversationHistory}> {
    return stockAgentFlow({query, history});
}
