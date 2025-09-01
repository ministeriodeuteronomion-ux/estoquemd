
'use client';

import Image from 'next/image';
import { PlusCircle, MoreHorizontal, File as FileIcon, Upload, Camera, X, Share2, FileText, FileDown, ArrowUpCircle, ArrowDownCircle, LayoutGrid, Download, Calendar as CalendarIcon, Loader2, ScanLine, FilterX } from 'lucide-react';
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
import { readBarcodeFlow } from '@/ai/flows/read-barcode-flow';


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

  const [isProcessing, setIsProcessing] = useState(false);
  const [showCamera, setShowCamera] = useState(false);
  const [cameraMode, setCameraMode] = useState<'item' | 'barcode' | 'filter' | null>(null);
  const [isFilterScannerOpen, setFilterScannerOpen] = useState(false);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);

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
    const isScannerActive = showCamera || isFilterScannerOpen;
    if (isScannerActive) {
      const getCameraPermission = async () => {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
          setHasCameraPermission(true);
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
          }
        } catch (error) {
          console.error('Error accessing camera:', error);
          setHasCameraPermission(false);
          setShowCamera(false);
          setFilterScannerOpen(false);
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
  }, [showCamera, isFilterScannerOpen, toast]);
  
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
    setIsProcessing(false);
    setShowCamera(false);
    setCameraMode(null);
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
    setIsProcessing(true);
    setItemName('');
    try {
      const result = await identifyItemFlow({ photoDataUri: dataUrl });
      if (result.itemName) {
        setItemName(result.itemName);
      } else {
         toast({ variant: 'destructive', title: 'Identificação Falhou' });
      }
    } catch (error) {
      console.error('Error identifying item:', error);
       toast({ variant: 'destructive', title: 'Erro na Identificação' });
    } finally {
      setIsProcessing(false);
    }
  }

  const handleBarcodeRead = async (dataUrl: string) => {
    setIsProcessing(true);
    try {
      const result = await readBarcodeFlow({ photoDataUri: dataUrl });
      const barcodeText = result.barcode?.replace(/\D/g, '');
      if (barcodeText) {
        if (cameraMode === 'filter') {
            setBarcodeFilter(barcodeText);
            toast({ title: 'Filtro Aplicado', description: `Filtrando por código: ${barcodeText}` });
        } else {
            setItemBarcode(barcodeText);
            toast({ title: 'Código de Barras Lido', description: barcodeText });
        }
      } else {
        toast({ variant: 'destructive', title: 'Leitura Falhou', description: 'Não foi possível ler o código de barras.' });
      }
    } catch (error) {
       console.error('Error reading barcode:', error);
       toast({ variant: 'destructive', title: 'Erro na Leitura do Código' });
    } finally {
      setIsProcessing(false);
      setShowCamera(false);
      setFilterScannerOpen(false);
      setCameraMode(null);
    }
  };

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
        
        if (cameraMode === 'item') {
            setShowCamera(false);
            handleImageSelection(dataUrl);
        } else if (cameraMode === 'barcode' || cameraMode === 'filter') {
            handleBarcodeRead(dataUrl);
        }
      }
    }
  };
    
  const handleItemSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!itemName || !itemCategory || !itemUnit) {
      toast({ variant: 'destructive', title: 'Campos obrigatórios' });
      return;
    }
    
    if (!isEditing && !imageFile) {
       toast({ variant: 'destructive', title: 'Imagem Obrigatória' });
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
        updateStockItem({ ...editingItem, ...itemData, imageUrl: imagePreview || editingItem.imageUrl }, imageFile);
        toast({ title: 'Sucesso!', description: `Item "${itemData.name}" atualizado.` });
    } else {
        addStockItem({ ...itemData, dataAiHint: itemName.split(' ').slice(0,2).join(' ') }, imageFile);
        toast({ title: 'Sucesso!', description: `Item "${itemData.name}" adicionado.` });
    }
    setItemDialogOpen(false);
  }

  const handleDeleteItem = () => {
    if (!deletingItem) return;
    deleteStockItem(deletingItem.id);
    toast({ title: 'Item Excluído', description: `O item "${deletingItem.name}" foi removido.` });
    setDeleteDialogOpen(false);
    setDeletingItem(null);
  };
  
  const openDeleteDialog = (item: StockItem) => {
    setDeletingItem(item);
    setDeleteDialogOpen(true);
  }

  const openMovementDialog = (item: StockItem, type: 'entry' | 'exit') => {
    setMovementDialogState({ isOpen: true, item, type });
  };
  
  const clearFilters = () => {
    setNameFilter('');
    setBarcodeFilter('');
    setCategoryFilter('');
    setLocationFilter('');
  };

  const hasActiveFilters = nameFilter || barcodeFilter || categoryFilter || locationFilter;


  const filteredStockItems = stockItems.filter((item) => {
    return (
      item.name.toLowerCase().includes(nameFilter.toLowerCase()) &&
      (categoryFilter === '' || item.category === categoryFilter) &&
      (locationFilter === '' || item.location === locationFilter) &&
      (barcodeFilter === '' || (item.barcode && item.barcode.includes(barcodeFilter)))
    );
  });
  
  const generateCsvContent = () => {
    if (filteredStockItems.length === 0) return null;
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
    if (!csvString) {
      toast({ variant: 'destructive', title: 'Nenhum item para exportar' });
      return;
    }
    const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'MD - Estoque.csv';
    link.click();
  };

  const handleExportPdf = () => {
    if (filteredStockItems.length === 0) {
      toast({ variant: 'destructive', title: 'Nenhum item para exportar' });
      return;
    }
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const generationDate = format(new Date(), 'dd/MM/yyyy HH:mm:ss');

    if (systemSettings.logoUrl) {
      try { doc.addImage(systemSettings.logoUrl, 'PNG', 15, 10, 20, 20); } catch (e) { console.error(e); }
    }

    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.text('Relatório de Itens em Estoque', pageWidth / 2, 22, { align: 'center' });

    autoTable(doc, {
      startY: 40,
      head: [['Nome', 'Categoria', 'Qtd.', 'Unidade', 'Local', 'Validade']],
      body: filteredStockItems.map(item => [item.name, item.category, item.quantity, item.unit, item.location || '-', item.expirationDate ? format(new Date(item.expirationDate), 'dd/MM/yyyy') : '-']),
      headStyles: { fillColor: [52, 25, 34] },
      styles: { fontSize: 9 },
      alternateRowStyles: { fillColor: [245, 245, 245] },
      didDrawPage: (data) => {
        doc.setFontSize(8); doc.setTextColor(150); doc.text(`Gerado em: ${generationDate}`, data.settings.margin.left, pageHeight - 10);
      }
    });

    doc.save('MD - Estoque.pdf');
    toast({ title: 'Exportação Concluída', description: 'O arquivo PDF foi baixado.' });
  };

  const getThumbnailSrc = (item: StockItem) => item.imageUrl;

  const CameraDialog = ({title, description, onCapture, onCancel} : {title:string, description:string, onCapture:()=>void, onCancel:()=>void}) => (
    <DialogContent>
        <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
            <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <div className="space-y-2">
            <video ref={videoRef} className="w-full aspect-video rounded-md bg-muted" autoPlay muted playsInline />
            {hasCameraPermission === false && (
                <Alert variant="destructive">
                    <AlertTitle>Acesso à câmera negado</AlertTitle>
                    <AlertDescription>Permita o acesso para usar este recurso.</AlertDescription>
                </Alert>
            )}
            <div className="flex justify-end gap-2">
                <Button type="button" variant="secondary" onClick={onCancel}>Cancelar</Button>
                <Button type="button" onClick={onCapture} disabled={isProcessing}>
                    {isProcessing && <Loader2 className="mr-2 h-4 w-4 animate-spin"/>}
                    Capturar
                </Button>
            </div>
            <canvas ref={canvasRef} className="hidden"></canvas>
        </div>
    </DialogContent>
  )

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
                <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">Exportar</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Opções de Exportação</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleExportCsv}>
                <FileDown className="mr-2 h-4 w-4" /> Exportar para CSV
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleExportPdf}>
                <FileText className="mr-2 h-4 w-4" /> Exportar para PDF
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Dialog open={isItemDialogOpen} onOpenChange={setItemDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm" className="h-8 gap-1">
                <PlusCircle className="h-3.5 w-3.5" />
                <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">Adicionar Item</span>
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-lg overflow-visible max-h-[90vh] flex flex-col">
                <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2">
                    <div className="bg-background p-2 rounded-full border shadow-lg">
                        {systemSettings.logoUrl ? (
                            <Image src={systemSettings.logoUrl} alt="Logo" width={40} height={40} className="h-10 w-10" />
                        ) : ( <Logo className="h-10 w-10 text-primary" /> )}
                    </div>
                </div>
              <DialogHeader className="pt-8 text-center">
                <DialogTitle className="font-heading text-2xl">{isEditing ? 'Editar Item' : 'Adicionar Novo Item'}</DialogTitle>
                 <DialogDescription>
                  {isEditing ? 'Atualize as informações do item.' : 'Preencha os detalhes para adicionar ao estoque.'}
                </DialogDescription>
              </DialogHeader>
              <div className="flex-1 overflow-y-auto -mr-6 pr-6 pl-1">
                <form id="item-form" onSubmit={handleItemSubmit} className="grid auto-rows-max items-start gap-4 py-4">
                 {!showCamera && (
                   <>
                     <div className="space-y-2">
                        <Label>Imagem</Label>
                         {imagePreview && (
                            <div className="relative w-full aspect-video rounded-md overflow-hidden group">
                                 {imagePreview && <Image src={imagePreview} alt="Pré-visualização do item" fill objectFit="cover" />}
                                <Button
                                    type="button" variant="destructive" size="icon"
                                    className="absolute top-2 right-2 h-6 w-6 opacity-0 group-hover:opacity-100"
                                    onClick={() => { setImagePreview(null); setImageFile(null); }}>
                                    <X className="h-4 w-4"/>
                                </Button>
                            </div>
                        )}
                        {!imagePreview &&(
                            <div className="flex gap-2">
                                <Button type="button" variant="outline" onClick={() => fileInputRef.current?.click()}>
                                    <Upload className="mr-2"/> Upload
                                </Button>
                                 <Button type="button" variant="outline" onClick={() => { setCameraMode('item'); setShowCamera(true); }}>
                                    <Camera className="mr-2"/> Tirar Foto
                                </Button>
                                <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" className="hidden"/>
                            </div>
                        )}
                     </div>

                    <div className="grid gap-2 relative">
                      <Label htmlFor="name">Nome do Item</Label>
                      <Input id="name" name="name" required value={itemName} onChange={(e) => setItemName(e.target.value)} disabled={isProcessing} className="bg-white text-black placeholder:text-gray-500"/>
                       {isProcessing && <Loader2 className="absolute right-2 top-1/2 -translate-y-[-2px] h-4 w-4 animate-spin" />}
                    </div>
                     <div className="grid gap-2">
                      <Label htmlFor="category">Categoria</Label>
                       <Select name="category" required value={itemCategory} onValueChange={setItemCategory}>
                        <SelectTrigger className="bg-white text-black placeholder:text-gray-500"><SelectValue placeholder="Selecione..." /></SelectTrigger>
                        <SelectContent>
                          {categories.map((c) => <SelectItem key={c.id} value={c.name}>{c.name}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="grid gap-2">
                        <Label htmlFor="quantity">{isEditing ? 'Quantidade' : 'Qtd. Inicial'}</Label>
                        <Input id="quantity" name="quantity" type="number" required value={itemQuantity} onChange={e => setItemQuantity(Number(e.target.value))} readOnly={isEditing} className="bg-white text-black placeholder:text-gray-500" />
                      </div>
                      <div className="grid gap-2">
                          <Label htmlFor="minimumQuantity">Qtd. Mínima</Label>
                          <Input id="minimumQuantity" name="minimumQuantity" type="number" required value={itemMinimumQuantity} onChange={e => setItemMinimumQuantity(Number(e.target.value))} className="bg-white text-black placeholder:text-gray-500"/>
                      </div>
                    </div>
                     <div className="grid grid-cols-2 gap-4">
                        <div className="grid gap-2">
                            <Label htmlFor="unit">Unidade</Label>
                            <Select name="unit" required value={itemUnit} onValueChange={setItemUnit}>
                                <SelectTrigger className="bg-white text-black placeholder:text-gray-500"><SelectValue placeholder="Unid." /></SelectTrigger>
                                <SelectContent>
                                {units.map((u) => <SelectItem key={u.id} value={u.name}>{u.name}</SelectItem>)}
                                </SelectContent>
                            </Select>
                        </div>
                         <div className="grid gap-2">
                            <Label htmlFor="expirationDate">Validade</Label>
                            <Popover>
                                <PopoverTrigger asChild>
                                    <Button variant={"outline"} className={cn("w-full justify-start text-left font-normal bg-white text-black", !expirationDate && "text-muted-foreground")}>
                                      <CalendarIcon className="mr-2 h-4 w-4" />
                                      {expirationDate ? format(expirationDate, "dd/MM/yyyy") : <span>Selecione...</span>}
                                    </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-auto p-0"><CalendarPicker mode="single" selected={expirationDate} onSelect={setExpirationDate} initialFocus/></PopoverContent>
                            </Popover>
                        </div>
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="barcode">Código de Barras</Label>
                        <div className="flex items-center gap-2">
                            <Input id="barcode" name="barcode" value={itemBarcode} onChange={e => setItemBarcode(e.target.value)} className="bg-white text-black placeholder:text-gray-500" />
                             <Button type="button" variant="outline" size="icon" onClick={() => { setCameraMode('barcode'); setShowCamera(true);}} className="shrink-0">
                               <ScanLine className="h-4 w-4" />
                               <span className="sr-only">Escanear</span>
                            </Button>
                        </div>
                     </div>
                     <div className="grid gap-2">
                      <Label htmlFor="location">Localização</Label>
                       <Select name="location" value={itemLocation} onValueChange={setItemLocation}>
                        <SelectTrigger className="bg-white text-black placeholder:text-gray-500"><SelectValue placeholder="Selecione (opcional)" /></SelectTrigger>
                        <SelectContent>
                           <SelectItem value=" ">Nenhum</SelectItem>
                          {locations.map((l) => <SelectItem key={l.id} value={l.name}>{l.name}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                   </>
                 )}
                  {showCamera && (
                     <CameraDialog 
                        title={cameraMode === 'item' ? 'Tirar Foto do Item' : 'Escanear Código de Barras'}
                        description={cameraMode === 'item' ? 'Centralize o item na imagem.' : 'Posicione o código de barras na frente da câmera.'}
                        onCapture={handleCapture}
                        onCancel={() => setShowCamera(false)}
                     />
                  )}
                </form>
              </div>
                <DialogFooter className="flex-row justify-end space-x-2 pt-4 border-t mt-4">
                  <DialogClose asChild><Button type="button" variant="outline">Cancelar</Button></DialogClose>
                  <Button type="submit" form="item-form" disabled={showCamera || isProcessing}>{isEditing ? 'Salvar Alterações' : 'Salvar Item'}</Button>
                </DialogFooter>
            </DialogContent>
          </Dialog>

          <AlertDialog open={isDeleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
              <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Você tem certeza?</AlertDialogTitle>
                    <AlertDialogDescription>Esta ação excluirá permanentemente o item "{deletingItem?.name}".</AlertDialogDescription>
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
          <CardDescription>Gerencie os itens do seu almoxarifado.</CardDescription>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 items-end gap-4 pt-4">
            <div className="grid gap-1.5"><Label htmlFor="name-filter">Filtrar por nome</Label><Input id="name-filter" placeholder="Nome..." value={nameFilter} onChange={(e) => setNameFilter(e.target.value)} className="bg-white text-black placeholder:text-gray-500"/></div>
            <div className="grid gap-1.5">
                <Label htmlFor="barcode-filter">Filtrar por Cód. de Barras</Label>
                <div className="flex items-center gap-2">
                    <Input id="barcode-filter" placeholder="Código..." value={barcodeFilter} onChange={(e) => setBarcodeFilter(e.target.value)} className="bg-white text-black placeholder:text-gray-500"/>
                    <Button type="button" variant="outline" size="icon" onClick={() => { setCameraMode('filter'); setFilterScannerOpen(true); }} className="shrink-0"><ScanLine className="h-4 w-4" /></Button>
                </div>
            </div>
            <div className="grid gap-1.5">
                <Label htmlFor="category-filter">Filtrar por categoria</Label>
                <Select onValueChange={(v) => setCategoryFilter(v === 'all' ? '' : v)} defaultValue="all"><SelectTrigger id="category-filter" className="bg-white text-black"><SelectValue/></SelectTrigger><SelectContent><SelectItem value="all">Todas</SelectItem>{categories.map((c) => <SelectItem key={c.id} value={c.name}>{c.name}</SelectItem>)}</SelectContent></Select>
            </div>
            <div className="grid gap-1.5">
                <Label htmlFor="location-filter">Filtrar por local</Label>
                <Select onValueChange={(v) => setLocationFilter(v === 'all' ? '' : v)} defaultValue="all"><SelectTrigger id="location-filter" className="bg-white text-black"><SelectValue/></SelectTrigger><SelectContent><SelectItem value="all">Todos</SelectItem>{locations.map((l) => <SelectItem key={l.id} value={l.name}>{l.name}</SelectItem>)}</SelectContent></Select>
            </div>
          </div>
           {hasActiveFilters && (
              <div className="flex items-center gap-2 pt-4">
                <Button variant="ghost" size="sm" onClick={clearFilters} className="h-auto px-2 py-1 text-xs">
                  <FilterX className="mr-2 h-4 w-4" />
                  Limpar todos os filtros
                </Button>
              </div>
            )}
        </CardHeader>
        <CardContent>
            <div className="w-full overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[64px] sm:w-[80px]">Img</TableHead>
                      <TableHead>Nome</TableHead>
                      <TableHead className="hidden lg:table-cell">Categoria</TableHead>
                      <TableHead>Qtd.</TableHead>
                      <TableHead className="hidden sm:table-cell">Validade</TableHead>
                      <TableHead className="hidden lg:table-cell">Local</TableHead>
                      <TableHead><span className="sr-only">Ações</span></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredStockItems.length === 0 && <TableRow><TableCell colSpan={7} className="h-24 text-center">Nenhum item encontrado.</TableCell></TableRow>}
                    {filteredStockItems.map((item) => {
                      const thumbnailSrc = getThumbnailSrc(item);
                      const isExpired = item.expirationDate && new Date(item.expirationDate) < new Date();
                      const isExpiringSoon = item.expirationDate && !isExpired && new Date(item.expirationDate) < new Date(new Date().setDate(new Date().getDate() + 30));

                      return (
                      <TableRow key={item.id}>
                        <TableCell>
                          {thumbnailSrc ? (
                          <Dialog>
                            <DialogTrigger asChild><button className="focus:outline-none"><Image alt={`Imagem de ${item.name}`} className="aspect-square rounded-md object-cover" height="40" src={thumbnailSrc} width="40" data-ai-hint={item.dataAiHint}/></button></DialogTrigger>
                            <DialogContent className="sm:max-w-md"><DialogHeader><DialogTitle>{item.name}</DialogTitle><DialogDescription>Visualização da imagem.</DialogDescription></DialogHeader><div className="mt-4"><Image alt={`Imagem de ${item.name}`} className="aspect-video rounded-md object-contain w-full" height={400} src={item.imageUrl} width={400} data-ai-hint={item.dataAiHint}/></div></DialogContent>
                          </Dialog>
                          ) : <div className="h-10 w-10 bg-muted rounded-md flex items-center justify-center"><FileIcon className="h-5 w-5 text-muted-foreground"/></div>}
                        </TableCell>
                        <TableCell className="font-medium">{item.name}</TableCell>
                        <TableCell className="hidden lg:table-cell"><Badge variant="outline">{item.category}</Badge></TableCell>
                        <TableCell>{item.quantity} {item.unit}(s)</TableCell>
                        <TableCell className={cn("hidden sm:table-cell", {"text-destructive font-bold": isExpired, "text-amber-600": isExpiringSoon})}>
                          {item.expirationDate ? format(new Date(item.expirationDate), 'dd/MM/yyyy') : '-'}
                        </TableCell>
                        <TableCell className="hidden lg:table-cell">{item.location || '-'}</TableCell>
                        <TableCell>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild><Button aria-haspopup="true" size="icon" variant="ghost"><MoreHorizontal className="h-4 w-4"/><span className="sr-only">Ações</span></Button></DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuLabel>Ações</DropdownMenuLabel>
                              <DropdownMenuItem onSelect={() => openMovementDialog(item, 'entry')}><ArrowUpCircle className="mr-2 h-4 w-4"/>Registrar Entrada</DropdownMenuItem>
                              <DropdownMenuItem onSelect={() => openMovementDialog(item, 'exit')}><ArrowDownCircle className="mr-2 h-4 w-4"/>Registrar Saída</DropdownMenuItem>
                              <DropdownMenuSeparator/>
                              <DropdownMenuItem onSelect={() => openEditDialog(item)}>Editar</DropdownMenuItem>
                              <DropdownMenuItem onSelect={() => openDeleteDialog(item)} className="text-destructive">Excluir</DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    )})}
                  </TableBody>
                </Table>
            </div>
        </CardContent>
        <CardFooter>
          <div className="text-xs text-muted-foreground">
            Mostrando <strong>{filteredStockItems.length}</strong> de <strong>{stockItems.length}</strong> itens
          </div>
        </CardFooter>
      </Card>

      <Dialog open={isFilterScannerOpen} onOpenChange={setFilterScannerOpen}>
        <CameraDialog 
            title="Escanear Código de Barras para Filtrar"
            description="Posicione o código de barras do item na frente da câmera."
            onCapture={handleCapture}
            onCancel={() => setFilterScannerOpen(false)}
        />
      </Dialog>
    </>
  );
}
