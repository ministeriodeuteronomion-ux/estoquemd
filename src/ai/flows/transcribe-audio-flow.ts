
'use server';
/**
 * @fileOverview Fluxo de IA para transcrever áudio em texto.
 *
 * - transcribeAudioFlow - Uma função que recebe um data URI de áudio e retorna o texto transcrito.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

// Input and Output types are defined inside the function scope to avoid exporting non-function objects from a "use server" file.
export type TranscribeAudioInput = {
  audioDataUri: string;
};

export type TranscribeAudioOutput = {
  text: string;
};

export async function transcribeAudioFlow(input: TranscribeAudioInput): Promise<TranscribeAudioOutput> {
    const TranscribeAudioInputSchema = z.object({
      audioDataUri: z
        .string()
        .describe(
          "O áudio a ser transcrito, como um data URI que deve incluir um MIME type e usar codificação Base64."
        ),
    });

    const TranscribeAudioOutputSchema = z.object({
      text: z.string().describe('O texto transcrito do áudio.'),
    });

    // Validate input at runtime
    const parsedInput = TranscribeAudioInputSchema.parse(input);

    const prompt = `Transcreva o seguinte áudio. Responda apenas com o texto transcrito, sem nenhuma formatação ou texto adicional.`;

    const { text } = await ai.generate({
        prompt: [
            { text: prompt },
            { media: { url: parsedInput.audioDataUri } }
        ],
    });

    // Validate output at runtime
    const parsedOutput = TranscribeAudioOutputSchema.parse({ text });
    return parsedOutput;
}
