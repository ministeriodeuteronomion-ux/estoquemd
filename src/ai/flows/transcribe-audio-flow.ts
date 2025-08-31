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
import { Part } from '@google/generative-ai';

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
  
  const audioPart: Part = {
    inlineData: {
      data: audioBase64,
      mimeType: mimeType,
    },
  };

  try {
    const { text } = await ai.generate({
       model: 'googleai/gemini-1.5-flash',
       prompt: [
         { text: "Transcreva o seguinte áudio:" },
         { media: audioPart.inlineData }
       ],
    });

    return { text: text.trim() };
  } catch (error) {
    console.error("Erro no fluxo de transcrição do Genkit:", error);
    return { text: '' };
  }
}
