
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
      
      let resetLink = '';
      if (typeof window !== 'undefined') {
        resetLink = `${window.location.origin}/reset-password?token=${fakeToken}`;
      }
      
       const subject = `Recuperação de Senha - Estoque MD`;
       const body = `
        Olá ${user.name},<br><br>
        Recebemos uma solicitação para redefinir sua senha. Clique no link abaixo para criar uma nova senha:<br><br>
        <a href="${resetLink}">${resetLink}</a><br><br>
        Se você não solicitou isso, pode ignorar este e-mail com segurança.<br><br>
        Atenciosamente,<br>
        Equipe Estoque MD
      `;

      try {
        await sendEmailFlow({
          to: user.email,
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
      description: `Se a conta existir, um e-mail de recuperação foi enviado. Devido às limitações de teste, o e-mail pode chegar em ${verifiedTestEmail}.`,
    });
    router.push('/login');
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-transparent p-4">
      <main className="flex w-full flex-1 items-center justify-center">
        <Card className="relative mx-auto w-full max-w-sm pt-8 bg-card/80 backdrop-blur-sm">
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
              Insira seu e-mail para receber um link de recuperação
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
      </main>
      <footer className="py-4 text-center text-xs text-[#471a1e]">
        © 2025 Ministério Deuteronómion - Todos os direitos reservados
      </footer>
    </div>
  );
}
