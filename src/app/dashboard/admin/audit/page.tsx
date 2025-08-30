
'use client';

import * as React from 'react';
import { useStore } from '@/lib/store';
import { format } from 'date-fns';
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
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { User, Shield, Package, Edit, Trash2, UserPlus, UserCheck, UserX, History, Undo2, Share2, FileDown, FileText } from 'lucide-react';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { useToast } from '@/hooks/use-toast';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';


const actionIcons: { [key: string]: React.ReactNode } = {
  'Cadastro de Usuário': <UserPlus className="h-4 w-4" />,
  'Atualização de Usuário': <Edit className="h-4 w-4" />,
  'Exclusão de Usuário': <Trash2 className="h-4 w-4 text-destructive" />,
  'Aprovação de Usuário': <UserCheck className="h-4 w-4 text-green-500" />,
  'Rejeição de Usuário': <UserX className="h-4 w-4 text-destructive" />,
  'Ação Desfeita': <Undo2 className="h-4 w-4 text-muted-foreground" />,
};

const getActionIcon = (action: string) => {
  return actionIcons[action] || <Package className="h-4 w-4" />;
}

export default function AuditLogPage() {
  const { userActivityLog, users, undoUserStatusChange, systemSettings } = useStore();
  const { toast } = useToast();

  const getUserById = (id: string) => users.find(u => u.id === id);
  const loggedInUser = useStore.getState().users.find(u => u.email === 'lucio.cardoso@deuteronomion.com');

  const handleUndo = (logId: string) => {
    if (!loggedInUser) return;
    const success = undoUserStatusChange(logId, loggedInUser);
    if(success) {
        toast({
            title: 'Ação Desfeita',
            description: 'O status do usuário foi revertido.',
        });
    } else {
        toast({
            variant: 'destructive',
            title: 'Falha ao Desfazer',
            description: 'Não foi possível reverter esta ação. O estado do usuário pode ter sido alterado novamente.',
        });
    }
  }

  const handleExportCsv = () => {
    if (userActivityLog.length === 0) {
      toast({ variant: 'destructive', title: 'Nenhum dado para exportar.' });
      return;
    }
    const headers = ['Data', 'Ação', 'Administrador', 'E-mail Admin', 'Usuário Alvo', 'E-mail Alvo', 'Detalhes'];
    const csvRows = [
      headers.join(','),
      ...userActivityLog.map(log => {
        const performingUser = getUserById(log.performingUserId);
        const targetUser = log.targetUserId ? getUserById(log.targetUserId) : null;
        return [
          `"${format(new Date(log.timestamp.toDate()), 'dd/MM/yyyy HH:mm:ss')}"`,
          `"${log.action}"`,
          `"${log.performingUserName}"`,
          `"${performingUser?.email || ''}"`,
          `"${log.targetUserName || ''}"`,
          `"${targetUser?.email || ''}"`,
          `"${(log.details || '').replace(/"/g, '""')}"`,
        ].join(',');
      })
    ];

    const csvString = csvRows.join('\n');
    const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'MD - Trilha de Auditoria.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExportPdf = () => {
    if (userActivityLog.length === 0) {
      toast({ variant: 'destructive', title: 'Nenhum dado para exportar.' });
      return;
    }
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const generationDate = `Gerado em: ${format(new Date(), 'dd/MM/yyyy HH:mm:ss')}`;

     if (systemSettings.logoUrl) {
      try { doc.addImage(systemSettings.logoUrl, 'PNG', 15, 10, 20, 20); } catch (e) { console.error(e); }
    }
    
    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.text('Relatório de Trilha de Auditoria', pageWidth / 2, 22, { align: 'center' });

    autoTable(doc, {
      startY: 40,
      head: [['Data', 'Ação', 'Administrador', 'Usuário Alvo', 'Detalhes']],
      body: userActivityLog.map(log => [
        format(new Date(log.timestamp.toDate()), 'dd/MM/yyyy HH:mm:ss'),
        log.action,
        log.performingUserName,
        log.targetUserName || 'Sistema',
        log.details || '',
      ]),
      headStyles: { fillColor: [52, 25, 34] },
      styles: { fontSize: 8 },
      alternateRowStyles: { fillColor: [245, 245, 245] },
      didDrawPage: (data) => {
        // Footer
        doc.setFontSize(8);
        doc.setTextColor(150);
        doc.text(generationDate, pageWidth - 15, pageHeight - 10, { align: 'right' });
      }
    });

    doc.save('MD - Trilha de Auditoria.pdf');
  };

  return (
    <div className="flex flex-1 flex-col gap-4">
        <div className="flex items-center">
            <h1 className="flex items-center gap-2 font-heading text-lg font-semibold md:text-2xl">
                <History className="h-5 w-5" />
                {systemSettings.menuNames.auditLog}
            </h1>
        </div>
        <Card>
        <CardHeader>
          <div className="flex items-start justify-between gap-4">
            <div>
              <CardTitle className="font-heading">Registro de Auditoria</CardTitle>
              <CardDescription>
              Registro de todas as ações de gerenciamento de usuários.
              </CardDescription>
            </div>
             <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button size="sm" variant="outline" className="h-8 gap-1">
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
                  <FileText className="mr-2 h-4 w-4" />
                  Exportar para PDF
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
            <TableHeader>
                <TableRow>
                <TableHead>Ação</TableHead>
                <TableHead className="hidden md:table-cell">Administrador</TableHead>
                <TableHead className="hidden md:table-cell">Usuário Alvo</TableHead>
                <TableHead>Detalhes</TableHead>
                <TableHead className="text-center">Desfazer</TableHead>
                <TableHead className="text-right">Data</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {userActivityLog.length === 0 && (
                <TableRow>
                    <TableCell colSpan={6} className="h-24 text-center">
                    Nenhuma atividade registrada ainda.
                    </TableCell>
                </TableRow>
                )}
                {userActivityLog.map((log) => {
                const performingUser = getUserById(log.performingUserId);
                const targetUser = log.targetUserId ? getUserById(log.targetUserId) : null;
                const canUndo = (log.action === 'Aprovação de Usuário' || log.action === 'Rejeição de Usuário') && log.canBeUndone;

                return (
                    <TableRow key={log.id}>
                    <TableCell>
                        <TooltipProvider>
                        <Tooltip>
                            <TooltipTrigger asChild>
                            <Badge variant="outline" className="gap-2">
                                {getActionIcon(log.action)}
                                <span className="hidden lg:inline">{log.action}</span>
                            </Badge>
                            </TooltipTrigger>
                            <TooltipContent className="lg:hidden">
                            <p>{log.action}</p>
                            </TooltipContent>
                        </Tooltip>
                        </TooltipProvider>
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                        <div className="flex items-center gap-2">
                            <Avatar className="h-8 w-8">
                            {performingUser?.avatarUrl && <AvatarImage src={performingUser.avatarUrl} alt={log.performingUserName}/>}
                            <AvatarFallback>{log.performingUserName.charAt(0)}</AvatarFallback>
                            </Avatar>
                            <div>
                            <div className="font-medium">{log.performingUserName}</div>
                            <div className="text-xs text-muted-foreground">{performingUser?.email}</div>
                            </div>
                        </div>
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                        {log.targetUserName !== 'Sistema' ? (
                            <div className="flex items-center gap-2">
                            <Avatar className="h-8 w-8">
                                {targetUser?.avatarUrl && <AvatarImage src={targetUser.avatarUrl} alt={log.targetUserName}/>}
                                <AvatarFallback>{log.targetUserName.charAt(0)}</AvatarFallback>
                            </Avatar>
                            <div>
                                <div className="font-medium">{log.targetUserName}</div>
                                <div className="text-xs text-muted-foreground">{targetUser?.email}</div>
                            </div>
                            </div>
                        ) : (
                            <Badge variant="secondary">Sistema</Badge>
                        )}
                    </TableCell>
                    <TableCell>
                        <span className="text-sm text-muted-foreground">{log.details}</span>
                    </TableCell>
                    <TableCell className="text-center">
                        {canUndo ? (
                            <TooltipProvider>
                                <Tooltip>
                                    <TooltipTrigger asChild>
                                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleUndo(log.id)}>
                                            <Undo2 className="h-4 w-4"/>
                                        </Button>
                                    </TooltipTrigger>
                                    <TooltipContent>
                                        <p>Desfazer ação</p>
                                    </TooltipContent>
                                </Tooltip>
                            </TooltipProvider>
                        ) : (
                        <span className="text-muted-foreground">-</span>
                        )}
                    </TableCell>
                    <TableCell className="text-right">
                        <TooltipProvider>
                        <Tooltip>
                            <TooltipTrigger asChild>
                            <span className="text-sm text-muted-foreground">
                                {format(new Date(log.timestamp.toDate()), 'dd/MM/yyyy')}
                            </span>
                            </TooltipTrigger>
                            <TooltipContent>
                            <p>{format(new Date(log.timestamp.toDate()), 'dd/MM/yyyy HH:mm:ss')}</p>
                            </TooltipContent>
                        </Tooltip>
                        </TooltipProvider>
                    </TableCell>
                    </TableRow>
                );
                })}
            </TableBody>
            </Table>
            </div>
        </CardContent>
        </Card>
    </div>
  );
}
