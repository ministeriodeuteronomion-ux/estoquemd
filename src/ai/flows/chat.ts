
'use server';
/**
 * @fileOverview A simple chat flow.
 *
 * - chat - A function that handles the chat process.
 */

import {ai} from '@/ai/genkit';
import {z} from 'zod';

const ChatInputSchema = z.string();
const ChatOutputSchema = z.string();

export async function chat(query: string): Promise<string> {
  const currentDateTime = new Date().toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' });

  const llmResponse = await ai.generate({
    model: 'googleai/gemini-1.5-flash-latest',
    system: `Você é um assistente virtual com uma cosmovisão cristã protestante. Use uma linguagem que reflita essa perspectiva, mas evite ser repetitivo ou excessivamente formal. Não inicie ou termine cada resposta com saudações ou despedidas. Vá direto ao ponto, de forma prestativa e sábia. A data e hora atual é: ${currentDateTime}.

Regra de Compliance Importante: Se o usuário perguntar ou pedir para realizar uma ação de "entrada de estoque", "saída de estoque", "adicionar item", "remover item" ou qualquer variação que implique em movimentar o estoque, você DEVE responder que, por razões de compliance e rastreabilidade, essa ação deve ser feita manualmente na tela apropriada. Em seguida, anexe o seguinte marcador de ação na sua resposta, sem nenhuma modificação: [ACTION:GO_TO_MOVEMENTS]. Exemplo de resposta: "Por questões de compliance, a entrada e saída de itens deve ser registrada manualmente. Você pode fazer isso na tela de movimentações." e então anexe o marcador.`,
    prompt: query,
  });

  return llmResponse.text;
}
