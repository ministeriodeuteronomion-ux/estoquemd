'use client';

import { Bar, BarChart, CartesianGrid, XAxis, YAxis, Line, LineChart } from 'recharts';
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

const inventoryByCategoryData = [
  { category: 'Medicamentos', total: 2000 },
  { category: 'Curativos', total: 500 },
  { category: 'EPIs', total: 300 },
  { category: 'Descartáveis', total: 150 },
  { category: 'Soluções', total: 80 },
];

const chartConfigByCategory: ChartConfig = {
  total: {
    label: 'Total',
    color: 'hsl(var(--chart-1))',
  },
};

const movementsData = [
    { date: '25/07', entry: 150, exit: 30 },
    { date: '26/07', entry: 300, exit: 120 },
    { date: '27/07', entry: 200, exit: 50 },
    { date: '28/07', entry: 500, exit: 200 },
    { date: '29/07', entry: 80, exit: 90 },
    { date: '30/07', entry: 400, exit: 150 },
    { date: '31/07', entry: 250, exit: 180 },
];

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


export default function ReportsPage() {
    return (
        <div className="flex flex-1 flex-col gap-4">
             <div className="flex items-center">
                <h1 className="font-heading text-lg font-semibold md:text-2xl">
                    Relatórios de Estoque
                </h1>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total de Itens em Estoque</CardTitle>
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" className="h-4 w-4 text-muted-foreground">
                            <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
                        </svg>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">3.030</div>
                        <p className="text-xs text-muted-foreground">+2.5% em relação ao mês passado</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Valor Total do Estoque</CardTitle>
                         <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" className="h-4 w-4 text-muted-foreground">
                            <rect width="20" height="14" x="2" y="5" rx="2" />
                            <path d="M2 10h20" />
                        </svg>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">R$ 45.231,89</div>
                        <p className="text-xs text-muted-foreground">+12% em relação ao mês passado</p>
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
                        <div className="text-2xl font-bold">12</div>
                        <p className="text-xs text-muted-foreground">+5 em relação à semana passada</p>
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
                        <div className="text-2xl font-bold">23</div>
                        <p className="text-xs text-muted-foreground">Ação necessária para evitar perdas</p>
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
                                data={movementsData}
                                margin={{ top: 5, right: 20, left: -10, bottom: 0 }}
                            >
                                <CartesianGrid vertical={false} />
                                <XAxis
                                    dataKey="date"
                                    tickLine={false}
                                    axisLine={false}
                                    tickMargin={8}
                                />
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
                            <BarChart layout="vertical" data={inventoryByCategoryData} margin={{ top: 0, right: 20, bottom: 0, left: 20 }}>
                                <CartesianGrid horizontal={false} />
                                <YAxis 
                                    dataKey="category" 
                                    type="category" 
                                    width={80} 
                                    tickLine={false} 
                                    axisLine={false}
                                />
                                <XAxis dataKey="total" type="number" hide />
                                <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
                                <Bar dataKey="total" layout="vertical" radius={5} fill="var(--color-total)" />
                            </BarChart>
                        </ChartContainer>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
