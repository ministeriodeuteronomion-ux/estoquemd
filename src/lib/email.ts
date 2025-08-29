
'use client';
import type { User, StockItem } from './store';
import { sendEmailFlow } from '@/ai/flows/send-email-flow';

/**
 * Envia um e-mail de redefinição de senha.
 * @param user O objeto do usuário que solicitou a redefinição.
 * @param resetLink O link de redefinição de senha a ser enviado.
 */
export const sendPasswordResetEmail = async (user: User, resetLink: string) => {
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
  try {
    await sendEmailFlow({
        to: user.email,
        subject: subject,
        html: body.trim().replace(/\n/g, '<br>')
    });
  } catch (error) {
    console.error("Falha ao enviar e-mail de recuperação:", error);
    // Adicionar um toast de erro para o usuário aqui se necessário
  }
};

/**
 * Envia um e-mail de alerta de estoque baixo para administradores.
 * @param admins A lista de administradores a serem notificados.
 * @param item O item de estoque que atingiu o nível baixo.
 */
export const sendLowStockEmail = async (admins: User[], item: StockItem) => {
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
    try {
        await sendEmailFlow({
            to: adminEmails,
            subject: subject,
            html: body.trim().replace(/\n/g, '<br>')
        });
    } catch(error) {
        console.error("Falha ao enviar e-mail de estoque baixo:", error);
    }
  }
};
