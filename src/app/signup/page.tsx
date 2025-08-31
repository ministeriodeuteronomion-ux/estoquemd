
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
import { auth } from '@/lib/firebase';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Eye, EyeOff } from 'lucide-react';
import { cn } from '@/lib/utils';
import { sendEmailFlow } from '@/ai/flows/send-email-flow';
import VersionInfo from '@/components/app/version-info';


export default function SignupPage() {
  const router = useRouter();
  const { toast } = useToast();
  const { systemSettings } = useStore();
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [phone, setPhone] = useState('');

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\D/g, ''); // Remove all non-digits
    if (value.length > 11) {
      value = value.substring(0, 11);
    }
    if (value.length > 2) {
      value = `(${value.substring(0, 2)}) ${value.substring(2)}`;
    }
    if (value.length > 9) {
      value = `${value.substring(0, 10)}-${value.substring(10)}`;
    }
    setPhone(value);
  };


  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    const formData = new FormData(e.currentTarget);
    const name = formData.get('full-name') as string;
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;
    const phoneInput = formData.get('phone') as string;

    const justDigitsPhone = phoneInput.replace(/\D/g, '');

    if (!name || !email || !password || !justDigitsPhone) {
      toast({
        variant: 'destructive',
        title: 'Campos obrigatórios',
        description: 'Por favor, preencha todos os campos.',
      });
      setIsLoading(false);
      return;
    }
    
    if (justDigitsPhone.length < 10 || justDigitsPhone.length > 11) {
        toast({
            variant: "destructive",
            title: "Telefone Inválido",
            description: "Por favor, insira um número de telefone válido com DDD.",
        });
        setIsLoading(false);
        return;
    }


    try {
      // 1. Criar usuário no Firebase Authentication
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const firebaseUser = userCredential.user;

      // 2. Criar documento do usuário no Firestore
      const newUser: Omit<User, 'id'> = {
        name,
        email,
        phone: justDigitsPhone,
        role: 'User',
        status: 'Pending Approval',
        avatarUrl: `https://picsum.photos/seed/${firebaseUser.uid}/100/100`,
        preferences: {
          lowStockEmailAlerts: false,
          newsAndUpdatesEmails: false,
        },
        isTemporaryPassword: false,
      };

      await setDoc(doc(db, 'users', firebaseUser.uid), newUser);
      
      // 3. Notificar administrador sobre novo cadastro
      const adminEmail = systemSettings.supportEmail;
      if(adminEmail) {
           await sendEmailFlow({
                to: adminEmail,
                subject: `Novo Usuário Aguardando Aprovação: ${name}`,
                html: `
                    <p>Um novo usuário se cadastrou no sistema e está aguardando sua aprovação.</p>
                    <ul>
                        <li><strong>Nome:</strong> ${name}</li>
                        <li><strong>Email:</strong> ${email}</li>
                        <li><strong>Telefone:</strong> ${phoneInput}</li>
                    </ul>
                    <p>Por favor, acesse o painel de administração para revisar e aprovar o cadastro.</p>
                `
            });
      }


      toast({
        title: 'Cadastro enviado!',
        description: 'Sua conta foi criada e está aguardando aprovação de um administrador.',
      });

      router.push('/login');

    } catch (error: any) {
      let description = 'Ocorreu um erro desconhecido.';
      switch (error.code) {
        case 'auth/email-already-in-use':
          description = 'Este e-mail já está em uso. Tente fazer login ou use outro e-mail.';
          break;
        case 'auth/weak-password':
          description = 'A senha é muito fraca. Por favor, use pelo menos 6 caracteres.';
          break;
        case 'auth/invalid-email':
          description = 'O formato do e-mail é inválido.';
          break;
        default:
          console.error("Firebase Auth Error:", error);
      }
      toast({
        variant: 'destructive',
        title: 'Erro no Cadastro',
        description: description,
      });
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
            <CardTitle className="font-heading text-2xl">Criar Conta</CardTitle>
            <CardDescription>
              Crie sua conta para acessar o Estoque -MD-
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="grid gap-4">
              <div className="grid gap-2">
                <Label htmlFor="full-name">Nome Completo</Label>
                <Input id="full-name" name="full-name" placeholder="Seu Nome" required disabled={isLoading} className="bg-white text-black" />
              </div>
               <div className="grid gap-2">
                <Label htmlFor="phone">Telefone (com DDD)</Label>
                 <Input 
                  id="phone" 
                  name="phone" 
                  placeholder="(21) 99999-8888" 
                  required 
                  disabled={isLoading} 
                  className="bg-white text-black"
                  value={phone}
                  onChange={handlePhoneChange}
                  maxLength={15} 
                />
              </div>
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
                <Label htmlFor="password">Senha</Label>
                <div className="relative">
                  <Input id="password" name="password" type={showPassword ? "text" : "password"} required disabled={isLoading} className="pr-10 bg-white text-black"/>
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
                {isLoading ? 'Criando conta...' : 'Criar conta'}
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
      </main>
      <footer className="py-4 text-center text-xs text-[#471a1e]">
        <p>© 2025 Ministério Deuteronómion - Todos os direitos reservados</p>
        <VersionInfo />
      </footer>
    </div>
  );
}

