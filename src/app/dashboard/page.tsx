
'use client';

import Image from 'next/image';
import { PlusCircle, MoreHorizontal, File, Upload, Camera, X, Share2, FileText, FileDown, Mail, MessageSquare, ArrowUpCircle, ArrowDownCircle, LayoutGrid } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { useStore } from '@/lib/store';
import type { StockItem, ManagementItem } from '@/lib/store';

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


export default function DashboardPage() {
  const { 
    stockItems, 
    categories, 
    locations, 
    units, 
    addStockItem, 
    updateStockItem, 
    deleteStockItem, 
    systemSettings,
    addMovement,
  } = useStore();
  
  const [nameFilter, setNameFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [locationFilter, setLocationFilter] = useState('');
  const [isItemDialogOpen, setItemDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<StockItem | null>(null);
  const [deletingItem, setDeletingItem] = useState<StockItem | null>(null);
  const [isDeleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [movementItem, setMovementItem] = useState<StockItem | null>(null);
  const [movementType, setMovementType] = useState<'entry' | 'exit' | null>(null);
  const [movementQuantity, setMovementQuantity] = useState('');

  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [showCamera, setShowCamera] = useState(false);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);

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
        updateStockItem(updatedItem);
        toast({
            title: 'Sucesso!',
            description: `Item "${updatedItem.name}" atualizado.`,
        });
    } else {
         const newItem = {
          id: '',
          name,
          category,
          quantity: 0,
          unit,
          location,
          imageUrl: imagePreview || `https://picsum.photos/seed/${Math.random()}/400/400`,
          dataAiHint: 'new item',
        };
        addStockItem(newItem);
        toast({
            title: 'Sucesso!',
            description: `Item "${newItem.name}" adicionado ao estoque.`,
        });
    }
   
    setItemDialogOpen(false);
  }

  const handleDeleteItem = () => {
    if (!deletingItem) return;

    deleteStockItem(deletingItem.id);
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

  const openMovementDialog = (item: StockItem, type: 'entry' | 'exit') => {
    setMovementItem(item);
    setMovementType(type);
    setMovementQuantity(''); // Reset quantity
  };

  const closeMovementDialog = () => {
    setMovementItem(null);
    setMovementType(null);
  };
  
  const handleMovementSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!movementItem || !movementType || !movementQuantity) return;
    
    const quantity = parseInt(movementQuantity, 10);
    
    if (isNaN(quantity) || quantity <= 0) {
      toast({
        variant: "destructive",
        title: "Quantidade inválida",
        description: "Por favor, insira um número maior que zero.",
      });
      return;
    }

    if (movementType === 'exit' && quantity > movementItem.quantity) {
      toast({
        variant: "destructive",
        title: "Estoque insuficiente",
        description: `Não é possível registrar a saída de ${quantity} ${movementItem.unit}(s). Estoque atual: ${movementItem.quantity}.`,
      });
      return;
    }

    addMovement({
        itemId: movementItem.id,
        itemName: movementItem.name,
        type: movementType,
        quantity: quantity,
    });
    
    toast({
      title: `Movimentação registrada!`,
      description: `Uma ${movementType === 'entry' ? 'entrada' : 'saída'} de ${quantity} ${movementItem.unit}(s) para "${movementItem.name}" foi registrada.`,
    });
    
    closeMovementDialog();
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
        <h1 className="flex items-center gap-2 font-heading text-lg font-semibold md:text-2xl">
          <LayoutGrid className="h-5 w-5" />
          {systemSettings.menuNames.stockDashboard}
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

           <Dialog open={!!movementItem} onOpenChange={(open) => !open && closeMovementDialog()}>
                <DialogContent className="sm:max-w-xs">
                    <form onSubmit={handleMovementSubmit}>
                        <DialogHeader>
                            <DialogTitle className="flex items-center gap-2">
                                {movementType === 'entry' ? <ArrowUpCircle className="text-green-500" /> : <ArrowDownCircle className="text-red-500" />}
                                Registrar {movementType === 'entry' ? 'Entrada' : 'Saída'}
                            </DialogTitle>
                            <DialogDescription>
                                Item: <strong>{movementItem?.name}</strong>
                                <br/>
                                Estoque atual: {movementItem?.quantity} {movementItem?.unit}(s)
                            </DialogDescription>
                        </DialogHeader>
                        <div className="grid gap-4 py-4">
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
                                    autoFocus
                                    value={movementQuantity}
                                    onChange={(e) => setMovementQuantity(e.target.value)}
                                />
                            </div>
                        </div>
                        <DialogFooter>
                            <DialogClose asChild>
                                <Button type="button" variant="secondary">
                                Cancelar
                                </Button>
                            </DialogClose>
                             <Button type="submit">Confirmar</Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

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
                            <ArrowUpCircle className="mr-2 h-4 w-4" />
                            Registrar Entrada
                        </DropdownMenuItem>
                        <DropdownMenuItem onSelect={() => openMovementDialog(item, 'exit')}>
                            <ArrowDownCircle className="mr-2 h-4 w-4" />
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
                {filteredStockItems.length === 0 && (
                    <TableRow>
                        <TableCell colSpan={7} className="h-24 text-center">
                            Nenhum item encontrado.
                        </TableCell>
                    </TableRow>
                )}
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
