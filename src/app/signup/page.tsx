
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
import { useStore, User } from '@/lib/store';
import { useToast } from '@/hooks/use-toast';

export default function SignupPage() {
  const router = useRouter();
  const { toast } = useToast();
  const { addUser, systemSettings } = useStore();

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const name = formData.get('full-name') as string;
    const email = formData.get('email') as string;
    
    // In a real app, you would have a more secure way to identify the performing user.
    // For this prototype, we'll use a mock "system" user for the signup action.
    const systemUser: User = {
        id: 'system',
        name: 'Sistema',
        email: 'system@internal.com',
        role: 'Admin',
        status: 'Active'
    };

    if (!name || !email) {
      toast({
        variant: 'destructive',
        title: 'Campos obrigatórios',
        description: 'Por favor, preencha nome e email.',
      });
      return;
    }

    addUser({ 
      name, 
      email, 
    }, systemUser);

    toast({
      title: 'Cadastro enviado!',
      description: 'Sua conta foi criada e está aguardando aprovação de um administrador.',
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
          <CardTitle className="font-heading text-2xl">Criar Conta</CardTitle>
          <CardDescription>
            Crie sua conta para acessar o Estoque -MD-
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="full-name">Nome Completo</Label>
              <Input id="full-name" name="full-name" placeholder="Seu Nome" required />
            </div>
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
              <Label htmlFor="password">Senha</Label>
              <Input id="password" name="password" type="password" required/>
            </div>
            <Button type="submit" className="w-full">
               Criar conta
            </Button>
          </form>
          <div className="mt-4 text-center text-sm">
            Já tem uma conta?{' '}
            <Link href="/login" className="underline">
              Login
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
