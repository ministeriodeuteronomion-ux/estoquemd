
'use client';

import * as React from 'react';
import { useStore } from '@/lib/store';
import { useRouter } from 'next/navigation';
import { PlusCircle, MoreHorizontal, ArrowUpCircle, ArrowDownCircle, Check, ChevronsUpDown, Share2, FileDown, FileText, ArrowRightLeft, ScanLine, Loader2, FilterX } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { format } from 'date-fns';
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
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from '@/components/ui/dialog';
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
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { readBarcodeFlow } from '@/ai/flows/read-barcode-flow';


function SearchableItemSelect({
    items,
    onSelect,
    selectedValue,
    placeholder = "Selecione um item..."
}: {
    items: StockItem[],
    onSelect: (value: string) => void,
    selectedValue: string,
    placeholder?: string
}) {
    const [open, setOpen] = React.useState(false);

    const handleSelect = (currentValue: string) => {
        const valueToSet = currentValue === selectedValue ? '' : currentValue;
        onSelect(valueToSet);
        setOpen(false);
    }
    
    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button
                    variant="outline"
                    role="combobox"
                    aria-expanded={open}
                    className="w-full justify-between bg-white text-black"
                >
                    {selectedValue
                        ? items.find((item) => item.id === selectedValue)?.name
                        : placeholder}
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
                                            selectedValue === item.id ? "opacity-100" : "opacity-0"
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
  const { movements, stockItems, addMovement, systemSettings } = useStore();
  const { toast } = useToast();
  const router = useRouter();

  const [selectedItemId, setSelectedItemId] = React.useState('');
  const [quantity, setQuantity] = React.useState<number | string>('');
  const [movementType, setMovementType] = React.useState<'entry' | 'exit'>('entry');
  const [filterItemId, setFilterItemId] = React.useState('');
  const [barcodeFilter, setBarcodeFilter] = React.useState('');

  const [isProcessing, setIsProcessing] = React.useState(false);
  const [showCamera, setShowCamera] = React.useState(false);
  const [hasCameraPermission, setHasCameraPermission] = React.useState<boolean | null>(null);
  const videoRef = React.useRef<HTMLVideoElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  
  const formRef = React.useRef<HTMLFormElement>(null);

  React.useEffect(() => {
    if (showCamera) {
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
          toast({ variant: 'destructive', title: 'Acesso à Câmera Negado' });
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

  const handleCapture = () => {
    if (videoRef.current && canvasRef.current) {
      const context = canvasRef.current.getContext('2d');
      if (context) {
        canvasRef.current.width = videoRef.current.videoWidth;
        canvasRef.current.height = videoRef.current.videoHeight;
        context.drawImage(videoRef.current, 0, 0, videoRef.current.videoWidth, videoRef.current.videoHeight);
        const dataUrl = canvasRef.current.toDataURL('image/png');
        setShowCamera(false);
        handleBarcodeRead(dataUrl);
      }
    }
  };

  const handleBarcodeRead = async (dataUrl: string) => {
    setIsProcessing(true);
    try {
      const result = await readBarcodeFlow({ photoDataUri: dataUrl });
      const barcodeText = result.barcode?.replace(/\D/g, '');
      if (barcodeText) {
        setBarcodeFilter(barcodeText);
        toast({ title: 'Filtro Aplicado!', description: `Filtrando por código: ${barcodeText}` });
      } else {
        toast({ variant: 'destructive', title: 'Leitura Falhou' });
      }
    } catch (error) {
       console.error('Error reading barcode:', error);
       toast({ variant: 'destructive', title: 'Erro na Leitura' });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRegisterMovement = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const currentQuantity = Number(quantity);
    const selectedItem = stockItems.find(item => item.id === selectedItemId);

    if (!selectedItem || !currentQuantity || !movementType) {
        toast({ variant: 'destructive', title: 'Erro de Validação' });
        return;
    }
    
    if (currentQuantity <= 0) {
      toast({ variant: 'destructive', title: 'Quantidade Inválida' });
      return;
    }
    
    if (movementType === 'exit' && currentQuantity > selectedItem.quantity) {
        toast({ variant: 'destructive', title: 'Estoque Insuficiente' });
        return;
    }

    addMovement({
        itemId: selectedItemId,
        itemName: selectedItem.name,
        type: movementType,
        quantity: currentQuantity,
    });

    toast({ title: 'Movimentação Registrada!' });

    formRef.current?.reset();
    setSelectedItemId('');
    setQuantity('');
    setMovementType('entry');
  }
  
  const sortedMovements = [...movements].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  
  const filteredMovements = sortedMovements.filter(movement => {
    const item = stockItems.find(i => i.id === movement.itemId);
    
    const filterIdMatch = !filterItemId || movement.itemId === filterItemId;
    const barcodeMatch = !barcodeFilter || (item && item.barcode?.includes(barcodeFilter));

    return filterIdMatch && barcodeMatch;
  });

  const handleExportCsv = () => {
    if (filteredMovements.length === 0) {
      toast({ variant: 'destructive', title: 'Nenhuma movimentação para exportar' });
      return;
    }
    const headers = ['Item', 'Tipo', 'Quantidade', 'Data'];
    const csvRows = [ headers.join(','), ...filteredMovements.map(m => [`"${m.itemName.replace(/"/g, '""')}"`,`"${m.type === 'entry' ? 'Entrada' : 'Saída'}"`, m.quantity, `"${format(new Date(m.date), 'dd/MM/yyyy HH:mm:ss')}"`].join(','))];
    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'MD - Movimentações.csv';
    link.click();
  };

  const handleExportPdf = () => {
    if (filteredMovements.length === 0) {
      toast({ variant: 'destructive', title: 'Nenhuma movimentação para exportar' });
      return;
    }
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const generationDate = `Gerado em: ${format(new Date(), 'dd/MM/yyyy HH:mm:ss')}`;

    if (systemSettings.logoUrl) { try { doc.addImage(systemSettings.logoUrl, 'PNG', 15, 10, 20, 20); } catch (e) { console.error(e); } }
    doc.setFontSize(18); doc.setFont('helvetica', 'bold');
    doc.text('Relatório de Movimentações', pageWidth / 2, 22, { align: 'center' });
    autoTable(doc, {
      startY: 40,
      head: [['Item', 'Tipo', 'Quantidade', 'Data']],
      body: filteredMovements.map(m => [m.itemName, m.type === 'entry' ? 'Entrada' : 'Saída', m.quantity, format(new Date(m.date), 'dd/MM/yyyy HH:mm:ss')]),
      headStyles: { fillColor: [52, 25, 34] },
      styles: { fontSize: 9 },
      alternateRowStyles: { fillColor: [245, 245, 245] },
      didDrawPage: (data) => { doc.setFontSize(8); doc.setTextColor(150); doc.text(generationDate, pageWidth - 15, pageHeight - 10, { align: 'right' }); }
    });
    doc.save('MD - Movimentações.pdf');
    toast({ title: 'Exportação Concluída', description: 'O PDF foi baixado.' });
  };
  
  const clearFilters = () => {
      setFilterItemId('');
      setBarcodeFilter('');
  };

  return (
    <>
    <div className="grid flex-1 items-start gap-4 md:gap-8">
        <div className="flex items-center">
            <h1 className="flex items-center gap-2 font-heading text-lg font-semibold md:text-2xl">
                <ArrowRightLeft className="h-5 w-5"/>
                {systemSettings.menuNames.movements}
            </h1>
        </div>
       <Card>
        <CardHeader>
           <CardTitle className="flex items-center gap-2 font-heading">Registrar Movimentação</CardTitle>
          <CardDescription>Registre a entrada ou saída de itens do estoque.</CardDescription>
        </CardHeader>
        <CardContent>
          <form ref={formRef} onSubmit={handleRegisterMovement} className="grid gap-6">
            <div className="grid md:grid-cols-3 gap-4">
                <div className="grid gap-2">
                    <Label htmlFor="item">Item de Estoque</Label>
                    <SearchableItemSelect items={stockItems} onSelect={setSelectedItemId} selectedValue={selectedItemId} />
                </div>
                <div className="grid gap-2">
                    <Label htmlFor="quantity">Quantidade</Label>
                    <Input id="quantity" name="quantity" type="number" placeholder="0" value={quantity} onChange={(e) => setQuantity(e.target.value === '' ? '' : Number(e.target.value))} className="bg-white text-black placeholder:text-gray-500"/>
                </div>
                 <div className="grid gap-2">
                    <Label>Tipo de Movimentação</Label>
                     <RadioGroup name="type" value={movementType} onValueChange={(value: 'entry' | 'exit') => setMovementType(value)} className="flex items-center gap-4 pt-2">
                        <div className="flex items-center space-x-2"><RadioGroupItem value="entry" id="entry" /><Label htmlFor="entry">Entrada</Label></div>
                        <div className="flex items-center space-x-2"><RadioGroupItem value="exit" id="exit" /><Label htmlFor="exit">Saída</Label></div>
                    </RadioGroup>
                </div>
            </div>
             <Button type="submit" className="w-full md:w-auto justify-self-start"><PlusCircle className="mr-2" />Registrar Movimentação</Button>
          </form>
        </CardContent>
      </Card>
      
      <Separator/>

      <Card>
        <CardHeader className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
                <div>
                    <CardTitle className="font-heading">Movimentações Recentes</CardTitle>
                    <CardDescription>Visualize as últimas movimentações de estoque.</CardDescription>
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild><Button size="sm" variant="outline" className="h-8 gap-1"><Share2 className="h-3.5 w-3.5" /><span className="sr-only sm:not-sr-only sm:whitespace-nowrap">Exportar</span></Button></DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuLabel>Opções de Exportação</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={handleExportCsv}><FileDown className="mr-2 h-4 w-4" />Exportar para CSV</DropdownMenuItem>
                    <DropdownMenuItem onClick={handleExportPdf}><FileText className="mr-2 h-4 w-4" />Exportar para PDF</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
            </div>
             <div className="flex flex-col md:flex-row md:items-end gap-4">
                 <div className="grid gap-1.5 flex-1">
                    <Label>Filtrar por item</Label>
                    <SearchableItemSelect items={stockItems} onSelect={setFilterItemId} selectedValue={filterItemId} placeholder="Selecione um item..."/>
                 </div>
                  <div className="grid gap-1.5 flex-1">
                    <Label htmlFor="barcode-filter">Filtrar por Cód. de Barras</Label>
                    <div className="flex items-center gap-2">
                      <Input id="barcode-filter" placeholder="Cód. de Barras..." value={barcodeFilter} onChange={(e) => setBarcodeFilter(e.target.value)} className="bg-white text-black placeholder:text-gray-500" />
                      <Button type="button" variant="outline" size="icon" onClick={() => setShowCamera(true)} className="shrink-0">
                         <ScanLine className="h-4 w-4" />
                         <span className="sr-only">Escanear código de barras</span>
                      </Button>
                    </div>
                 </div>
                 {(filterItemId || barcodeFilter) && (
                     <Button variant="ghost" onClick={clearFilters} className="flex-shrink-0">
                        <FilterX className="mr-2 h-4 w-4"/> Limpar Filtros
                     </Button>
                 )}
            </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Item</TableHead>
                <TableHead className="w-[150px]">Tipo</TableHead>
                <TableHead className="w-[100px] text-right">Quantidade</TableHead>
                <TableHead className="w-[200px] text-right">Data</TableHead>
                <TableHead className="w-[50px]"><span className="sr-only">Ações</span></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredMovements.map((movement) => (
                <TableRow key={movement.id}>
                  <TableCell className="font-medium">{movement.itemName}</TableCell>
                  <TableCell><Badge variant={movement.type === 'entry' ? 'default' : 'secondary'} className="gap-1">{movement.type === 'entry' ? <ArrowUpCircle className="h-3.5 w-3.5" /> : <ArrowDownCircle className="h-3.5 w-3.5" />}{movement.type === 'entry' ? 'Entrada' : 'Saída'}</Badge></TableCell>
                  <TableCell className="text-right">{movement.quantity}</TableCell>
                   <TableCell className="text-right">{format(new Date(movement.date), 'dd/MM/yyyy HH:mm:ss')}</TableCell>
                  <TableCell>
                    <DropdownMenu><DropdownMenuTrigger asChild><Button aria-haspopup="true" size="icon" variant="ghost"><MoreHorizontal className="h-4 w-4" /><span className="sr-only">Toggle menu</span></Button></DropdownMenuTrigger><DropdownMenuContent align="end"><DropdownMenuLabel>Ações</DropdownMenuLabel><DropdownMenuItem>Detalhes</DropdownMenuItem><DropdownMenuItem>Cancelar</DropdownMenuItem></DropdownMenuContent></DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
                {filteredMovements.length === 0 && <TableRow><TableCell colSpan={5} className="h-24 text-center">Nenhuma movimentação registrada.</TableCell></TableRow>}
            </TableBody>
          </Table>
        </CardContent>
         <CardFooter>
              <div className="text-xs text-muted-foreground">
                Mostrando <strong>{filteredMovements.length}</strong> de <strong>{movements.length}</strong> movimentações
              </div>
            </CardFooter>
      </Card>
      </div>

       <Dialog open={showCamera} onOpenChange={(isOpen) => !isOpen && setShowCamera(false)}>
            <DialogContent>
                 <DialogHeader>
                    <DialogTitle>Escanear Código de Barras</DialogTitle>
                    <DialogDescription>Aponte a câmera para um código de barras.</DialogDescription>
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
                        <Button type="button" variant="secondary" onClick={() => setShowCamera(false)}>Cancelar</Button>
                        <Button type="button" onClick={handleCapture} disabled={isProcessing}>
                            {isProcessing && <Loader2 className="mr-2 h-4 w-4 animate-spin"/>}
                            Capturar
                        </Button>
                    </div>
                    <canvas ref={canvasRef} className="hidden"></canvas>
                 </div>
            </DialogContent>
       </Dialog>
    </>
  );
}
