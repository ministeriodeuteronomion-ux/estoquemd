'use client';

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
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { Switch } from '@/components/ui/switch';

export default function SettingsPage() {
  const { toast } = useToast();

  const handleProfileSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    toast({
      title: 'Perfil Atualizado',
      description: 'Suas informações de perfil foram salvas com sucesso.',
    });
  };

  const handlePasswordSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    toast({
      title: 'Senha Alterada',
      description: 'Sua senha foi alterada com sucesso.',
    });
  };

  return (
    <div className="flex flex-1 flex-col gap-4">
      <div className="flex items-center">
        <h1 className="font-heading text-lg font-semibold md:text-2xl">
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
            <CardContent className="space-y-4">
              <div className="grid gap-2">
                <Label htmlFor="fullName">Nome Completo</Label>
                <Input
                  id="fullName"
                  defaultValue="Administrador"
                  placeholder="Seu nome completo"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  defaultValue="admin@estoque-md.com"
                  placeholder="Seu email"
                  readOnly
                />
              </div>
            </CardContent>
            <CardFooter className="border-t px-6 py-4">
              <Button type="submit">Salvar Alterações</Button>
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
                <Input id="currentPassword" type="password" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="newPassword">Nova Senha</Label>
                <Input id="newPassword" type="password" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="confirmPassword">Confirmar Nova Senha</Label>
                <Input id="confirmPassword" type="password" />
              </div>
            </CardContent>
            <CardFooter className="border-t px-6 py-4">
              <Button type="submit">Alterar Senha</Button>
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
                    <Label className="text-base">Alertas por E-mail</Label>
                    <p className="text-sm text-muted-foreground">
                        Receba um e-mail quando o estoque de um item estiver baixo.
                    </p>
                </div>
                <Switch defaultChecked/>
             </div>
             <div className="flex items-center justify-between rounded-lg border p-4">
                <div className="space-y-0.5">
                    <Label className="text-base">Notícias e Atualizações</Label>
                    <p className="text-sm text-muted-foreground">
                        Receba e-mails sobre novas funcionalidades e atualizações do sistema.
                    </p>
                </div>
                <Switch />
             </div>
          </CardContent>
           <CardFooter className="border-t px-6 py-4">
              <Button onClick={() => toast({title: "Preferências Salvas!"})}>Salvar Preferências</Button>
            </CardFooter>
        </Card>
      </div>
    </div>
  );
}
