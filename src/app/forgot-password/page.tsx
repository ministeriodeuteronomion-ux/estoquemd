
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
import { cn } from '@/lib/utils';
import { useState } from 'react';

export default function ForgotPasswordPage() {
  const { toast } = useToast();
  const router = useRouter();
  const { systemSettings, users } = useStore();
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    const formData = new FormData(e.currentTarget);
    const email = formData.get('email') as string;
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());

    if (user) {
      const subject = `Solicitação de Reset de Senha: ${user.name}`;
      const body = `
        Olá Administrador,<br><br>
        O usuário <b>${user.name}</b> (e-mail: ${user.email}) solicitou a redefinição de sua senha através da página "Esqueci a senha".<br><br>
        Por favor, acesse o painel de administração para gerar uma nova senha provisória para este usuário.<br><br>
        Atenciosamente,<br>
        Sistema de Gerenciamento de Estoque MD
      `;

      try {
        await sendEmailFlow({
          to: systemSettings.supportEmail,
          subject: subject,
          html: body,
        });
      } catch (error) {
        console.error("Falha ao enviar e-mail de notificação de reset de senha:", error);
        toast({
          variant: 'destructive',
          title: 'Erro no Envio',
          description: 'Houve um problema ao tentar notificar o administrador.',
        });
        setIsLoading(false);
        return;
      }
    }

    toast({
      title: 'Solicitação Enviada',
      description: 'Se sua conta existir, um administrador foi notificado. Por favor, aguarde o contato com sua nova senha provisória.',
    });
    router.push('/login');
    setIsLoading(false);
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-transparent p-4">
      <main className="flex w-full flex-1 items-center justify-center">
        <Card className="relative mx-auto w-full max-w-sm pt-8">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2">
              <div className="bg-background p-2 rounded-full border shadow-lg">
                  {systemSettings.logoUrl ? (
                      <Image src={systemSettings.logoUrl} alt="Logo" width={56} height={56} className="h-14 w-14" />
                  ) : (
                      <Logo className="h-14 w-14 text-primary" />
                  )}
              </div>
          </div>
          <CardHeader className="space-y-2 text-center">
            <CardTitle className="font-heading text-2xl">
              Recuperar Senha
            </CardTitle>
            <CardDescription>
              Insira seu e-mail para notificar um administrador.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="grid gap-4">
              <div className="grid gap-2">
                <Label htmlFor="email">E-mail</Label>
                <Input
                  id="email"
                  type="email"
                  name="email"
                  placeholder=""
                  required
                  className="bg-white text-black"
                />
              </div>
              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? 'Enviando...' : 'Solicitar Nova Senha'}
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
      </main>
      <footer className="py-4 text-center text-xs text-[#471a1e]">
        © 2025 Ministério Deuteronómion - Todos os direitos reservados
      </footer>
    </div>
  );
}
