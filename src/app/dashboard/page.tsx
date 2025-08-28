
'use client';

import Image from 'next/image';
import { PlusCircle, MoreHorizontal, File } from 'lucide-react';
import { useState } from 'react';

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
  Dialog,
  DialogContent,
  DialogTrigger,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const initialStockItems = [
  {
    id: '1',
    imageUrl: 'https://picsum.photos/id/10/400/400',
    dataAiHint: 'syringe medical',
    name: 'Seringa Descartável 10ml',
    category: 'Descartáveis',
    quantity: 150,
    unit: 'Unidade',
    location: 'Almoxarifado A',
  },
  {
    id: '2',
    imageUrl: 'https://picsum.photos/id/20/400/400',
    dataAiHint: 'gauze bandage',
    name: 'Gaze Estéril 7,5x7,5cm',
    category: 'Curativos',
    quantity: 500,
    unit: 'Pacote',
    location: 'Farmácia Central',
  },
  {
    id: '3',
    imageUrl: 'https://picsum.photos/id/30/400/400',
    dataAiHint: 'pills medicine',
    name: 'Paracetamol 500mg',
    category: 'Medicamentos',
    quantity: 2000,
    unit: 'Comprimido',
    location: 'Farmácia Central',
  },
  {
    id: '4',
    imageUrl: 'https://picsum.photos/id/40/400/400',
    dataAiHint: 'saline solution',
    name: 'Soro Fisiológico 0,9% 500ml',
    category: 'Soluções',
    quantity: 80,
    unit: 'Bolsa',
    location: 'Almoxarifado B',
  },
  {
    id: '5',
    imageUrl: 'https://picsum.photos/id/50/400/400',
    dataAiHint: 'gloves medical',
    name: 'Luva Cirúrgica Estéril Tam. 7,5',
    category: 'EPIs',
    quantity: 300,
    unit: 'Par',
    location: 'Almoxarifado A',
  },
];

const categories = [
  'Descartáveis',
  'Curativos',
  'Medicamentos',
  'Soluções',
  'EPIs',
];
const locations = [
  'Almoxarifado A',
  'Farmácia Central',
  'Almoxarifado B',
];

export default function DashboardPage() {
  const [stockItems] = useState(initialStockItems);
  const [nameFilter, setNameFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [locationFilter, setLocationFilter] = useState('');

  const filteredStockItems = stockItems.filter((item) => {
    return (
      item.name.toLowerCase().includes(nameFilter.toLowerCase()) &&
      (categoryFilter === '' || item.category === categoryFilter) &&
      (locationFilter === '' || item.location === locationFilter)
    );
  });

  return (
    <>
      <div className="flex items-center">
        <h1 className="font-heading text-lg font-semibold md:text-2xl">
          Painel de Estoque
        </h1>
        <div className="ml-auto flex items-center gap-2">
          <Button size="sm" variant="outline" className="h-8 gap-1">
            <File className="h-3.5 w-3.5" />
            <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
              Exportar
            </span>
          </Button>
          <Button size="sm" className="h-8 gap-1">
            <PlusCircle className="h-3.5 w-3.5" />
            <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
              Adicionar Item
            </span>
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="font-heading">Itens de Estoque</CardTitle>
          <CardDescription>
            Gerencie os itens do seu almoxarifado.
          </CardDescription>
          <div className="flex items-center gap-4 pt-4">
            <Input
              placeholder="Filtrar por nome..."
              className="max-w-sm"
              value={nameFilter}
              onChange={(e) => setNameFilter(e.target.value)}
            />
            <Select onValueChange={(value) => setCategoryFilter(value === 'all' ? '' : value)} value={categoryFilter}>
              <SelectTrigger className="max-w-[180px]">
                <SelectValue placeholder="Filtrar por categoria" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas as categorias</SelectItem>
                {categories.map((category) => (
                  <SelectItem key={category} value={category}>
                    {category}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select onValueChange={(value) => setLocationFilter(value === 'all' ? '' : value)} value={locationFilter}>
              <SelectTrigger className="max-w-[180px]">
                <SelectValue placeholder="Filtrar por local" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos os locais</SelectItem>
                {locations.map((location) => (
                  <SelectItem key={location} value={location}>
                    {location}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="hidden w-[100px] sm:table-cell">
                  <span className="sr-only">Imagem</span>
                </TableHead>
                <TableHead>Nome</TableHead>
                <TableHead>Categoria</TableHead>
                <TableHead className="hidden md:table-cell">
                  Quantidade
                </TableHead>
                <TableHead className="hidden md:table-cell">
                  Unidade
                </TableHead>
                <TableHead className="hidden md:table-cell">Local</TableHead>
                <TableHead>
                  <span className="sr-only">Ações</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredStockItems.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="hidden sm:table-cell">
                    <Dialog>
                      <DialogTrigger asChild>
                        <button className="focus:outline-none">
                          <Image
                            alt={`Imagem de ${item.name}`}
                            className="aspect-square rounded-md object-cover cursor-pointer hover:opacity-80 transition-opacity"
                            height="40"
                            src={`${item.imageUrl.split('/id/')[0]}/id/${item.imageUrl.split('/id/')[1].split('/')[0]}/40/40`}
                            width="40"
                            data-ai-hint={item.dataAiHint}
                          />
                        </button>
                      </DialogTrigger>
                      <DialogContent className="sm:max-w-[425px]">
                        <DialogHeader>
                          <DialogTitle>{item.name}</DialogTitle>
                        </DialogHeader>
                        <div className="mt-4">
                           <Image
                            alt={`Imagem de ${item.name}`}
                            className="aspect-square rounded-md object-cover w-full"
                            height={400}
                            src={item.imageUrl}
                            width={400}
                            data-ai-hint={item.dataAiHint}
                          />
                        </div>
                      </DialogContent>
                    </Dialog>
                  </TableCell>
                  <TableCell className="font-medium">{item.name}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{item.category}</Badge>
                  </TableCell>
                  <TableCell className="hidden md:table-cell">
                    {item.quantity}
                  </TableCell>
                  <TableCell className="hidden md:table-cell">
                    {item.unit}
                  </TableCell>
                  <TableCell className="hidden md:table-cell">
                    {item.location}
                  </TableCell>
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
                        <DropdownMenuItem>Registrar Entrada</DropdownMenuItem>
                        <DropdownMenuItem>Registrar Saída</DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem>Editar</DropdownMenuItem>
                        <DropdownMenuItem>Excluir</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
        <CardFooter>
          <div className="text-xs text-muted-foreground">
            Mostrando <strong>1-{filteredStockItems.length}</strong> de{' '}
            <strong>{filteredStockItems.length}</strong> itens
          </div>
        </CardFooter>
      </Card>
    </>
  );
}
