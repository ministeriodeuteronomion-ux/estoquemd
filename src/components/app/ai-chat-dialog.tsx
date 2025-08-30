
'use client';

import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent, CardFooter, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Bot, Send, User, ArrowRightLeft, MessageSquare, Mic } from 'lucide-react';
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

type RecordingStatus = 'idle' | 'recording' | 'transcribing';

const ItemCard = ({ item }: { item: StockItem }) => (
    <div className="flex items-center gap-3 p-2 border rounded-md mt-2 bg-background/50">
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
        </div>
    </div>
);


export default function AiChatDialog() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [recordingStatus, setRecordingStatus] = useState<RecordingStatus>('idle');
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const audioStreamRef = useRef<MediaStream | null>(null);

  const scrollAreaViewportRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  
  const { systemSettings, stockItems } = useStore();
  const currentUser = useStore(state => state.users.find(u => u.email === 'lucio.cardoso@deuteronomion.com'));
  const router = useRouter();
  const { toast } = useToast();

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


 const handleSendMessage = async (messageContent: string) => {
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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSendMessage(input);
  };
  
  const startRecording = async () => {
    try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        audioStreamRef.current = stream;
        mediaRecorderRef.current = new MediaRecorder(stream, { mimeType: 'audio/webm' });
        audioChunksRef.current = [];

        mediaRecorderRef.current.ondataavailable = (event) => {
            audioChunksRef.current.push(event.data);
        };

        mediaRecorderRef.current.onstop = async () => {
            const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
            const reader = new FileReader();
            reader.readAsDataURL(audioBlob);
            reader.onloadend = async () => {
                const base64Audio = reader.result as string;
                setRecordingStatus('transcribing');
                try {
                    const { text } = await transcribeAudioFlow({ audioDataUri: base64Audio });
                    if(text && text.trim()) {
                       await handleSendMessage(text);
                    } else {
                       toast({ variant: 'destructive', title: 'Áudio não detectado', description: 'Não consegui ouvir nada. Tente novamente.'});
                    }
                } catch (error) {
                    toast({ variant: 'destructive', title: 'Erro na Transcrição', description: 'Não foi possível transcrever o áudio.'});
                    console.error(error);
                } finally {
                    setRecordingStatus('idle');
                }
            };
        };
        
        mediaRecorderRef.current.start();
        setRecordingStatus('recording');
    } catch (err) {
        toast({ variant: 'destructive', title: 'Permissão Negada', description: 'A permissão para usar o microfone é necessária.'});
        console.error("Error accessing microphone:", err);
    }
  };

  const stopRecording = () => {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
        mediaRecorderRef.current.stop();
      }
      if(audioStreamRef.current) {
        audioStreamRef.current.getTracks().forEach(track => track.stop());
        audioStreamRef.current = null;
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
               {(isLoading || recordingStatus === 'transcribing') && (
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
              placeholder={recordingStatus === 'recording' ? 'Gravando...' : (recordingStatus === 'transcribing' ? 'Transcrevendo...' : "Pressione e segure para falar")}
              disabled={isLoading || recordingStatus !== 'idle'}
              className="h-9 bg-white text-black placeholder:text-gray-500"
            />
            <Button 
                type="button" 
                size="icon" 
                className={cn("h-9 w-9", recordingStatus === 'recording' && "animate-pulse")}
                disabled={isLoading || recordingStatus === 'transcribing'}
                onMouseDown={startRecording}
                onMouseUp={stopRecording}
                onTouchStart={startRecording}
                onTouchEnd={stopRecording}
                style={{ backgroundColor: '#ffd7bc' }}
            >
                <Mic className="h-4 w-4" style={{ color: '#471a1e' }} />
            </Button>
            <Button 
                type="submit" 
                size="icon" 
                className="h-9 w-9" 
                disabled={isLoading || !input.trim() || recordingStatus !== 'idle'}
                style={{ backgroundColor: '#ffd7bc' }}
            >
              <Send className="h-4 w-4" style={{ color: '#471a1e' }} />
            </Button>
          </form>
        </CardFooter>
    </Card>
  );
}
