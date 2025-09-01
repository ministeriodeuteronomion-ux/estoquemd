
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

export default function ForgotPasswordPage() {
  const { toast } = useToast();
  const router = useRouter();
  const { systemSettings } = useStore();
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    console.log("handleSubmit acionado...");

    setIsLoading(true);
    const formData = new FormData(e.currentTarget);
    const email = formData.get('email') as string;
    
    if (!email) {
        console.error("O campo de e-mail está vazio.");
        toast({
            variant: "destructive",
            title: "Campo obrigatório",
            description: "Por favor, insira seu e-mail.",
        });
        setIsLoading(false);
        return;
    }

    console.log(`Tentando enviar e-mail de recuperação para: ${email}`);
    sendPasswordResetEmail(auth, email)
      .then(() => {
        console.log("Sucesso: A função sendPasswordResetEmail foi concluída.");
        toast({
          title: 'Verifique seu E-mail',
          description: 'Se uma conta com este e-mail existir, um link de recuperação foi enviado.',
        });
        router.push('/login');
      })
      .catch((error) => {
        console.error("ERRO: Falha na função sendPasswordResetEmail. Objeto de erro:", error);
        // Por segurança, a mensagem para o usuário é a mesma.
        toast({
          title: 'Verifique seu E-mail',
          description: 'Se uma conta com este e-mail existir, um link de recuperação foi enviado.',
        });
        router.push('/login');
      })
      .finally(() => {
        console.log("Bloco finally executado.");
        setIsLoading(false);
      });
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
                  disabled={isLoading}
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
    </div>
  );
}

