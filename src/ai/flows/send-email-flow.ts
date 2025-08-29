
'use server';
/**
 * @fileOverview Um fluxo para enviar e-mails usando o serviço Resend.
 *
 * - sendEmailFlow - Um fluxo que lida com o envio de e-mails.
 * - SendEmailInput - O tipo de entrada para o fluxo.
 */

import { z } from 'zod';
import { Resend } from 'resend';

const SendEmailInputSchema = z.object({
  to: z.union([z.string(), z.array(z.string())]).describe('O(s) destinatário(s) do e-mail.'),
  subject: z.string().describe('O assunto do e-mail.'),
  html: z.string().describe('O conteúdo HTML do e-mail.'),
  from: z.string().optional().describe('O remetente do e-mail (geralmente ignorado em favor do padrão).'),
});
export type SendEmailInput = z.infer<typeof SendEmailInputSchema>;


export async function sendEmailFlow(input: SendEmailInput) {
    const resendApiKey = process.env.RESEND_API_KEY;

    // Se a chave da API não estiver presente ou for um placeholder, apenas simula o envio no console.
    if (!resendApiKey || resendApiKey === 'COLE_SUA_CHAVE_DA_API_RESEND_AQUI') {
        console.warn('Chave da API Resend não configurada. Simulando envio de e-mail.');
        console.log('--- SIMULATING EMAIL ---');
        // Usa o remetente padrão na simulação para consistência
        console.log(`From: EstoqueMD <onboarding@resend.dev>`);
        console.log(`To: ${input.to}`);
        console.log(`Subject: ${input.subject}`);
        console.log('Body (HTML):');
        console.log(input.html);
        console.log('--- END OF SIMULATION ---');
        // Retorna um objeto que se parece com uma resposta bem-sucedida para não quebrar o fluxo do app
        return { id: 'simulated_id' };
    }

    const resend = new Resend(resendApiKey);

    try {
        // Envia o e-mail usando o remetente padrão do Resend para garantir a entrega no modo de teste.
        const { data, error } = await resend.emails.send({
            from: 'EstoqueMD <onboarding@resend.dev>', // Remetente padrão e verificado do Resend para testes.
            to: input.to,
            subject: input.subject,
            html: input.html,
        });

        if (error) {
            console.error('Erro ao enviar e-mail com Resend:', error);
            // Lança o erro completo para facilitar a depuração no console do servidor.
            throw new Error(`Falha ao enviar e-mail via Resend: ${JSON.stringify(error)}`);
        }
        
        console.log('E-mail enviado com sucesso via Resend:', data);
        return data;

    } catch (error) {
        console.error('Erro catastrófico ao tentar enviar e-mail:', error);
        // Lança o erro para que a aplicação cliente possa saber que algo deu errado.
        throw error;
    }
}
