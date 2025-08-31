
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
import { useState } from 'react';
import { auth } from '@/lib/firebase';
import { sendPasswordResetEmail } from 'firebase/auth';
import VersionInfo from '@/components/app/version-info';

export default function ForgotPasswordPage() {
  const { toast } = useToast();
  const router = useRouter();
  const { systemSettings } = useStore();
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    const formData = new FormData(e.currentTarget);
    const email = formData.get('email') as string;

    try {
        await sendPasswordResetEmail(auth, email);
        toast({
            title: 'E-mail de Recuperação Enviado',
            description: 'Verifique sua caixa de entrada (e a pasta de spam) para o link de redefinição de senha.',
        });
        router.push('/login');
    } catch (error: any) {
        let description = 'Ocorreu um erro desconhecido.';
        if (error.code === 'auth/user-not-found') {
            // For security reasons, we don't tell the user that the email doesn't exist.
            // We show the same success message.
             toast({
                title: 'E-mail de Recuperação Enviado',
                description: 'Se sua conta existir, você receberá um e-mail em breve.',
            });
             router.push('/login');
        } else {
             console.error("Password Reset Error:", error);
             toast({ variant: 'destructive', title: 'Erro ao Enviar E-mail', description });
        }
    } finally {
        setIsLoading(false);
    }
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
              Insira seu e-mail para receber um link de recuperação.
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
                {isLoading ? 'Enviando...' : 'Enviar Link de Recuperação'}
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
      <footer className="py-4 text-center text-xs text-[#46141f]">
        <p>© 2025 Ministério Deuteronômion - Todos os direitos reservados</p>
        <VersionInfo />
      </footer>
    </div>
  );
}
