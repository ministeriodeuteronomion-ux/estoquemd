
'use server';
/**
 * @fileOverview Um fluxo para enviar e-mails usando o serviço Resend.
 *
 * - sendEmailFlow - Um fluxo que lida com o envio de e-mails.
 * - SendEmailInput - O tipo de entrada para o fluxo.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { Resend } from 'resend';

const SendEmailInputSchema = z.object({
  to: z.union([z.string(), z.array(z.string())]).describe('O(s) destinatário(s) do e-mail.'),
  subject: z.string().describe('O assunto do e-mail.'),
  html: z.string().describe('O conteúdo HTML do e-mail.'),
  from: z.string().optional().describe('O remetente do e-mail.'),
});
export type SendEmailInput = z.infer<typeof SendEmailInputSchema>;


const sender = ai.defineFlow(
  {
    name: 'sendEmailFlow',
    inputSchema: SendEmailInputSchema,
    outputSchema: z.any(),
  },
  async (input) => {
    const resendApiKey = process.env.RESEND_API_KEY;

    // Se a chave não estiver presente ou for um placeholder, simula o envio.
    if (!resendApiKey || resendApiKey === 'COLE_SUA_CHAVE_DA_API_RESEND_AQUI') {
        console.warn('Chave da API Resend não configurada. Simulando envio de e-mail.');
        console.log('--- SIMULATING EMAIL ---');
        console.log(`From: ${input.from || 'EstoqueMD <onboarding@resend.dev>'}`);
        console.log(`To: ${input.to}`);
        console.log(`Subject: ${input.subject}`);
        console.log('Body (HTML):');
        console.log(input.html);
        console.log('--- END OF SIMULATION ---');
        // Retorna um objeto que se parece com uma resposta bem-sucedida
        return { id: 'simulated_id' };
    }

    const resend = new Resend(resendApiKey);

    try {
        const payload = {
            from: input.from || 'EstoqueMD <onboarding@resend.dev>',
            to: input.to,
            subject: input.subject,
            html: input.html,
        };

        const { data, error } = await resend.emails.send(payload);

        if (error) {
            console.error('Erro ao enviar e-mail com Resend:', error);
            throw new Error(`Falha ao enviar e-mail via Resend: ${error.message}`);
        }
        
        console.log('E-mail enviado com sucesso via Resend:', data);
        return data;
    } catch (error) {
        console.error('Erro catastrófico ao enviar e-mail com Resend:', error);
        // Lança o erro para que o chamador possa tratá-lo
        throw error;
    }
  }
);


export async function sendEmailFlow(input: SendEmailInput) {
    return await sender(input);
}
