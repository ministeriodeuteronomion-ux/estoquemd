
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
import { Separator } from '@/components/ui/separator';
import { PlusCircle, Trash2, Archive } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"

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
  addItem: (name: string) => Promise<boolean>;
  removeItem: (id: string, name: string) => void;
  itemName: string;
}) {
  const [newItemName, setNewItemName] = useState('');
  const { toast } = useToast();

  const handleAddItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newItemName.trim() === '') {
      toast({
        variant: 'destructive',
        title: 'Erro ao Adicionar',
        description: `O nome ${itemName.toLowerCase()} não pode ser vazio.`,
      });
      return;
    }
    const success = await addItem(newItemName.trim());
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

  return (
    <AccordionItem value={title.toLowerCase().replace(/\s/g, '-')}>
      <AccordionTrigger className="text-lg font-heading">{title}</AccordionTrigger>
      <AccordionContent>
          <div className="p-1">
            <p className="text-muted-foreground mb-4">{description}</p>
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
                      onClick={() => removeItem(item.id, item.name)}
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
          </div>
      </AccordionContent>
    </AccordionItem>
  );
}

export default function ManagementPage() {
  const { 
      categories, 
      locations, 
      units,
      addManagementItem,
      removeManagementItem,
      fetchManagementItems,
      stockItems,
      systemSettings
  } = useStore();
  const { toast } = useToast();

  useEffect(() => {
    fetchManagementItems();
  }, [fetchManagementItems]);

  const createRemoveHandler = (
    type: 'category' | 'location' | 'unit', 
    ) => {
    return (id: string, name: string) => {
      const collectionName = `${type}s` as 'categories' | 'locations' | 'units';
      const fieldName = type;
      
      const isInUse = stockItems.some(item => {
        if (fieldName === 'category') return item.category === name;
        if (fieldName === 'location') return item.location === name;
        if (fieldName === 'unit') return item.unit === name;
        return false;
      });
      
      if (isInUse) {
        toast({
          variant: 'destructive',
          title: 'Exclusão Bloqueada',
          description: `A ${type.toLowerCase()} "${name}" está vinculada a um ou mais itens e não pode ser removida.`,
        });
        return;
      }
      
      removeManagementItem(collectionName, id);
      toast({
          variant: 'default',
          title: 'Removido!',
          description: `${type.charAt(0).toUpperCase() + type.slice(1)} "${name}" foi removido(a).`,
      });
    };
  };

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
            <Accordion type="single" collapsible className="w-full" defaultValue="categorias-de-itens">
                <ManagementSection
                    title="Categorias de Itens"
                    description="Organize seus itens de estoque em categorias."
                    items={categories}
                    addItem={(name) => addManagementItem('categories', name)}
                    removeItem={handleRemoveCategory}
                    itemName="Categoria"
                />
                <ManagementSection
                    title="Locais de Armazenamento"
                    description="Gerencie os locais onde os itens são armazenados."
                    items={locations}
                    addItem={(name) => addManagementItem('locations', name)}
                    removeItem={handleRemoveLocation}
                    itemName="Local"
                />
                <ManagementSection
                    title="Unidades de Medida"
                    description="Gerencie as unidades para os itens (ex: Unidade, Pacote, Kg)."
                    items={units}
                    addItem={(name) => addManagementItem('units', name)}
                    removeItem={handleRemoveUnit}
                    itemName="Unidade"
                />
            </Accordion>
        </CardContent>
      </Card>
    </div>
  );
}
