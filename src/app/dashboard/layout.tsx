
'use client';

import Link from 'next/link';
import {
  ArrowRightLeft,
  ChevronDown,
  FileText,
  LayoutGrid,
  Users,
  Archive,
  Settings,
  History,
  LifeBuoy,
  LogOut,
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
} from '@/components/ui/sidebar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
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
import { useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react';
import { isFirebaseInitialized, auth } from '@/lib/firebase';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import useIdleTimeout from '@/hooks/use-idle-timeout';
import { useToast } from '@/hooks/use-toast';
import VersionInfo from '@/components/app/version-info';

function NavMenu({ inSheet = false }: { inSheet?: boolean }) {
  const { currentUser, systemSettings } = useStore();
  const isSuperAdmin = currentUser?.role === 'Super Admin';
  const isAdmin = isSuperAdmin || currentUser?.role === 'Admin';
  
  const menuItemClass = inSheet ? "mx-[-0.65rem] flex items-center gap-4 rounded-xl px-3 py-2 text-muted-foreground hover:text-foreground" : "";
  const iconClass = inSheet ? "h-5 w-5" : "h-4 w-4";

  return (
    <>
      <SidebarMenu>
        <SidebarMenuItem>
          <SidebarMenuButton asChild className={menuItemClass} tooltip={systemSettings.menuNames.stockDashboard}>
            <Link href="/dashboard">
              <LayoutGrid className={iconClass} />
              <span>{systemSettings.menuNames.stockDashboard}</span>
            </Link>
          </SidebarMenuButton>
        </SidebarMenuItem>
         <SidebarMenuItem>
          <SidebarMenuButton asChild className={menuItemClass} tooltip={systemSettings.menuNames.movements}>
            <Link href="/dashboard/movements">
              <ArrowRightLeft className={iconClass} />
              <span>{systemSettings.menuNames.movements}</span>
            </Link>
          </SidebarMenuButton>
        </SidebarMenuItem>
         <SidebarMenuItem>
          <SidebarMenuButton asChild className={menuItemClass} tooltip={systemSettings.menuNames.dashboard}>
            <Link href="/dashboard/dashboard">
              <FileText className={iconClass} />
              <span>{systemSettings.menuNames.dashboard}</span>
            </Link>
          </SidebarMenuButton>
        </SidebarMenuItem>
        {isAdmin && (
        <>
            <SidebarMenuItem>
                <SidebarMenuButton asChild className={menuItemClass} tooltip={systemSettings.menuNames.management}>
                    <Link href="/dashboard/management">
                    <Archive className={iconClass} />
                    <span>{systemSettings.menuNames.management}</span>
                    </Link>
                </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
               <SidebarMenuButton asChild className={menuItemClass} tooltip={systemSettings.menuNames.users}>
                 <Link href="/dashboard/admin/users">
                  <Users className={iconClass} />
                   <span>{systemSettings.menuNames.users}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
             <SidebarMenuItem>
               <SidebarMenuButton asChild className={menuItemClass} tooltip={systemSettings.menuNames.auditLog}>
                 <Link href="/dashboard/admin/audit">
                  <History className={iconClass} />
                   <span>{systemSettings.menuNames.auditLog}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
             {isSuperAdmin && (
                 <SidebarMenuItem>
                    <SidebarMenuButton asChild className={menuItemClass} tooltip={systemSettings.menuNames.systemSettings}>
                        <Link href="/dashboard/admin/system-settings">
                        <Cog className={iconClass} />
                        <span>{systemSettings.menuNames.systemSettings}</span>
                        </Link>
                    </SidebarMenuButton>
                 </SidebarMenuItem>
             )}
        </>
      )}
      </SidebarMenu>
    </>
  );
}

function SupportMenu({isMobile = false} : {isMobile?: boolean}) {
    const { systemSettings } = useStore();
    
    if (isMobile) {
        return (
            <div className="mt-auto flex flex-col gap-2">
                 <span className="mx-[-0.65rem] px-3 py-2 text-sm font-semibold text-muted-foreground">Suporte</span>
                 <a href={`https://wa.me/${systemSettings.supportWhatsapp}`} target="_blank" className="mx-[-0.65rem] flex items-center gap-4 rounded-xl px-3 py-2 text-muted-foreground hover:text-foreground">
                    <MessageSquare className="h-5 w-5"/> WhatsApp
                </a>
                 <a href={`mailto:${systemSettings.supportEmail}`} className="mx-[-0.65rem] flex items-center gap-4 rounded-xl px-3 py-2 text-muted-foreground hover:text-foreground">
                    <Mail className="h-5 w-5"/> E-mail
                </a>
            </div>
        );
    }
    
    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <SidebarMenuButton tooltip="Ajuda e Suporte">
                    <LifeBuoy className="h-4 w-4"/>
                    <span className="sr-only sm:not-sr-only">Ajuda e Suporte</span>
                </SidebarMenuButton>
            </DropdownMenuTrigger>
            <DropdownMenuContent side="right">
                <DropdownMenuLabel>Canais de Suporte</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                    <a href={`https://wa.me/${systemSettings.supportWhatsapp}`} target="_blank" className="flex items-center gap-2 cursor-pointer">
                        <MessageSquare className="h-4 w-4"/> WhatsApp
                    </a>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                    <a href={`mailto:${systemSettings.supportEmail}`} className="flex items-center gap-2 cursor-pointer">
                        <Mail className="h-4 w-4"/> E-mail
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
  const { toast } = useToast();
  const [isAiChatOpen, setAiChatOpen] = useState(false);
  const { 
    systemSettings, 
    fetchInitialData,
    currentUser,
    setCurrentUser,
  } = useStore();

  const handleLogout = () => {
    signOut(auth);
    router.push('/login');
    toast({
        title: 'Sessão Encerrada',
        description: 'Sua sessão foi encerrada por inatividade.',
    });
  };

  useIdleTimeout(handleLogout, 1800000); // 30 minutos

  useEffect(() => {
    if (!isFirebaseInitialized) return;

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setCurrentUser(user.uid);
        fetchInitialData();
      } else {
        setCurrentUser(null);
        router.push('/login');
      }
    });

    return () => unsubscribe();
  }, [router, setCurrentUser, fetchInitialData]);

  const LogoTrigger = ({className} : {className?: string}) => (
     <div className={className}>
        {systemSettings.logoUrl ? (
        <Image src={systemSettings.logoUrl} alt="Logo" width={40} height={40} className="h-10 w-10" />
        ) : (
        <Logo className="h-10 w-10 text-primary" />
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
            <header className="flex h-14 items-center gap-4 bg-transparent px-4 lg:h-[60px] lg:px-6">
                <div className="w-full flex-1">
                </div>
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="focus-visible:ring-0 h-auto p-0">
                           <div className="bg-[#471a1e] rounded-lg px-3 py-2 flex items-center gap-3">
                                <Avatar className="h-9 w-9">
                                    {currentUser?.avatarUrl && <AvatarImage src={currentUser.avatarUrl} alt={currentUser.name} />}
                                    <AvatarFallback>{currentUser?.name.charAt(0) || 'U'}</AvatarFallback>
                                </Avatar>
                                <div className="hidden text-left md:grid gap-0.5">
                                    <span className="font-medium text-sm text-white">{currentUser?.name || 'Carregando...'}</span>
                                    <span className="text-xs text-muted-foreground">{currentUser?.role}</span>
                                </div>
                                <ChevronDown className="hidden h-4 w-4 text-muted-foreground md:block" />
                           </div>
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
                                        <Mail className="h-4 w-4"/> E-mail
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
            
            <SidebarTrigger asChild className="absolute -left-6 top-2 hidden md:flex h-12 w-12 rounded-full items-center justify-center z-20">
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
                    <div className="border-t pt-2 mt-auto">
                        <SidebarMenu>
                            <SidebarMenuItem>
                               <SupportMenu isMobile={true}/>
                            </SidebarMenuItem>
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
                </SheetContent>
            </Sheet>

            <main className="flex-1 flex flex-col gap-4 p-4 lg:gap-6 lg:p-6 lg:pl-12 overflow-x-hidden">
                {children}
            </main>

            <footer className="py-4 text-center text-xs text-white">
                <p>© 2025 Ministério Deuteronômion - Todos os direitos reservados</p>
                <VersionInfo />
            </footer>

         </div>
        
        <MovementDialog />

        <Popover open={isAiChatOpen} onOpenChange={setAiChatOpen}>
            <TooltipProvider>
                <Tooltip>
                    <TooltipTrigger asChild>
                        <PopoverTrigger asChild>
                             <Button
                                size="icon"
                                className="fixed bottom-6 right-6 h-14 w-14 rounded-full shadow-lg z-50 bg-primary hover:bg-primary/90"
                                aria-haspopup="dialog"
                            >
                                <Bot className="h-8 w-8 text-primary-foreground" />
                                <span className="sr-only">Abrir Chat de IA</span>
                            </Button>
                        </PopoverTrigger>
                    </TooltipTrigger>
                    <TooltipContent side="left">
                        <p>MD Mathétes</p>
                    </TooltipContent>
                </Tooltip>
            </TooltipProvider>
            <PopoverContent 
                side="top" 
                align="end" 
                className="w-80 sm:w-96 p-0 mb-2 border-none"
                onOpenAutoFocus={(e) => e.preventDefault()}
            >
                <AiChatDialog />
            </PopoverContent>
        </Popover>

      </SidebarInset>
    </SidebarProvider>
  );
}
