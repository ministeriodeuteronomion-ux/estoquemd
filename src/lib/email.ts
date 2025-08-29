
import type { User, StockItem } from './store';

// =================================================================================
// SERVIÇO DE E-MAIL SIMULADO
// =================================================================================
// ATENÇÃO: Esta é uma simulação para fins de desenvolvimento e prototipagem.
// Os e-mails NÃO serão enviados de verdade em um ambiente de produção.
// Para que o envio funcione após a publicação, esta função deve ser substituída
// por uma integração real com um provedor de e-mail (ex: SendGrid, Resend, AWS SES).
// =================================================================================

/**
 * SIMULA O ENVIO DE UM E-MAIL.
 * 
 * @param to O destinatário ou uma lista de destinatários.
 * @param subject O assunto do e-mail.
 * @param body O corpo do e-mail.
 */
const sendEmail = (to: string | string[], subject: string, body: string) => {
  const recipients = Array.isArray(to) ? to.join(', ') : to;
  
  console.log('--- SIMULATING EMAIL ---');
  console.log(`To: ${recipients}`);
  console.log(`Subject: ${subject}`);
  console.log('Body:');
  console.log(body);
  console.log('--- END OF SIMULATION ---');

  // Em um ambiente de desenvolvimento, exibimos um alerta para fácil visualização.
  // Esta linha deve ser removida em produção.
  alert(`--- E-MAIL SIMULADO ENVIADO ---\n\nPara: ${recipients}\n\nAssunto: ${subject}\n\nCorpo:\n${body}`);

  // -------------------------------------------------------------------------------
  // EXEMPLO DE COMO SERIA COM UM SERVIÇO REAL (ex: Resend)
  // -------------------------------------------------------------------------------
  /*
  import { Resend } from 'resend';
  const resend = new Resend(process.env.RESEND_API_KEY);

  try {
    await resend.emails.send({
      from: 'onboarding@resend.dev', // Seu e-mail verificado
      to: to,
      subject: subject,
      html: body.replace(/\n/g, '<br>') // Converte quebras de linha para HTML
    });
    console.log("E-mail real enviado com sucesso!");
  } catch (error) {
    console.error("Falha ao enviar e-mail real:", error);
  }
  */
  // -------------------------------------------------------------------------------
};


/**
 * Envia um e-mail de redefinição de senha (simulado).
 * @param user O objeto do usuário que solicitou a redefinição.
 * @param resetLink O link de redefinição de senha a ser enviado.
 */
export const sendPasswordResetEmail = (user: User, resetLink: string) => {
  const subject = 'Recuperação de Senha - Estoque MD';
  const body = `
Olá, ${user.name},

Recebemos uma solicitação para redefinir sua senha.

Clique no link abaixo para criar uma nova senha:
${resetLink}

Se você não solicitou isso, pode ignorar este e-mail com segurança.

Atenciosamente,
Equipe Estoque MD
  `;
  sendEmail(user.email, subject, body.trim());
};

/**
 * Envia um e-mail de alerta de estoque baixo para administradores (simulado).
 * @param admins A lista de administradores a serem notificados.
 * @param item O item de estoque que atingiu o nível baixo.
 */
export const sendLowStockEmail = (admins: User[], item: StockItem) => {
  const adminEmails = admins.map(admin => admin.email);
  const subject = `ALERTA: Estoque Baixo para ${item.name}`;
  const body = `
Olá,

O seguinte item atingiu ou caiu abaixo do nível mínimo de estoque:

- Item: ${item.name}
- Quantidade Atual: ${item.quantity} ${item.unit}(s)
- Quantidade Mínima: ${item.minimumQuantity} ${item.unit}(s)
- Localização: ${item.location || 'Não especificada'}

Por favor, providencie a reposição do item o mais breve possível.

Atenciosamente,
Sistema de Gerenciamento de Estoque MD
  `;

  if (adminEmails.length > 0) {
    sendEmail(adminEmails, subject, body.trim());
  }
};
