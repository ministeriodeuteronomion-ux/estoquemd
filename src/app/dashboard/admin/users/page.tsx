'use client';

import { useState } from 'react';
import {
  MoreHorizontal,
  PlusCircle,
  User,
  Shield,
  UserX,
  UserCheck,
  Clock,
  ThumbsUp,
  ThumbsDown,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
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
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useStore, User as UserType } from '@/lib/store';
import { cn } from '@/lib/utils';


export default function AdminUsersPage() {
  const { users, addUser, updateUser, toggleUserStatus: toggleStatusInStore, approveUser, rejectUser } = useStore();
  const [isUserDialogOpen, setUserDialogOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<UserType | null>(null);
  const { toast } = useToast();

  const handleUserSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const name = formData.get('name') as string;
    const email = formData.get('email') as string;
    const role = formData.get('role') as 'Admin' | 'User';

    if (!name || !email || !role) {
      toast({
        variant: 'destructive',
        title: 'Campos obrigatórios',
        description: 'Por favor, preencha todos os campos.',
      });
      return;
    }

    if (editingUser) {
      updateUser({ ...editingUser, name, email, role });
      toast({ title: 'Usuário atualizado com sucesso!' });
    } else {
      addUser({ name, email, role, status: 'Active' });
      toast({ title: 'Usuário criado com sucesso!' });
    }
    setUserDialogOpen(false);
    setEditingUser(null);
  };

  const openUserDialog = (user: UserType | null) => {
    setEditingUser(user);
    setUserDialogOpen(true);
  };

  const toggleUserStatus = (user: UserType) => {
    toggleStatusInStore(user.id);
    const newStatus = user.status === 'Active' ? 'Bloqueado' : 'Ativo';
     toast({
        title: `Status Alterado`,
        description: `O usuário ${user.name} foi ${newStatus.toLowerCase()}.`,
      });
  };

  const handleApprove = (user: UserType) => {
    approveUser(user.id);
    toast({
        title: 'Usuário Aprovado!',
        description: `${user.name} agora tem acesso ao sistema.`
    });
  }

  const handleReject = (user: UserType) => {
    rejectUser(user.id);
    toast({
        variant: 'destructive',
        title: 'Usuário Rejeitado',
        description: `O cadastro de ${user.name} foi removido.`
    });
  }
  
  const getStatusVariant = (status: UserType['status']) => {
    switch (status) {
        case 'Active': return 'secondary';
        case 'Blocked': return 'destructive';
        case 'Pending Approval': return 'default';
        default: return 'outline';
    }
  }

  const getStatusText = (status: UserType['status']) => {
     switch (status) {
        case 'Active': return 'Ativo';
        case 'Blocked': return 'Bloqueado';
        case 'Pending Approval': return 'Aguardando Aprovação';
        default: return status;
    }
  }

  const getStatusIcon = (status: UserType['status']) => {
      switch (status) {
        case 'Active': return <UserCheck className="h-3.5 w-3.5" />;
        case 'Blocked': return <UserX className="h-3.5 w-3.5" />;
        case 'Pending Approval': return <Clock className="h-3.5 w-3.5" />;
        default: return null;
    }
  }

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="font-heading">
                Administração de Usuários
              </CardTitle>
              <CardDescription>
                Crie, edite e gerencie os usuários do sistema.
              </CardDescription>
            </div>
            <Dialog
              open={isUserDialogOpen}
              onOpenChange={(isOpen) => {
                setUserDialogOpen(isOpen);
                if (!isOpen) setEditingUser(null);
              }}
            >
              <DialogTrigger asChild>
                <Button size="sm" className="gap-1" onClick={() => openUserDialog(null)}>
                  <PlusCircle className="h-3.5 w-3.5" />
                  <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                    Criar Usuário
                  </span>
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>
                    {editingUser ? 'Editar Usuário' : 'Criar Novo Usuário'}
                  </DialogTitle>
                </DialogHeader>
                <form onSubmit={handleUserSubmit} className="grid gap-4 py-4">
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="name" className="text-right">
                      Nome
                    </Label>
                    <Input
                      id="name"
                      name="name"
                      defaultValue={editingUser?.name}
                      className="col-span-3"
                      required
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="email" className="text-right">
                      Email
                    </Label>
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      defaultValue={editingUser?.email}
                      className="col-span-3"
                      required
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="role" className="text-right">
                      Função
                    </Label>
                    <Select
                      name="role"
                      defaultValue={editingUser?.role || 'User'}
                    >
                      <SelectTrigger className="col-span-3">
                        <SelectValue placeholder="Selecione uma função" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="User">Usuário</SelectItem>
                        <SelectItem value="Admin">Administrador</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <DialogFooter>
                    <DialogClose asChild>
                      <Button variant="outline">Cancelar</Button>
                    </DialogClose>
                    <Button type="submit">
                      {editingUser ? 'Salvar Alterações' : 'Criar Usuário'}
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Usuário</TableHead>
                <TableHead>Função</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>
                  <span className="sr-only">Ações</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map((user) => (
                <TableRow key={user.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar>
                        <AvatarImage src={user.avatarUrl} alt={user.name} />
                        <AvatarFallback>
                          {user.name.charAt(0)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="font-medium">{user.name}</div>
                      <div className="hidden text-sm text-muted-foreground md:inline">
                        {user.email}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={user.role === 'Admin' ? 'default' : 'secondary'}
                      className="gap-1"
                    >
                      {user.role === 'Admin' ? (
                        <Shield className="h-3.5 w-3.5" />
                      ) : (
                        <User className="h-3.5 w-3.5" />
                      )}
                      {user.role}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={getStatusVariant(user.status)}
                       className="gap-1"
                    >
                      {getStatusIcon(user.status)}
                      {getStatusText(user.status)}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          aria-haspopup="true"
                          size="icon"
                          variant="ghost"
                        >
                          <MoreHorizontal className="h-4 w-4" />
                          <span className="sr-only">Toggle menu</span>
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Ações</DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        {user.status === 'Pending Approval' ? (
                          <>
                            <DropdownMenuItem onClick={() => handleApprove(user)}>
                                <ThumbsUp className="mr-2 h-4 w-4" /> Aprovar
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleReject(user)} className="text-destructive">
                                <ThumbsDown className="mr-2 h-4 w-4" /> Rejeitar
                            </DropdownMenuItem>
                          </>
                        ) : (
                           <>
                             <DropdownMenuItem onClick={() => openUserDialog(user)}>
                                Editar Usuário
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => toggleUserStatus(user)}
                            >
                              {user.status === 'Active'
                                ? 'Bloquear Usuário'
                                : 'Reativar Usuário'}
                            </DropdownMenuItem>
                          </>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </>
  );
}
