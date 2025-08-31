'use server';
/**
 * @fileOverview Fluxo de IA para transcrever áudio para texto.
 *
 * - transcribeAudioFlow - Uma função que recebe dados de áudio e retorna o texto transcrito.
 * - TranscribeAudioInput - O tipo de entrada para o fluxo.
 * - TranscribeAudioOutput - O tipo de saída para o fluxo.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const TranscribeAudioInputSchema = z.object({
  audioBase64: z.string().describe('O áudio a ser transcrito, codificado em Base64.'),
  mimeType: z.string().describe('O tipo MIME do áudio (ex: "audio/webm").'),
});
export type TranscribeAudioInput = z.infer<typeof TranscribeAudioInputSchema>;

const TranscribeAudioOutputSchema = z.object({
  text: z.string().describe('O texto transcrito do áudio.'),
});
export type TranscribeAudioOutput = z.infer<typeof TranscribeAudioOutputSchema>;


export async function transcribeAudioFlow(input: TranscribeAudioInput): Promise<TranscribeAudioOutput> {
  const { audioBase64, mimeType } = input;

  try {
    const { text } = await ai.generate({
       model: 'googleai/gemini-1.5-pro-latest',
       prompt: [
         { text: "Transcreva o áudio a seguir de forma literal e precisa. Retorne apenas o texto transcrito, sem qualquer outra formatação, explicação ou comentário. Se o áudio estiver inaudível ou vazio, retorne uma string vazia." },
         { media: { url: `data:${mimeType};base64,${audioBase64}` } }
       ],
    });

    return { text: text.trim() };
  } catch (error) {
    console.error("Erro no fluxo de transcrição do Genkit:", error);
    return { text: '' };
  }
}
