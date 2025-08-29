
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
  Cog,
  MessageSquare,
  Mail,
  Bot,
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
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubContent,
} from '@/components/ui/sidebar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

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
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuPortal,
} from '@/components/ui/dropdown-menu';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Logo } from '@/components/app/logo';
import { useStore } from '@/lib/store';
import Image from 'next/image';
import MovementDialog from '@/components/app/movement-dialog';
import AiChatDialog from '@/components/app/ai-chat-dialog';
import { useRouter, usePathname } from 'next/navigation';
import React, { useEffect, useState } from 'react';


function NavMenu({ inSheet = false }: { inSheet?: boolean }) {
  const currentUser = useStore(state => state.users.find(u => u.email === 'lucio.cardoso@deuteronomion.com'));
  const { menuNames } = useStore(state => state.systemSettings);
  const isSuperAdmin = currentUser?.role === 'Super Admin';
  const isAdmin = isSuperAdmin || currentUser?.role === 'Admin';
  const pathname = usePathname();
  
  const menuItemClass = inSheet ? "mx-[-0.65rem] flex items-center gap-4 rounded-xl px-3 py-2 text-muted-foreground hover:text-foreground" : "";
  const iconClass = inSheet ? "h-5 w-5" : "h-4 w-4";

  return (
    <>
      <SidebarMenu>
        <SidebarMenuItem>
          <SidebarMenuButton asChild className={menuItemClass} tooltip={menuNames.stockDashboard}>
            <Link href="/dashboard">
              <LayoutGrid className={iconClass} />
              <span>{menuNames.stockDashboard}</span>
            </Link>
          </SidebarMenuButton>
        </SidebarMenuItem>
         <SidebarMenuItem>
          <SidebarMenuButton asChild className={menuItemClass} tooltip={menuNames.movements}>
            <Link href="/dashboard/movements">
              <ArrowRightLeft className={iconClass} />
              <span>{menuNames.movements}</span>
            </Link>
          </SidebarMenuButton>
        </SidebarMenuItem>
         <SidebarMenuItem>
          <SidebarMenuButton asChild className={menuItemClass} tooltip={menuNames.dashboard}>
            <Link href="/dashboard/dashboard">
              <FileText className={iconClass} />
              <span>{menuNames.dashboard}</span>
            </Link>
          </SidebarMenuButton>
        </SidebarMenuItem>
         
      </SidebarMenu>

      {isAdmin && (
        <>
          <div className="mx-4 my-2 border-t group-data-[collapsible=icon]:hidden"></div>
          <span className="px-5 py-2 text-xs font-semibold text-muted-foreground group-data-[collapsible=icon]:hidden">
            {menuNames.adminArea}
          </span>
          <SidebarMenu>
             <SidebarMenuItem>
              <SidebarMenuSub>
                <SidebarMenuSubButton tooltip="Gerenciamento" isActive={pathname.startsWith('/dashboard/management')}>
                  <span className="flex items-center gap-2">
                    <Archive className={iconClass} />
                    <span className="group-data-[collapsible=icon]:hidden">
                      {menuNames.management}
                    </span>
                  </span>
                </SidebarMenuSubButton>
                 <SidebarMenuSubContent>
                    <SidebarMenuItem>
                        <SidebarMenuButton asChild isActive={pathname === '/dashboard/management/categories'}>
                            <Link href="/dashboard/management/categories">Categorias</Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                    <SidebarMenuItem>
                        <SidebarMenuButton asChild isActive={pathname === '/dashboard/management/locations'}>
                            <Link href="/dashboard/management/locations">Locais</Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                    <SidebarMenuItem>
                        <SidebarMenuButton asChild isActive={pathname === '/dashboard/management/units'}>
                            <Link href="/dashboard/management/units">Unidades de Medida</Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                 </SidebarMenuSubContent>
              </SidebarMenuSub>
            </SidebarMenuItem>
            <SidebarMenuItem>
               <SidebarMenuButton asChild className={menuItemClass} tooltip={menuNames.users}>
                 <Link href="/dashboard/admin/users">
                  <Users className={iconClass} />
                   <span>{menuNames.users}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
             <SidebarMenuItem>
               <SidebarMenuButton asChild className={menuItemClass} tooltip={menuNames.auditLog}>
                 <Link href="/dashboard/admin/audit">
                  <History className={iconClass} />
                   <span>{menuNames.auditLog}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
             {isSuperAdmin && (
                 <SidebarMenuItem>
                    <SidebarMenuButton asChild className={menuItemClass} tooltip={menuNames.systemSettings}>
                        <Link href="/dashboard/admin/system-settings">
                        <Cog className={iconClass} />
                        <span>{menuNames.systemSettings}</span>
                        </Link>
                    </SidebarMenuButton>
                 </SidebarMenuItem>
             )}
          </SidebarMenu>
        </>
      )}
    </>
  );
}

