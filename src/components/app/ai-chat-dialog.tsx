
'use client';

import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent, CardFooter, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Bot, Send, User, ArrowRightLeft, MessageSquare, Mic, MicOff, ArrowUpCircle, ArrowDownCircle } from 'lucide-react';
import { chatFlow } from '@/ai/flows/chat-flow';
import { transcribeAudioFlow } from '@/ai/flows/transcribe-audio-flow';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { cn } from '@/lib/utils';
import ReactMarkdown from 'react-markdown';
import { useStore, StockItem } from '@/lib/store';
import Image from 'next/image';
import { Logo } from './logo';
import { format } from 'date-fns';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from '@/components/ui/dialog';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';


type Message = {
    role: 'user' | 'model';
    content: string;
    timestamp: Date;
    items?: StockItem[];
};

const ItemCard = ({ item }: { item: StockItem }) => {
    const { setMovementDialogState } = useStore();

    const openMovementDialog = (type: 'entry' | 'exit') => {
        setMovementDialogState({ isOpen: true, item, type });
    };

    return (
        <div className="p-2 border rounded-md mt-2 bg-background/50">
            <div className="flex items-center gap-3">
                 <Dialog>
                    <DialogTrigger asChild>
                        <button className="focus:outline-none rounded-md overflow-hidden flex-shrink-0">
                            <Image
                                alt={`Imagem de ${item.name}`}
                                className="aspect-square object-cover cursor-pointer hover:opacity-80 transition-opacity"
                                height="40"
                                width="40"
                                src={item.imageUrl || 'https://picsum.photos/40/40'}
                                data-ai-hint={item.dataAiHint}
                            />
                        </button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-md">
                        <DialogHeader>
                          <DialogTitle>{item.name}</DialogTitle>
                          <DialogDescription>Visualização da imagem do item.</DialogDescription>
                        </DialogHeader>
                        <div className="mt-4">
                            <Image alt={`Imagem de ${item.name}`} className="aspect-video rounded-md object-contain w-full" height={400} src={item.imageUrl} width={400} data-ai-hint={item.dataAiHint} />
                        </div>
                    </DialogContent>
                </Dialog>
                <div className="text-xs">
                    <p className="font-semibold">{item.name}</p>
                    <p className="text-muted-foreground">Qtd: {item.quantity} {item.unit}(s)</p>
                    {item.location && <p className="text-muted-foreground">Local: {item.location}</p>}
                </div>
            </div>
            <div className="flex gap-2 mt-2">
                <Button size="sm" variant="outline" className="w-full h-8" onClick={() => openMovementDialog('entry')}>
                    <ArrowUpCircle className="mr-2 h-4 w-4" /> Entrada
                </Button>
                <Button size="sm" variant="outline" className="w-full h-8" onClick={() => openMovementDialog('exit')}>
                    <ArrowDownCircle className="mr-2 h-4 w-4" /> Saída
                </Button>
            </div>
        </div>
    );
};


