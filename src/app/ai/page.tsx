
"use client";

import { useState, useRef, useEffect, FormEvent } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft, Send, CornerDownLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';

type Message = {
  id: number;
  text: string;
  sender: 'user' | 'ai';
};

const suggestionPrompts = [
  "Dua for parents",
  "What is Ramadan?",
  "How to pray Salah?",
];

export default function AiPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const chatContainerRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    chatContainerRef.current?.scrollTo({
      top: chatContainerRef.current.scrollHeight,
      behavior: 'smooth',
    });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = (text: string) => {
    if (text.trim() === '') return;

    const userMessage: Message = {
      id: Date.now(),
      text,
      sender: 'user',
    };
    
    // Immediately add user message and a placeholder AI response
    setMessages(prev => [...prev, userMessage, { id: Date.now() + 1, text: "Thinking...", sender: 'ai' }]);
    setInput('');

    // In a real app, you would call your AI flow here.
    // For now, we'll just update the placeholder after a delay.
    setTimeout(() => {
        setMessages(prev => prev.map(msg => 
            msg.text === "Thinking..." 
            ? { ...msg, text: `This is a placeholder response for "${text}". The AI model is not yet connected.` }
            : msg
        ));
    }, 1500);

  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    handleSendMessage(input);
  }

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
        {messages.map((message) => (
          <div
            key={message.id}
            className={cn(
              'flex items-end gap-3',
              message.sender === 'user' ? 'justify-end' : 'justify-start'
            )}
          >
            {message.sender === 'ai' && (
              <Avatar className="h-8 w-8">
                <AvatarImage src="/ai-logo.png" alt="BarakahAI" />
                <AvatarFallback>AI</AvatarFallback>
              </Avatar>
            )}
            <div
              className={cn(
                'max-w-xs md:max-w-md rounded-2xl p-3 text-sm shadow-md',
                message.sender === 'user'
                  ? 'bg-primary text-primary-foreground rounded-br-none'
                  : 'bg-muted text-muted-foreground rounded-bl-none',
                message.text === "Thinking..." && "animate-pulse"
              )}
            >
              {message.text}
            </div>
          </div>
        ))}
        {messages.length === 0 && (
             <div className="text-center text-muted-foreground pt-16">
                <Image src="/ai-logo.png" alt="Barakah AI" width={80} height={80} className="mx-auto mb-4 rounded-full" />
                <p className="font-semibold">Welcome to BarakahAI</p>
                <p className="text-sm">Start by asking a question or selecting a prompt below.</p>
            </div>
        )}
      </main>

      <footer className="bg-background border-t p-4">
        <div className="container mx-auto max-w-2xl">
          <div className="flex gap-2 mb-3 overflow-x-auto pb-2 -mx-2 px-2" style={{ WebkitOverflowScrolling: 'touch', scrollbarWidth: 'none' }}>
            {suggestionPrompts.map((prompt) => (
              <Button
                key={prompt}
                variant="outline"
                size="sm"
                className="shrink-0"
                onClick={() => handleSendMessage(prompt)}
              >
                {prompt}
              </Button>
            ))}
          </div>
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
            />
            <Button type="submit" size="icon" disabled={!input.trim()}>
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </div>
      </footer>
    </div>
  );
}
