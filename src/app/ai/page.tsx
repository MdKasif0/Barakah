
"use client";

import { useState, useRef, useEffect, FormEvent } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft, Send, CornerDownLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { chat } from '@/ai/flows/chat-flow';
import type { ChatMessage, ChatOutput } from '@/ai/flows/chat-types';

type ExtendedChatMessage = ChatMessage & {
    suggestions?: string[];
}

export default function AiPage() {
  const [messages, setMessages] = useState<ExtendedChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();


  const scrollToBottom = () => {
    chatContainerRef.current?.scrollTo({
      top: chatContainerRef.current.scrollHeight,
      behavior: 'smooth',
    });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async (text: string) => {
    if (text.trim() === '' || isLoading) return;

    const userMessage: ChatMessage = {
      role: 'user',
      content: text,
    };
    
    const newMessages: ExtendedChatMessage[] = [...messages, userMessage];
    setMessages(newMessages);
    setInput('');
    setIsLoading(true);

    try {
      const response: ChatOutput = await chat({ history: newMessages.slice(0, -1), message: text });
      
      const aiMessage: ExtendedChatMessage = {
        role: 'model',
        content: response.content,
        suggestions: response.suggestions,
      };
      setMessages([...newMessages, aiMessage]);

    } catch (error) {
      console.error("AI chat error:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Sorry, unable to get a response right now. Please try again later.",
      });
      // Remove the user message if the API call fails
      setMessages(messages);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    handleSendMessage(input);
  }
  
  const lastMessage = messages[messages.length - 1];

  return (
    <div className="flex flex-col h-screen bg-background">
      <header className="container mx-auto p-4 flex items-center gap-4 border-b">
        <Link href="/" passHref>
          <Button variant="ghost" size="icon">
            <ArrowLeft />
          </Button>
        </Link>
        <div className='flex items-center gap-3'>
            <Avatar>
                <AvatarImage src="/ai-logo.png" alt="BarakahAI" />
                <AvatarFallback>AI</AvatarFallback>
            </Avatar>
            <div>
                <h1 className="text-lg font-bold text-foreground">BarakahAI</h1>
                <p className="text-xs text-muted-foreground">Ask, Dua, Learn</p>
            </div>
        </div>
      </header>

      <main 
        ref={chatContainerRef} 
        className="flex-1 overflow-y-auto p-4 space-y-6"
      >
        {messages.map((message, index) => (
          <div
            key={index}
            className={cn(
              'flex items-end gap-3',
              message.role === 'user' ? 'justify-end animate-fade-in-up' : 'justify-start animate-fade-in-up'
            )}
          >
            {message.role === 'model' && (
              <Avatar className="h-8 w-8">
                <AvatarImage src="/ai-logo.png" alt="BarakahAI" />
                <AvatarFallback>AI</AvatarFallback>
              </Avatar>
            )}
            <div
              className={cn(
                'max-w-xs md:max-w-md rounded-2xl p-3 text-sm shadow-md',
                message.role === 'user'
                  ? 'bg-primary text-primary-foreground rounded-br-none'
                  : 'bg-muted text-muted-foreground rounded-bl-none',
              )}
            >
              {message.content}
            </div>
          </div>
        ))}
         {isLoading && (
            <div className="flex items-end gap-3 justify-start animate-fade-in-up">
                <Avatar className="h-8 w-8">
                    <AvatarImage src="/ai-logo.png" alt="BarakahAI" />
                    <AvatarFallback>AI</AvatarFallback>
                </Avatar>
                <div className="max-w-xs md:max-w-md rounded-2xl p-3 text-sm shadow-md bg-muted text-muted-foreground rounded-bl-none animate-pulse">
                    Thinking...
                </div>
            </div>
        )}
        {messages.length === 0 && !isLoading && (
             <div className="text-center text-muted-foreground pt-16 animate-fade-in-up">
                <Image src="/ai-logo.png" alt="Barakah AI" width={80} height={80} className="mx-auto mb-4 rounded-full" />
                <p className="font-semibold">Welcome to BarakahAI</p>
                <p className="text-sm">Start by asking a question or selecting a prompt below.</p>
            </div>
        )}
      </main>

      <footer className="bg-background border-t p-4">
        <div className="container mx-auto max-w-2xl">
            {lastMessage?.role === 'model' && lastMessage.suggestions && lastMessage.suggestions.length > 0 && !isLoading && (
                 <div className="flex gap-2 mb-3 overflow-x-auto pb-2 -mx-2 px-2" style={{ WebkitOverflowScrolling: 'touch', scrollbarWidth: 'none' }}>
                    {lastMessage.suggestions.map((prompt) => (
                    <Button
                        key={prompt}
                        variant="outline"
                        size="sm"
                        className="shrink-0"
                        onClick={() => handleSendMessage(prompt)}
                        disabled={isLoading}
                    >
                        {prompt}
                    </Button>
                    ))}
                </div>
            )}

            {messages.length === 0 && !isLoading && (
                 <div className="flex gap-2 mb-3 overflow-x-auto pb-2 -mx-2 px-2" style={{ WebkitOverflowScrolling: 'touch', scrollbarWidth: 'none' }}>
                    {['Dua for parents', 'What is Ramadan?', 'How to pray Salah?'].map((prompt) => (
                    <Button
                        key={prompt}
                        variant="outline"
                        size="sm"
                        className="shrink-0"
                        onClick={() => handleSendMessage(prompt)}
                        disabled={isLoading}
                    >
                        {prompt}
                    </Button>
                    ))}
                </div>
            )}
          <form onSubmit={handleSubmit} className="flex items-center gap-2">
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type your message..."
              className="min-h-[40px] max-h-24 resize-none"
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSendMessage(input);
                }
              }}
              disabled={isLoading}
            />
            <Button type="submit" size="icon" disabled={!input.trim() || isLoading}>
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </div>
      </footer>
    </div>
  );
}
