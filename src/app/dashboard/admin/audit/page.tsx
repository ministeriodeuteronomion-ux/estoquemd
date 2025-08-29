
'use client';

import * as React from 'react';
import { useStore } from '@/lib/store';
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
import { User, Shield, Package, Edit, Trash2, UserPlus, UserCheck, UserX, History, Undo2 } from 'lucide-react';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';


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
            <CardTitle className="font-heading">Registro de Auditoria</CardTitle>
            <CardDescription>
            Registro de todas as ações de gerenciamento de usuários.
            </CardDescription>
        </CardHeader>
        <CardContent>
            <Table>
            <TableHeader>
                <TableRow>
                <TableHead className="w-[100px]">Ação</TableHead>
                <TableHead>Administrador</TableHead>
                <TableHead>Usuário Alvo</TableHead>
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
                                <span className="hidden md:inline">{log.action}</span>
                            </Badge>
                            </TooltipTrigger>
                            <TooltipContent className="md:hidden">
                            <p>{log.action}</p>
                            </TooltipContent>
                        </Tooltip>
                        </TooltipProvider>
                    </TableCell>
                    <TableCell>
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
                    <TableCell>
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
                                {new Date(log.timestamp).toLocaleDateString()}
                            </span>
                            </TooltipTrigger>
                            <TooltipContent>
                            <p>{new Date(log.timestamp).toLocaleString()}</p>
                            </TooltipContent>
                        </Tooltip>
                        </TooltipProvider>
                    </TableCell>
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
