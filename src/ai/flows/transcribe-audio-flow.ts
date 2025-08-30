'use server';
/**
 * @fileOverview Fluxo de IA para transcrever áudio em texto.
 *
 * - transcribeAudioFlow - Uma função que recebe um data URI de áudio e retorna o texto transcrito.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

export const TranscribeAudioInputSchema = z.object({
  audioDataUri: z
    .string()
    .describe(
      "O áudio a ser transcrito, como um data URI que deve incluir um MIME type e usar codificação Base64."
    ),
});
export type TranscribeAudioInput = z.infer<typeof TranscribeAudioInputSchema>;

export const TranscribeAudioOutputSchema = z.object({
  text: z.string().describe('O texto transcrito do áudio.'),
});
export type TranscribeAudioOutput = z.infer<typeof TranscribeAudioOutputSchema>;


export async function transcribeAudioFlow(input: TranscribeAudioInput): Promise<TranscribeAudioOutput> {
    const prompt = `Transcreva o seguinte áudio. Responda apenas com o texto transcrito, sem nenhuma formatação ou texto adicional.`;

    const { text } = await ai.generate({
        prompt: [
            { text: prompt },
            { media: { url: input.audioDataUri } }
        ],
    });

    return { text };
}
