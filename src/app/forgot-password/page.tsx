
'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Logo } from '@/components/app/logo';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { useStore } from '@/lib/store';
import { sendEmailFlow } from '@/ai/flows/send-email-flow';

export default function ForgotPasswordPage() {
  const { toast } = useToast();
  const router = useRouter();
  const { systemSettings, users } = useStore();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const email = formData.get('email') as string;
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());

    // O e-mail verificado no Resend para fins de teste.
    const verifiedTestEmail = 'ministeriodeuteronomion@gmail.com';

    if (user) {
      // Em um app real, aqui você geraria um token seguro e o salvaria no DB.
      const fakeToken = btoa(`${user.email}::${Date.now() + 3600000}`);
      const resetLink = `${window.location.origin}/reset-password?token=${fakeToken}`;
      
       const subject = `Recuperação de Senha - Estoque MD`;
       // O corpo do e-mail informa para qual usuário o link é destinado.
       const body = `
        Olá,<br><br>
        Você está recebendo este e-mail porque está em um ambiente de teste.<br>
        Uma solicitação de recuperação de senha foi feita para o usuário: <b>${user.name} (${user.email})</b>.<br><br>
        Clique no link abaixo para criar uma nova senha para essa conta:<br>
        <a href="${resetLink}">${resetLink}</a><br><br>
        Se você não solicitou isso, pode ignorar este e-mail com segurança.<br><br>
        Atenciosamente,<br>
        Equipe Estoque MD
      `;

      try {
        await sendEmailFlow({
          // IMPORTANTE: No modo de teste do Resend, o 'to' DEVE ser o seu e-mail verificado.
          to: verifiedTestEmail,
          subject: subject,
          html: body,
        });
      } catch (error) {
        console.error("Falha ao enviar e-mail de recuperação:", error);
        toast({
          variant: 'destructive',
          title: 'Erro no Envio',
          description: 'Houve um problema ao tentar enviar o e-mail. Verifique o console para mais detalhes.',
        });
        return;
      }
    }

    toast({
      title: 'Verifique seu e-mail',
      description: `Se a conta existir, um e-mail de recuperação foi enviado para ${verifiedTestEmail}.`,
    });
    router.push('/login');
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <Card className="mx-auto w-full max-w-sm">
        <CardHeader className="space-y-2 text-center">
           {systemSettings.logoUrl ? (
            <Image src={systemSettings.logoUrl} alt="Logo do Sistema" width={48} height={48} className="mx-auto h-12 w-12" />
          ) : (
            <Logo className="mx-auto h-12 w-12 text-primary" />
          )}
          <CardTitle className="font-heading text-2xl">
            Recuperar Senha
          </CardTitle>
          <CardDescription>
            Insira seu e-mail para receber um link de recuperação
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                name="email"
                placeholder="m@example.com"
                required
              />
            </div>
            <Button type="submit" className="w-full">
              Enviar link de recuperação
            </Button>
          </form>
          <div className="mt-4 text-center text-sm">
            Lembrou a senha?{' '}
            <Link href="/login" className="underline">
              Login
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
