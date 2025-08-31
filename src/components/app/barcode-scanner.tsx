
'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Loader2 } from 'lucide-react';

interface BarcodeScannerProps {
  onScan: (barcode: string) => void;
  onClose: () => void;
}

export default function BarcodeScanner({ onScan, onClose }: BarcodeScannerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [isDetectorSupported, setIsDetectorSupported] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (!('BarcodeDetector' in window)) {
      setIsDetectorSupported(false);
      setError('Seu navegador não suporta a detecção de código de barras.');
      toast({
        variant: 'destructive',
        title: 'Navegador incompatível',
        description: 'A leitura de código de barras não é suportada neste navegador.',
      });
      return;
    }

    const startScanner = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
        setHasPermission(true);

        const barcodeDetector = new (window as any).BarcodeDetector({
          formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e', 'code_128', 'code_39', 'itf'],
        });

        const intervalId = setInterval(async () => {
          if (!videoRef.current || videoRef.current.paused || videoRef.current.ended) {
            return;
          }
          try {
            const barcodes = await barcodeDetector.detect(videoRef.current);
            if (barcodes.length > 0) {
              clearInterval(intervalId);
              onScan(barcodes[0].rawValue);
            }
          } catch (detectError) {
            console.error('Barcode detection error:', detectError);
          }
        }, 500); // Check for barcode every 500ms

        return () => {
          clearInterval(intervalId);
          stream.getTracks().forEach(track => track.stop());
        };
      } catch (err) {
        console.error('Error accessing camera:', err);
        setHasPermission(false);
        setError('A permissão para acessar a câmera foi negada.');
        toast({
          variant: 'destructive',
          title: 'Acesso à Câmera Negado',
          description: 'Por favor, habilite a permissão da câmera para usar esta funcionalidade.',
        });
        onClose();
      }
    };

    const cleanup = startScanner();

    return () => {
        // Stop camera stream on unmount
        if (videoRef.current && videoRef.current.srcObject) {
            const stream = videoRef.current.srcObject as MediaStream;
            stream.getTracks().forEach(track => track.stop());
        }
        cleanup.then(fn => fn && fn());
    };
  }, [onScan, onClose, toast]);

  return (
    <Dialog open={true} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Escanear Código de Barras</DialogTitle>
          <DialogDescription>
            Aponte a câmera para um código de barras para identificá-lo.
          </DialogDescription>
        </DialogHeader>
        <div className="relative aspect-video w-full overflow-hidden rounded-md border bg-muted">
          <video ref={videoRef} className="h-full w-full object-cover" autoPlay playsInline muted />
          <div className="absolute inset-0 flex items-center justify-center">
            {hasPermission === null && (
              <div className="flex flex-col items-center gap-2 text-white bg-black/50 p-4 rounded-md">
                 <Loader2 className="h-8 w-8 animate-spin" />
                 <span>Iniciando câmera...</span>
              </div>
            )}
             {hasPermission && <div className="absolute inset-0 border-[20px] border-black/30 rounded-md shadow-[0_0_0_9999px_rgba(0,0,0,0.5)]" />}
          </div>
        </div>
        {error && (
            <Alert variant="destructive">
                <AlertTitle>Erro</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
            </Alert>
        )}
        <DialogFooter>
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
