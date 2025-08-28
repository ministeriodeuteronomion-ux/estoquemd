'use client';

import Image from 'next/image';
import { PlusCircle, MoreHorizontal, File, Upload, Camera, X, Share2, FileText, FileDown, Mail, MessageSquare, ArrowUpCircle, ArrowDownCircle } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';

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
  DialogFooter,
  DialogClose,
  DialogDescription,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuGroup,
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
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

type StockItem = {
    id: string;
    imageUrl: string;
    dataAiHint: string;
    name: string;
    category: string;
    quantity: number;
    unit: string;
    location: string;
};

const initialStockItems: StockItem[] = [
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

// In a real app, this data would come from a context, state management library, or an API call.
// For now, we are simulating the data that would be managed on the "Gerenciamento" page.
const categories = [
  { id: 'cat1', name: 'Descartáveis' },
  { id: 'cat2', name: 'Curativos' },
  { id: 'cat3', name: 'Medicamentos' },
  { id: 'cat4', name: 'Soluções' },
  { id: 'cat5', name: 'EPIs' },
];
const locations = [
  { id: 'loc1', name: 'Almoxarifado A' },
  { id: 'loc2', name: 'Farmácia Central' },
  { id: 'loc3', name: 'Almoxarifado B' },
];
const units = [
  { id: 'un1', name: 'Unidade' },
  { id: 'un2', name: 'Pacote' },
  { id: 'un3', name: 'Comprimido' },
  { id: 'un4', name: 'Bolsa' },
  { id: 'un5', name: 'Par' },
  { id: 'un6', name: 'Metros' },
  { id: 'un7', name: 'Kg' },
];

export default function DashboardPage() {
  const [stockItems, setStockItems] = useState(initialStockItems);
  const [nameFilter, setNameFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [locationFilter, setLocationFilter] = useState('');
  const [isItemDialogOpen, setItemDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<StockItem | null>(null);
  const [deletingItem, setDeletingItem] = useState<StockItem | null>(null);
  const [isDeleteDialogOpen, setDeleteDialogOpen] = useState(false);

  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [showCamera, setShowCamera] = useState(false);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);

  const [isMovementDialogOpen, setMovementDialogOpen] = useState(false);
  const [selectedItemForMovement, setSelectedItemForMovement] = useState<StockItem | null>(null);
  const [movementType, setMovementType] = useState<'entry' | 'exit' | null>(null);

  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  const isEditing = !!editingItem;

  useEffect(() => {
    if (showCamera) {
      const getCameraPermission = async () => {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ video: true });
          setHasCameraPermission(true);
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
          }
        } catch (error) {
          console.error('Error accessing camera:', error);
          setHasCameraPermission(false);
          setShowCamera(false);
           toast({
            variant: 'destructive',
            title: 'Acesso à Câmera Negado',
            description: 'Por favor, habilite a permissão da câmera nas configurações do seu navegador.',
          });
        }
      };
      getCameraPermission();
    } else {
        if (videoRef.current?.srcObject) {
            const stream = videoRef.current.srcObject as MediaStream;
            stream.getTracks().forEach(track => track.stop());
        }
    }
  }, [showCamera, toast]);
  
  useEffect(() => {
    if(editingItem && !isItemDialogOpen) {
        setEditingItem(null);
    }
    if(!isItemDialogOpen) {
        resetItemForm();
    }
  }, [isItemDialogOpen]);
  
  useEffect(() => {
      if(editingItem){
          setImagePreview(editingItem.imageUrl);
          setItemDialogOpen(true);
      }
  }, [editingItem])


  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCapture = () => {
    if (videoRef.current && canvasRef.current) {
      const context = canvasRef.current.getContext('2d');
      if (context) {
        canvasRef.current.width = videoRef.current.videoWidth;
        canvasRef.current.height = videoRef.current.videoHeight;
        context.drawImage(videoRef.current, 0, 0, videoRef.current.videoWidth, videoRef.current.videoHeight);
        const dataUrl = canvasRef.current.toDataURL('image/png');
        setImagePreview(dataUrl);
        setShowCamera(false);
      }
    }
  };
  
  const resetItemForm = () => {
    setImagePreview(null);
    setShowCamera(false);
    setEditingItem(null);
    if(fileInputRef.current) fileInputRef.current.value = "";
  }
  
  const handleItemSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const name = formData.get('name') as string;
    const category = formData.get('category') as string;
    const unit = formData.get('unit') as string;
    const location = formData.get('location') as string;

    if (isEditing && editingItem) {
        const updatedItem = {
            ...editingItem,
            name,
            category,
            unit,
            location,
            imageUrl: imagePreview || editingItem.imageUrl,
        };
        setStockItems(stockItems.map(item => item.id === editingItem.id ? updatedItem : item));
        toast({
            title: 'Sucesso!',
            description: `Item "${updatedItem.name}" atualizado.`,
        });
    } else {
         const newItem = {
          id: (stockItems.length + 1).toString(),
          name,
          category,
          quantity: 0,
          unit,
          location,
          imageUrl: imagePreview || `https://picsum.photos/seed/${Math.random()}/400/400`,
          dataAiHint: 'new item',
        };
        setStockItems([newItem, ...stockItems]);
        toast({
            title: 'Sucesso!',
            description: `Item "${newItem.name}" adicionado ao estoque.`,
        });
    }
   
    setItemDialogOpen(false);
  }

  const handleDeleteItem = () => {
    if (!deletingItem) return;

    setStockItems(stockItems.filter(item => item.id !== deletingItem.id));
    toast({
        title: 'Item Excluído',
        description: `O item "${deletingItem.name}" foi removido do estoque.`,
    });
    setDeleteDialogOpen(false);
    setDeletingItem(null);
  };
  
  const openDeleteDialog = (item: StockItem) => {
    setDeletingItem(item);
    setDeleteDialogOpen(true);
  }

  const handleMovement = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedItemForMovement || !movementType) return;

    const formData = new FormData(e.currentTarget);
    const quantity = parseInt(formData.get('quantity') as string, 10);

    if (isNaN(quantity) || quantity <= 0) {
      toast({
        variant: 'destructive',
        title: 'Quantidade Inválida',
        description: 'Por favor, insira uma quantidade válida.',
      });
      return;
    }

    setStockItems(prevItems =>
      prevItems.map(item => {
        if (item.id === selectedItemForMovement.id) {
          const newQuantity = movementType === 'entry' ? item.quantity + quantity : item.quantity - quantity;
          if (newQuantity < 0) {
            toast({
              variant: 'destructive',
              title: 'Estoque Insuficiente',
              description: `Não é possível registrar a saída de ${quantity} ${item.unit}(s) para "${item.name}".`,
            });
            return item;
          }
          return { ...item, quantity: newQuantity };
        }
        return item;
      })
    );
    
    toast({
        title: 'Movimentação Registrada!',
        description: `${movementType === 'entry' ? 'Entrada' : 'Saída'} de ${quantity} ${selectedItemForMovement.unit}(s) para o item "${selectedItemForMovement.name}".`,
    });

    setMovementDialogOpen(false);
  };

  const openMovementDialog = (item: StockItem, type: 'entry' | 'exit') => {
    setSelectedItemForMovement(item);
    setMovementType(type);
    setMovementDialogOpen(true);
  };

  const filteredStockItems = stockItems.filter((item) => {
    return (
      item.name.toLowerCase().includes(nameFilter.toLowerCase()) &&
      (categoryFilter === '' || item.category === categoryFilter) &&
      (locationFilter === '' || item.location === locationFilter)
    );
  });

  const handleExportCsv = () => {
    if (filteredStockItems.length === 0) {
      toast({
        variant: 'destructive',
        title: 'Nenhum item para exportar',
        description: 'A tabela está vazia ou os filtros não retornaram resultados.',
      });
      return;
    }

    const headers = ['Nome', 'Categoria', 'Quantidade', 'Unidade', 'Local'];
    const csvRows = [
      headers.join(','), 
      ...filteredStockItems.map(item => 
        [
          `"${item.name.replace(/"/g, '""')}"`,
          `"${item.category.replace(/"/g, '""')}"`,
          item.quantity,
          `"${item.unit.replace(/"/g, '""')}"`,
          `"${item.location.replace(/"/g, '""')}"`
        ].join(',')
      )
    ];
    
    const csvString = csvRows.join('\n');
    const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'estoque.csv');
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast({
        title: 'Exportação Concluída',
        description: 'O arquivo CSV com os itens do estoque foi baixado.',
    });
  };

  const handleExportPdf = () => {
    toast({
        title: 'Em breve!',
        description: 'A exportação para PDF estará disponível em futuras atualizações.',
    });
  };

  return (
    <>
      <div className="flex items-center">
        <h1 className="font-heading text-lg font-semibold md:text-2xl">
          Painel de Estoque
        </h1>
        <div className="ml-auto flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button size="sm" variant="outline" className="h-8 gap-1">
                <Share2 className="h-3.5 w-3.5" />
                <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                  Exportar
                </span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Opções de Exportação</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuGroup>
                <DropdownMenuItem onClick={handleExportCsv}>
                  <FileDown className="mr-2" />
                  Exportar para CSV
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleExportPdf}>
                  <FileText className="mr-2" />
                  Exportar para PDF
                </DropdownMenuItem>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
               <DropdownMenuGroup>
                 <DropdownMenuItem disabled>
                  <Mail className="mr-2" />
                  Enviar PDF por Email
                </DropdownMenuItem>
                 <DropdownMenuItem disabled>
                  <MessageSquare className="mr-2" />
                  Enviar por WhatsApp
                </DropdownMenuItem>
               </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>

          <Dialog open={isItemDialogOpen} onOpenChange={setItemDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm" className="h-8 gap-1">
                <PlusCircle className="h-3.5 w-3.5" />
                <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                  Adicionar Item
                </span>
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-lg">
              <DialogHeader>
                <DialogTitle>{isEditing ? 'Editar Item' : 'Adicionar Novo Item'}</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleItemSubmit} className="grid gap-4 py-4">
                 <div className="grid grid-cols-4 items-center gap-4">
                    <Label className="text-right">Imagem</Label>
                    <div className="col-span-3">
                         {imagePreview && !showCamera && (
                            <div className="relative w-full aspect-video rounded-md overflow-hidden group">
                                <Image src={imagePreview} alt="Pré-visualização do item" fill objectFit="cover" />
                                <Button
                                    variant="destructive"
                                    size="icon"
                                    className="absolute top-2 right-2 h-6 w-6 opacity-0 group-hover:opacity-100"
                                    onClick={() => setImagePreview(null)}
                                >
                                    <X className="h-4 w-4"/>
                                </Button>
                            </div>
                        )}
                        {!imagePreview && !showCamera &&(
                            <div className="flex gap-2">
                                <Button type="button" variant="outline" onClick={() => fileInputRef.current?.click()}>
                                    <Upload className="mr-2"/>
                                    Upload
                                </Button>
                                 <Button type="button" variant="outline" onClick={() => setShowCamera(true)}>
                                    <Camera className="mr-2"/>
                                    Tirar Foto
                                </Button>
                                <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" className="hidden"/>
                            </div>
                        )}
                        {showCamera && (
                             <div className="space-y-2">
                                <video ref={videoRef} className="w-full aspect-video rounded-md bg-muted" autoPlay muted />
                                {hasCameraPermission === false && (
                                     <Alert variant="destructive">
                                        <AlertTitle>Acesso à câmera necessário</AlertTitle>
                                        <AlertDescription>
                                            Por favor, permita o acesso à câmera para usar este recurso.
                                        </AlertDescription>
                                    </Alert>
                                )}
                                <div className="flex justify-end gap-2">
                                    <Button type="button" variant="secondary" onClick={() => setShowCamera(false)}>Cancelar</Button>
                                    <Button type="button" onClick={handleCapture}>Capturar</Button>
                                </div>
                                <canvas ref={canvasRef} className="hidden"></canvas>
                             </div>
                        )}
                    </div>
                 </div>

                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="name" className="text-right">
                    Nome
                  </Label>
                  <Input id="name" name="name" className="col-span-3" required defaultValue={editingItem?.name} />
                </div>
                 <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="category" className="text-right">
                    Categoria
                  </Label>
                   <Select name="category" required defaultValue={editingItem?.category}>
                    <SelectTrigger className="col-span-3">
                      <SelectValue placeholder="Selecione uma categoria" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((category) => (
                        <SelectItem key={category.id} value={category.name}>
                          {category.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="unit" className="text-right">
                    Unidade
                  </Label>
                   <Select name="unit" required defaultValue={editingItem?.unit}>
                    <SelectTrigger className="col-span-3">
                      <SelectValue placeholder="Selecione uma unidade" />
                    </SelectTrigger>
                    <SelectContent>
                      {units.map((unit) => (
                        <SelectItem key={unit.id} value={unit.name}>
                          {unit.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                 <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="location" className="text-right">
                    Local
                  </Label>
                   <Select name="location" required defaultValue={editingItem?.location}>
                    <SelectTrigger className="col-span-3">
                      <SelectValue placeholder="Selecione um local" />
                    </SelectTrigger>
                    <SelectContent>
                      {locations.map((location) => (
                        <SelectItem key={location.id} value={location.name}>
                          {location.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <DialogFooter>
                  <DialogClose asChild>
                    <Button type="button" variant="secondary">
                      Cancelar
                    </Button>
                  </DialogClose>
                  <Button type="submit">{isEditing ? 'Salvar Alterações' : 'Salvar Item'}</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>

          <Dialog open={isMovementDialogOpen} onOpenChange={setMovementDialogOpen}>
            <DialogContent>
                <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                    {movementType === 'entry' ? <ArrowUpCircle className="text-green-500" /> : <ArrowDownCircle className="text-red-500" />}
                    Registrar {movementType === 'entry' ? 'Entrada' : 'Saída'}
                </DialogTitle>
                <DialogDescription>
                    Item: <strong>{selectedItemForMovement?.name}</strong>
                    <br />
                    Estoque atual: {selectedItemForMovement?.quantity} {selectedItemForMovement?.unit}(s)
                </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleMovement} className="grid gap-4 py-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="quantity" className="text-right">
                        Quantidade
                        </Label>
                        <Input
                        id="quantity"
                        name="quantity"
                        type="number"
                        className="col-span-3"
                        required
                        min="1"
                        />
                    </div>
                    <DialogFooter>
                        <DialogClose asChild>
                        <Button type="button" variant="secondary">
                            Cancelar
                        </Button>
                        </DialogClose>
                        <Button type="submit">Confirmar Movimentação</Button>
                    </DialogFooter>
                </form>
            </DialogContent>
           </Dialog>

            <AlertDialog open={isDeleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                    <AlertDialogTitle>Você tem certeza?</AlertDialogTitle>
                    <AlertDialogDescription>
                        Esta ação não pode ser desfeita. Isso excluirá permanentemente o item
                        "{deletingItem?.name}" do seu estoque.
                    </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                    <AlertDialogCancel onClick={() => setDeletingItem(null)}>Cancelar</AlertDialogCancel>
                    <AlertDialogAction onClick={handleDeleteItem}>Excluir</AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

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
            <Select onValueChange={(value) => setCategoryFilter(value === 'all' ? '' : value)} defaultValue="all">
              <SelectTrigger className="max-w-[180px]">
                <SelectValue placeholder="Filtrar por categoria" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas as categorias</SelectItem>
                {categories.map((category) => (
                  <SelectItem key={category.id} value={category.name}>
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select onValueChange={(value) => setLocationFilter(value === 'all' ? '' : value)} defaultValue="all">
              <SelectTrigger className="max-w-[180px]">
                <SelectValue placeholder="Filtrar por local" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos os locais</SelectItem>
                {locations.map((location) => (
                  <SelectItem key={location.id} value={location.name}>
                    {location.name}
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
                            src={item.imageUrl.includes('picsum.photos') ? `${item.imageUrl.split('/id/')[0]}/id/${item.imageUrl.split('/id/')[1].split('/')[0]}/40/40` : item.imageUrl}
                            width="40"
                            data-ai-hint={item.dataAiHint}
                          />
                        </button>
                      </DialogTrigger>
                      <DialogContent className="sm:max-w-md">
                        <DialogHeader>
                          <DialogTitle>{item.name}</DialogTitle>
                        </DialogHeader>
                        <div className="mt-4">
                           <Image
                            alt={`Imagem de ${item.name}`}
                            className="aspect-video rounded-md object-contain w-full"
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
                        <DropdownMenuItem onSelect={() => openMovementDialog(item, 'entry')}>
                            Registrar Entrada
                        </DropdownMenuItem>
                        <DropdownMenuItem onSelect={() => openMovementDialog(item, 'exit')}>
                            Registrar Saída
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onSelect={() => setEditingItem(item)}>Editar</DropdownMenuItem>
                        <DropdownMenuItem onSelect={() => openDeleteDialog(item)} className="text-destructive">Excluir</DropdownMenuItem>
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
            <strong>{stockItems.length}</strong> itens
          </div>
        </CardFooter>
      </Card>
    </>
  );
}
