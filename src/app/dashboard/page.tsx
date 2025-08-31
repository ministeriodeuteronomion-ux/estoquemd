
'use client';

import Image from 'next/image';
import { PlusCircle, MoreHorizontal, File as FileIcon, Upload, Camera, X, Share2, FileText, FileDown, ArrowUpCircle, ArrowDownCircle, LayoutGrid, Download, Calendar as CalendarIcon, Loader2, Package, Tag, Calendar, Home, Ruler, Barcode, ScanLine } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { useStore } from '@/lib/store';
import type { StockItem } from '@/lib/store';
import { format } from 'date-fns';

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
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar as CalendarPicker } from '@/components/ui/calendar';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { cn } from '@/lib/utils';
import { Logo } from '@/components/app/logo';
import { identifyItemFlow } from '@/ai/flows/identify-item-flow';
import BarcodeScanner from '@/components/app/barcode-scanner';


const dataURLtoBlob = (dataurl: string) => {
    const arr = dataurl.split(',');
    if (arr.length < 2) return null;
    const mimeMatch = arr[0].match(/:(.*?);/);
    if (!mimeMatch) return null;
    const mime = mimeMatch[1];
    const bstr = atob(arr[1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);
    while (n--) {
        u8arr[n] = bstr.charCodeAt(n);
    }
    return new Blob([u8arr], { type: mime });
}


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
    setMovementDialogState,
    fetchItems,
    fetchManagementItems,
  } = useStore();
  
  const [nameFilter, setNameFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [locationFilter, setLocationFilter] = useState('');
  const [barcodeFilter, setBarcodeFilter] = useState('');
  const [isItemDialogOpen, setItemDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<StockItem | null>(null);
  const [deletingItem, setDeletingItem] = useState<StockItem | null>(null);
  const [isDeleteDialogOpen, setDeleteDialogOpen] = useState(false);
  
  const [itemName, setItemName] = useState('');
  const [itemCategory, setItemCategory] = useState('');
  const [itemUnit, setItemUnit] = useState('');
  const [itemLocation, setItemLocation] = useState('');
  const [itemQuantity, setItemQuantity] = useState(0);
  const [itemMinimumQuantity, setItemMinimumQuantity] = useState(0);
  const [itemBarcode, setItemBarcode] = useState('');
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [expirationDate, setExpirationDate] = useState<Date | undefined>(undefined);

  const [isIdentifying, setIsIdentifying] = useState(false);
  const [showCamera, setShowCamera] = useState(false);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const [isBarcodeScannerOpen, setIsBarcodeScannerOpen] = useState(false);
  const [scannerTarget, setScannerTarget] = useState<'filter' | 'form' | null>(null);


  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  const isEditing = !!editingItem;

  useEffect(() => {
    fetchItems();
    fetchManagementItems();
  }, [fetchItems, fetchManagementItems]);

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
  
   const resetItemForm = () => {
    setEditingItem(null);
    setItemName('');
    setItemCategory('');
    setItemUnit('');
    setItemLocation('');
    setItemQuantity(0);
    setItemMinimumQuantity(0);
    setItemBarcode('');
    setImagePreview(null);
    setImageFile(null);
    setExpirationDate(undefined);
    setIsIdentifying(false);
    setShowCamera(false);
    if(fileInputRef.current) fileInputRef.current.value = "";
  }

  useEffect(() => {
    if (!isItemDialogOpen) {
      resetItemForm();
    }
  }, [isItemDialogOpen]);
  
  const openEditDialog = (item: StockItem) => {
      setEditingItem(item);
      setItemName(item.name);
      setItemCategory(item.category);
      setItemUnit(item.unit);
      setItemLocation(item.location || '');
      setItemQuantity(item.quantity);
      setItemMinimumQuantity(item.minimumQuantity);
      setItemBarcode(item.barcode || '');
      setImagePreview(item.imageUrl);
      setExpirationDate(item.expirationDate ? new Date(item.expirationDate) : undefined);
      setItemDialogOpen(true);
  }

  const handleImageSelection = async (dataUrl: string) => {
    setImagePreview(dataUrl);

    const blob = dataURLtoBlob(dataUrl);
    if (blob) {
      const file = new File([blob], `item_image_${Date.now()}`, { type: blob.type });
      setImageFile(file);
    }

    setIsIdentifying(true);
    setItemName('');
    try {
      const result = await identifyItemFlow({ photoDataUri: dataUrl });
      if (result.itemName) {
        setItemName(result.itemName);
      } else {
         toast({
          variant: 'destructive',
          title: 'Identificação Falhou',
          description: 'Não foi possível identificar o item. Por favor, insira o nome manualmente.',
        });
      }
    } catch (error) {
      console.error('Error identifying item:', error);
       toast({
          variant: 'destructive',
          title: 'Erro na Identificação',
          description: 'Ocorreu um erro ao comunicar com a IA. Tente novamente.',
        });
    } finally {
      setIsIdentifying(false);
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        handleImageSelection(reader.result as string);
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
        setShowCamera(false);
        handleImageSelection(dataUrl);
      }
    }
  };
    
  const handleItemSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!itemName || !itemCategory || !itemUnit) {
      toast({
        variant: 'destructive',
        title: 'Campos obrigatórios',
        description: 'Nome, Categoria e Unidade são obrigatórios.',
      });
      return;
    }
    
    if (!isEditing && !imageFile) {
       toast({
        variant: 'destructive',
        title: 'Imagem Obrigatória',
        description: 'Por favor, envie uma imagem para o novo item.',
      });
      return;
    }

    const itemData = {
      name: itemName,
      category: itemCategory,
      unit: itemUnit,
      quantity: itemQuantity,
      location: itemLocation || undefined,
      minimumQuantity: itemMinimumQuantity,
      barcode: itemBarcode || undefined,
      expirationDate: expirationDate?.toISOString() || undefined,
    };
    
    if (isEditing && editingItem) {
        const updatedItem: StockItem = {
            ...editingItem,
            ...itemData,
            imageUrl: imagePreview || editingItem.imageUrl,
        };
        updateStockItem(updatedItem, imageFile);
        toast({
            title: 'Sucesso!',
            description: `Item "${updatedItem.name}" atualizado.`,
        });
    } else {
        addStockItem({ ...itemData, dataAiHint: itemName.split(' ').slice(0,2).join(' ') }, imageFile);
        toast({
            title: 'Sucesso!',
            description: `Item "${itemData.name}" adicionado ao estoque.`,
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
    setMovementDialogState({
      isOpen: true,
      item,
      type,
    });
  };

  const handleBarcodeScanned = (barcode: string) => {
    if(scannerTarget === 'form') {
        setItemBarcode(barcode);
        toast({
            title: 'Código de Barras Lido!',
            description: `Código "${barcode}" inserido no formulário.`,
        });
    } else if (scannerTarget === 'filter') {
        setBarcodeFilter(barcode);
         toast({
            title: 'Código de Barras Lido!',
            description: `Filtrando por "${barcode}".`,
        });
    }
    setIsBarcodeScannerOpen(false);
    setScannerTarget(null);
  };

  const filteredStockItems = stockItems.filter((item) => {
    const nameMatch = item.name.toLowerCase().includes(nameFilter.toLowerCase());
    const categoryMatch = categoryFilter === '' || item.category === categoryFilter;
    const locationMatch = locationFilter === '' || item.location === locationFilter;
    const barcodeMatch = barcodeFilter === '' || (item.barcode && item.barcode.includes(barcodeFilter));
    return nameMatch && categoryMatch && locationMatch && barcodeMatch;
  });
  
  const generateCsvContent = () => {
    if (filteredStockItems.length === 0) {
      toast({
        variant: 'destructive',
        title: 'Nenhum item para exportar',
        description: 'A tabela está vazia ou os filtros não retornaram resultados.',
      });
      return null;
    }
    const headers = ['Nome', 'Categoria', 'Quantidade', 'Unidade', 'Local', 'Data de Validade', 'Cód. Barras'];
    const csvRows = [
      headers.join(','), 
      ...filteredStockItems.map(item => 
        [
          `"${item.name.replace(/"/g, '""')}"`,
          `"${item.category.replace(/"/g, '""')}"`,
          item.quantity,
          `"${item.unit.replace(/"/g, '""')}"`,
          `"${(item.location || '').replace(/"/g, '""')}"`,
          `"${item.expirationDate ? format(new Date(item.expirationDate), 'dd/MM/yyyy') : ''}"`,
          `"${item.barcode || ''}"`
        ].join(',')
      )
    ];
    return csvRows.join('\n');
  }

  const handleExportCsv = () => {
    const csvString = generateCsvContent();
    if (!csvString) return;

    const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'MD - Estoque.csv');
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
    if (filteredStockItems.length === 0) {
      toast({
        variant: 'destructive',
        title: 'Nenhum item para exportar',
        description: 'A tabela está vazia ou os filtros não retornaram resultados.',
      });
      return;
    }

    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const generationDate = format(new Date(), 'dd/MM/yyyy HH:mm:ss');

    if (systemSettings.logoUrl) {
      try {
        doc.addImage(systemSettings.logoUrl, 'PNG', 15, 10, 20, 20);
      } catch (e) {
        console.error("Erro ao adicionar a imagem do logo ao PDF:", e);
      }
    }

    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.text('Relatório de Itens em Estoque', pageWidth / 2, 22, { align: 'center' });

    autoTable(doc, {
      startY: 40,
      head: [['Nome', 'Categoria', 'Qtd.', 'Unidade', 'Local', 'Validade']],
      body: filteredStockItems.map(item => [
        item.name,
        item.category,
        item.quantity,
        item.unit,
        item.location || '-',
        item.expirationDate ? format(new Date(item.expirationDate), 'dd/MM/yyyy') : '-'
      ]),
      headStyles: {
        fillColor: [52, 25, 34] 
      },
      styles: {
        fontSize: 9,
      },
      alternateRowStyles: {
        fillColor: [245, 245, 245]
      },
      didDrawPage: (data) => {
        // Footer
        doc.setFontSize(8);
        doc.setTextColor(150);
        doc.text(`Gerado em: ${generationDate}`, data.settings.margin.left, pageHeight - 10);
      }
    });

    doc.save('MD - Estoque.pdf');
     toast({
        title: 'Exportação Concluída',
        description: 'O arquivo PDF com os itens do estoque foi baixado.',
    });
  };

  const getThumbnailSrc = (item: StockItem) => {
    if (!item.imageUrl || item.imageUrl.startsWith('https://picsum.photos') || item.imageUrl === '') return item.imageUrl;
    return item.imageUrl;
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
              <DropdownMenuItem onClick={handleExportCsv}>
                <FileDown className="mr-2 h-4 w-4" />
                Exportar para CSV
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleExportPdf}>
                <FileText className="mr-2 h-4 w-4" />
                Exportar para PDF
              </DropdownMenuItem>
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
            <DialogContent className="sm:max-w-lg overflow-visible max-h-[90vh] flex flex-col">
                <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2">
                    <div className="bg-background p-2 rounded-full border shadow-lg">
                        {systemSettings.logoUrl ? (
                            <Image src={systemSettings.logoUrl} alt="Logo" width={40} height={40} className="h-10 w-10" />
                        ) : (
                            <Logo className="h-10 w-10 text-primary" />
                        )}
                    </div>
                </div>
              <DialogHeader className="pt-8 text-center">
                <DialogTitle className="font-heading text-2xl">{isEditing ? 'Editar Item' : 'Adicionar Novo Item'}</DialogTitle>
                 <DialogDescription>
                  {isEditing ? 'Atualize as informações do item abaixo.' : 'Preencha os detalhes do item para adicioná-lo ao estoque.'}
                </DialogDescription>
              </DialogHeader>
              <div className="flex-1 overflow-y-auto -mr-6 pr-6 pl-1">
                <form id="item-form" onSubmit={handleItemSubmit} className="grid auto-rows-max items-start gap-4 py-4">
                  <div className="space-y-2">
                      <Label>Imagem</Label>
                      {imagePreview && !showCamera && (
                          <div className="relative w-full aspect-video rounded-md overflow-hidden group">
                              {imagePreview && <Image src={imagePreview} alt="Pré-visualização do item" fill objectFit="cover" />}
                              <Button
                                  variant="destructive"
                                  size="icon"
                                  className="absolute top-2 right-2 h-6 w-6 opacity-0 group-hover:opacity-100"
                                  onClick={() => {
                                      setImagePreview(null);
                                      setImageFile(null);
                                  }}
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

                  <div className="grid gap-2 relative">
                    <Label htmlFor="name">
                      Nome do Item
                    </Label>
                    <Input 
                      id="name" 
                      name="name" 
                      required 
                      value={itemName} 
                      onChange={(e) => setItemName(e.target.value)}
                      placeholder="Ex: Seringa Descartável 10ml"
                      disabled={isIdentifying}
                    />
                    {isIdentifying && (
                        <div className="absolute right-2 top-1/2 -translate-y-[-2px] flex items-center">
                            <Loader2 className="h-4 w-4 animate-spin" />
                        </div>
                    )}
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="category">
                      Categoria
                    </Label>
                    <Select name="category" required value={itemCategory} onValueChange={setItemCategory}>
                      <SelectTrigger>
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
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="quantity">
                        {isEditing ? 'Quantidade' : 'Quantidade Inicial'}
                      </Label>
                      <Input id="quantity" name="quantity" type="number" required value={itemQuantity} onChange={e => setItemQuantity(Number(e.target.value))} placeholder="0" readOnly={isEditing} />
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="minimumQuantity">
                            Qtd. Mínima
                        </Label>
                        <Input id="minimumQuantity" name="minimumQuantity" type="number" required value={itemMinimumQuantity} onChange={e => setItemMinimumQuantity(Number(e.target.value))} placeholder="0"/>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                      <div className="grid gap-2">
                          <Label htmlFor="unit">
                              Unidade
                          </Label>
                          <Select name="unit" required value={itemUnit} onValueChange={setItemUnit}>
                              <SelectTrigger>
                              <SelectValue placeholder="Unid." />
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
                      <div className="grid gap-2">
                          <Label htmlFor="expirationDate">
                              Data de Validade
                          </Label>
                          <Popover>
                                  <PopoverTrigger asChild>
                                      <Button
                                      variant={"outline"}
                                      className={cn(
                                          "w-full justify-start text-left font-normal",
                                          !expirationDate && "text-muted-foreground"
                                      )}
                                      >
                                      <CalendarIcon className="mr-2 h-4 w-4" />
                                      {expirationDate ? format(expirationDate, "dd/MM/yyyy") : <span>Selecione uma data</span>}
                                      </Button>
                                  </PopoverTrigger>
                                  <PopoverContent className="w-auto p-0">
                                      <CalendarPicker
                                      mode="single"
                                      selected={expirationDate}
                                      onSelect={setExpirationDate}
                                      initialFocus
                                      />
                                  </PopoverContent>
                              </Popover>
                      </div>
                  </div>
                   <div className="grid gap-2">
                    <Label htmlFor="barcode">Código de Barras (opcional)</Label>
                    <div className="flex items-center gap-2">
                        <Input id="barcode" name="barcode" value={itemBarcode} onChange={e => setItemBarcode(e.target.value)} placeholder="Ex: 7891234567890" />
                         <Button type="button" variant="outline" size="icon" onClick={() => {setScannerTarget('form'); setIsBarcodeScannerOpen(true);}} className="shrink-0">
                           <ScanLine className="h-4 w-4" />
                           <span className="sr-only">Escanear código de barras</span>
                        </Button>
                    </div>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="location">
                      Local de Armazenamento
                    </Label>
                    <Select name="location" value={itemLocation} onValueChange={setItemLocation}>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione um local (opcional)" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value=" ">Nenhum</SelectItem>
                        {locations.map((location) => (
                          <SelectItem key={location.id} value={location.name}>
                            {location.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </form>
              </div>
                <DialogFooter className="flex-row justify-end space-x-2 pt-4 border-t mt-4">
                  <DialogClose asChild>
                    <Button type="button" variant="outline">
                      Cancelar
                    </Button>
                  </DialogClose>
                  <Button type="submit" form="item-form">{isEditing ? 'Salvar Alterações' : 'Salvar Item'}</Button>
                </DialogFooter>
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
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 items-end gap-4 pt-4">
            <div className="grid gap-1.5">
                <Label htmlFor="name-filter">Filtrar por nome</Label>
                <Input
                id="name-filter"
                placeholder="Nome do item..."
                value={nameFilter}
                onChange={(e) => setNameFilter(e.target.value)}
                />
            </div>
             <div className="grid gap-1.5">
                <Label htmlFor="barcode-filter">Filtrar por Cód. de Barras</Label>
                 <div className="flex items-center gap-2">
                    <Input
                    id="barcode-filter"
                    placeholder="Código de barras..."
                    value={barcodeFilter}
                    onChange={(e) => setBarcodeFilter(e.target.value)}
                    />
                    <Button type="button" variant="outline" size="icon" onClick={() => {setScannerTarget('filter'); setIsBarcodeScannerOpen(true);}} className="shrink-0">
                        <ScanLine className="h-4 w-4" />
                        <span className="sr-only">Escanear código de barras</span>
                    </Button>
                 </div>
            </div>
            <div className="grid gap-1.5">
                <Label htmlFor="category-filter">Filtrar por categoria</Label>
                <Select onValueChange={(value) => setCategoryFilter(value === 'all' ? '' : value)} defaultValue="all">
                  <SelectTrigger id="category-filter">
                    <SelectValue placeholder="Categoria" />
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
            </div>
             <div className="grid gap-1.5">
                <Label htmlFor="location-filter">Filtrar por local</Label>
                <Select onValueChange={(value) => setLocationFilter(value === 'all' ? '' : value)} defaultValue="all">
                  <SelectTrigger id="location-filter">
                    <SelectValue placeholder="Local" />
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
          </div>
        </CardHeader>
        <CardContent>
          <div className="hidden md:block">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="hidden w-[100px] sm:table-cell">
                    <span className="sr-only">Imagem</span>
                  </TableHead>
                  <TableHead>Nome</TableHead>
                  <TableHead>Categoria</TableHead>
                  <TableHead>
                    Quantidade
                  </TableHead>
                  <TableHead>Validade</TableHead>
                  <TableHead>Local</TableHead>
                  <TableHead>
                    <span className="sr-only">Ações</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredStockItems.map((item) => {
                  const thumbnailSrc = getThumbnailSrc(item);
                  const isExpired = item.expirationDate && new Date(item.expirationDate) < new Date();
                  const isExpiringSoon = item.expirationDate && !isExpired && new Date(item.expirationDate) < new Date(new Date().setDate(new Date().getDate() + 30));

                  return (
                  <TableRow key={item.id}>
                    <TableCell className="hidden sm:table-cell">
                      {thumbnailSrc ? (
                      <Dialog>
                        <DialogTrigger asChild>
                          <button className="focus:outline-none">
                            <Image
                              alt={`Imagem de ${item.name}`}
                              className="aspect-square rounded-md object-cover cursor-pointer hover:opacity-80 transition-opacity"
                              height="40"
                              src={thumbnailSrc}
                              width="40"
                              data-ai-hint={item.dataAiHint}
                            />
                          </button>
                        </DialogTrigger>
                        <DialogContent className="sm:max-w-md">
                          <DialogHeader>
                            <DialogTitle>{item.name}</DialogTitle>
                             <DialogDescription>Visualização da imagem do item.</DialogDescription>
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
                      ) : (
                        <div className="aspect-square h-10 w-10 bg-muted rounded-md flex items-center justify-center">
                          <FileIcon className="h-5 w-5 text-muted-foreground" />
                        </div>
                      )}
                    </TableCell>
                    <TableCell className="font-medium">{item.name}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{item.category}</Badge>
                    </TableCell>
                    <TableCell>
                      {item.quantity} {item.unit}(s)
                    </TableCell>
                    <TableCell className={cn({"text-destructive font-bold": isExpired})}>
                      {item.expirationDate ? format(new Date(item.expirationDate), 'dd/MM/yyyy') : '-'}
                    </TableCell>
                    <TableCell>
                      {item.location || '-'}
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
                          <DropdownMenuItem onSelect={() => openEditDialog(item)}>Editar</DropdownMenuItem>
                          <DropdownMenuItem onSelect={() => openDeleteDialog(item)} className="text-destructive">Excluir</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                )})}
                  {filteredStockItems.length === 0 && (
                      <TableRow>
                          <TableCell colSpan={7} className="h-24 text-center">
                              Nenhum item encontrado.
                          </TableCell>
                      </TableRow>
                  )}
              </TableBody>
            </Table>
          </div>

          <div className="grid grid-cols-1 gap-4 md:hidden">
            {filteredStockItems.map((item) => {
              const thumbnailSrc = getThumbnailSrc(item);
              const isExpired = item.expirationDate && new Date(item.expirationDate) < new Date();
              const isExpiringSoon = item.expirationDate && !isExpired && new Date(item.expirationDate) < new Date(new Date().setDate(new Date().getDate() + 30));
              return (
              <div key={item.id} className="w-full border-b py-4">
                <div className="flex items-start gap-4">
                  {thumbnailSrc ? (
                    <Image
                      alt={`Imagem de ${item.name}`}
                      className="aspect-square rounded-md object-cover"
                      height="64"
                      src={thumbnailSrc}
                      width="64"
                      data-ai-hint={item.dataAiHint}
                    />
                  ) : (
                    <div className="aspect-square h-16 w-16 bg-muted rounded-md flex items-center justify-center">
                        <FileIcon className="h-8 w-8 text-muted-foreground" />
                    </div>
                  )}

                  <div className="flex-1 grid gap-1">
                    <span className="font-medium">{item.name}</span>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Tag className="h-3 w-3" />
                        <span>{item.category}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Package className="h-3 w-3" />
                        <span>{item.quantity} {item.unit}(s)</span>
                    </div>
                  </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button aria-haspopup="true" size="icon" variant="ghost">
                          <MoreHorizontal className="h-4 w-4" />
                          <span className="sr-only">Toggle menu</span>
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Ações</DropdownMenuLabel>
                        <DropdownMenuItem onSelect={() => openMovementDialog(item, 'entry')}>
                            <ArrowUpCircle className="mr-2 h-4 w-4" /> Registrar Entrada
                        </DropdownMenuItem>
                        <DropdownMenuItem onSelect={() => openMovementDialog(item, 'exit')}>
                            <ArrowDownCircle className="mr-2 h-4 w-4" /> Registrar Saída
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onSelect={() => openEditDialog(item)}>Editar</DropdownMenuItem>
                        <DropdownMenuItem onSelect={() => openDeleteDialog(item)} className="text-destructive">Excluir</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                </div>
                <div className="mt-2 flex justify-between text-xs text-muted-foreground">
                    <div className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        Validade:
                        <span className={cn('font-medium', {"text-destructive": isExpired})}>
                          {item.expirationDate ? format(new Date(item.expirationDate), 'dd/MM/yy') : '-'}
                        </span>
                    </div>
                    <div className="flex items-center gap-1">
                        <Home className="h-3 w-3" />
                        <span>{item.location || '-'}</span>
                    </div>
                </div>
              </div>
            )})}
            {filteredStockItems.length === 0 && (
                <div className="h-24 text-center flex items-center justify-center">
                    Nenhum item encontrado.
                </div>
            )}
          </div>
        </CardContent>
        <CardFooter>
          <div className="text-xs text-muted-foreground">
            Mostrando <strong>{filteredStockItems.length}</strong> de{' '}
            <strong>{stockItems.length}</strong> itens
          </div>
        </CardFooter>
      </Card>
      {isBarcodeScannerOpen && (
        <BarcodeScanner
            onScan={handleBarcodeScanned}
            onClose={() => {setIsBarcodeScannerOpen(false); setScannerTarget(null);}}
        />
       )}
    </>
  );
}
