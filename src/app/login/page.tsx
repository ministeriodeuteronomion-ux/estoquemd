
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
import { auth, db } from '@/lib/firebase';
import { signInWithEmailAndPassword, setPersistence, browserSessionPersistence } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { Eye, EyeOff } from 'lucide-react';
import { cn } from '@/lib/utils';
import VersionInfo from '@/components/app/version-info';


export default function LoginPage() {
  const router = useRouter();
  const { toast } = useToast();
  const { systemSettings } = useStore();
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);


  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    const formData = new FormData(e.currentTarget);
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;
    
    try {
        await setPersistence(auth, browserSessionPersistence);
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        const firebaseUser = userCredential.user;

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

        if (userData.isTemporaryPassword) {
            toast({
                title: 'Senha Provisória',
                description: 'Por favor, atualize sua senha para continuar.',
            });
            router.push('/dashboard/settings');
        } else {
            toast({
                title: 'Login bem-sucedido!',
                description: 'Redirecionando para o painel...',
            });
            router.push('/dashboard');
        }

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
            case 'auth/api-key-not-valid':
                 description = 'A chave de API do Firebase é inválida. Verifique a configuração.';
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
                    Bem-vindo ao Estoque -MD-
                </CardTitle>
                <CardDescription>
                    Insira seu e-mail para acessar o painel
                </CardDescription>
                </CardHeader>
                <CardContent>
                <form onSubmit={handleSubmit} className="grid gap-4">
                    <div className="grid gap-2">
                    <Label htmlFor="email">E-mail</Label>
                    <Input
                        id="email"
                        name="email"
                        type="email"
                        placeholder=""
                        required
                        disabled={isLoading}
                        className="bg-white text-black"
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
                        <div className="relative">
                        <Input id="password" name="password" type={showPassword ? 'text' : 'password'} required disabled={isLoading} className="pr-10 bg-white text-black"/>
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent text-black"
                            onClick={() => setShowPassword(prev => !prev)}
                            >
                            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                            <span className="sr-only">{showPassword ? 'Ocultar senha' : 'Mostrar senha'}</span>
                        </Button>
                        </div>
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
        </main>
        <footer className="py-4 text-center text-xs text-white">
            <p>© 2025 Ministério Deuteronômion - Todos os direitos reservados</p>
            <VersionInfo />
        </footer>
    </div>
  );
}
