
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
import { User, Shield, Package, Edit, Trash2, UserPlus, UserCheck, UserX } from 'lucide-react';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

const actionIcons: { [key: string]: React.ReactNode } = {
  'Cadastro de Usuário': <UserPlus className="h-4 w-4" />,
  'Atualização de Usuário': <Edit className="h-4 w-4" />,
  'Exclusão de Usuário': <Trash2 className="h-4 w-4 text-destructive" />,
  'Aprovação de Usuário': <UserCheck className="h-4 w-4 text-green-500" />,
  'Rejeição de Usuário': <UserX className="h-4 w-4 text-destructive" />,
};

const getActionIcon = (action: string) => {
  return actionIcons[action] || <Package className="h-4 w-4" />;
}

export default function AuditLogPage() {
  const { userActivityLog, users } = useStore();

  const getUserById = (id: string) => users.find(u => u.id === id);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-heading">Trilha de Auditoria</CardTitle>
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
              <TableHead className="text-right">Data</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {userActivityLog.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="h-24 text-center">
                  Nenhuma atividade registrada ainda.
                </TableCell>
              </TableRow>
            )}
            {userActivityLog.map((log) => {
              const performingUser = getUserById(log.performingUserId);
              const targetUser = log.targetUserId ? getUserById(log.targetUserId) : null;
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
                           <AvatarImage src={performingUser?.avatarUrl} alt={log.performingUserName}/>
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
                              <AvatarImage src={targetUser?.avatarUrl} alt={log.targetUserName}/>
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
  );
}
