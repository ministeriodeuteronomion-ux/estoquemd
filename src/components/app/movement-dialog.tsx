
'use client';

import * as React from 'react';
import { useStore, StockItem } from '@/lib/store';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { ArrowUpCircle, ArrowDownCircle } from 'lucide-react';

export function MovementDialog() {
  const { movementDialogState, closeMovementDialog, addMovement } = useStore();
  const { toast } = useToast();
  const [quantity, setQuantity] = React.useState('');

  const { isOpen, item, type } = movementDialogState;

  React.useEffect(() => {
    // Reset quantity when the dialog opens for a new item
    if (isOpen) {
      setQuantity('');
    }
  }, [isOpen]);

  if (!isOpen || !item || !type) {
    return null;
  }

  const handleMovement = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const movementQuantity = parseInt(quantity, 10);

    if (isNaN(movementQuantity) || movementQuantity <= 0) {
      toast({
        variant: 'destructive',
        title: 'Quantidade Inválida',
        description: 'Por favor, insira uma quantidade válida.',
      });
      return;
    }

    if (type === 'exit' && movementQuantity > item.quantity) {
      toast({
        variant: 'destructive',
        title: 'Estoque Insuficiente',
        description: `Não é possível registrar a saída de ${movementQuantity} ${item.unit}(s) para "${item.name}".`,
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
      title: 'Movimentação Registrada!',
      description: `${type === 'entry' ? 'Entrada' : 'Saída'} de ${movementQuantity} ${item.unit}(s) para o item "${item.name}".`,
    });

    closeMovementDialog();
  };

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) {
          closeMovementDialog();
        }
      }}
    >
      <DialogContent className="sm:max-w-xs">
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
        <form onSubmit={handleMovement} className="grid gap-4 py-4">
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
