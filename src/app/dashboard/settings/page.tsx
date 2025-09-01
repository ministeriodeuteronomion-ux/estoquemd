
'use client';

import * as React from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Switch } from '@/components/ui/switch';
import { useStore } from '@/lib/store';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Camera, Settings, Eye, EyeOff } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { auth } from '@/lib/firebase';
import { EmailAuthProvider, reauthenticateWithCredential, updatePassword, signOut } from 'firebase/auth';

export default function SettingsPage() {
  const { toast } = useToast();
  const router = useRouter();
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = React.useState(false);
  const [isChangingPassword, setIsChangingPassword] = React.useState(false);

  const [showCurrentPassword, setShowCurrentPassword] = React.useState(false);
  const [showNewPassword, setShowNewPassword] = React.useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = React.useState(false);


  const { updateUserProfile, updateUserPreferences, systemSettings, currentUser } = useStore();

  const [name, setName] = React.useState(currentUser?.name || '');
  const [avatar, setAvatar] = React.useState(currentUser?.avatarUrl || '');
  const [avatarFile, setAvatarFile] = React.useState<File | null>(null);

  const [preferences, setPreferences] = React.useState(
    currentUser?.preferences || { lowStockEmailAlerts: false, newsAndUpdatesEmails: false }
  );

  React.useEffect(() => {
    if (currentUser) {
      setName(currentUser.name);
      setAvatar(currentUser.avatarUrl || '');
      setPreferences(currentUser.preferences || { lowStockEmailAlerts: false, newsAndUpdatesEmails: false });
    }
  }, [currentUser]);

  const handleProfileSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!currentUser) return;
    setIsUploading(true);

    try {
        await updateUserProfile(currentUser.id, { name, avatarFile });
        toast({
        title: 'Perfil Atualizado',
        description: 'Suas informações de perfil foram salvas com sucesso.',
        });
        router.push('/dashboard');
    } catch (error) {
         toast({
            variant: 'destructive',
            title: 'Erro ao Salvar',
            description: 'Não foi possível atualizar seu perfil. Tente novamente.',
        });
        console.error(error);
    } finally {
        setIsUploading(false);
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsChangingPassword(true);

    const formData = new FormData(e.currentTarget);
    const currentPassword = formData.get('currentPassword') as string;
    const newPassword = formData.get('newPassword') as string;
    const confirmPassword = formData.get('confirmPassword') as string;

    if (!currentPassword || !newPassword || !confirmPassword) {
      toast({ variant: 'destructive', title: 'Campos Vazios', description: 'Por favor, preencha todos os campos de senha.' });
      setIsChangingPassword(false);
      return;
    }

    if (newPassword !== confirmPassword) {
      toast({ variant: 'destructive', title: 'Senhas não coincidem', description: 'A nova senha e a confirmação não são iguais.' });
      setIsChangingPassword(false);
      return;
    }

    const user = auth.currentUser;
    if (!user || !user.email) {
      toast({ variant: 'destructive', title: 'Erro', description: 'Usuário não autenticado. Por favor, faça login novamente.' });
      setIsChangingPassword(false);
      router.push('/login');
      return;
    }

    try {
      const credential = EmailAuthProvider.credential(user.email, currentPassword);
      await reauthenticateWithCredential(user, credential);

      await updatePassword(user, newPassword);
      
      (e.target as HTMLFormElement).reset();
      toast({
        title: 'Senha Alterada',
        description: 'Sua senha foi alterada com sucesso. Por favor, faça login novamente.',
      });

      await signOut(auth);
      router.push('/login');

    } catch (error: any) {
      let description = 'Ocorreu um erro desconhecido.';
      switch (error.code) {
        case 'auth/wrong-password':
          description = 'A senha atual está incorreta. Verifique e tente novamente.';
          break;
        case 'auth/weak-password':
          description = 'A nova senha é muito fraca. Ela deve ter pelo menos 6 caracteres.';
          break;
        default:
          console.error("Password Change Error:", error);
          description = 'Não foi possível alterar a senha. Tente novamente mais tarde.';
      }
      toast({ variant: 'destructive', title: 'Erro ao Alterar Senha', description });
    } finally {
      setIsChangingPassword(false);
    }
  };

  const handlePreferencesSubmit = () => {
    if (!currentUser) return;
    updateUserPreferences(currentUser.id, preferences);
    toast({ title: "Preferências Salvas!" });
    router.push('/dashboard');
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setAvatarFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatar(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  if (!currentUser) {
    return <div>Carregando...</div>;
  }

  return (
    <div className="flex flex-1 flex-col gap-4">
      <div className="flex items-center">
        <h1 className="flex items-center gap-2 font-heading text-lg font-semibold md:text-2xl">
          <Settings className="h-5 w-5" />
          Configurações da Conta
        </h1>
      </div>
      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="font-heading">Perfil</CardTitle>
            <CardDescription>
              Atualize as informações do seu perfil.
            </CardDescription>
          </CardHeader>
          <form onSubmit={handleProfileSubmit}>
            <CardContent className="space-y-6">
              <div className="flex items-center gap-4">
                <div className="relative">
                    <Avatar className="h-20 w-20">
                        {avatar && <AvatarImage src={avatar} alt={currentUser.name} />}
                        <AvatarFallback>{currentUser.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <Button 
                        type="button" 
                        size="icon" 
                        className="absolute bottom-0 right-0 rounded-full h-7 w-7"
                        onClick={() => fileInputRef.current?.click()}
                    >
                        <Camera className="h-4 w-4"/>
                    </Button>
                    <input 
                        type="file" 
                        ref={fileInputRef} 
                        className="hidden"
                        accept="image/*"
                        onChange={handleAvatarChange}
                    />
                </div>
                <div className="grid gap-2 flex-1">
                    <Label htmlFor="fullName">Nome Completo</Label>
                    <Input
                    id="fullName"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Seu nome completo"
                    className="bg-white text-black placeholder:text-gray-500"
                    />
                </div>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={currentUser.email}
                  readOnly
                  disabled
                  className="bg-gray-100"
                />
              </div>
            </CardContent>
            <CardFooter className="border-t px-6 py-4">
              <Button type="submit" disabled={isUploading}>{isUploading ? "Salvando..." : "Salvar Alterações"}</Button>
            </CardFooter>
          </form>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="font-heading">Senha</CardTitle>
            <CardDescription>
              Altere sua senha. Recomendamos usar uma senha forte.
            </CardDescription>
          </CardHeader>
          <form onSubmit={handlePasswordSubmit}>
            <CardContent className="space-y-4">
              <div className="grid gap-2">
                <Label htmlFor="currentPassword">Senha Atual</Label>
                <div className="relative">
                    <Input id="currentPassword" name="currentPassword" type={showCurrentPassword ? 'text' : 'password'} className="pr-10 bg-white text-black placeholder:text-gray-500" required disabled={isChangingPassword}/>
                     <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent text-black"
                        onClick={() => setShowCurrentPassword(prev => !prev)}
                        >
                        {showCurrentPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        <span className="sr-only">{showCurrentPassword ? 'Ocultar senha' : 'Mostrar senha'}</span>
                    </Button>
                </div>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="newPassword">Nova Senha</Label>
                <div className="relative">
                    <Input id="newPassword" name="newPassword" type={showNewPassword ? 'text' : 'password'} className="pr-10 bg-white text-black placeholder:text-gray-500" required disabled={isChangingPassword}/>
                     <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent text-black"
                        onClick={() => setShowNewPassword(prev => !prev)}
                        >
                        {showNewPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        <span className="sr-only">{showNewPassword ? 'Ocultar senha' : 'Mostrar senha'}</span>
                    </Button>
                </div>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="confirmPassword">Confirmar Nova Senha</Label>
                 <div className="relative">
                    <Input id="confirmPassword" name="confirmPassword" type={showConfirmPassword ? 'text' : 'password'} className="pr-10 bg-white text-black placeholder:text-gray-500" required disabled={isChangingPassword}/>
                     <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent text-black"
                        onClick={() => setShowConfirmPassword(prev => !prev)}
                        >
                        {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        <span className="sr-only">{showConfirmPassword ? 'Ocultar senha' : 'Mostrar senha'}</span>
                    </Button>
                </div>
              </div>
            </CardContent>
            <CardFooter className="border-t px-6 py-4">
              <Button type="submit" disabled={isChangingPassword}>
                {isChangingPassword ? 'Alterando...' : 'Alterar Senha'}
              </Button>
            </CardFooter>
          </form>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle className="font-heading">Notificações</CardTitle>
            <CardDescription>
              Gerencie suas preferências de notificação.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
             <div className="flex items-center justify-between rounded-lg border p-4">
                <div className="space-y-0.5">
                    <Label htmlFor="low-stock-alerts" className="text-base">Alertas por E-mail</Label>
                    <p className="text-sm text-muted-foreground">
                        Receba um e-mail quando o estoque de um item estiver baixo.
                    </p>
                </div>
                <Switch 
                    id="low-stock-alerts"
                    checked={preferences.lowStockEmailAlerts}
                    onCheckedChange={(checked) => setPreferences(p => ({...p, lowStockEmailAlerts: checked}))}
                    disabled={currentUser.role !== 'Super Admin' && currentUser.role !== 'Admin'}
                />
             </div>
             <div className="flex items-center justify-between rounded-lg border p-4">
                <div className="space-y-0.5">
                    <Label htmlFor="news-updates" className="text-base">Notícias e Atualizações</Label>
                    <p className="text-sm text-muted-foreground">
                        Receba e-mails sobre novas funcionalidades e atualizações do sistema.
                    </p>
                </div>
                <Switch 
                    id="news-updates"
                    checked={preferences.newsAndUpdatesEmails}
                    onCheckedChange={(checked) => setPreferences(p => ({...p, newsAndUpdatesEmails: checked}))}
                />
             </div>
          </CardContent>
           <CardFooter className="border-t px-6 py-4">
              <Button onClick={handlePreferencesSubmit}>Salvar Preferências</Button>
            </CardFooter>
        </Card>
      </div>
    </div>
  );
}
