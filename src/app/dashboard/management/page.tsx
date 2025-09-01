
'use client';

import { useState, useEffect } from 'react';
import { useStore } from '@/lib/store';
import type { ManagementItem } from '@/lib/store';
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
import { PlusCircle, Trash2, Archive, RefreshCw } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';


function ManagementList({
  items,
  itemName,
  onRemove,
}: {
  items: ManagementItem[];
  itemName: string;
  onRemove: (id: string, name: string) => void;
}) {
  return (
     <div className="space-y-2 mt-6">
        <h3 className="text-sm font-medium text-muted-foreground">
            {itemName}s Cadastradas
        </h3>
        <ul className="rounded-md border max-h-60 overflow-y-auto">
            {items.map((item, index) => (
            <li
                key={item.id}
                className={`flex items-center justify-between p-3 ${
                index < items.length - 1 ? 'border-b' : ''
                }`}
            >
                <span className="text-sm">{item.name}</span>
                <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={() => onRemove(item.id, item.name)}
                >
                <Trash2 className="h-4 w-4 text-muted-foreground hover:text-destructive" />
                <span className="sr-only">Remover {item.name}</span>
                </Button>
            </li>
            ))}
            {items.length === 0 && (
                <li className="p-3 text-center text-sm text-muted-foreground">
                    Nenhuma {itemName.toLowerCase()} cadastrada.
                </li>
            )}
        </ul>
    </div>
  )
}


