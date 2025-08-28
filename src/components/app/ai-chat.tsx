
'use client';

import { useState, useRef, useEffect } from 'react';
import { Bot, Send, Loader2, User } from 'lucide-react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '../ui/card';
import { Input } from '../ui/input';
import { Button } from '../ui/button';
import { ScrollArea } from '../ui/scroll-area';
import { runStockAgentFlow } from '@/ai/flows/stock-agent-flow';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { cn } from '@/lib/utils';
import Markdown from 'react-markdown';
import { useStore } from '@/lib/store';
import { Logo } from './logo';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import Image from 'next/image';


type Message = {
  role: 'user' | 'model';
  text: string;
};

export default function AiChat() {
  const { systemSettings, users } = useStore();
  const currentUser = users.find(u => u.email === 'lucio.cardoso@deuteronomion.com');
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  const getInitialMessage = (): Message => {
      return {
          role: 'model',
          text: `Olá! Sou o assistente Mathétes. Como posso ajudar?`
      };
  }

  const [messages, setMessages] = useState<Message[]>([getInitialMessage()]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (scrollAreaRef.current) {
        scrollAreaRef.current.scrollTo({
            top: scrollAreaRef.current.scrollHeight,
            behavior: 'smooth',
        });
    }
  }, [messages]);


  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage: Message = { role: 'user', text: input };
    setMessages((prev) => [...prev, userMessage]);
    
    const currentInput = input;
    setInput('');
    setIsLoading(true);

    try {
      const result = await runStockAgentFlow(currentInput);
      
      const aiMessage: Message = { role: 'model', text: result };
      
      setMessages(prev => [...prev, aiMessage]);

    } catch (error: any) {
      console.error('Error calling AI flow:', error);
      const errorMessage: Message = {
        role: 'model',
        text: `Desculpe, ocorreu um erro ao processar sua solicitação. Detalhes: ${error.message}`,
      };
      setMessages((prev) => [...prev, errorMessage]);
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
            {messages.map((msg, index) => (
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
                  <Markdown
                    components={{
                      img: ({node, ...props}) => (
                        <Dialog>
                          <DialogTrigger asChild>
                            <button className="mt-2 focus:outline-none">
                              <Image
                                alt={props.alt || 'Imagem do item'}
                                className="aspect-square w-20 h-20 rounded-md object-cover cursor-pointer hover:opacity-80 transition-opacity"
                                height="80"
                                src={props.src || ''}
                                width="80"
                              />
                            </button>
                          </DialogTrigger>
                          <DialogContent className="sm:max-w-md">
                            <DialogHeader>
                              <DialogTitle>{props.alt}</DialogTitle>
                            </DialogHeader>
                            <div className="mt-4">
                              <Image
                                alt={props.alt || 'Imagem do item'}
                                className="aspect-video rounded-md object-contain w-full"
                                height={400}
                                src={props.src || ''}
                                width={400}
                              />
                            </div>
                          </DialogContent>
                        </Dialog>
                      ),
                    }}
                  >{msg.text}</Markdown>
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
