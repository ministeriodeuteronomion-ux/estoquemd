
'use client';

import Link from 'next/link';
import {
  ArrowRightLeft,
  Bell,
  ChevronDown,
  FileText,
  LayoutGrid,
  Package2,
  Users,
  Archive,
  Settings,
  History,
  LifeBuoy,
  LogOut,
  PanelLeft,
} from 'lucide-react';
import {
  SidebarProvider,
  Sidebar,
  SidebarTrigger,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  SidebarInset,
} from '@/components/ui/sidebar';

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Logo } from '@/components/app/logo';
import { useStore } from '@/lib/store';

function NavMenu({ inSheet = false }: { inSheet?: boolean }) {
  const currentUser = useStore(state => state.users.find(u => u.email === 'lucio.cardoso@deuteronomion.com'));
  const isSuperAdmin = currentUser?.role === 'Super Admin';
  const isAdmin = isSuperAdmin || currentUser?.role === 'Admin';
  
  const menuItemClass = inSheet ? "mx-[-0.65rem] flex items-center gap-4 rounded-xl px-3 py-2 text-muted-foreground hover:text-foreground" : "";
  const iconClass = inSheet ? "h-5 w-5" : "h-4 w-4";

  return (
    <>
      <SidebarMenu>
        <SidebarMenuItem>
          <SidebarMenuButton asChild className={menuItemClass} tooltip="Painel de Estoque">
            <Link href="/dashboard">
              <LayoutGrid className={iconClass} />
              <span className="sr-only group-data-[collapsible=icon]:not:sr-only md:group-data-[collapsible=icon]:sr-only">Painel de Estoque</span>
            </Link>
          </SidebarMenuButton>
        </SidebarMenuItem>
         <SidebarMenuItem>
          <SidebarMenuButton asChild className={menuItemClass} tooltip="Movimentações">
            <Link href="/dashboard/movements">
              <ArrowRightLeft className={iconClass} />
              <span className="sr-only group-data-[collapsible=icon]:not:sr-only md:group-data-[collapsible=icon]:sr-only">Movimentações</span>
            </Link>
          </SidebarMenuButton>
        </SidebarMenuItem>
         <SidebarMenuItem>
          <SidebarMenuButton asChild className={menuItemClass} tooltip="Relatórios">
            <Link href="/dashboard/reports">
              <FileText className={iconClass} />
              <span className="sr-only group-data-[collapsible=icon]:not:sr-only md:group-data-[collapsible=icon]:sr-only">Relatórios</span>
            </Link>
          </SidebarMenuButton>
        </SidebarMenuItem>
         <SidebarMenuItem>
          <SidebarMenuButton asChild className={menuItemClass} tooltip="Gerenciamento">
            <Link href="/dashboard/management">
              <Archive className={iconClass} />
              <span className="sr-only group-data-[collapsible=icon]:not:sr-only md:group-data-[collapsible=icon]:sr-only">Gerenciamento</span>
            </Link>
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>

      {isAdmin && (
        <>
          <div className="mx-4 my-2 border-t group-data-[collapsible=icon]:hidden"></div>
          <span className="px-5 py-2 text-xs font-semibold text-muted-foreground group-data-[collapsible=icon]:hidden">
            ÁREA DO ADMINISTRADOR
          </span>
          <SidebarMenu>
            <SidebarMenuItem>
               <SidebarMenuButton asChild className={menuItemClass} tooltip="Usuários">
                 <Link href="/dashboard/admin/users">
                  <Users className={iconClass} />
                   <span className="sr-only group-data-[collapsible=icon]:not:sr-only md:group-data-[collapsible=icon]:sr-only">Usuários</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
             <SidebarMenuItem>
               <SidebarMenuButton asChild className={menuItemClass} tooltip="Trilha de Auditoria">
                 <Link href="/dashboard/admin/audit">
                  <History className={iconClass} />
                   <span className="sr-only group-data-[collapsible=icon]:not:sr-only md:group-data-[collapsible=icon]:sr-only">Trilha de Auditoria</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </>
      )}
    </>
  );
}


