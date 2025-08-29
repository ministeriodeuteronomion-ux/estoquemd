
'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Bot, Send, Loader2, User, ArrowUpCircle, ArrowDownCircle, ArrowRightLeft } from 'lucide-react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '../ui/card';
import { Input } from '../ui/input';
import { Button } from '../ui/button';
import { ScrollArea } from '../ui/scroll-area';
import { runStockAgentFlow, AgentOutput } from '@/ai/flows/stock-agent-flow';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { cn } from '@/lib/utils';
import Markdown from 'react-markdown';
import { useStore, ChatMessage, StockItem } from '@/lib/store';
import { Logo } from './logo';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import Image from 'next/image';
import Link from 'next/link';


const ItemCard = ({ text }: { text: string }) => {
    const parts = text.split('|||');
    if (parts.length !== 2) {
        return <Markdown>{text}</Markdown>;
    }

    const description = parts[0];
    const imageUrl = parts[1].trim();
    const itemName = description.split('.')[0] || "Imagem do Item";


    return (
         <Card className="flex items-start gap-3 p-3 bg-transparent border-0 shadow-none">
            <Dialog>
                <DialogTrigger asChild>
                    <button className="relative flex-shrink-0 w-20 h-20 rounded-md overflow-hidden focus:outline-none group">
                        <Image
                            alt={itemName}
                            className="aspect-square object-cover cursor-pointer group-hover:opacity-80 transition-opacity"
                            fill
                            src={imageUrl.trim()}
                        />
                    </button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                    <DialogTitle>{itemName}</DialogTitle>
                    </DialogHeader>
                    <div className="mt-4">
                    <Image
                        alt={itemName}
                        className="aspect-video rounded-md object-contain w-full"
                        height={400}
                        src={imageUrl.trim()}
                        width={400}
                    />
                    </div>
                </DialogContent>
            </Dialog>
            <div className="flex-grow">
                 <Markdown className="text-sm">{description}</Markdown>
            </div>
        </Card>
    );
};

const MovementConfirmationCard = ({ item }: { item: AgentOutput['item'] }) => {
    const { stockItems, setMovementDialogState } = useStore();
    if (!item) return null;

    const fullItem = stockItems.find(i => i.id === item.id);
    if (!fullItem) return null;

    const handleMovementClick = (type: 'entry' | 'exit') => {
        setMovementDialogState({
            isOpen: true,
            item: fullItem,
            type,
        });
    };

    return (
        <div className="mt-2 flex flex-col space-y-2">
            <Card className="flex items-start gap-3 p-3">
                <div className="relative flex-shrink-0 w-12 h-12 rounded-md overflow-hidden">
                    <Image
                        alt={item.name}
                        className="aspect-square object-cover"
                        fill
                        src={item.imageUrl}
                    />
                </div>
                <p className="font-medium text-sm flex-grow self-center">{item.name}</p>
            </Card>
            <div className="flex justify-end gap-2 pt-1">
                <Button variant="outline" size="sm" onClick={() => handleMovementClick('entry')}>
                    <ArrowUpCircle className="mr-2" /> Registrar Entrada
                </Button>
                <Button variant="outline" size="sm" onClick={() => handleMovementClick('exit')}>
                    <ArrowDownCircle className="mr-2" /> Registrar Saída
                </Button>
            </div>
        </div>
    );
};


