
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
  Trash2,
  AlertCircle,
  Users as UsersIcon,
  Share2,
  FileDown,
  FileText,
  Mail,
  KeyRound,
  MessageSquare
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
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
  DialogTrigger,
  DialogDescription
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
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
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Logo } from '@/components/app/logo';
import Image from 'next/image';
import { Switch } from '@/components/ui/switch';


export default function AdminUsersPage() {
  const { users, addUser, updateUser, deleteUser, approveUser, rejectUser, resetUserPassword, systemSettings, currentUser } = useStore();
  const [isUserDialogOpen, setUserDialogOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<UserType | null>(null);
  const [deletingUser, setDeletingUser] = useState<UserType | null>(null);
  const [isDeleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [resettingUser, setResettingUser] = useState<UserType | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [isResetConfirmOpen, setResetConfirmOpen] = useState(false);
  const [lowStockAlerts, setLowStockAlerts] = useState(false);
  const [phone, setPhone] = useState('');
  const { toast } = useToast();

  const loggedInUser = currentUser;
  const isSuperAdmin = loggedInUser?.role === 'Super Admin';
  const isAdmin = loggedInUser?.role === 'Admin' || isSuperAdmin;

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\D/g, ''); // Remove all non-digits
    if (value.length > 11) {
      value = value.substring(0, 11);
    }
    if (value.length > 2) {
      value = `(${value.substring(0, 2)}) ${value.substring(2)}`;
    }
    if (value.length > 10) { // Handles the 9th digit for mobiles
      value = `${value.substring(0, 10)}-${value.substring(10)}`;
    }
    setPhone(value);
  };


  const handleUserSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!loggedInUser) return;
    const formData = new FormData(e.currentTarget);
    const name = formData.get('name') as string;
    const email = formData.get('email') as string;
    const role = formData.get('role') as 'Admin' | 'User';
    const phoneInput = formData.get('phone') as string;
    const justDigitsPhone = phoneInput.replace(/\D/g, '');


    if (!name || !email || !role) {
      toast({
        variant: 'destructive',
        title: 'Campos obrigatórios',
        description: 'Por favor, preencha todos os campos.',
      });
      return;
    }
    
    const isEditingSuperAdmin = editingUser?.role === 'Super Admin' || (editingUser === null && role === 'Super Admin');
    const finalLowStockAlerts = isEditingSuperAdmin ? true : lowStockAlerts;

    if (editingUser) {
      const updatedPreferences = { ...(editingUser.preferences || {}), lowStockEmailAlerts: finalLowStockAlerts };
      updateUser({ ...editingUser, name, email, role, phone: justDigitsPhone, preferences: updatedPreferences }, loggedInUser);
      toast({ title: 'Usuário atualizado com sucesso!' });
    } else {
      addUser({ name, email, role, phone: justDigitsPhone, status: 'Active', preferences: { lowStockEmailAlerts: finalLowStockAlerts, newsAndUpdatesEmails: false }, isTemporaryPassword: true }, loggedInUser);
      toast({ title: 'Usuário criado com sucesso!' });
    }
    setUserDialogOpen(false);
    setEditingUser(null);
  };

  const openUserDialog = (user: UserType | null) => {
    setEditingUser(user);
    if(user) {
      let formattedPhone = user.phone || '';
      if (formattedPhone.length === 11) {
        formattedPhone = `(${formattedPhone.substring(0, 2)}) ${formattedPhone.substring(2, 7)}-${formattedPhone.substring(7)}`;
      } else if (formattedPhone.length === 10) {
         formattedPhone = `(${formattedPhone.substring(0, 2)}) ${formattedPhone.substring(2, 6)}-${formattedPhone.substring(6)}`;
      }
      setPhone(formattedPhone);

      if(user.role === 'Super Admin'){
          setLowStockAlerts(true);
      } else {
          setLowStockAlerts(user.preferences?.lowStockEmailAlerts || false);
      }
    } else {
        setPhone('');
        setLowStockAlerts(false); 
    }
    setUserDialogOpen(true);
  };

  const openDeleteDialog = (user: UserType) => {
    setDeletingUser(user);
    setDeleteDialogOpen(true);
  };

  const handleResetPassword = async (user: UserType) => {
    const tempPassword = Math.random().toString(36).slice(-8);
    setNewPassword(tempPassword);
    setResettingUser(user);

    const result = await resetUserPassword(user.id, tempPassword);

    if (result.success) {
      setResetConfirmOpen(true);
    } else {
      toast({
        variant: 'destructive',
        title: 'Erro ao Resetar Senha',
        description: result.message,
      });
    }
  };

  const sendPasswordViaWhatsApp = () => {
    if (!resettingUser || !resettingUser.phone) return;
    const message = encodeURIComponent(`Olá ${resettingUser.name}, sua senha provisória para o sistema de estoque é: *${newPassword}*`);
    window.open(`https://wa.me/55${resettingUser.phone}?text=${message}`, '_blank');
  };

  const handleDeleteUser = () => {
    if (!deletingUser || !loggedInUser) return;

    if (deletingUser.role === 'Admin' && !isSuperAdmin) {
       toast({
        variant: 'destructive',
        title: 'Ação não permitida',
        description: 'Você não tem permissão para excluir um administrador.',
      });
      setDeleteDialogOpen(false);
      setDeletingUser(null);
      return;
    }
    
    if (deletingUser.id === loggedInUser.id) {
       toast({
        variant: 'destructive',
        title: 'Ação não permitida',
        description: 'Você não pode excluir sua própria conta.',
      });
      setDeleteDialogOpen(false);
      setDeletingUser(null);
      return;
    }

    deleteUser(deletingUser.id, loggedInUser);
    toast({
        title: 'Usuário Excluído',
        description: `O usuário "${deletingUser.name}" foi removido do sistema.`,
    });
    setDeleteDialogOpen(false);
    setDeletingUser(null);
  };
  
  const handleApproveUser = (userId: string) => {
    if (!loggedInUser) return;
    approveUser(userId, loggedInUser);
    toast({
        title: 'Usuário Aprovado',
        description: 'O usuário agora tem acesso ao sistema.',
    });
  }

  const handleRejectUser = (user: UserType) => {
    if (!loggedInUser) return;
    rejectUser(user.id, loggedInUser);
    toast({
        title: 'Usuário Rejeitado',
        description: `O cadastro de "${user.name}" foi rejeitado.`,
        variant: 'destructive'
    });
  }


  const getStatusVariant = (status: UserType['status']) => {
    switch (status) {
        case 'Active': return 'secondary';
        case 'Blocked': return 'destructive';
        case 'Pending Approval': return 'default';
        case 'Rejected': return 'outline';
        default: return 'outline';
    }
  }

  const getStatusText = (status: UserType['status']) => {
     switch (status) {
        case 'Active': return 'Ativo';
        case 'Blocked': return 'Bloqueado';
        case 'Pending Approval': return 'Aguardando Aprovação';
        case 'Rejected': return 'Rejeitado';
        default: return status;
    }
  }

  const getStatusIcon = (status: UserType['status']) => {
      switch (status) {
        case 'Active': return <UserCheck className="h-3.5 w-3.5" />;
        case 'Blocked': return <UserX className="h-3.5 w-3.5" />;
        case 'Pending Approval': return <Clock className="h-3.5 w-3.5" />;
        case 'Rejected': return <AlertCircle className="h-3.5 w-3.5" />;
        default: return null;
    }
  }
  
  const getRoleVariant = (role: UserType['role']) => {
      if (role === 'Super Admin') return 'default';
      if (role === 'Admin') return 'secondary';
      return 'outline';
  }

  const handleExportCsv = () => {
    if (users.length === 0) {
      toast({ variant: 'destructive', title: 'Nenhum usuário para exportar' });
      return;
    }

    const headers = ['Nome', 'Email', 'Função', 'Status'];
    const csvRows = [
      headers.join(','),
      ...users.map(u =>
        [
          `"${u.name.replace(/"/g, '""')}"`,
          `"${u.email.replace(/"/g, '""')}"`,
          `"${u.role}"`,
          `"${getStatusText(u.status)}"`
        ].join(',')
      )
    ];

    const csvString = csvRows.join('\n');
    const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'MD - Usuários.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast({ title: 'Exportação Concluída', description: 'O arquivo CSV com os usuários foi baixado.' });
  };

  const handleExportPdf = () => {
    if (users.length === 0) {
      toast({ variant: 'destructive', title: 'Nenhum usuário para exportar' });
      return;
    }

    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const generationDate = new Date().toLocaleString('pt-BR');
    
    if (systemSettings.logoUrl) {
      try { doc.addImage(systemSettings.logoUrl, 'PNG', 15, 10, 20, 20); } catch (e) { console.error(e) }
    }
    
    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.text('Relatório de Usuários', pageWidth / 2, 22, { align: 'center' });

    autoTable(doc, {
      startY: 40,
      head: [['Nome', 'E-mail', 'Função', 'Status']],
      body: users.map(u => [ u.name, u.email, u.role, getStatusText(u.status) ]),
      headStyles: { fillColor: [52, 25, 34] },
      styles: { fontSize: 9 },
      alternateRowStyles: { fillColor: [245, 245, 245] },
      didDrawPage: (data) => {
        doc.setFontSize(8);
        doc.setTextColor(150);
        doc.text(`Gerado em: ${generationDate}`, pageWidth - 15, pageHeight - 10, { align: 'right' });
      }
    });

    doc.save('MD - Usuários.pdf');
    toast({ title: 'Exportação Concluída', description: 'O arquivo PDF com os usuários foi baixado.' });
  };

  return (
    <>
      <div className="flex flex-1 flex-col gap-4">
          <div className="flex items-center">
              <h1 className="flex items-center gap-2 font-heading text-lg font-semibold md:text-2xl">
                  <UsersIcon className="h-5 w-5" />
                  {systemSettings.menuNames.users}
              </h1>
          </div>
        <Card>
          <CardHeader>
            <div className="flex items-start justify-between gap-4">
              <div>
                <CardTitle className="font-heading">
                  Gerenciamento de Usuários
                </CardTitle>
                <CardDescription>
                  Crie, edite e gerencie os usuários do sistema.
                </CardDescription>
              </div>
              <div className="flex items-center gap-2">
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
                <Dialog
                  open={isUserDialogOpen}
                  onOpenChange={(isOpen) => {
                    setUserDialogOpen(isOpen);
                    if (!isOpen) setEditingUser(null);
                  }}
                >
                  <DialogTrigger asChild>
                    <Button size="sm" className="h-8 gap-1" onClick={() => openUserDialog(null)} disabled={!isAdmin}>
                      <PlusCircle className="h-3.5 w-3.5" />
                      <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                        Criar Usuário
                      </span>
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="overflow-visible">
                      <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2">
                          <div className="bg-background p-2 rounded-full border shadow-lg">
                              {systemSettings.logoUrl ? (
                                  <Image src={systemSettings.logoUrl} alt="Logo" width={40} height={40} className="h-10 w-10" />
                              ) : (
                                  <Logo className="h-10 w-10 text-primary" />
                              )}
                          </div>
                      </div>
                    <DialogHeader className="pt-8 text-center">
                      <DialogTitle className="font-heading text-2xl">
                        {editingUser ? 'Editar Usuário' : 'Criar Novo Usuário'}
                      </DialogTitle>
                      <DialogDescription>
                          {editingUser ? 'Atualize as informações do usuário abaixo.' : 'Preencha os dados para criar um novo usuário.'}
                      </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleUserSubmit} className="grid gap-4 py-4">
                      <div className="grid gap-2">
                        <Label htmlFor="name">
                          Nome
                        </Label>
                        <Input
                          id="name"
                          name="name"
                          defaultValue={editingUser?.name}
                          required
                        />
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="email">
                          E-mail
                        </Label>
                        <Input
                          id="email"
                          name="email"
                          type="email"
                          defaultValue={editingUser?.email}
                          required
                        />
                      </div>
                      <div className="grid gap-2">
                          <Label htmlFor="phone">Telefone</Label>
                          <Input
                              id="phone"
                              name="phone"
                              value={phone}
                              onChange={handlePhoneChange}
                              maxLength={15}
                              placeholder="(21) 99999-8888"
                          />
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="role">
                          Função
                        </Label>
                        <Select
                          name="role"
                          defaultValue={editingUser?.role || 'User'}
                          disabled={!isSuperAdmin && !!editingUser}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Selecione uma função" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="User">Usuário</SelectItem>
                            {isSuperAdmin && (
                              <SelectItem value="Admin">Administrador</SelectItem>
                            )}
                             {isSuperAdmin && (
                              <SelectItem value="Super Admin">Super Admin</SelectItem>
                            )}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="flex items-center justify-between rounded-lg border p-4">
                          <div className="space-y-0.5">
                              <Label htmlFor="low-stock-alerts" className="flex items-center gap-2">
                                  <Mail className="h-4 w-4" />
                                  <span>Notificações de Estoque Baixo</span>
                              </Label>
                              <p className="text-sm text-muted-foreground">
                                  Receber alertas por e-mail quando um item atingir o estoque mínimo.
                              </p>
                          </div>
                          <Switch 
                              id="low-stock-alerts"
                              checked={editingUser?.role === 'Super Admin' || lowStockAlerts}
                              onCheckedChange={setLowStockAlerts}
                              disabled={editingUser?.role === 'Super Admin'}
                          />
                      </div>

                      <DialogFooter className="pt-4">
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
            </div>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Usuário</TableHead>
                    <TableHead className="hidden sm:table-cell">Função</TableHead>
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
                            {user.avatarUrl && <AvatarImage src={user.avatarUrl} alt={user.name} />}
                            <AvatarFallback>
                              {user.name.charAt(0)}
                            </AvatarFallback>
                          </Avatar>
                          <div className="grid gap-0.5">
                            <div className="font-medium">{user.name}</div>
                            <div className="hidden text-xs text-muted-foreground md:inline">
                                {user.email}
                            </div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="hidden sm:table-cell">
                        <Badge
                          variant={getRoleVariant(user.role)}
                          className="gap-1"
                        >
                          {user.role.includes('Admin') ? (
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
                            {user.status === 'Pending Approval' ? (
                                <>
                                    <DropdownMenuItem onClick={() => handleApproveUser(user.id)}>
                                        <ThumbsUp className="mr-2 h-4 w-4" /> Aprovar
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => handleRejectUser(user)} className="text-destructive">
                                        <ThumbsDown className="mr-2 h-4 w-4" /> Rejeitar
                                    </DropdownMenuItem>
                                </>
                            ) : (
                                <>
                                    <DropdownMenuItem 
                                        onClick={() => openUserDialog(user)}
                                        disabled={!isSuperAdmin && (user.role === 'Admin' || user.role === 'Super Admin')}
                                    >
                                        Editar
                                    </DropdownMenuItem>
                                     {isSuperAdmin && user.id !== loggedInUser?.id && (
                                        <DropdownMenuItem onClick={() => handleResetPassword(user)}>
                                            <KeyRound className="mr-2 h-4 w-4" /> Resetar Senha
                                        </DropdownMenuItem>
                                    )}
                                    {user.id !== loggedInUser?.id && (
                                        <DropdownMenuItem 
                                            onClick={() => openDeleteDialog(user)} 
                                            className="text-destructive"
                                            disabled={!isSuperAdmin && (user.role === 'Admin' || user.role === 'Super Admin')}
                                        >
                                        <Trash2 className="mr-2 h-4 w-4" /> Excluir
                                        </DropdownMenuItem>
                                    )}
                               </>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
        
        <AlertDialog open={isDeleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
            <AlertDialogContent>
                <AlertDialogHeader>
                <AlertDialogTitle>Você tem certeza?</AlertDialogTitle>
                <AlertDialogDescription>
                    Esta ação não pode ser desfeita. Isso excluirá permanentemente o usuário
                    "{deletingUser?.name}" e todos os seus dados.
                </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                <AlertDialogCancel onClick={() => setDeletingUser(null)}>Cancelar</AlertDialogCancel>
                <AlertDialogAction onClick={handleDeleteUser}>Excluir</AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>

        <AlertDialog open={isResetConfirmOpen} onOpenChange={setResetConfirmOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Senha Resetada</AlertDialogTitle>
              <AlertDialogDescription>
                A senha para o usuário <strong>{resettingUser?.name}</strong> foi alterada. A nova senha provisória é:
                <div className="my-4 flex items-center justify-center rounded-md bg-muted p-2">
                  <pre className="font-mono text-lg font-bold text-foreground">{newPassword}</pre>
                </div>
                O usuário será solicitado a alterar esta senha no próximo login.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel onClick={() => setResetConfirmOpen(false)}>Fechar</AlertDialogCancel>
              <AlertDialogAction onClick={sendPasswordViaWhatsApp}>
                <MessageSquare className="mr-2 h-4 w-4" /> Enviar por WhatsApp
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

      </div>
    </>
  );
}