export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const currentUser = useStore(state => state.users.find(u => u.email === 'lucio.cardoso@deuteronomion.com'));
  const isAdmin = currentUser?.role === 'Admin' || currentUser?.role === 'Super Admin';

  return (
    <SidebarProvider>
      <Sidebar collapsible="icon">
        <SidebarContent>
           <SidebarHeader className="border-b">
            <Link href="/" className="flex items-center gap-2 font-semibold">
              <Logo className="h-6 w-6 text-primary" />
              <span className="font-heading text-lg group-data-[collapsible=icon]:hidden">Estoque-MD</span>
            </Link>
          </SidebarHeader>
          <NavMenu />
           <SidebarFooter className="mt-auto hidden md:flex">
             <Card className="group-data-[collapsible=icon]:hidden">
              <CardHeader className="p-2 pt-0 md:p-4">
                <CardTitle className="font-heading">Ajuda e Suporte</CardTitle>
                <CardDescription>
                  Precisa de ajuda? Entre em contato com nossa equipe de suporte.
                </CardDescription>
              </CardHeader>
              <CardContent className="p-2 pt-0 md:p-4 md:pt-0">
                <Button size="sm" className="w-full" asChild>
                  <a href="https://wa.me/5521987393550" target="_blank">Contatar Suporte</a>
                </Button>
              </CardContent>
            </Card>
          </SidebarFooter>
        </SidebarContent>
      </Sidebar>
      <SidebarInset>
         <header className="flex h-14 items-center gap-4 border-b bg-muted/40 px-4 lg:h-[60px] lg:px-6">
           <Sheet>
            <SheetTrigger asChild>
              <Button
                variant="outline"
                size="icon"
                className="shrink-0 md:hidden"
              >
                <PanelLeft className="h-5 w-5" />
                <span className="sr-only">Toggle navigation menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="flex flex-col">
              <nav className="grid gap-2 text-lg font-medium">
                <Link
                  href="#"
                  className="flex items-center gap-2 text-lg font-semibold"
                >
                  <Logo className="h-6 w-6 text-primary" />
                   <span className="font-heading text-lg">Estoque-MD</span>
                </Link>
                <NavMenu inSheet={true} />
              </nav>
              <div className="mt-auto">
                 <Card>
                    <CardHeader>
                        <CardTitle className="font-heading">Ajuda e Suporte</CardTitle>
                        <CardDescription>
                        Precisa de ajuda? Entre em contato com nossa equipe de suporte.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Button size="sm" className="w-full" asChild>
                          <a href="https://wa.me/5521987393550" target="_blank">Contatar Suporte</a>
                        </Button>
                    </CardContent>
                </Card>
              </div>
            </SheetContent>
          </Sheet>
          <SidebarTrigger className="hidden md:flex" />
          <div className="w-full flex-1">
            {/* Can add a global search here if needed */}
          </div>
           <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="flex items-center gap-3 focus-visible:ring-0">
                    <Avatar className="h-9 w-9">
                        <AvatarImage src={currentUser?.avatarUrl} alt={currentUser?.name} />
                        <AvatarFallback>{currentUser?.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div className="hidden text-left md:grid gap-0.5">
                        <span className="font-medium text-sm">{currentUser?.name}</span>
                        <span className="text-xs text-muted-foreground">{currentUser?.role}</span>
                    </div>
                    <ChevronDown className="hidden h-4 w-4 text-muted-foreground md:block" />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Minha Conta</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link href="/dashboard/settings" className="flex items-center gap-2">
                  <Settings className="h-4 w-4"/> Configurações
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <a href="https://wa.me/5521987393550" target="_blank" className="flex items-center gap-2">
                  <LifeBuoy className="h-4 w-4"/> Suporte
                </a>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link href="/login" className="flex items-center gap-2">
                  <LogOut className="h-4 w-4"/> Logout
                </Link>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </header>
        <main className="flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6">
          {children}
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