export default function AiChat() {
  const { systemSettings, chatHistory, setChatHistory } = useStore();
  const router = useRouter();
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (scrollAreaRef.current) {
        scrollAreaRef.current.scrollTo({
            top: scrollAreaRef.current.scrollHeight,
            behavior: 'smooth',
        });
    }
  }, [chatHistory]);
  
  useEffect(() => {
    if (!isLoading) {
      inputRef.current?.focus();
    }
  }, [isLoading]);


  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage: ChatMessage = { role: 'user', text: input };
    setChatHistory([...chatHistory, userMessage]);
    
    setInput('');
    setIsLoading(true);

    try {
      const result: AgentOutput = await runStockAgentFlow(input);
      
      const aiMessage: ChatMessage = { 
          role: 'model', 
          text: result.text,
          action: result.action,
          item: result.item,
      };
      setChatHistory([...chatHistory, userMessage, aiMessage]);

    } catch (error: any) {
      console.error('Error calling AI flow:', error);
      const errorMessage: ChatMessage = {
        role: 'model',
        text: `Desculpe, ocorreu um erro ao processar sua solicitação. Detalhes: ${error.message}`,
      };
      setChatHistory([...chatHistory, userMessage, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="relative flex h-[32rem] flex-col overflow-visible border-0 shadow-none bg-background">
       <div className="absolute -top-5 -left-5">
         <Avatar className="h-14 w-14 border-4 border-background">
            {systemSettings.logoUrl ? (
                <AvatarImage src={systemSettings.logoUrl} alt="Logo" />
            ) : (
                <AvatarFallback className="bg-primary p-2 text-primary-foreground">
                    <Logo className="h-full w-full" />
                </AvatarFallback>
            )}
         </Avatar>
       </div>
        <CardHeader className="text-center pt-8">
            <CardTitle className="font-heading text-2xl flex items-center justify-center gap-2">
                <Bot className="h-7 w-7" />
                Mathétes -MD-
            </CardTitle>
            <p className="text-sm text-muted-foreground">
                Gestão de Estoque -MD-
            </p>
            <CardDescription className="pt-2 text-xs">
            Faça perguntas ou dê comandos sobre o estoque.
            </CardDescription>
        </CardHeader>
      <CardContent className="flex-1 overflow-hidden">
        <ScrollArea className="h-full pr-4" viewportRef={scrollAreaRef}>
          <div className="space-y-4">
            {chatHistory.map((msg, index) => (
              <div
                key={index}
                className={cn(
                  'flex items-start gap-3',
                  msg.role === 'user' ? 'justify-end' : 'justify-start'
                )}
              >
                {msg.role === 'model' && (
                  <Avatar className="h-8 w-8">
                     <AvatarFallback className="bg-primary text-primary-foreground">
                      <Bot className="h-5 w-5" />
                    </AvatarFallback>
                  </Avatar>
                )}
                <div
                  className={cn(
                    'max-w-xs rounded-lg px-3 py-2 text-sm',
                    msg.role === 'user'
                      ? 'rounded-br-none bg-primary text-primary-foreground'
                      : 'rounded-bl-none bg-muted',
                     (msg.text.includes('|||') || msg.action === 'confirm_movement_item') && 'p-0'
                  )}
                >
                  {msg.text.includes('|||') ? (
                    <ItemCard text={msg.text} />
                   ) : (
                    <Markdown>{msg.text}</Markdown>
                   )}
                   {msg.role === 'model' && msg.action === 'confirm_movement_item' && (
                       <MovementConfirmationCard item={msg.item} />
                   )}
                   {msg.role === 'model' && msg.action === 'show_movements_link' && (
                      <div className="mt-2 flex justify-end">
                          <Button asChild variant="outline" size="sm">
                              <Link href="/dashboard/movements">
                                  <ArrowRightLeft className="mr-2 h-4 w-4" />
                                  Ir para Movimentações
                              </Link>
                          </Button>
                      </div>
                   )}
                </div>
                 {msg.role === 'user' && (
                  <Avatar className="h-8 w-8">
                    <AvatarFallback>
                        <User className="h-5 w-5" />
                    </AvatarFallback>
                  </Avatar>
                )}
              </div>
            ))}
            {isLoading && (
              <div className="flex items-start gap-3 justify-start">
                 <Avatar className="h-8 w-8">
                    <AvatarFallback  className="bg-primary text-primary-foreground">
                      <Bot className="h-5 w-5" />
                    </AvatarFallback>
                  </Avatar>
                <div className="rounded-bl-none bg-muted rounded-lg px-3 py-2 flex items-center justify-center">
                    <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                </div>
              </div>
            )}
          </div>
        </ScrollArea>
      </CardContent>
      <CardFooter className="pt-4">
        <form onSubmit={handleSendMessage} className="flex w-full items-center gap-2">
          <Input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Digite seu comando..."
            disabled={isLoading}
            className="text-sm"
          />
          <Button type="submit" size="icon" disabled={isLoading}>
            <Send className="h-4 w-4" />
          </Button>
        </form>
      </CardFooter>
    </Card>
  );
}
