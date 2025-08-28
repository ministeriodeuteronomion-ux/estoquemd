'use client';

import { useState } from 'react';
import {
  MoreHorizontal,
  PlusCircle,
  User,
  Shield,
  UserX,
  UserCheck,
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
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

type User = {
  id: string;
  name: string;
  email: string;
  role: 'Admin' | 'User';
  status: 'Active' | 'Blocked';
  avatarUrl?: string;
};

const initialUsers: User[] = [
  {
    id: 'user-1',
    name: 'Administrador',
    email: 'admin@estoque-md.com',
    role: 'Admin',
    status: 'Active',
    avatarUrl: 'https://picsum.photos/id/1005/50/50',
  },
  {
    id: 'user-2',
    name: 'Carlos Pereira',
    email: 'carlos.p@example.com',
    role: 'User',
    status: 'Active',
    avatarUrl: 'https://picsum.photos/id/1011/50/50',
  },
  {
    id: 'user-3',
    name: 'Ana Souza',
    email: 'ana.s@example.com',
    role: 'User',
    status: 'Blocked',
    avatarUrl: 'https://picsum.photos/id/1027/50/50',
  },
];

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>(initialUsers);
  const [isUserDialogOpen, setUserDialogOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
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
      // Logic to update user
      setUsers(
        users.map((u) =>
          u.id === editingUser.id ? { ...u, name, email, role } : u
        )
      );
      toast({ title: 'Usuário atualizado com sucesso!' });
    } else {
      // Logic to create user
      const newUser: User = {
        id: `user-${Date.now()}`,
        name,
        email,
        role,
        status: 'Active',
      };
      setUsers([newUser, ...users]);
      toast({ title: 'Usuário criado com sucesso!' });
    }
    setUserDialogOpen(false);
    setEditingUser(null);
  };

  const openUserDialog = (user: User | null) => {
    setEditingUser(user);
    setUserDialogOpen(true);
  };

  const toggleUserStatus = (userId: string) => {
    setUsers(
      users.map((user) => {
        if (user.id === userId) {
          const newStatus = user.status === 'Active' ? 'Blocked' : 'Active';
          toast({
            title: `Status Alterado`,
            description: `O usuário ${user.name} foi ${
              newStatus === 'Active' ? 'reativado' : 'bloqueado'
            }.`,
          });
          return { ...user, status: newStatus };
        }
        return user;
      })
    );
  };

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
                <Button size="sm" className="gap-1">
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
                      required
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
                      variant={
                        user.status === 'Active' ? 'secondary' : 'destructive'
                      }
                       className="gap-1"
                    >
                      {user.status === 'Active' ? (
                         <UserCheck className="h-3.5 w-3.5" />
                      ) : (
                         <UserX className="h-3.5 w-3.5" />
                      )}
                      {user.status === 'Active' ? 'Ativo' : 'Bloqueado'}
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
                        <DropdownMenuItem onClick={() => openUserDialog(user)}>
                          Editar Usuário
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => toggleUserStatus(user.id)}
                        >
                          {user.status === 'Active'
                            ? 'Bloquear Usuário'
                            : 'Reativar Usuário'}
                        </DropdownMenuItem>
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