export default function AiChatDialog() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollAreaViewportRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const { systemSettings, stockItems, currentUser } = useStore();
  const router = useRouter();
  const { toast } = useToast();

  const [isRecording, setIsRecording] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const scrollToBottom = () => {
    setTimeout(() => {
        if (scrollAreaViewportRef.current) {
            scrollAreaViewportRef.current.scrollTop = scrollAreaViewportRef.current.scrollHeight;
        }
    }, 50);
  }

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    inputRef.current?.focus();
  }, [isLoading]);

   const blobToBase64 = (blob: Blob): Promise<string> => {
      return new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onloadend = () => {
              const base64String = (reader.result as string).split(',')[1];
              resolve(base64String);
          };
          reader.onerror = reject;
          reader.readAsDataURL(blob);
      });
  };

  const stopRecording = (reason = "manual") => {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
          mediaRecorderRef.current.stop();
      }
      setIsRecording(false);
  };
  
  const startRecording = async () => {
      if (isRecording) return;
      try {
          const stream = await navigator.mediaDevices.getUserMedia({
              audio: {
                  echoCancellation: true,
                  noiseSuppression: true,
                  autoGainControl: true,
              }
          });
          audioChunksRef.current = [];
          
          const WARMUP_MS   = 600;
          const SILENCE_RMS = 0.01;
          const SILENCE_MS  = 2500;
          
          const mimeType = 'audio/webm;codecs=opus';
          const recorder = new MediaRecorder(stream, { mimeType });
          mediaRecorderRef.current = recorder;

          const audioContext = new AudioContext();
          const source = audioContext.createMediaStreamSource(stream);
          const analyser = audioContext.createAnalyser();
          analyser.fftSize = 256;
          source.connect(analyser);
          const dataArray = new Uint8Array(analyser.frequencyBinCount);

          let startTs = Date.now();
          let lastLoud = Date.now();
          
          function monitor() {
            if (!mediaRecorderRef.current || mediaRecorderRef.current.state !== 'recording') return;

            analyser.getByteTimeDomainData(dataArray);
            let sum = 0;
            for (let i = 0; i < dataArray.length; i++) {
              const v = (dataArray[i] - 128) / 128;
              sum += v * v;
            }
            const rms = Math.sqrt(sum / dataArray.length);
            
            const now = Date.now();

            if (now - startTs > WARMUP_MS) {
               if (rms > SILENCE_RMS) {
                 lastLoud = now;
               }
               if (now - lastLoud > SILENCE_MS) {
                 stopRecording("silence");
               }
            }
            requestAnimationFrame(monitor);
          }
          
          recorder.onstart = () => {
            setIsRecording(true);
            requestAnimationFrame(monitor);
          };

          recorder.ondataavailable = (event) => {
              if(event.data.size > 0) audioChunksRef.current.push(event.data);
          };

          recorder.onstop = async () => {
              stream.getTracks().forEach(track => track.stop());
              audioContext.close();
              if (audioChunksRef.current.length === 0) return;
              
              const audioBlob = new Blob(audioChunksRef.current, { type: mimeType });
              const base64Audio = await blobToBase64(audioBlob);

              try {
                  toast({ title: 'Transcrevendo...', description: 'Aguarde um momento.' });
                  const { text } = await transcribeAudioFlow({ audioBase64: base64Audio, mimeType });
                  if (text && text.trim()) {
                    await handleSubmit(null, text);
                  } else {
                     toast({ variant: 'destructive', title: 'Transcrição falhou', description: 'Não foi possível entender o áudio. Tente novamente.' });
                  }
              } catch (transcribeError) {
                  console.error("Transcription error:", transcribeError);
                  toast({ variant: 'destructive', title: 'Erro na Transcrição', description: 'Ocorreu um erro ao processar seu áudio.' });
              }
          };

          recorder.start();

      } catch (error) {
          console.error("Failed to start recording:", error);
          toast({ variant: 'destructive', title: 'Erro no Microfone', description: 'Não foi possível acessar o microfone.' });
      }
  };


  const handleMicClick = () => {
      if (isRecording) {
          stopRecording();
      } else {
          startRecording();
      }
  };


  const handleSubmit = async (e: React.FormEvent | null, text?: string) => {
    e?.preventDefault();
    const messageContent = text || input;
    if (!messageContent.trim() || isLoading) return;

    const userMessage: Message = { role: 'user', content: messageContent, timestamp: new Date() };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);
    
    const sanitizedStockItems = stockItems.map(({ ...item }) => {
      delete (item as any).createdAt;
      delete (item as any).updatedAt;
      return item;
    });

    try {
        const response = await chatFlow({
            history: messages.map(({role, content}) => ({role, content})),
            message: messageContent,
            stockItems: sanitizedStockItems,
        });
        
        const referencedItems = response.referencedItemIds
            ? stockItems.filter(item => response.referencedItemIds!.includes(item.id))
            : [];

        const modelMessage: Message = { 
            role: 'model', 
            content: response.text,
            timestamp: new Date(),
            items: referencedItems.length > 0 ? referencedItems : undefined
        };
        setMessages(prev => [...prev, modelMessage]);

    } catch (error) {
      const errorMessage: Message = { role: 'model', content: "Ocorreu um erro. Por favor, tente novamente.", timestamp: new Date() };
      setMessages(prev => [...prev, errorMessage]);
      console.error(error);
    } finally {
        setIsLoading(false);
    }
  };

  const renderMessageContent = (content: string) => {
    const whatsappLink = `https://wa.me/${systemSettings.supportWhatsapp}`;

      if (content.includes('[IR_PARA_MOVIMENTACOES]')) {
          const textPart = content.replace('[IR_PARA_MOVIMENTACOES]', '').trim();
          return (
              <>
                  <ReactMarkdown components={{ p: ({node, ...props}) => <p className="m-0" {...props} /> }}>
                      {textPart}
                  </ReactMarkdown>
                  <Button 
                      className="w-full mt-3" 
                      onClick={() => router.push('/dashboard/movements')}
                  >
                      <ArrowRightLeft className="mr-2 h-4 w-4" />
                      Ir para Movimentações
                  </Button>
              </>
          );
      }
      if (content.includes('[CHAMAR_WHATSAPP]')) {
          const textPart = content.replace('[CHAMAR_WHATSAPP]', '').trim();
          return (
              <>
                  <ReactMarkdown components={{ p: ({node, ...props}) => <p className="m-0" {...props} /> }}>
                      {textPart}
                  </ReactMarkdown>
                  <Button 
                      className="w-full mt-3" 
                      onClick={() => window.open(whatsappLink, '_blank')}
                  >
                      <MessageSquare className="mr-2 h-4 w-4" />
                      Chamar no WhatsApp
                  </Button>
              </>
          );
      }
      return (
          <ReactMarkdown components={{ p: ({node, ...props}) => <p className="m-0" {...props} /> }}>
              {content}
          </ReactMarkdown>
      );
  }

  return (
    <Card className="flex flex-col h-[60vh] max-h-[500px] w-full shadow-xl border-none overflow-hidden bg-gradient-to-b from-[#471a1e] from-70% to-[#ffd7bc]">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2">
            <div className="bg-background p-1.5 rounded-full border shadow-lg">
                {systemSettings.logoUrl ? (
                    <Image src={systemSettings.logoUrl} alt="Logo" width={64} height={64} className="h-16 w-16" />
                ) : (
                    <Logo className="h-16 w-16 text-primary" />
                )}
            </div>
        </div>
        <CardHeader className="flex flex-row items-center justify-between p-4 border-b text-center pt-12 bg-transparent">
            <div className="w-full">
                <CardTitle className="flex items-center justify-center gap-2 text-lg font-heading">
                    <Bot className="h-5 w-5" /> Mathétes
                </CardTitle>
                <CardDescription className="text-xs">Seu Agente de Gestão de Estoque</CardDescription>
            </div>
        </CardHeader>
        
        <CardContent className="flex-1 p-0 min-h-0">
          <ScrollArea className="h-full" viewportRef={scrollAreaViewportRef}>
            <div className="p-4 space-y-1">
              {messages.length === 0 && (
                <div className="text-center text-sm text-muted-foreground py-8">
                  <p>Como posso ajudar com o estoque hoje?</p>
                   <p className="text-xs mt-2">Pressione <kbd className="pointer-events-none inline-flex h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground opacity-100">Enter</kbd> para enviar.</p>
                </div>
              )}
              {messages.map((message, index) => (
                <div
                  key={index}
                  className={cn(
                    'flex items-end gap-2',
                    message.role === 'user' ? 'justify-end' : 'justify-start'
                  )}
                >
                  {message.role === 'model' && (
                    <Avatar className="h-8 w-8 bg-muted border self-end">
                      <AvatarFallback className="bg-transparent"><Bot className="h-5 w-5 text-primary"/></AvatarFallback>
                    </Avatar>
                  )}
                  <div
                    className={cn(
                      'p-3 max-w-[80%] group relative',
                      message.role === 'user'
                        ? 'bg-primary text-primary-foreground rounded-t-lg rounded-bl-lg'
                        : 'bg-muted text-foreground rounded-t-lg rounded-br-lg'
                    )}
                  >
                    <div className="text-sm">
                        {renderMessageContent(message.content)}
                    </div>
                     {message.items && message.items.length > 0 && (
                        <div className="mt-2 space-y-2">
                            {message.items.map(item => <ItemCard key={item.id} item={item} />)}
                        </div>
                     )}
                     <div className={cn(
                         "text-[10px] opacity-70 mt-1.5",
                         message.role === 'user' ? 'text-right text-primary-foreground/80' : 'text-left'
                     )}>
                        {format(message.timestamp, 'HH:mm')}
                     </div>
                  </div>
                   {message.role === 'user' && (
                    <Avatar className="h-8 w-8 border self-end">
                      {currentUser?.avatarUrl && <AvatarImage src={currentUser.avatarUrl} alt={currentUser.name} />}
                      <AvatarFallback>{currentUser?.name?.charAt(0) || 'U'}</AvatarFallback>
                    </Avatar>
                  )}
                </div>
              ))}
               {isLoading && (
                 <div className="flex items-start gap-2 justify-start">
                     <Avatar className="h-8 w-8 bg-muted border">
                        <AvatarFallback className="bg-transparent"><Bot className="h-5 w-5 text-primary"/></AvatarFallback>
                      </Avatar>
                      <div className="p-3 rounded-lg bg-muted flex items-center">
                          <div className="h-2 w-2 animate-pulse rounded-full bg-primary/50 mr-2" style={{animationDelay: '0s'}}></div>
                          <div className="h-2 w-2 animate-pulse rounded-full bg-primary/50 mr-2" style={{animationDelay: '0.2s'}}></div>
                          <div className="h-2 w-2 animate-pulse rounded-full bg-primary/50" style={{animationDelay: '0.4s'}}></div>
                      </div>
                  </div>
               )}
             </div>
          </ScrollArea>
        </CardContent>

        <CardFooter className="p-2 border-t bg-[#471a1e]">
          <form onSubmit={handleSubmit} className="w-full flex items-center gap-2">
            <Input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Pergunte algo..."
              disabled={isLoading}
              className="h-9 bg-white text-black placeholder:text-gray-500"
            />
            <Button 
                type="button" 
                size="icon" 
                variant={isRecording ? 'destructive' : 'secondary'}
                className="h-9 w-9 shrink-0" 
                onClick={handleMicClick}
                title="Falar (clique para iniciar/parar)"
                disabled={isLoading}
            >
              {isRecording ? <MicOff className="h-4 w-4 animate-pulse" /> : <Mic className="h-4 w-4" />}
            </Button>
            <Button 
                type="submit" 
                size="icon" 
                className="h-9 w-9 shrink-0" 
                disabled={isLoading || !input.trim()}
            >
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </CardFooter>
    </Card>
  );
}
