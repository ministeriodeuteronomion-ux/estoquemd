
'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Bot, Send, Loader2, User, MessageSquare, Eye } from 'lucide-react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '../ui/card';
import { Input } from '../ui/input';
import { Button } from '../ui/button';
import { ScrollArea } from '../ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { cn } from '@/lib/utils';
import Markdown from 'react-markdown';
import { useStore, ChatMessage } from '@/lib/store';
import { Logo } from './logo';
import { chat } from '@/ai/flows/chat';
import Image from 'next/image';

export default function AiChat() {
  const { systemSettings, chatHistory, setChatHistory, stockItems, setMovementDialogState } = useStore();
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
    const newHistory = [...chatHistory, userMessage];
    setChatHistory(newHistory);
    
    setInput('');
    setIsLoading(true);

    try {
      // Pass the current stock items to the chat flow
      const result = await chat({
        query: input,
        stockItems: stockItems,
      });
      
      const aiMessage: ChatMessage = { 
          role: 'model', 
          text: result.text,
          items: result.items || undefined,
          action: result.action || undefined,
      };
      setChatHistory([...newHistory, aiMessage]);

    } catch (error: any) {
      console.error('Error calling AI flow:', error);
      const errorMessage: ChatMessage = {
        role: 'model',
        text: `Desculpe, ocorreu um erro ao processar sua solicitação. Detalhes: ${error.message}`,
      };
      setChatHistory([...newHistory, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleItemClick = (itemId: string) => {
    const item = stockItems.find(i => i.id === itemId);
    if(item) {
        setMovementDialogState({isOpen: true, item: item, type: 'entry'});
    }
  }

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
                Seu assistente de estoque inteligente
            </p>
            <div className="pt-2">
                <Button asChild variant="outline" size="sm">
                    <a href="https://wa.me/5521973062010" target="_blank">
                        <MessageSquare className="mr-2 h-4 w-4" />
                        Contatar no WhatsApp
                    </a>
                </Button>
            </div>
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
                      : 'rounded-bl-none bg-muted'
                  )}
                >
                  <Markdown className="prose prose-sm dark:prose-invert break-words">{msg.text}</Markdown>
                   {msg.items && msg.items.length > 0 && (
                      <div className="mt-2 space-y-2">
                        {msg.items.map(item => (
                          <div key={item.id} className="flex items-center gap-2 rounded-md border bg-background/50 p-2">
                            <Image src={item.imageUrl} alt={item.name} width={32} height={32} className="h-8 w-8 rounded-md" />
                            <span className="flex-1 text-xs font-medium">{item.name}</span>
                            {msg.action === 'view' && (
                                 <Button size="sm" variant="ghost" className="h-auto px-2 py-1 text-xs" onClick={() => handleItemClick(item.id)}>
                                    <Eye className="mr-1 h-3 w-3" /> Ver
                                 </Button>
                            )}
                          </div>
                        ))}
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
