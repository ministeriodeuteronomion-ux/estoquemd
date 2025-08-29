
'use client';

import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Bot, Send, Loader, User, X } from 'lucide-react';
import { chatFlow } from '@/ai/flows/chat-flow';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback } from '../ui/avatar';
import { cn } from '@/lib/utils';
import ReactMarkdown from 'react-markdown';


type Message = {
    role: 'user' | 'model';
    content: string;
};

export default function AiChatDialog() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTop = scrollAreaRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage: Message = { role: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
        const response = await chatFlow({
            history: messages,
            message: input,
        });

        const modelMessage: Message = { role: 'model', content: response };
        setMessages(prev => [...prev, modelMessage]);

    } catch (error) {
      const errorMessage: Message = { role: 'model', content: "Ocorreu um erro. Por favor, tente novamente." };
      setMessages(prev => [...prev, errorMessage]);
      console.error(error);
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <Card className="flex flex-col h-[60vh] w-full shadow-xl border-none">
        <CardHeader className="flex flex-row items-center justify-between p-4 border-b">
          <CardTitle className="flex items-center gap-2 text-lg font-heading"><Bot /> Assistente de IA</CardTitle>
          {/* A `PopoverClose` poderia ser adicionada aqui, mas o comportamento padrão já fecha ao clicar fora. */}
        </CardHeader>
        
        <CardContent className="flex-1 p-0">
          <ScrollArea className="h-full">
            <div className="p-4 space-y-4">
              {messages.length === 0 && (
                <div className="text-center text-sm text-muted-foreground py-8">
                  Pergunte-me qualquer coisa sobre seu inventário!
                </div>
              )}
              {messages.map((message, index) => (
                <div
                  key={index}
                  className={cn(
                    'flex items-start gap-3',
                    message.role === 'user' ? 'justify-end' : 'justify-start'
                  )}
                >
                  {message.role === 'model' && (
                    <Avatar className="h-8 w-8 bg-primary/10 text-primary">
                      <AvatarFallback><Bot className="h-4 w-4"/></AvatarFallback>
                    </Avatar>
                  )}
                  <div
                    className={cn(
                      'p-3 rounded-lg max-w-sm prose prose-sm dark:prose-invert',
                      message.role === 'user'
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted'
                    )}
                  >
                    <ReactMarkdown components={{ p: ({node, ...props}) => <p className="m-0" {...props} /> }}>
                      {message.content}
                    </ReactMarkdown>
                  </div>
                   {message.role === 'user' && (
                    <Avatar className="h-8 w-8">
                      <AvatarFallback><User className="h-4 w-4"/></AvatarFallback>
                    </Avatar>
                  )}
                </div>
              ))}
               {isLoading && (
                 <div className="flex items-start gap-3 justify-start">
                     <Avatar className="h-8 w-8">
                        <AvatarFallback><Bot className="h-4 w-4"/></AvatarFallback>
                      </Avatar>
                      <div className="p-3 rounded-lg bg-muted flex items-center">
                          <Loader className="h-5 w-5 animate-spin"/>
                      </div>
                  </div>
               )}
             </div>
          </ScrollArea>
        </CardContent>

        <CardFooter className="p-4 border-t">
          <form onSubmit={handleSubmit} className="w-full flex items-center gap-2">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Pergunte algo..."
              disabled={isLoading}
              autoFocus
            />
            <Button type="submit" size="icon" disabled={isLoading}>
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </CardFooter>
    </Card>
  );
}
