'use server';
/**
 * @fileOverview Um fluxo de IA para identificar um item a partir de uma imagem.
 *
 * - identifyItemFlow - Uma função que recebe uma imagem e retorna o nome do item.
 * - IdentifyItemInput - O tipo de entrada para o fluxo.
 * - IdentifyItemOutput - O tipo de saída para o fluxo.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const IdentifyItemInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "Uma foto de um item, como um data URI que deve incluir um MIME type e usar codificação Base64. Formato esperado: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type IdentifyItemInput = z.infer<typeof IdentifyItemInputSchema>;

const IdentifyItemOutputSchema = z.object({
  itemName: z.string().describe('O nome do item identificado na imagem.'),
});
export type IdentifyItemOutput = z.infer<typeof IdentifyItemOutputSchema>;


export async function identifyItemFlow(input: IdentifyItemInput): Promise<IdentifyItemOutput> {
  const prompt = ai.definePrompt({
    name: 'identifyItemPrompt',
    input: {schema: IdentifyItemInputSchema},
    output: {schema: IdentifyItemOutputSchema},
    prompt: `Você é um especialista em catalogar itens para um sistema de gerenciamento de estoque.
      Analise a imagem fornecida e identifique o item principal.
      Retorne um nome conciso e descritivo para este item. Por exemplo: "Seringa Descartável 10ml", "Caixa de Luvas de Procedimento", "Álcool 70% 1 Litro".
      
      Imagem: {{media url=photoDataUri}}`,
  });

  const { output } = await prompt(input);
  return output || { itemName: '' };
}
