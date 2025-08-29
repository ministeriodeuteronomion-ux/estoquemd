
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
import { auth } from '@/lib/firebase';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';


export default function LoginPage() {
  const router = useRouter();
  const { toast } = useToast();
  const usersFromStore = useStore(state => state.users);
  const { systemSettings } = useStore();
  const [isLoading, setIsLoading] = useState(false);


  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    const formData = new FormData(e.currentTarget);
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;
    
    try {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        const firebaseUser = userCredential.user;

        // Após o login no Auth, buscar os dados do usuário no Firestore
        const userDocRef = doc(db, "users", firebaseUser.uid);
        const userDocSnap = await getDoc(userDocRef);

        if (!userDocSnap.exists()) {
             toast({
                variant: 'destructive',
                title: 'Erro de Login',
                description: 'Não foi possível encontrar os dados deste usuário.',
            });
            setIsLoading(false);
            return;
        }
        
        const userData = userDocSnap.data();

        if (userData.status === 'Blocked') {
            toast({
                variant: 'destructive',
                title: 'Acesso Bloqueado',
                description: 'Este usuário está bloqueado. Por favor, contate o suporte.',
            });
            setIsLoading(false);
            return;
        }

        if (userData.status === 'Pending Approval') {
            toast({
                variant: 'destructive',
                title: 'Acesso Pendente',
                description: 'Seu cadastro ainda não foi aprovado por um administrador.',
            });
            setIsLoading(false);
            return;
        }
        
         if (userData.status === 'Rejected') {
            toast({
                variant: 'destructive',
                title: 'Acesso Rejeitado',
                description: 'Seu cadastro foi rejeitado. Contate o suporte para mais informações.',
            });
            setIsLoading(false);
            return;
        }

        toast({
            title: 'Login bem-sucedido!',
            description: 'Redirecionando para o painel...',
        });

        router.push('/dashboard');

    } catch (error: any) {
        let description = 'Ocorreu um erro desconhecido.';
        switch (error.code) {
            case 'auth/user-not-found':
            case 'auth/wrong-password':
            case 'auth/invalid-credential':
                description = 'E-mail ou senha inválidos. Por favor, verifique e tente novamente.';
                break;
            case 'auth/invalid-email':
                description = 'O formato do e-mail é inválido.';
                break;
            default:
                console.error("Firebase Auth Error:", error);
        }
         toast({
            variant: 'destructive',
            title: 'Erro de Login',
            description: description,
        });
    } finally {
        setIsLoading(false);
    }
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
                disabled={isLoading}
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
               <Input id="password" name="password" type="password" required disabled={isLoading}/>
             </div>
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? 'Entrando...' : 'Login'}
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
