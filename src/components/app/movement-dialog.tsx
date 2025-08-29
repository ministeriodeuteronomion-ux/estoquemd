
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

export default function MovementDialog() {
  const { movementDialogState, setMovementDialogState, addMovement } = useStore();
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
      <DialogContent className="sm:max-w-xs">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {type === 'entry' ? (
                <ArrowUpCircle className="text-green-500" />
              ) : (
                <ArrowDownCircle className="text-red-500" />
              )}
              Registrar {type === 'entry' ? 'Entrada' : 'Saída'}
            </DialogTitle>
            <DialogDescription>
              Item: <strong>{item.name}</strong>
              <br />
              Estoque atual: {item.quantity} {item.unit}(s)
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="quantity" className="text-right">
                Quantidade
              </Label>
              <Input
                id="quantity"
                name="quantity"
                type="number"
                className="col-span-3"
                required
                min="1"
                autoFocus
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="secondary">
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
