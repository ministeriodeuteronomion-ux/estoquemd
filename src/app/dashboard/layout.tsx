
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
} from 'lucide-react';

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

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const currentUser = useStore(state => state.users.find(u => u.email === 'lucio.cardoso@deuteronomion.com'));
  const isAdmin = currentUser?.role === 'Admin' || currentUser?.role === 'Super Admin';


  return (
    <div className="grid min-h-screen w-full md:grid-cols-[220px_1fr] lg:grid-cols-[280px_1fr]">
      <div className="hidden border-r md:block">
        <div className="flex h-full max-h-screen flex-col gap-2">
          <div className="flex h-14 items-center border-b px-4 lg:h-[60px] lg:px-6">
            <Link href="/" className="flex items-center gap-2 font-semibold">
              <Logo className="h-6 w-6 text-primary" />
              <span className="font-heading text-lg">Estoque-MD</span>
            </Link>
          </div>
          <div className="flex-1">
            <nav className="grid items-start px-2 text-sm font-medium lg:px-4">
              <Link
                href="/dashboard"
                className="flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary"
              >
                <LayoutGrid className="h-4 w-4" />
                Painel de Estoque
              </Link>
              <Link
                href="/dashboard/movements"
                className="flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary"
              >
                <ArrowRightLeft className="h-4 w-4" />
                Movimentações
              </Link>
              <Link
                href="/dashboard/reports"
                className="flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary"
              >
                <FileText className="h-4 w-4" />
                Relatórios
              </Link>
              <Link
                href="/dashboard/management"
                className="flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary"
              >
                <Archive className="h-4 w-4" />
                Gerenciamento
              </Link>
              {isAdmin && (
                 <div className="mx-2 my-4 border-t"></div>
              )}
              {isAdmin && (
                <>
                  <span className="px-3 py-2 text-xs font-semibold text-muted-foreground">ÁREA DO ADMINISTRADOR</span>
                  <Link
                    href="/dashboard/admin/users"
                    className="flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary"
                  >
                    <Users className="h-4 w-4" />
                    Usuários
                  </Link>
                   <Link
                    href="/dashboard/admin/audit"
                    className="flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary"
                  >
                    <History className="h-4 w-4" />
                    Trilha de Auditoria
                  </Link>
                </>
              )}
            </nav>
          </div>
          <div className="mt-auto p-4">
            <Card>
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
          </div>
        </div>
      </div>
      <div className="flex flex-col">
        <header className="flex h-14 items-center gap-4 border-b bg-muted/40 px-4 lg:h-[60px] lg:px-6">
          <Sheet>
            <SheetTrigger asChild>
              <Button
                variant="outline"
                size="icon"
                className="shrink-0 md:hidden"
              >
                <Package2 className="h-5 w-5" />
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
                <Link
                  href="/dashboard"
                  className="mx-[-0.65rem] flex items-center gap-4 rounded-xl px-3 py-2 text-muted-foreground hover:text-foreground"
                >
                  <LayoutGrid className="h-5 w-5" />
                  Painel de Estoque
                </Link>
                <Link
                  href="/dashboard/movements"
                  className="mx-[-0.65rem] flex items-center gap-4 rounded-xl px-3 py-2 text-muted-foreground hover:text-foreground"
                >
                  <ArrowRightLeft className="h-5 w-5" />
                  Movimentações
                </Link>
                 <Link
                  href="/dashboard/reports"
                  className="mx-[-0.65rem] flex items-center gap-4 rounded-xl px-3 py-2 text-muted-foreground hover:text-foreground"
                >
                  <FileText className="h-5 w-5" />
                  Relatórios
                </Link>
                <Link
                  href="/dashboard/management"
                  className="mx-[-0.65rem] flex items-center gap-4 rounded-xl px-3 py-2 text-muted-foreground hover:text-foreground"
                >
                  <Archive className="h-5 w-5" />
                  Gerenciamento
                </Link>
                {isAdmin && (
                  <div className="my-2 border-t"></div>
                )}
                {isAdmin && (
                  <>
                    <span className="px-3 text-sm font-semibold text-muted-foreground">ÁREA DO ADMINISTRADOR</span>
                    <Link
                      href="/dashboard/admin/users"
                      className="mx-[-0.65rem] flex items-center gap-4 rounded-xl px-3 py-2 text-muted-foreground hover:text-foreground"
                    >
                      <Users className="h-5 w-5" />
                      Usuários
                    </Link>
                     <Link
                      href="/dashboard/admin/audit"
                      className="mx-[-0.65rem] flex items-center gap-4 rounded-xl px-3 py-2 text-muted-foreground hover:text-foreground"
                    >
                      <History className="h-5 w-5" />
                      Trilha de Auditoria
                    </Link>
                  </>
                )}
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
      </div>
    </div>
  );
}
