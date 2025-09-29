
"use client";

import { useState, useRef, useEffect, FormEvent } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ChevronLeft, Send, CornerDownLeft, RefreshCcw } from 'lucide-react';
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

const CHAT_TIMEOUT = 25000; // 25 seconds

export default function AiPage() {
  const [messages, setMessages] = useState<ExtendedChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  const [errorState, setErrorState] = useState<{ message: string, retryable: boolean } | null>(null);


  const scrollToBottom = () => {
    chatContainerRef.current?.scrollTo({
      top: chatContainerRef.current.scrollHeight,
      behavior: 'smooth',
    });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async (text: string, isRetry: boolean = false) => {
    if (text.trim() === '' || isLoading) return;
    setErrorState(null);

    const userMessage: ChatMessage = { role: 'user', content: text };
    
    // If not retrying, add the user's message.
    // On retry, the message is already in the state.
    const newMessages: ExtendedChatMessage[] = isRetry ? messages : [...messages, userMessage];
    setMessages(newMessages);
    setInput('');
    setIsLoading(true);

    try {
      const timeoutPromise = new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error('timeout')), CHAT_TIMEOUT)
      );

      const response: ChatOutput = await Promise.race([
        chat({ history: newMessages.slice(0, -1), message: text }),
        timeoutPromise
      ]);
      
      const aiMessage: ExtendedChatMessage = {
        role: 'model',
        content: response.content,
        suggestions: response.suggestions,
      };
      setMessages([...newMessages, aiMessage]);

    } catch (error: any) {
      console.error("AI chat error:", error);
      let errorMessage = "Sorry, unable to get a response right now. Please try again later.";
      if (error.message === 'timeout') {
          errorMessage = "The request timed out. Please try again.";
      } else if (error.message && (error.message.includes('429') || error.message.includes('Quota exceeded'))) {
          errorMessage = "We're experiencing high demand right now. Please wait a moment before trying again.";
      }
      
      setErrorState({ message: errorMessage, retryable: true });
      // Keep user's message on error for retry
      // setMessages(messages); 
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
    <div className="flex flex-col h-screen bg-background animate-fade-in">
      <header className="container mx-auto p-4 flex items-center gap-4 border-b">
        <Link href="/" passHref>
          <Button variant="ghost" size="icon" aria-label="Go back to Home">
            <ChevronLeft />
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
        aria-live="polite"
      >
        {messages.map((message, index) => (
          <div
            key={index}
            className={cn(
              'flex items-end gap-3',
              message.role === 'user' ? 'justify-end animate-fade-in-up' : 'justify-start animate-fade-in-up'
            )}
            role="log"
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
         {errorState && (
            <div className="flex flex-col items-center gap-2 text-center text-destructive animate-fade-in-up">
                <p>{errorState.message}</p>
                {errorState.retryable && lastMessage.role === 'user' && (
                    <Button
                        variant="outline"
                        onClick={() => handleSendMessage(lastMessage.content, true)}
                        disabled={isLoading}
                    >
                        <RefreshCcw className="mr-2 h-4 w-4" />
                        Retry
                    </Button>
                )}
            </div>
        )}
        {messages.length === 0 && !isLoading && !errorState && (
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
                        aria-label={`Send suggestion: ${prompt}`}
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
                        aria-label={`Send suggestion: ${prompt}`}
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
              aria-label="Your message to BarakahAI"
            />
            <Button type="submit" size="icon" disabled={!input.trim() || isLoading} aria-label="Send message">
              <Send className="h-4 w-4" />
            </Button>
          </form>
          <div className="text-center text-xs text-muted-foreground mt-3">
            <p>Powered by BarakahAI. Notifications powered by Barakah PWA using Netlify Functions & KV. For scholarly or fatwa-level questions, please consult qualified scholars.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
