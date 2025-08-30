
'use server';
/**
 * @fileOverview Um fluxo para enviar e-mails usando o serviço Resend,
 * com tratamento especial para o ambiente de sandbox.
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

    if (!resendApiKey || resendApiKey === 'COLE_SUA_CHAVE_DA_API_RESEND_AQUI') {
        console.warn('Chave da API Resend não configurada. Simulando envio de e-mail.');
        console.log('--- SIMULATING EMAIL ---');
        console.log(`From: EstoqueMD <lucio.cardoso@deuteronomion.com>`);
        console.log(`To: ${input.to}`);
        console.log(`Subject: ${input.subject}`);
        console.log('Body (HTML):');
        console.log(input.html);
        console.log('--- END OF SIMULATION ---');
        return { id: 'simulated_id' };
    }

    const resend = new Resend(resendApiKey);

    try {
        const payload = {
            from: 'EstoqueMD <lucio.cardoso@deuteronomion.com>',
            to: input.to,
            subject: input.subject,
            html: input.html,
        };
        const { data, error } = await resend.emails.send(payload);

        if (error) {
            // Verifica se o erro é a restrição de sandbox do Resend
            const isSandboxError = JSON.stringify(error).includes('You can only send testing emails to your own email address');

            if (isSandboxError) {
                console.warn(`Resend sandbox mode: Tentativa de envio para ${input.to} bloqueada.`);
                console.warn('Redirecionando e-mail para o administrador verificado.');
                
                // E-mail do administrador verificado no Resend
                const adminVerifiedEmail = 'ministeriodeuteronomion@gmail.com'; 
                
                const redirectedPayload = {
                    ...payload,
                    to: adminVerifiedEmail,
                    subject: `[TESTE] ${input.subject}`,
                    html: `
                        <div style="background-color: #fff3cd; border: 1px solid #ffeeba; padding: 15px; border-radius: 5px; margin-bottom: 20px;">
                            <strong>Aviso de Teste:</strong> Este e-mail foi redirecionado para você (${adminVerifiedEmail}) porque o destinatário original (${input.to}) não pode receber e-mails no modo de teste do Resend.
                        </div>
                        <hr>
                        ${input.html}
                    `,
                };
                
                const redirectedResult = await resend.emails.send(redirectedPayload);
                if (redirectedResult.error) {
                     console.error('Erro ao tentar redirecionar o e-mail para o admin:', redirectedResult.error);
                     throw new Error(`Falha ao redirecionar e-mail de teste para o administrador: ${JSON.stringify(redirectedResult.error)}`);
                }
                console.log('E-mail de teste redirecionado com sucesso para o administrador.');
                return redirectedResult.data;
            } else {
                 throw new Error(`Falha ao enviar e-mail via Resend: ${JSON.stringify(error)}`);
            }
        }
        
        console.log('E-mail enviado com sucesso via Resend:', data);
        return data;

    } catch (error) {
        console.error('Erro catastrófico ao tentar enviar e-mail:', error);
        throw error;
    }
}
