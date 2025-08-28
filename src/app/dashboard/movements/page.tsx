'use client';

import * as React from 'react';
import { useStore } from '@/lib/store';
import { PlusCircle, MoreHorizontal, ArrowUpCircle, ArrowDownCircle, Check, ChevronsUpDown } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import type { Movement, StockItem } from '@/lib/store';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { cn } from '@/lib/utils';


function SearchableItemSelect({ items, onSelect }: { items: StockItem[], onSelect: (value: string) => void }) {
    const [open, setOpen] = React.useState(false);
    const [value, setValue] = React.useState('');

    const handleSelect = (currentValue: string) => {
        const selectedValue = currentValue === value ? '' : currentValue;
        setValue(selectedValue);
        onSelect(selectedValue);
        setOpen(false);
    }
    
    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button
                    variant="outline"
                    role="combobox"
                    aria-expanded={open}
                    className="w-full justify-between"
                >
                    {value
                        ? items.find((item) => item.id === value)?.name
                        : "Selecione um item..."}
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
                 <Command>
                    <CommandInput placeholder="Pesquisar item..." />
                    <CommandList>
                        <CommandEmpty>Nenhum item encontrado.</CommandEmpty>
                        <CommandGroup>
                            {items.map((item) => (
                                <CommandItem
                                    key={item.id}
                                    value={item.name}
                                    onSelect={() => handleSelect(item.id)}
                                >
                                    <Check
                                        className={cn(
                                            "mr-2 h-4 w-4",
                                            value === item.id ? "opacity-100" : "opacity-0"
                                        )}
                                    />
                                    {item.name}
                                </CommandItem>
                            ))}
                        </CommandGroup>
                    </CommandList>
                </Command>
            </PopoverContent>
        </Popover>
    );
}

export default function MovementsPage() {
  const { movements, stockItems, addMovement } = useStore();
  const { toast } = useToast();
  const [selectedItemId, setSelectedItemId] = React.useState('');
  const formRef = React.useRef<HTMLFormElement>(null);


  const handleRegisterMovement = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const quantity = parseInt(formData.get('quantity') as string, 10);
    const type = formData.get('type') as 'entry' | 'exit';

    const selectedItem = stockItems.find(item => item.id === selectedItemId);

    if (!selectedItem || !quantity || !type) {
        toast({
            variant: 'destructive',
            title: 'Erro de Validação',
            description: 'Por favor, preencha todos os campos do formulário.',
        });
        return;
    }
    
    if (quantity <= 0) {
      toast({
        variant: 'destructive',
        title: 'Quantidade Inválida',
        description: 'A quantidade deve ser maior que zero.',
      });
      return;
    }
    
    if (type === 'exit' && quantity > selectedItem.quantity) {
        toast({
            variant: 'destructive',
            title: 'Estoque Insuficiente',
            description: `Não é possível registrar a saída de ${quantity} ${selectedItem.unit}(s) para "${selectedItem.name}".`,
        });
        return;
    }

    const newMovement: Omit<Movement, 'id' | 'date'> = {
        itemId: selectedItemId,
        itemName: selectedItem.name,
        type,
        quantity,
    };

    addMovement(newMovement);

    toast({
        title: 'Movimentação Registrada!',
        description: `Uma nova ${type === 'entry' ? 'entrada' : 'saída'} de ${quantity} unidade(s) de "${selectedItem.name}" foi registrada.`,
    });

    formRef.current?.reset();
    setSelectedItemId('');
  }
  
  const sortedMovements = [...movements].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());


  return (
    <div className="grid flex-1 items-start gap-4 md:gap-8">
       <Card>
        <CardHeader>
          <CardTitle className="font-heading">Nova Movimentação</CardTitle>
          <CardDescription>Registre a entrada ou saída de itens do estoque.</CardDescription>
        </CardHeader>
        <CardContent>
          <form ref={formRef} onSubmit={handleRegisterMovement} className="grid gap-6">
            <div className="grid md:grid-cols-3 gap-4">
                <div className="grid gap-2">
                    <Label htmlFor="item">Item de Estoque</Label>
                    <SearchableItemSelect items={stockItems} onSelect={setSelectedItemId}/>
                </div>
                <div className="grid gap-2">
                    <Label htmlFor="quantity">Quantidade</Label>
                    <Input id="quantity" name="quantity" type="number" placeholder="0" />
                </div>
                 <div className="grid gap-2">
                    <Label>Tipo de Movimentação</Label>
                     <RadioGroup name="type" defaultValue="entry" className="flex items-center gap-4 pt-2">
                        <div className="flex items-center space-x-2">
                            <RadioGroupItem value="entry" id="entry" />
                            <Label htmlFor="entry">Entrada</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                            <RadioGroupItem value="exit" id="exit" />
                            <Label htmlFor="exit">Saída</Label>
                        </div>
                    </RadioGroup>
                </div>
            </div>
             <Button type="submit" className="w-full md:w-auto justify-self-start">
                <PlusCircle className="mr-2" />
                Registrar Movimentação
            </Button>
          </form>
        </CardContent>
      </Card>
      
      <Separator/>

      <Card>
        <CardHeader>
          <CardTitle className="font-heading">Movimentações Recentes</CardTitle>
          <CardDescription>
            Visualize as últimas movimentações de estoque.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Item</TableHead>
                <TableHead className="w-[150px]">Tipo</TableHead>
                <TableHead className="w-[100px] text-right">Quantidade</TableHead>
                <TableHead className="w-[150px] text-right">Data</TableHead>
                <TableHead className="w-[50px]">
                  <span className="sr-only">Ações</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sortedMovements.map((movement) => (
                <TableRow key={movement.id}>
                  <TableCell className="font-medium">
                    {movement.itemName}
                  </TableCell>
                  <TableCell>
                    <Badge variant={movement.type === 'entry' ? 'default' : 'secondary'} className="gap-1">
                      {movement.type === 'entry' ? (
                        <ArrowUpCircle className="h-3.5 w-3.5" />
                      ) : (
                        <ArrowDownCircle className="h-3.5 w-3.5" />
                      )}
                      {movement.type === 'entry' ? 'Entrada' : 'Saída'}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">{movement.quantity}</TableCell>
                   <TableCell className="text-right">{new Date(movement.date).toLocaleDateString()}</TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          aria-haspopup="true"
                          size="icon"
                          variant="ghost"
                        >
                          <MoreHorizontal className="h-4 w-4" />
                          <span className="sr-only">Toggle menu</span>
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Ações</DropdownMenuLabel>
                        <DropdownMenuItem>Detalhes</DropdownMenuItem>
                        <DropdownMenuItem>Cancelar</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
                {sortedMovements.length === 0 && (
                    <TableRow>
                        <TableCell colSpan={5} className="h-24 text-center">
                            Nenhuma movimentação registrada.
                        </TableCell>
                    </TableRow>
                )}
            </TableBody>
          </Table>
        </CardContent>
         <CardFooter>
              <div className="text-xs text-muted-foreground">
                Mostrando <strong>1-{sortedMovements.length}</strong> de <strong>{sortedMovements.length}</strong>{' '}
                movimentações
              </div>
            </CardFooter>
      </Card>
    </div>
  );
}
