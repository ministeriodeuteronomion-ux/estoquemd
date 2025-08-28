'use client';

import { useState } from 'react';
import { useStore } from '@/lib/store';
import type { ManagementItem } from '@/lib/store';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { PlusCircle, Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

function ManagementSection({
  title,
  description,
  items,
  addItem,
  removeItem,
  itemName,
}: {
  title: string;
  description: string;
  items: ManagementItem[];
  addItem: (name: string) => boolean;
  removeItem: (id: string) => void;
  itemName: string;
}) {
  const [newItemName, setNewItemName] = useState('');
  const { toast } = useToast();

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (newItemName.trim() === '') {
      toast({
        variant: 'destructive',
        title: 'Erro ao Adicionar',
        description: `O nome ${itemName.toLowerCase()} não pode ser vazio.`,
      });
      return;
    }
    const success = addItem(newItemName.trim());
    if (success) {
        toast({
            title: 'Sucesso!',
            description: `${itemName} "${newItemName.trim()}" adicionado(a).`,
        });
        setNewItemName('');
    } else {
         toast({
            variant: 'destructive',
            title: 'Erro ao Adicionar',
            description: `${itemName} já existente.`,
        });
    }
  };

  const handleRemoveItem = (id: string, name: string) => {
    removeItem(id);
    toast({
        variant: 'default',
        title: 'Removido!',
        description: `${itemName} "${name}" foi removido(a).`,
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-heading">{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleAddItem} className="flex items-end gap-2">
          <div className="grid flex-1 gap-2">
            <Label htmlFor={`new-${itemName.toLowerCase()}`}>Nome da {itemName}</Label>
            <Input
              id={`new-${itemName.toLowerCase()}`}
              value={newItemName}
              onChange={(e) => setNewItemName(e.target.value)}
              placeholder={`Digite o nome...`}
            />
          </div>
          <Button type="submit" size="sm">
            <PlusCircle className="mr-2 h-4 w-4" />
            Adicionar
          </Button>
        </form>
        <Separator className="my-6" />
        <div className="space-y-2">
          <h3 className="text-sm font-medium text-muted-foreground">
            {itemName}s Cadastradas
          </h3>
          <ul className="rounded-md border">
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
                  onClick={() => handleRemoveItem(item.id, item.name)}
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
      </CardContent>
    </Card>
  );
}

export default function ManagementPage() {
  const { categories, addCategory, removeCategory } = useStore();
  const { locations, addLocation, removeLocation } = useStore();
  const { units, addUnit, removeUnit } = useStore();

  return (
    <div className="flex flex-1 flex-col gap-4">
      <div className="flex items-center">
        <h1 className="font-heading text-lg font-semibold md:text-2xl">
          Gerenciamento de Cadastros
        </h1>
      </div>
      <Tabs defaultValue="categories">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="categories">Categorias</TabsTrigger>
          <TabsTrigger value="locations">Locais</TabsTrigger>
          <TabsTrigger value="units">Unidades</TabsTrigger>
        </TabsList>
        <TabsContent value="categories">
          <ManagementSection
            title="Categorias de Itens"
            description="Gerencie as categorias para organizar seus itens de estoque."
            items={categories}
            addItem={addCategory}
            removeItem={removeCategory}
            itemName="Categoria"
          />
        </TabsContent>
        <TabsContent value="locations">
           <ManagementSection
            title="Locais de Armazenamento"
            description="Gerencie os locais onde os itens são armazenados."
            items={locations}
            addItem={addLocation}
            removeItem={removeLocation}
            itemName="Local"
          />
        </TabsContent>
        <TabsContent value="units">
           <ManagementSection
            title="Unidades de Medida"
            description="Gerencie as unidades de medida para os itens (ex: Unidade, Pacote, Kg)."
            items={units}
            addItem={addUnit}
            removeItem={removeUnit}
            itemName="Unidade"
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
