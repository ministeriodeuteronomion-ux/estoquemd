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
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";


const initialStockItems = [
  {
    id: '1',
    imageUrl: 'https://picsum.photos/id/10/40/40',
    dataAiHint: 'syringe medical',
    name: 'Seringa Descartável 10ml',
    category: 'Descartáveis',
    quantity: 150,
    unit: 'Unidade',
    location: 'Almoxarifado A',
  },
  {
    id: '2',
    imageUrl: 'https://picsum.photos/id/20/40/40',
    dataAiHint: 'gauze bandage',
    name: 'Gaze Estéril 7,5x7,5cm',
    category: 'Curativos',
    quantity: 500,
    unit: 'Pacote',
    location: 'Farmácia Central',
  },
  {
    id: '3',
    imageUrl: 'https://picsum.photos/id/30/40/40',
    dataAiHint: 'pills medicine',
    name: 'Paracetamol 500mg',
    category: 'Medicamentos',
    quantity: 2000,
    unit: 'Comprimido',
    location: 'Farmácia Central',
  },
  {
    id: '4',
    imageUrl: 'https://picsum.photos/id/40/40/40',
    dataAiHint: 'saline solution',
    name: 'Soro Fisiológico 0,9% 500ml',
    category: 'Soluções',
    quantity: 80,
    unit: 'Bolsa',
    location: 'Almoxarifado B',
  },
  {
    id: '5',
    imageUrl: 'https://picsum.photos/id/50/40/40',
    dataAiHint: 'gloves medical',
    name: 'Luva Cirúrgica Estéril Tam. 7,5',
    category: 'EPIs',
    quantity: 300,
    unit: 'Par',
    location: 'Almoxarifado A',
  },
];


export default function DashboardPage() {
  const [stockItems, setStockItems] = useState(initialStockItems);
  
  return (
    <>
      <div className="flex items-center">
        <h1 className="font-heading text-lg font-semibold md:text-2xl">
          Painel de Estoque
        </h1>
      </div>

      <Tabs defaultValue="all">
        <div className="flex items-center">
          <TabsList>
            <TabsTrigger value="all">Todos</TabsTrigger>
            <TabsTrigger value="active">Ativos</TabsTrigger>
            <TabsTrigger value="draft">Rascunhos</TabsTrigger>
            <TabsTrigger value="archived" className="hidden sm:flex">
              Arquivados
            </TabsTrigger>
          </TabsList>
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
        <TabsContent value="all">
          <Card>
            <CardHeader>
              <CardTitle className="font-heading">Itens de Estoque</CardTitle>
              <CardDescription>
                Gerencie os itens do seu almoxarifado.
              </CardDescription>
              <div className="flex items-center gap-4 pt-4">
                  <Input placeholder="Filtrar por nome..." className="max-w-sm"/>
                  <Select>
                      <SelectTrigger className="max-w-[180px]">
                          <SelectValue placeholder="Filtrar por categoria" />
                      </SelectTrigger>
                      <SelectContent>
                          <SelectItem value="descartaveis">Descartáveis</SelectItem>
                          <SelectItem value="curativos">Curativos</SelectItem>
                          <SelectItem value="medicamentos">Medicamentos</SelectItem>
                          <SelectItem value="solucoes">Soluções</SelectItem>
                          <SelectItem value="epis">EPIs</SelectItem>
                      </SelectContent>
                  </Select>
                  <Select>
                      <SelectTrigger className="max-w-[180px]">
                          <SelectValue placeholder="Filtrar por local" />
                      </SelectTrigger>
                      <SelectContent>
                          <SelectItem value="almoxarifado-a">Almoxarifado A</SelectItem>
                          <SelectItem value="farmacia-central">Farmácia Central</SelectItem>
                          <SelectItem value="almoxarifado-b">Almoxarifado B</SelectItem>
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
                     <TableHead className="hidden md:table-cell">
                      Local
                    </TableHead>
                    <TableHead>
                      <span className="sr-only">Ações</span>
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {stockItems.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell className="hidden sm:table-cell">
                        <Image
                          alt={`Imagem de ${item.name}`}
                          className="aspect-square rounded-md object-cover"
                          height="40"
                          src={item.imageUrl}
                          width="40"
                          data-ai-hint={item.dataAiHint}
                        />
                      </TableCell>
                      <TableCell className="font-medium">
                        {item.name}
                      </TableCell>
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
                Mostrando <strong>1-{stockItems.length}</strong> de <strong>{stockItems.length}</strong>{' '}
                itens
              </div>
            </CardFooter>
          </Card>
        </TabsContent>
      </Tabs>
    </>
  );
}
