
import type { User, StockItem } from './store';

// =================================================================================
// SIMULATED EMAIL SERVICE
// Em um aplicativo real, isso seria substituído por um serviço de e-mail como
// SendGrid, Resend, Nodemailer, etc. As funções chamariam a API do seu provedor.
// Para este protótipo, vamos logar no console e mostrar um alerta.
// =================================================================================

const sendEmail = (to: string | string[], subject: string, body: string) => {
  const recipients = Array.isArray(to) ? to.join(', ') : to;
  
  console.log('--- SIMULATING EMAIL ---');
  console.log(`To: ${recipients}`);
  console.log(`Subject: ${subject}`);
  console.log('Body:');
  console.log(body);
  console.log('--- END OF SIMULATION ---');

  // Mostra um alerta para o usuário ver o conteúdo do e-mail
  alert(`--- E-MAIL SIMULADO ENVIADO ---\n\nPara: ${recipients}\n\nAssunto: ${subject}\n\nCorpo:\n${body}`);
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
