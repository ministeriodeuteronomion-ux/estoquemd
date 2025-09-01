
'use client';

import { useState, useEffect } from 'react';
import { useStore } from '@/lib/store';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
  DialogDescription,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { ArrowUpCircle, ArrowDownCircle } from 'lucide-react';
import Image from 'next/image';
import { Logo } from './logo';

export default function MovementDialog() {
  const { 
      movementDialogState, 
      setMovementDialogState, 
      addMovement, 
      systemSettings,
      checkAndNotifyLowStock 
  } = useStore();
  const { toast } = useToast();
  const [quantity, setQuantity] = useState('');

  const { isOpen, item, type } = movementDialogState;

  useEffect(() => {
    // Reset quantity when the dialog opens for a new item/type
    if (isOpen) {
      setQuantity('');
    }
  }, [isOpen]);

  const handleClose = () => {
    setMovementDialogState({ isOpen: false, item: null, type: null });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!item || !type || !quantity) return;

    const movementQuantity = parseInt(quantity, 10);

    if (isNaN(movementQuantity) || movementQuantity <= 0) {
      toast({
        variant: 'destructive',
        title: 'Quantidade inválida',
        description: 'Por favor, insira um número maior que zero.',
      });
      return;
    }

    if (type === 'exit' && movementQuantity > item.quantity) {
      toast({
        variant: 'destructive',
        title: 'Estoque insuficiente',
        description: `Não é possível registrar a saída de ${movementQuantity} ${item.unit}(s). Estoque atual: ${item.quantity}.`,
      });
      return;
    }

    addMovement({
      itemId: item.id,
      itemName: item.name,
      type: type,
      quantity: movementQuantity,
    });
    
    if (type === 'exit') {
        checkAndNotifyLowStock(item.id, movementQuantity);
    }

    toast({
      title: 'Movimentação registrada!',
      description: `Uma ${type === 'entry' ? 'entrada' : 'saída'} de ${movementQuantity} ${item.unit}(s) para "${item.name}" foi registrada.`,
    });

    handleClose();
  };

  if (!isOpen || !item || !type) {
    return null;
  }

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className="sm:max-w-md overflow-visible">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2">
              <div className="bg-background p-2 rounded-full border shadow-lg">
                  {systemSettings.logoUrl ? (
                      <Image src={systemSettings.logoUrl} alt="Logo" width={40} height={40} className="h-10 w-10" />
                  ) : (
                      <Logo className="h-10 w-10 text-primary" />
                  )}
              </div>
          </div>
        <form onSubmit={handleSubmit} className="grid auto-rows-max items-start gap-4">
          <DialogHeader className="pt-8 text-center space-y-2">
            <DialogTitle className="font-heading text-2xl flex items-center justify-center gap-2">
              {type === 'entry' ? (
                <ArrowUpCircle className="text-green-500 h-6 w-6" />
              ) : (
                <ArrowDownCircle className="text-red-500 h-6 w-6" />
              )}
              Registrar {type === 'entry' ? 'Entrada' : 'Saída'}
            </DialogTitle>
            <DialogDescription>
              Item: <strong>{item.name}</strong>
              <br />
              Estoque atual: {item.quantity} {item.unit}(s)
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-2">
            <Label htmlFor="quantity">
              Quantidade
            </Label>
            <Input
              id="quantity"
              name="quantity"
              type="number"
              required
              min="1"
              autoFocus
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              placeholder="0"
              className="bg-white text-black placeholder:text-gray-500"
            />
          </div>
          <DialogFooter className="flex-row justify-end space-x-2 pt-4">
            <DialogClose asChild>
              <Button type="button" variant="outline">
                Cancelar
              </Button>
            </DialogClose>
            <Button type="submit">Confirmar</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
