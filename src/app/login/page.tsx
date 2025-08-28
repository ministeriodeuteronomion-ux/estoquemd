
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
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
import { useStore } from '@/lib/store';
import { useToast } from '@/hooks/use-toast';


export default function LoginPage() {
  const router = useRouter();
  const { toast } = useToast();
  const users = useStore(state => state.users);
  const { systemSettings } = useStore();

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const email = formData.get('email') as string;
    
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());

    if (!user) {
        toast({
            variant: 'destructive',
            title: 'Erro de Login',
            description: 'Usuário não encontrado. Verifique seu e-mail.',
        });
        return;
    }

    if (user.status === 'Blocked') {
        toast({
            variant: 'destructive',
            title: 'Acesso Bloqueado',
            description: 'Este usuário está bloqueado. Por favor, contate o suporte.',
        });
        return;
    }

     if (user.status === 'Pending Approval') {
      toast({
        variant: 'destructive',
        title: 'Acesso Pendente',
        description:
          'Seu cadastro ainda não foi aprovado por um administrador.',
      });
      return;
    }

    toast({
        title: 'Login bem-sucedido!',
        description: 'Redirecionando para o painel...',
    });

    // In a real app, you'd set some session state here
    router.push('/dashboard');
  }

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
            Bem-vindo ao Estoque -MD-
          </CardTitle>
          <CardDescription>
            Insira seu e-mail para acessar o painel
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="m@example.com"
                required
              />
            </div>
            <div className="grid gap-2">
               <div className="flex items-center">
                 <Label htmlFor="password">Senha</Label>
                 <Link
                  href="/forgot-password"
                  className="ml-auto inline-block text-sm underline"
                >
                  Esqueceu a senha?
                </Link>
               </div>
               <Input id="password" name="password" type="password" defaultValue="qualquercoisa" required />
             </div>
            <Button type="submit" className="w-full">
              Login
            </Button>
          </form>
          <div className="mt-4 text-center text-sm">
            Não tem uma conta?{' '}
            <Link href="/signup" className="underline">
              Cadastre-se
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
