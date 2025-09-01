'use server';
/**
 * @fileOverview Fluxo de IA para ler um código de barras a partir de uma imagem.
 *
 * - readBarcodeFlow - Uma função que recebe uma imagem e retorna o número do código de barras.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ReadBarcodeInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "Uma foto de um código de barras, como um data URI que deve incluir um MIME type e usar codificação Base64."
    ),
});
export type ReadBarcodeInput = z.infer<typeof ReadBarcodeInputSchema>;

const ReadBarcodeOutputSchema = z.object({
  barcode: z.string().describe('O número do código de barras extraído da imagem.'),
});
export type ReadBarcodeOutput = z.infer<typeof ReadBarcodeOutputSchema>;


export async function readBarcodeFlow(input: ReadBarcodeInput): Promise<ReadBarcodeOutput> {
  const prompt = ai.definePrompt({
    name: 'readBarcodePrompt',
    input: {schema: ReadBarcodeInputSchema},
    output: {schema: ReadBarcodeOutputSchema},
    prompt: `Analise a imagem a seguir, que contém um código de barras. Extraia e retorne *apenas* a sequência numérica do código de barras. Não inclua texto, explicações ou formatação.

Imagem: {{media url=photoDataUri}}`,
  });

  const { output } = await prompt(input);
  return output || { barcode: '' };
}