export default function ManagementPage() {
  const { 
      categories, 
      locations, 
      units,
      users,
      addManagementItem,
      removeManagementItem,
      fetchManagementItems,
      systemSettings
  } = useStore();
  const { toast } = useToast();
  
  const currentUser = users.find(u => u.email === 'lucio.cardoso@deuteronomion.com');
  const isSuperAdmin = currentUser?.role === 'Super Admin';

  const [newCategory, setNewCategory] = useState('');
  const [newLocation, setNewLocation] = useState('');
  const [newUnit, setNewUnit] = useState('');
  const [isResetting, setIsResetting] = useState('');

  useEffect(() => {
    fetchManagementItems();
  }, [fetchManagementItems]);
  
  const handleReset = async (type: 'categories' | 'locations' | 'units') => {
    setIsResetting(type);
    let options = {};
    let toastTitle = '';

    if(type === 'categories') {
        options = { resetCategories: true };
        toastTitle = 'Categorias Resetadas';
    } else if (type === 'locations') {
        options = { resetLocations: true };
        toastTitle = 'Locais Resetados';
    } else if (type === 'units') {
        options = { resetUnits: true };
        toastTitle = 'Unidades Resetadas';
    }
    
    await fetchManagementItems(options);
    
    toast({
      title: toastTitle,
      description: 'A lista foi restaurada para o padrão do sistema.',
    });
    setIsResetting('');
  }

  const createSubmitHandler = (
    type: 'category' | 'location' | 'unit',
    name: string,
    setName: (value: string) => void
  ) => async (e: React.FormEvent) => {
    e.preventDefault();
    const collectionName = `${type}s` as 'categories' | 'locations' | 'units';
    const itemName = type === 'unit' ? 'Unidade' : (type.charAt(0).toUpperCase() + type.slice(1));
    const itemNameLower = type === 'unit' ? 'unidade' : type;

    if (name.trim() === '') {
      toast({
        variant: 'destructive',
        title: 'Erro ao Adicionar',
        description: `O nome da ${itemNameLower} não pode ser vazio.`,
      });
      return;
    }
    const success = await addManagementItem(collectionName, name.trim());
    if (success) {
      toast({
        title: 'Sucesso!',
        description: `${itemName} "${name.trim()}" adicionado(a).`,
      });
      setName('');
    } else {
      toast({
        variant: 'destructive',
        title: 'Erro ao Adicionar',
        description: `${itemName} "${name.trim()}" já existe.`,
      });
    }
  };

  const createRemoveHandler = (
    type: 'category' | 'location' | 'unit'
  ) => async (id: string, name: string) => {
    const collectionName = `${type}s` as 'categories' | 'locations' | 'units';
    const itemName = type === 'unit' ? 'Unidade' : (type.charAt(0).toUpperCase() + type.slice(1));
    
    const success = await removeManagementItem(collectionName, id);

    if (success) {
        toast({
            variant: 'default',
            title: 'Removido!',
            description: `${itemName} "${name}" foi removido(a).`,
        });
    } else {
         toast({
            variant: 'destructive',
            title: 'Erro ao Excluir',
            description: `Não foi possível remover "${name}". Provavelmente está em uso por um item do estoque.`,
        });
    }
  };

  const handleAddCategory = createSubmitHandler('category', newCategory, setNewCategory);
  const handleAddLocation = createSubmitHandler('location', newLocation, setNewLocation);
  const handleAddUnit = createSubmitHandler('unit', newUnit, setNewUnit);
  
  const handleRemoveCategory = createRemoveHandler('category');
  const handleRemoveLocation = createRemoveHandler('location');
  const handleRemoveUnit = createRemoveHandler('unit');


  return (
    <div className="flex flex-1 flex-col gap-4">
      <div className="flex items-center">
        <h1 className="flex items-center gap-2 font-heading text-lg font-semibold md:text-2xl">
          <Archive className="h-5 w-5" />
          {systemSettings.menuNames.management}
        </h1>
      </div>
      <Card>
        <CardHeader>
             <CardTitle className="font-heading">Gerenciamento de Cadastros</CardTitle>
             <CardDescription>Gerencie as opções que aparecem nos formulários de cadastro de itens.</CardDescription>
        </CardHeader>
        <CardContent>
            <Tabs defaultValue="categories" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="categories">Categorias</TabsTrigger>
                <TabsTrigger value="locations">Locais</TabsTrigger>
                <TabsTrigger value="units">Unidades de Medida</TabsTrigger>
              </TabsList>
              
              <TabsContent value="categories" className="mt-6">
                 <div className="flex justify-between items-start">
                    <p className="text-sm text-muted-foreground max-w-prose">
                      Organize seus itens de estoque em categorias para facilitar a busca e os relatórios. Se houver dados duplicados, você pode resetar a lista para o padrão.
                    </p>
                    {isSuperAdmin && (
                        <AlertDialog>
                        <AlertDialogTrigger asChild>
                            <Button variant="outline" size="sm" disabled={isResetting === 'categories'}>
                                <RefreshCw className={`mr-2 h-4 w-4 ${isResetting === 'categories' ? 'animate-spin' : ''}`} />
                                Resetar Categorias
                            </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                            <AlertDialogHeader>
                            <AlertDialogTitle>Resetar Categorias?</AlertDialogTitle>
                            <AlertDialogDescription>
                                Esta ação é irreversível. Todas as categorias personalizadas serão apagadas e a lista será restaurada para o padrão do sistema. Itens de estoque que usam categorias personalizadas não serão afetados, mas a categoria pode parecer vazia. Deseja continuar?
                            </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                            <AlertDialogCancel>Cancelar</AlertDialogCancel>
                            <AlertDialogAction onClick={() => handleReset('categories')}>Sim, Resetar</AlertDialogAction>
                            </AlertDialogFooter>
                        </AlertDialogContent>
                        </AlertDialog>
                    )}
                 </div>
                 <form onSubmit={handleAddCategory} className="flex items-end gap-2 mt-4">
                    <div className="grid flex-1 gap-2">
                        <Label htmlFor="new-category">Nova Categoria</Label>
                        <Input id="new-category" value={newCategory} onChange={(e) => setNewCategory(e.target.value)} placeholder="Ex: Medicamentos, Materiais Cirúrgicos..." className="bg-white text-black placeholder:text-gray-500"/>
                    </div>
                    <Button type="submit" size="sm" className="h-10">
                        <PlusCircle className="mr-2 h-4 w-4" /> Adicionar
                    </Button>
                 </form>
                 <ManagementList items={categories} itemName="Categoria" onRemove={handleRemoveCategory} />
              </TabsContent>

              <TabsContent value="locations" className="mt-6">
                  <div className="flex justify-between items-start">
                    <p className="text-sm text-muted-foreground max-w-prose">
                        Cadastre os locais físicos onde os itens são guardados (ex: Prateleira A, Armário 2). Resetar irá apagar todos os locais.
                    </p>
                    {isSuperAdmin && (
                         <AlertDialog>
                        <AlertDialogTrigger asChild>
                            <Button variant="outline" size="sm" disabled={isResetting === 'locations'}>
                                <RefreshCw className={`mr-2 h-4 w-4 ${isResetting === 'locations' ? 'animate-spin' : ''}`} />
                                Resetar Locais
                            </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                            <AlertDialogHeader>
                            <AlertDialogTitle>Resetar Locais?</AlertDialogTitle>
                            <AlertDialogDescription>
                                Esta ação é irreversível. Todos os locais cadastrados serão apagados. Deseja continuar?
                            </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                            <AlertDialogCancel>Cancelar</AlertDialogCancel>
                            <AlertDialogAction onClick={() => handleReset('locations')}>Sim, Resetar</AlertDialogAction>
                            </AlertDialogFooter>
                        </AlertDialogContent>
                        </AlertDialog>
                    )}
                 </div>
                 <form onSubmit={handleAddLocation} className="flex items-end gap-2 mt-4">
                    <div className="grid flex-1 gap-2">
                        <Label htmlFor="new-location">Novo Local</Label>
                        <Input id="new-location" value={newLocation} onChange={(e) => setNewLocation(e.target.value)} placeholder="Ex: Almoxarifado Central, Sala de Curativos..." className="bg-white text-black placeholder:text-gray-500"/>
                    </div>
                    <Button type="submit" size="sm" className="h-10">
                        <PlusCircle className="mr-2 h-4 w-4" /> Adicionar
                    </Button>
                 </form>
                 <ManagementList items={locations} itemName="Local" onRemove={handleRemoveLocation} />
              </TabsContent>

              <TabsContent value="units" className="mt-6">
                <div className="flex justify-between items-start">
                    <p className="text-sm text-muted-foreground max-w-prose">
                        Defina as unidades de medida dos seus itens (ex: Unidade, Caixa, Pacote, Kg). Resetar irá restaurar a lista para o padrão.
                    </p>
                     {isSuperAdmin && (
                         <AlertDialog>
                        <AlertDialogTrigger asChild>
                            <Button variant="outline" size="sm" disabled={isResetting === 'units'}>
                                <RefreshCw className={`mr-2 h-4 w-4 ${isResetting === 'units' ? 'animate-spin' : ''}`} />
                                Resetar Unidades
                            </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                            <AlertDialogHeader>
                            <AlertDialogTitle>Resetar Unidades de Medida?</AlertDialogTitle>
                            <AlertDialogDescription>
                                Esta ação é irreversível. Todas as unidades personalizadas serão apagadas e a lista será restaurada para o padrão do sistema. Deseja continuar?
                            </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                            <AlertDialogCancel>Cancelar</AlertDialogCancel>
                            <AlertDialogAction onClick={() => handleReset('units')}>Sim, Resetar</AlertDialogAction>
                            </AlertDialogFooter>
                        </AlertDialogContent>
                        </AlertDialog>
                    )}
                 </div>
                 <form onSubmit={handleAddUnit} className="flex items-end gap-2 mt-4">
                    <div className="grid flex-1 gap-2">
                        <Label htmlFor="new-unit">Nova Unidade de Medida</Label>
                        <Input id="new-unit" value={newUnit} onChange={(e) => setNewUnit(e.target.value)} placeholder="Ex: Unidade, Pacote, Rolo..." className="bg-white text-black placeholder:text-gray-500"/>
                    </div>
                    <Button type="submit" size="sm" className="h-10">
                        <PlusCircle className="mr-2 h-4 w-4" /> Adicionar
                    </Button>
                 </form>
                 <ManagementList items={units} itemName="Unidade" onRemove={handleRemoveUnit} />
              </TabsContent>

            </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
