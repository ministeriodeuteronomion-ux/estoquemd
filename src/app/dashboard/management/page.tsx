'use client';

import { useState } from 'react';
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

type ManagementItem = {
  id: string;
  name: string;
};

const initialCategories: ManagementItem[] = [
  { id: 'cat1', name: 'Descartáveis' },
  { id: 'cat2', name: 'Curativos' },
  { id: 'cat3', name: 'Medicamentos' },
  { id: 'cat4', name: 'Soluções' },
  { id: 'cat5', name: 'EPIs' },
];

const initialLocations: ManagementItem[] = [
  { id: 'loc1', name: 'Almoxarifado A' },
  { id: 'loc2', name: 'Farmácia Central' },
  { id: 'loc3', name: 'Almoxarifado B' },
];

const initialUnits: ManagementItem[] = [
  { id: 'un1', name: 'Unidade' },
  { id: 'un2', name: 'Pacote' },
  { id: 'un3', name: 'Comprimido' },
  { id: 'un4', name: 'Bolsa' },
  { id: 'un5', name: 'Par' },
  { id: 'un6', name: 'Metros' },
  { id: 'un7', name: 'Kg' },
];

function ManagementSection({
  title,
  description,
  items,
  setItems,
  itemName,
}: {
  title: string;
  description: string;
  items: ManagementItem[];
  setItems: React.Dispatch<React.SetStateAction<ManagementItem[]>>;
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
    if (items.some(item => item.name.toLowerCase() === newItemName.trim().toLowerCase())) {
        toast({
            variant: 'destructive',
            title: 'Erro ao Adicionar',
            description: `${itemName} já existente.`,
        });
        return;
    }
    setItems([
      ...items,
      { id: `${itemName.toLowerCase()}${items.length + 1}`, name: newItemName.trim() },
    ]);
    setNewItemName('');
     toast({
        title: 'Sucesso!',
        description: `${itemName} "${newItemName.trim()}" adicionado(a).`,
    });
  };

  const handleRemoveItem = (id: string) => {
    const itemToRemove = items.find(item => item.id === id);
    setItems(items.filter((item) => item.id !== id));
     toast({
        variant: 'default',
        title: 'Removido!',
        description: `${itemName} "${itemToRemove?.name}" foi removido(a).`,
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
                  onClick={() => handleRemoveItem(item.id)}
                >
                  <Trash2 className="h-4 w-4 text-destructive" />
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
  const [categories, setCategories] = useState(initialCategories);
  const [locations, setLocations] = useState(initialLocations);
  const [units, setUnits] = useState(initialUnits);

  // In a real app, these would be saved to a database and likely managed with React Context or a state management library.
  // For now, we pass them down as props.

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
            setItems={setCategories}
            itemName="Categoria"
          />
        </TabsContent>
        <TabsContent value="locations">
           <ManagementSection
            title="Locais de Armazenamento"
            description="Gerencie os locais onde os itens são armazenados."
            items={locations}
            setItems={setLocations}
            itemName="Local"
          />
        </TabsContent>
        <TabsContent value="units">
           <ManagementSection
            title="Unidades de Medida"
            description="Gerencie as unidades de medida para os itens (ex: Unidade, Pacote, Kg)."
            items={units}
            setItems={setUnits}
            itemName="Unidade"
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
