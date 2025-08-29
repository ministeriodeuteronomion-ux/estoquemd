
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
  Bot,
  MessageSquare,
  Mail,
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
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import AiChat from '@/components/app/ai-chat';
import MovementDialog from '@/components/app/movement-dialog';


function NavMenu({ inSheet = false }: { inSheet?: boolean }) {
  const currentUser = useStore(state => state.users.find(u => u.email === 'lucio.cardoso@deuteronomion.com'));
  const { menuNames } = useStore(state => state.systemSettings);
  const isSuperAdmin = currentUser?.role === 'Super Admin';
  const isAdmin = isSuperAdmin || currentUser?.role === 'Admin';
  
  const menuItemClass = inSheet ? "mx-[-0.65rem] flex items-center gap-4 rounded-xl px-3 py-2 text-muted-foreground hover:text-foreground" : "";
  const iconClass = inSheet ? "h-5 w-5" : "h-4 w-4";

  return (
    <>
      <SidebarMenu>
        <SidebarMenuItem>
          <SidebarMenuButton asChild className={menuItemClass} tooltip={menuNames.stockDashboard}>
            <Link href="/dashboard">
              <LayoutGrid className={iconClass} />
              <span className="sr-only sm:not-sr-only">{menuNames.stockDashboard}</span>
            </Link>
          </SidebarMenuButton>
        </SidebarMenuItem>
         <SidebarMenuItem>
          <SidebarMenuButton asChild className={menuItemClass} tooltip={menuNames.movements}>
            <Link href="/dashboard/movements">
              <ArrowRightLeft className={iconClass} />
              <span className="sr-only sm:not-sr-only">{menuNames.movements}</span>
            </Link>
          </SidebarMenuButton>
        </SidebarMenuItem>
         <SidebarMenuItem>
          <SidebarMenuButton asChild className={menuItemClass} tooltip={menuNames.reports}>
            <Link href="/dashboard/reports">
              <FileText className={iconClass} />
              <span className="sr-only sm:not-sr-only">{menuNames.reports}</span>
            </Link>
          </SidebarMenuButton>
        </SidebarMenuItem>
         <SidebarMenuItem>
          <SidebarMenuButton asChild className={menuItemClass} tooltip={menuNames.management}>
            <Link href="/dashboard/management">
              <Archive className={iconClass} />
              <span className="sr-only sm:not-sr-only">{menuNames.management}</span>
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
               <SidebarMenuButton asChild className={menuItemClass} tooltip={menuNames.users}>
                 <Link href="/dashboard/admin/users">
                  <Users className={iconClass} />
                   <span className="sr-only sm:not-sr-only">{menuNames.users}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
             <SidebarMenuItem>
               <SidebarMenuButton asChild className={menuItemClass} tooltip={menuNames.auditLog}>
                 <Link href="/dashboard/admin/audit">
                  <History className={iconClass} />
                   <span className="sr-only sm:not-sr-only">{menuNames.auditLog}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
             {isSuperAdmin && (
                 <SidebarMenuItem>
                    <SidebarMenuButton asChild className={menuItemClass} tooltip={menuNames.systemSettings}>
                        <Link href="/dashboard/admin/system-settings">
                        <Cog className={iconClass} />
                        <span className="sr-only sm:not-sr-only">{menuNames.systemSettings}</span>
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

function SupportCard({isMobile = false} : {isMobile?: boolean}) {
    const { systemSettings } = useStore();
    
    return (
        <Card className={isMobile ? "" : "group-data-[collapsible=icon]:hidden mt-2"}>
            <CardHeader className="p-2 pt-0 md:p-4">
                <CardTitle className="font-heading">Ajuda e Suporte</CardTitle>
                <CardDescription>
                Precisa de ajuda? Entre em contato com nossa equipe de suporte.
                </CardDescription>
            </CardHeader>
            <CardContent className="p-2 pt-0 md:p-4 md:pt-0">
                 <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button size="sm" className="w-full">
                           Contatar Suporte
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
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
            </CardContent>
        </Card>
    );
}


export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { clearChatHistory, users, systemSettings } = useStore(state => ({
    clearChatHistory: state.clearChatHistory,
    users: state.users,
    systemSettings: state.systemSettings,
  }));
  const currentUser = users.find(u => u.email === 'lucio.cardoso@deuteronomion.com');

  const handleLogout = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    clearChatHistory();
    window.location.href = e.currentTarget.href;
  };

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
                    <SidebarMenuButton asChild tooltip="Logout">
                        <Link href="/login" onClick={handleLogout}>
                            <LogOut className="h-4 w-4"/>
                            <span className="sr-only sm:not-sr-only">Logout</span>
                        </Link>
                    </SidebarMenuButton>
                </SidebarMenuItem>
            </SidebarMenu>
            <SupportCard />
          </SidebarFooter>
        </SidebarContent>
      </Sidebar>
      <SidebarInset>
         <div className="relative">
            <header className="flex h-14 items-center gap-4 border-b bg-muted/40 px-4 lg:h-[60px] lg:px-6">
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
                        <Link href="/dashboard/settings" className="flex items-center gap-2 cursor-pointer">
                        <Settings className="h-4 w-4"/> Configurações
                        </Link>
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
                        <Link href="/login" onClick={handleLogout} className="flex items-center gap-2 cursor-pointer">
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
                                    <Link href="/login" onClick={handleLogout}>
                                        <LogOut className="h-5 w-5"/>
                                        Logout
                                    </Link>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                        </SidebarMenu>
                    </div>
                </nav>
                <div className="mt-auto">
                    <SupportCard isMobile={true} />
                </div>
                </SheetContent>
            </Sheet>

         </div>
        <main className="flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6 lg:pl-12">
          {children}
        </main>
        <MovementDialog />
         <Popover>
            <PopoverTrigger asChild>
                <Button className="fixed bottom-4 right-4 h-14 w-14 rounded-full shadow-lg" size="icon">
                    <Bot className="h-7 w-7" />
                    <span className="sr-only">Abrir Chat IA</span>
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-96 mr-4" align="end">
                <AiChat />
            </PopoverContent>
        </Popover>
      </SidebarInset>
    </SidebarProvider>
  );
}