function SupportMenu({isMobile = false} : {isMobile?: boolean}) {
    const { systemSettings } = useStore();
    
    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                {isMobile ? (
                    <Button variant="outline" className="w-full">Contatar Suporte</Button>
                ) : (
                    <SidebarMenuButton tooltip="Ajuda e Suporte">
                        <LifeBuoy className="h-4 w-4"/>
                        <span className="sr-only sm:not-sr-only">Ajuda e Suporte</span>
                    </SidebarMenuButton>
                )}
            </DropdownMenuTrigger>
            <DropdownMenuContent side={isMobile ? "top" : "right"}>
                <DropdownMenuLabel>Canais de Suporte</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                    <a href={`https://wa.me/${systemSettings.supportWhatsapp}`} target="_blank" className="flex items-center gap-2 cursor-pointer">
                        <MessageSquare className="h-4 w-4"/> WhatsApp
                    </a>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                    <a href={`mailto:${systemSettings.supportEmail}`} className="flex items-center gap-2 cursor-pointer">
                        <Mail className="h-4 w-4"/> Email
                    </a>
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}


export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [isAiChatOpen, setAiChatOpen] = useState(false);
  const { 
    users, 
    systemSettings, 
    fetchStockItems, 
    fetchMovements, 
    fetchManagementItems, 
    fetchUsers, 
    fetchUserActivityLog,
    fetchSystemSettings 
  } = useStore();
  const currentUser = users.find(u => u.email === 'lucio.cardoso@deuteronomion.com');

  useEffect(() => {
    fetchStockItems();
    fetchMovements();
    fetchManagementItems();
    fetchUsers();
    fetchUserActivityLog();
    fetchSystemSettings();
  }, [fetchStockItems, fetchMovements, fetchManagementItems, fetchUsers, fetchUserActivityLog, fetchSystemSettings]);

  const LogoTrigger = ({className} : {className?: string}) => (
     <div className={className}>
        {systemSettings.logoUrl ? (
        <Image src={systemSettings.logoUrl} alt="Logo" width={28} height={28} className="h-7 w-7" />
        ) : (
        <Logo className="h-7 w-7 text-primary" />
        )}
        <span className="sr-only">Toggle navigation menu</span>
    </div>
  )

  return (
    <SidebarProvider>
      <Sidebar collapsible="icon">
        <SidebarContent className="flex flex-col">
           <SidebarHeader className="border-b">
            <Link href="/" className="flex items-center gap-2 font-semibold">
              <span className="font-heading text-lg group-data-[collapsible=icon]:hidden">Estoque -MD-</span>
            </Link>
          </SidebarHeader>
          <div className="flex-1 overflow-y-auto">
            <NavMenu />
          </div>
           <SidebarFooter className="mt-auto">
            <SidebarMenu>
                <SidebarMenuItem>
                    <SupportMenu />
                </SidebarMenuItem>
                <SidebarMenuItem>
                    <SidebarMenuButton asChild tooltip="Logout">
                        <Link href="/login">
                            <LogOut className="h-4 w-4"/>
                            <span className="sr-only sm:not-sr-only">Logout</span>
                        </Link>
                    </SidebarMenuButton>
                </SidebarMenuItem>
            </SidebarMenu>
          </SidebarFooter>
        </SidebarContent>
      </Sidebar>
      <SidebarInset>
         <div className="relative flex flex-col min-h-screen">
            <header className="flex h-14 items-center gap-4 border-b bg-muted/40 px-4 lg:h-[60px] lg:px-6">
                <div className="w-full flex-1">
                    {/* Can add a global search here if needed */}
                </div>
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="flex items-center gap-3 focus-visible:ring-0">
                            <Avatar className="h-9 w-9">
                                {currentUser?.avatarUrl && <AvatarImage src={currentUser.avatarUrl} alt={currentUser.name} />}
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
                    <DropdownMenuItem
                        onSelect={() => router.push('/dashboard/settings')}
                        className="flex items-center gap-2 cursor-pointer"
                    >
                        <Settings className="h-4 w-4"/> Configurações
                    </DropdownMenuItem>
                    
                     <DropdownMenuSub>
                        <DropdownMenuSubTrigger className="flex items-center gap-2 cursor-pointer">
                            <LifeBuoy className="h-4 w-4"/>
                            <span>Suporte</span>
                        </DropdownMenuSubTrigger>
                        <DropdownMenuPortal>
                            <DropdownMenuSubContent>
                                <DropdownMenuItem asChild>
                                    <a href={`https://wa.me/${systemSettings.supportWhatsapp}`} target="_blank" className="flex items-center gap-2 cursor-pointer">
                                        <MessageSquare className="h-4 w-4"/> WhatsApp
                                    </a>
                                </DropdownMenuItem>
                                <DropdownMenuItem asChild>
                                    <a href={`mailto:${systemSettings.supportEmail}`} className="flex items-center gap-2 cursor-pointer">
                                        <Mail className="h-4 w-4"/> Email
                                    </a>
                                </DropdownMenuItem>
                            </DropdownMenuSubContent>
                        </DropdownMenuPortal>
                    </DropdownMenuSub>

                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild>
                        <Link href="/login" className="flex items-center gap-2 cursor-pointer">
                        <LogOut className="h-4 w-4"/> Logout
                        </Link>
                    </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </header>
            
            <SidebarTrigger asChild className="absolute -left-3 top-2 hidden md:flex h-12 w-12 rounded-full items-center justify-center">
                <Button variant="outline" size="icon">
                    <LogoTrigger />
                </Button>
            </SidebarTrigger>
             <Sheet>
                <SheetTrigger asChild>
                    <Button variant="outline" size="icon" className="absolute left-4 top-2 shrink-0 md:hidden h-10 w-10 rounded-full">
                        <LogoTrigger />
                    </Button>
                </SheetTrigger>
                <SheetContent side="left" className="flex flex-col">
                <nav className="grid gap-2 text-lg font-medium">
                    <Link
                    href="#"
                    className="flex items-center gap-2 text-lg font-semibold"
                    >
                    {systemSettings.logoUrl ? (
                        <Image src={systemSettings.logoUrl} alt="Logo" width={24} height={24} className="h-6 w-6" />
                    ) : (
                        <Logo className="h-6 w-6 text-primary" />
                    )}
                    <span className="font-heading text-lg">Estoque -MD-</span>
                    </Link>
                    <NavMenu inSheet={true} />
                    <div className="border-t pt-2">
                        <SidebarMenu>
                           <SidebarMenuItem>
                                <SidebarMenuButton asChild className="mx-[-0.65rem] flex items-center gap-4 rounded-xl px-3 py-2 text-muted-foreground hover:text-foreground">
                                    <Link href="/login">
                                        <LogOut className="h-5 w-5"/>
                                        Logout
                                    </Link>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                        </SidebarMenu>
                    </div>
                </nav>
                <div className="mt-auto">
                    <Card>
                        <CardHeader>
                            <CardTitle>Ajuda & Suporte</CardTitle>
                        </CardHeader>
                        <CardContent>
                           <SupportMenu isMobile={true} />
                        </CardContent>
                    </Card>
                </div>
                </SheetContent>
            </Sheet>

            <main className="flex-1 flex flex-col gap-4 p-4 lg:gap-6 lg:p-6 lg:pl-12 overflow-x-hidden">
                {children}
            </main>

            <footer className="py-4 text-center text-xs text-muted-foreground">
                © 2025 Ministério Deuteronómion - Todos os direitos reservados
            </footer>

         </div>
        
        <MovementDialog />

        <Popover open={isAiChatOpen} onOpenChange={setAiChatOpen}>
            <PopoverTrigger asChild>
                 <Button
                    size="icon"
                    className="fixed bottom-6 right-6 h-12 w-12 rounded-full shadow-lg z-50"
                    aria-haspopup="dialog"
                >
                    <Bot className="h-6 w-6" />
                    <span className="sr-only">Abrir Chat de IA</span>
                </Button>
            </PopoverTrigger>
            <PopoverContent 
                side="top" 
                align="end" 
                className="w-80 sm:w-96 p-0 mb-2"
                onOpenAutoFocus={(e) => e.preventDefault()}
            >
                <AiChatDialog />
            </PopoverContent>
        </Popover>

      </SidebarInset>
    </SidebarProvider>
  );
}
