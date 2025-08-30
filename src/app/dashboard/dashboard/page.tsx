
'use client';

import { Bar, BarChart, CartesianGrid, XAxis, YAxis, Line, LineChart, Cell } from 'recharts';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart';
import { useStore, StockItem } from '@/lib/store';
import { FileText, FilterX, Layers, Share2, FileDown, FileText as FileTextIcon, MoreHorizontal, X } from 'lucide-react';
import { useMemo, useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import Image from 'next/image';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { useToast } from '@/hooks/use-toast';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';


const generateColor = (str: string): string => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  const hue = hash % 360;
  return `hsl(${hue}, 70%, 50%)`;
};

type ActiveFilter = {
    type: 'lowStock' | 'expiringSoon' | 'category';
    value: string;
    label: string;
}

type ChartConfig = {
    [key: string]: {
        label: string;
        color: string;
    }
}

export default function DashboardPage() {
    const { systemSettings, stockItems, movements } = useStore();
    const [activeFilters, setActiveFilters] = useState<ActiveFilter[]>([]);
    const [cumulativeFilters, setCumulativeFilters] = useState(false);
    const { toast } = useToast();

    // Chart and Card Data Calculations
     const chartConfigByCategory: ChartConfig = useMemo(() => {
        const config: ChartConfig = {};
        stockItems.forEach(item => {
            if (!config[item.category]) {
                config[item.category] = {
                    label: item.category,
                    color: generateColor(item.category),
                };
            }
        });
        return config;
    }, [stockItems]);

    const inventoryByCategoryData = useMemo(() => {
         const categoryTotals = stockItems.reduce((acc, item) => {
            if (!acc[item.category]) {
                acc[item.category] = 0;
            }
            acc[item.category] += item.quantity;
            return acc;
        }, {} as Record<string, number>);

        return Object.entries(categoryTotals).map(([category, total]) => ({
            category,
            total,
        }));

    }, [stockItems]);
    
    const movementsByDate = useMemo(() => {
        const last7Days = Array.from({ length: 7 }, (_, i) => {
            const d = new Date();
            d.setHours(0, 0, 0, 0);
            d.setDate(d.getDate() - i);
            return d;
        }).reverse();

        const data = last7Days.map(date => ({
            date: date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }),
            fullDate: date,
            entry: 0,
            exit: 0,
        }));

        movements.forEach(movement => {
            const movementDate = new Date(movement.date);
            movementDate.setHours(0,0,0,0);
            
            const dayData = data.find(d => d.fullDate.getTime() === movementDate.getTime());
            
            if (dayData) {
                if (movement.type === 'entry') {
                    dayData.entry += movement.quantity;
                } else {
                    dayData.exit += movement.quantity;
                }
            }
        });
        
        return data.map(({date, entry, exit}) => ({date, entry, exit}));

    }, [movements]);

    const chartConfigMovements: ChartConfig = {
        entry: {
            label: "Entradas",
            color: "hsl(var(--chart-2))",
        },
        exit: {
            label: "Saídas",
            color: "hsl(var(--destructive))",
        },
    };

    const totalItems = useMemo(() => stockItems.reduce((acc, item) => acc + item.quantity, 0), [stockItems]);
    const lowStockItemsCount = useMemo(() => stockItems.filter(item => item.quantity < item.minimumQuantity).length, [stockItems]);
    const expiringSoonItemsCount = useMemo(() => {
        const today = new Date();
        const thirtyDaysFromNow = new Date();
        thirtyDaysFromNow.setDate(today.getDate() + 30);

        return stockItems.filter(item => {
            if (!item.expirationDate) return false;
            const expiration = new Date(item.expirationDate);
            return expiration > today && expiration <= thirtyDaysFromNow;
        }).length;
    }, [stockItems]);


    // Filtering Logic
    const handleFilterClick = (type: ActiveFilter['type'], value: string, label: string) => {
        const newFilter = { type, value, label };
        setActiveFilters(prev => {
            if (cumulativeFilters) {
                // Prevent duplicate filters
                if (prev.some(f => f.type === type && f.value === value)) {
                    return prev;
                }
                return [...prev, newFilter];
            }
            // If not cumulative, replace the filter only if it's different
            if (prev.length === 1 && prev[0].type === type && prev[0].value === value) {
                return prev;
            }
            return [newFilter];
        });
    };

    const removeFilter = (filterToRemove: ActiveFilter) => {
        setActiveFilters(prev => prev.filter(f => f.type !== filterToRemove.type || f.value !== filterToRemove.value));
    };

    const clearFilters = () => {
        setActiveFilters([]);
    };

    const filteredStockItems = useMemo(() => {
        if (activeFilters.length === 0) {
            return stockItems;
        }

        return stockItems.filter(item => {
            return activeFilters.every(filter => {
                if (filter.type === 'lowStock') {
                    return item.quantity < item.minimumQuantity;
                }
                if (filter.type === 'expiringSoon') {
                    if (!item.expirationDate) return false;
                    const today = new Date();
                    const thirtyDaysFromNow = new Date();
                    thirtyDaysFromNow.setDate(today.getDate() + 30);
                    const expiration = new Date(item.expirationDate);
                    return expiration > today && expiration <= thirtyDaysFromNow;
                }
                if (filter.type === 'category') {
                    return item.category === filter.value;
                }
                return true;
            });
        });
    }, [stockItems, activeFilters]);

    // Export Logic
    const handleExportCsv = () => {
        if (filteredStockItems.length === 0) {
            toast({ variant: 'destructive', title: 'Nenhum item para exportar.' });
            return;
        }
        const headers = ['Nome', 'Categoria', 'Quantidade', 'Unidade', 'Local', 'Data de Validade'];
        const csvRows = [
            headers.join(','),
            ...filteredStockItems.map(item =>
                [
                    `"${item.name.replace(/"/g, '""')}"`,
                    `"${item.category}"`,
                    item.quantity,
                    `"${item.unit}"`,
                    `"${item.location || ''}"`,
                    `"${item.expirationDate ? format(new Date(item.expirationDate), 'dd/MM/yyyy') : ''}"`,
                ].join(',')
            ),
        ];
        const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = 'MD - Dashboard_Filtro.csv';
        link.click();
    };

    const handleExportPdf = () => {
        if (filteredStockItems.length === 0) {
            toast({ variant: 'destructive', title: 'Nenhum item para exportar.' });
            return;
        }
        const doc = new jsPDF();
        const pageWidth = doc.internal.pageSize.getWidth();
        const pageHeight = doc.internal.pageSize.getHeight();
        const generationDate = `Gerado em: ${new Date().toLocaleString()}`;

        if (systemSettings.logoUrl) {
            try { doc.addImage(systemSettings.logoUrl, 'PNG', 15, 10, 20, 20); } catch (e) { console.error(e); }
        }

        doc.setFontSize(18);
        doc.setFont('helvetica', 'bold');
        doc.text('Relatório de Itens - Filtro Dashboard', pageWidth / 2, 22, { align: 'center' });
        
        if (activeFilters.length > 0) {
            doc.setFontSize(10);
            doc.setFont('helvetica', 'normal');
            doc.text(`Filtros: ${activeFilters.map(f => f.label).join(', ')}`, 15, 35);
        }

        autoTable(doc, {
            startY: 40,
            head: [['Nome', 'Categoria', 'Qtd.', 'Unidade', 'Local', 'Validade']],
            body: filteredStockItems.map(item => [
                item.name,
                item.category,
                item.quantity,
                item.unit,
                item.location || '-',
                item.expirationDate ? format(new Date(item.expirationDate), 'dd/MM/yyyy') : '-',
            ]),
            headStyles: { fillColor: [52, 25, 34] },
            styles: { fontSize: 9 },
            alternateRowStyles: { fillColor: [245, 245, 245] },
            didDrawPage: (data) => {
                // Footer
                doc.setFontSize(8);
                doc.setTextColor(150);
                doc.text(generationDate, pageWidth - 15, pageHeight - 10, { align: 'right' });
            }
        });
        doc.save('MD - Dashboard_Filtro.pdf');
    };


    return (
        <div className="flex flex-1 flex-col gap-4">
             <div className="flex items-center">
                <h1 className="flex items-center gap-2 font-heading text-lg font-semibold md:text-2xl">
                    <FileText className="h-5 w-5" />
                    {systemSettings.menuNames.dashboard}
                </h1>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total de Itens em Estoque</CardTitle>
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" className="h-4 w-4 text-muted-foreground">
                           <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/>
                           <path d="M12 11h4"/>
                           <path d="M12 16h4"/>
                           <path d="M8 11h.01"/>
                           <path d="M8 16h.01"/>
                           <rect width="8" height="6" x="8" y="2" rx="1"/>
                        </svg>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{totalItems}</div>
                        <p className="text-xs text-muted-foreground">Soma de todos os itens cadastrados.</p>
                    </CardContent>
                </Card>
                <Card className="cursor-pointer hover:border-primary/50" onClick={() => handleFilterClick('lowStock', 'true', 'Baixo Estoque')}>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Itens com Baixo Estoque</CardTitle>
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" className="h-4 w-4 text-muted-foreground">
                            <path d="M20 17a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2" />
                            <path d="M12 15V3" />
                            <path d="m6 9 6-6 6 6" />
                        </svg>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{lowStockItemsCount}</div>
                        <p className="text-xs text-muted-foreground">Itens com quantidade abaixo do mínimo.</p>
                    </CardContent>
                </Card>
                 <Card className="cursor-pointer hover:border-primary/50" onClick={() => handleFilterClick('expiringSoon', 'true', 'A Expirar')}>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Itens a Expirar (30 dias)</CardTitle>
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" className="h-4 w-4 text-muted-foreground">
                            <path d="M8 2v4" />
                            <path d="M16 2v4" />
                            <rect width="18" height="18" x="3" y="4" rx="2" />
                            <path d="M3 10h18" />
                            <path d="M12 14v4" />
                            <path d="M12 18h.01" />
                        </svg>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{expiringSoonItemsCount}</div>
                        <p className="text-xs text-muted-foreground">Itens que vencem nos próximos 30 dias.</p>
                    </CardContent>
                </Card>
            </div>
            
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
                <Card className="lg:col-span-4">
                    <CardHeader>
                        <CardTitle className="font-heading">Visão Geral das Movimentações</CardTitle>
                        <CardDescription>Entradas e Saídas nos últimos 7 dias.</CardDescription>
                    </CardHeader>
                    <CardContent className="pl-2">
                         <ChartContainer config={chartConfigMovements} className="aspect-auto h-[250px] w-full">
                            <LineChart
                                data={movementsByDate}
                                margin={{ top: 5, right: 20, left: -10, bottom: 0 }}
                            >
                                <CartesianGrid vertical={false} />
                                <XAxis
                                    dataKey="date"
                                    tickLine={false}
                                    axisLine={false}
                                    tickMargin={8}
                                />
                                <YAxis />
                                <ChartTooltip content={<ChartTooltipContent />} />
                                <Line dataKey="entry" type="monotone" strokeWidth={2} stroke="var(--color-entry)" />
                                <Line dataKey="exit" type="monotone" strokeWidth={2} stroke="var(--color-exit)" />
                            </LineChart>
                        </ChartContainer>
                    </CardContent>
                </Card>

                 <Card className="lg:col-span-3">
                    <CardHeader>
                        <CardTitle className="font-heading">Distribuição por Categoria</CardTitle>
                        <CardDescription>Quantidade de itens por categoria.</CardDescription>
                    </CardHeader>
                    <CardContent className="pl-2">
                         <ChartContainer config={chartConfigByCategory} className="aspect-auto h-[250px] w-full">
                            <BarChart 
                                layout="vertical" 
                                data={inventoryByCategoryData} 
                                margin={{ top: 0, right: 20, bottom: 0, left: 80 }}
                            >
                                <CartesianGrid horizontal={false} />
                                <YAxis 
                                    dataKey="category" 
                                    type="category" 
                                    tickLine={false} 
                                    axisLine={false}
                                    tick={{fontSize: 12, cursor: 'pointer'}}
                                    onClick={(data) => handleFilterClick('category', data.value, data.value)}
                                />
                                <XAxis dataKey="total" type="number" hide />
                                <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
                                <Bar dataKey="total" layout="vertical" radius={5}>
                                     {inventoryByCategoryData.map((entry) => (
                                        <Cell 
                                            key={`cell-${entry.category}`} 
                                            fill={chartConfigByCategory[entry.category]?.color}
                                            className="cursor-pointer hover:opacity-80"
                                            onClick={() => handleFilterClick('category', entry.category, entry.category)}
                                        />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ChartContainer>
                    </CardContent>
                </Card>
            </div>
            
            <Card>
                <CardHeader>
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                        <div>
                             <CardTitle className="font-heading">Itens em Estoque</CardTitle>
                             <CardDescription>
                                {activeFilters.length > 0 ? `Exibindo ${filteredStockItems.length} de ${stockItems.length} itens.` : 'Visualize todos os itens do seu estoque.'}
                             </CardDescription>
                        </div>
                        <div className="flex items-center gap-4">
                            <div className="flex items-center space-x-2">
                                <Switch id="cumulative-filters" checked={cumulativeFilters} onCheckedChange={setCumulativeFilters} />
                                <Label htmlFor="cumulative-filters" className="flex items-center gap-1 text-sm"><Layers className="h-3.5 w-3.5"/> Acumular Filtros</Label>
                            </div>
                           <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button size="sm" variant="outline" className="h-9 gap-1">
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
                                  <FileTextIcon className="mr-2 h-4 w-4" />
                                  Exportar para PDF
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                        </div>
                    </div>
                     {activeFilters.length > 0 && (
                        <div className="flex items-center flex-wrap gap-2 pt-4">
                            <span className="text-sm font-medium">Filtros Ativos:</span>
                            {activeFilters.map(filter => (
                                <Badge key={`${filter.type}-${filter.value}`} variant="secondary" className="gap-1">
                                    {filter.label}
                                    <button onClick={() => removeFilter(filter)} className="rounded-full hover:bg-muted-foreground/20 p-0.5">
                                      <X className="h-3 w-3" />
                                    </button>
                                </Badge>
                            ))}
                             <Button variant="ghost" size="sm" onClick={clearFilters} className="flex items-center gap-1 text-xs h-auto py-1 px-2">
                                <FilterX className="h-3 w-3" /> Limpar Filtros
                            </Button>
                        </div>
                    )}
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-[60px] sm:table-cell">Imagem</TableHead>
                                <TableHead>Nome</TableHead>
                                <TableHead className="hidden md:table-cell">Categoria</TableHead>
                                <TableHead className="hidden md:table-cell text-right">Quantidade</TableHead>
                                <TableHead className="hidden md:table-cell text-center">Validade</TableHead>
                                <TableHead className="hidden md:table-cell">Local</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filteredStockItems.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={6} className="h-24 text-center">
                                       Nenhum item corresponde aos filtros selecionados.
                                    </TableCell>
                                </TableRow>
                            )}
                            {filteredStockItems.map((item) => {
                                const isExpired = item.expirationDate && new Date(item.expirationDate) < new Date();
                                const isExpiringSoon = item.expirationDate && !isExpired && new Date(item.expirationDate) < new Date(new Date().setDate(new Date().getDate() + 30));

                                return (
                                    <TableRow key={item.id} className="[&>td]:py-2">
                                        <TableCell className="sm:table-cell">
                                            <Dialog>
                                                <DialogTrigger asChild>
                                                    <button className="focus:outline-none rounded-md overflow-hidden">
                                                        <Image
                                                            alt={`Imagem de ${item.name}`}
                                                            className="aspect-square object-cover cursor-pointer hover:opacity-80 transition-opacity"
                                                            height="40"
                                                            src={item.imageUrl || 'https://picsum.photos/40/40'}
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
                                                        <Image alt={`Imagem de ${item.name}`} className="aspect-video rounded-md object-contain w-full" height={400} src={item.imageUrl} width={400} data-ai-hint={item.dataAiHint} />
                                                    </div>
                                                </DialogContent>
                                            </Dialog>
                                        </TableCell>
                                        <TableCell className="font-medium">
                                            <div>{item.name}</div>
                                            <div className="text-xs text-muted-foreground md:hidden mt-1 space-y-1">
                                                <div><Badge variant="outline">{item.category}</Badge></div>
                                                <div>
                                                    <span className="font-semibold">Qtd:</span> {item.quantity} {item.unit}(s)
                                                </div>
                                                {item.expirationDate && 
                                                    <div className={cn({"text-destructive": isExpired, "text-amber-600": isExpiringSoon})}>
                                                        <span className="font-semibold">Val:</span> {format(new Date(item.expirationDate), 'dd/MM/yyyy')}
                                                    </div>
                                                }
                                                 {item.location && 
                                                    <div>
                                                        <span className="font-semibold">Local:</span> {item.location}
                                                    </div>
                                                }
                                            </div>
                                        </TableCell>
                                        <TableCell className="hidden md:table-cell"><Badge variant="outline">{item.category}</Badge></TableCell>
                                        <TableCell className="hidden md:table-cell text-right">{item.quantity} {item.unit}(s)</TableCell>
                                        <TableCell className={cn("hidden md:table-cell text-center", {"text-destructive font-bold": isExpired, "text-amber-600 font-semibold": isExpiringSoon})}>
                                            {item.expirationDate ? format(new Date(item.expirationDate), 'dd/MM/yyyy') : '-'}
                                        </TableCell>
                                        <TableCell className="hidden md:table-cell">{item.location || '-'}</TableCell>
                                    </TableRow>
                                );
                            })}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}

