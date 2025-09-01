
'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { useStore, SystemSettings } from '@/lib/store';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import Image from 'next/image';
import { Upload, Cog } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';

export default function SystemSettingsPage() {
  const router = useRouter();
  const { toast } = useToast();
  const { systemSettings, updateSystemSettings, users } = useStore();
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const currentUser = users.find(u => u.email === 'lucio.cardoso@deuteronomion.com');
  const isSuperAdmin = currentUser?.role === 'Super Admin';

  const [settings, setSettings] = React.useState<SystemSettings>(systemSettings);

  React.useEffect(() => {
    if (!isSuperAdmin) {
      router.push('/dashboard');
    }
  }, [isSuperAdmin, router]);

  React.useEffect(() => {
    setSettings(systemSettings);
  }, [systemSettings]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setSettings(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleMenuNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setSettings(prev => ({
      ...prev,
      menuNames: {
        ...prev.menuNames,
        [name]: value,
      },
    }));
  };

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        setSettings(prev => ({ ...prev, logoUrl: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    await updateSystemSettings(settings);
    toast({
      title: 'Configurações Salvas',
      description: 'As configurações do sistema foram atualizadas com sucesso.',
    });
    router.push('/dashboard');
  };

  if (!isSuperAdmin) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <p>Acesso não autorizado.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col gap-4">
        <div className="flex items-center">
            <h1 className="flex items-center gap-2 font-heading text-lg font-semibold md:text-2xl">
                <Cog className="h-5 w-5" />
                {systemSettings.menuNames.systemSettings}
            </h1>
        </div>
      <form onSubmit={handleSubmit}>
        <Card>
          <CardHeader>
            <CardTitle className="font-heading">Configurações Gerais</CardTitle>
            <CardDescription>
              Gerencie as configurações globais do aplicativo. Essas alterações afetarão todos os usuários.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-8">
            {/* Logo Section */}
            <div className="space-y-2">
              <Label className="text-base font-semibold">Logo do Sistema</Label>
              <div className="flex items-center gap-4">
                {settings.logoUrl ? (
                  <Image src={settings.logoUrl} alt="Logo atual" width={64} height={64} className="h-16 w-16 rounded-md border p-1" />
                ) : (
                  <div className="flex h-16 w-16 items-center justify-center rounded-md border bg-muted text-muted-foreground">
                    Sem Logo
                  </div>
                )}
                <Button type="button" variant="outline" onClick={() => fileInputRef.current?.click()}>
                  <Upload className="mr-2" />
                  Alterar Logo
                </Button>
                <input type="file" ref={fileInputRef} onChange={handleLogoChange} accept="image/*" className="hidden" />
              </div>
            </div>

            <Separator />

            {/* Menu Names Section */}
            <div className="space-y-4">
              <Label className="text-base font-semibold">Nomenclatura do Menu</Label>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {Object.keys(settings.menuNames).map(key => (
                  <div key={key} className="grid gap-2">
                    <Label htmlFor={`menu-${key}`} className="text-sm text-muted-foreground">
                      {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                    </Label>
                    <Input
                      id={`menu-${key}`}
                      name={key}
                      value={settings.menuNames[key as keyof typeof settings.menuNames]}
                      onChange={handleMenuNameChange}
                      className="bg-white text-black placeholder:text-gray-500"
                    />
                  </div>
                ))}
              </div>
            </div>
            
            <Separator />

            {/* Support Info Section */}
            <div className="space-y-4">
              <Label className="text-base font-semibold">Informações de Suporte</Label>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="grid gap-2">
                  <Label htmlFor="supportWhatsapp">Número do WhatsApp (com DDI)</Label>
                  <Input
                    id="supportWhatsapp"
                    name="supportWhatsapp"
                    value={settings.supportWhatsapp}
                    onChange={handleInputChange}
                    placeholder="Ex: 5521999998888"
                    className="bg-white text-black placeholder:text-gray-500"
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="supportEmail">E-mail de Suporte</Label>
                  <Input
                    id="supportEmail"
                    name="supportEmail"
                    type="email"
                    value={settings.supportEmail}
                    onChange={handleInputChange}
                    placeholder="Ex: suporte@empresa.com"
                    className="bg-white text-black placeholder:text-gray-500"
                  />
                </div>
              </div>
            </div>
          </CardContent>
          <CardFooter className="border-t px-6 py-4">
            <Button type="submit">Salvar Todas as Configurações</Button>
          </CardFooter>
        </Card>
      </form>
    </div>
  );
}
