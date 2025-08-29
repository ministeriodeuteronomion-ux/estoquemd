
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
import { sendPasswordResetEmail } from '@/lib/email';

export default function ForgotPasswordPage() {
  const { toast } = useToast();
  const router = useRouter();
  const { systemSettings, users } = useStore();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const email = formData.get('email') as string;
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());

    if (user) {
      // Em um app real, aqui você geraria um token seguro e o salvaria no DB.
      const fakeToken = btoa(`${user.email}::${Date.now() + 3600000}`);
      const resetLink = `${window.location.origin}/reset-password?token=${fakeToken}`;
      
      await sendPasswordResetEmail(user, resetLink);
    }

    toast({
      title: 'Verifique seu e-mail',
      description: 'Se sua conta existir, um e-mail com o link de recuperação de senha foi enviado.',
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
