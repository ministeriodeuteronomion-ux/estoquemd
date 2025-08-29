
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
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartConfig,
} from '@/components/ui/chart';
import { useStore } from '@/lib/store';
import { FileText } from 'lucide-react';
import { useMemo } from 'react';

const generateColor = (str: string): string => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  const hue = hash % 360;
  return `hsl(${hue}, 70%, 50%)`;
};


export default function DashboardPage() {
    const { systemSettings, stockItems, movements } = useStore();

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
    const lowStockItems = useMemo(() => stockItems.filter(item => item.quantity < item.minimumQuantity).length, [stockItems]);
    const expiringSoonItems = useMemo(() => {
        const today = new Date();
        const thirtyDaysFromNow = new Date();
        thirtyDaysFromNow.setDate(today.getDate() + 30);

        return stockItems.filter(item => {
            if (!item.expirationDate) return false;
            const expiration = new Date(item.expirationDate);
            return expiration > today && expiration <= thirtyDaysFromNow;
        }).length;
    }, [stockItems]);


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
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Itens com Baixo Estoque</CardTitle>
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" className="h-4 w-4 text-muted-foreground">
                            <path d="M20 17a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2" />
                            <path d="M12 15V3" />
                            <path d="m6 9 6-6 6 6" />
                        </svg>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{lowStockItems}</div>
                        <p className="text-xs text-muted-foreground">Itens com quantidade abaixo do mínimo.</p>
                    </CardContent>
                </Card>
                 <Card>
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
                        <div className="text-2xl font-bold">{expiringSoonItems}</div>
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
                            <BarChart layout="vertical" data={inventoryByCategoryData} margin={{ top: 0, right: 20, bottom: 0, left: 80 }}>
                                <CartesianGrid horizontal={false} />
                                <YAxis 
                                    dataKey="category" 
                                    type="category" 
                                    tickLine={false} 
                                    axisLine={false}
                                    tick={{fontSize: 12}}
                                />
                                <XAxis dataKey="total" type="number" hide />
                                <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
                                <Bar dataKey="total" layout="vertical" radius={5}>
                                     {inventoryByCategoryData.map((entry) => (
                                        <Cell key={`cell-${entry.category}`} fill={chartConfigByCategory[entry.category]?.color} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ChartContainer>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}

    