
'use client';
import type { User, StockItem } from './store';
import { sendEmailFlow } from '@/ai/flows/send-email-flow';

/**
 * Envia um e-mail de alerta de estoque baixo para administradores.
 * @param usersToNotify A lista de usuários (admins ou não) a serem notificados.
 * @param item O item de estoque que atingiu o nível baixo.
 */
export const sendLowStockEmail = async (usersToNotify: User[], item: StockItem) => {
  const emails = usersToNotify.map(user => user.email);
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

  if (emails.length > 0) {
    try {
        await sendEmailFlow({
            to: emails,
            subject: subject,
            html: body.trim().replace(/\n/g, '<br>')
        });
    } catch(error) {
        console.error("Falha ao enviar e-mail de estoque baixo:", error);
    }
  }
};
