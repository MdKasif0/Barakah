
"use client";

import { useState, useRef, useEffect, FormEvent } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ChevronLeft, Send, RefreshCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import { openRouterChat, type OpenRouterMessage } from '@/lib/openrouter';

const CHAT_TIMEOUT = 25000; // 25 seconds

// Suggestions are now handled client-side
interface ExtendedChatMessage extends OpenRouterMessage {
    suggestions?: string[];
}

export default function AiPage() {
  const [messages, setMessages] = useState<ExtendedChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const chatContainerRef = useRef<HTMLDivElement>(null);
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

    const userMessage: OpenRouterMessage = { role: 'user', content: text };
    const newMessages: ExtendedChatMessage[] = isRetry ? messages : [...messages, userMessage];
    
    // We only need role and content for the history sent to the API
    const apiHistory = newMessages.slice(0, -1).map(({role, content}) => ({role, content}));

    setMessages(newMessages);
    setInput('');
    setIsLoading(true);

    try {
      const timeoutPromise = new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error('timeout')), CHAT_TIMEOUT)
      );

      const responseContent = await Promise.race([
        openRouterChat({ history: apiHistory, prompt: text }),
        timeoutPromise
      ]);
      
      // Simple suggestion extraction - this can be improved
      const contentParts = responseContent.split('\n');
      const mainContent = contentParts.filter(p => !p.startsWith('1.') && !p.startsWith('2.') && !p.startsWith('3.')).join('\n').trim();
      const suggestions = contentParts.filter(p => p.startsWith('1.') || p.startsWith('2.') || p.startsWith('3.')).map(p => p.substring(2).trim());

      const assistantMessage: ExtendedChatMessage = { role: 'assistant', content: mainContent, suggestions };
      setMessages(prev => [...prev, assistantMessage]);

    } catch (err: any) {
      console.error(err);
      let errorMessage = "Sorry, something went wrong.";
      if (err.message === 'timeout') {
          errorMessage = "The request timed out. Please try again.";
      } else if (err.message.includes('API request failed')) {
          errorMessage = "Could not connect to the AI service. Please check your connection or API key.";
      }
      setErrorState({ message: errorMessage, retryable: true });
      // Revert to the state before sending the message
      setMessages(messages);
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    handleSendMessage(input);
  }

  const handleSuggestionClick = (suggestion: string) => {
    handleSendMessage(suggestion);
  };

  const handleRetry = () => {
      const lastUserMessage = messages.findLast(m => m.role === 'user');
      if (lastUserMessage) {
          const messagesWithoutLastError = messages.filter(m => m.role !== 'user' || m.content !== lastUserMessage.content);
          setMessages(messagesWithoutLastError);
          handleSendMessage(lastUserMessage.content, true);
      }
  };


  return (
    <div className="flex flex-col h-screen bg-background">
      <header className="container mx-auto p-4 flex items-center justify-between border-b">
         <div className="flex items-center gap-2">
            <Link href="/" passHref>
                <Button variant="ghost" size="icon">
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
                    <p className="text-xs text-muted-foreground flex items-center">
                        <span className="relative flex h-2 w-2 mr-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                        </span>
                        Online
                    </p>
                </div>
            </div>
        </div>
      </header>

      <div ref={chatContainerRef} className="flex-1 overflow-y-auto p-4 space-y-6">
        {messages.length === 0 && (
             <div className="text-center text-muted-foreground pt-16">
                <Image src="/ai-logo.png" alt="BarakahAI Logo" width={80} height={80} className="mx-auto mb-4 rounded-full" />
                <p className="text-lg font-medium">How can I help you today?</p>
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
            {message.role === 'assistant' && (
              <Avatar className="h-8 w-8">
                <AvatarImage src="/ai-logo.png" alt="BarakahAI" />
                <AvatarFallback>AI</AvatarFallback>
              </Avatar>
            )}
            <div
              className={cn(
                'max-w-md rounded-2xl p-3 text-sm md:text-base',
                message.role === 'user'
                  ? 'bg-primary text-primary-foreground rounded-br-none'
                  : 'bg-muted text-foreground rounded-bl-none'
              )}
            >
              <p className="whitespace-pre-wrap">{message.content}</p>
              {message.role === 'assistant' && message.suggestions && message.suggestions.length > 0 && (
                <div className="mt-4 space-y-2">
                    {message.suggestions.map((suggestion, i) => (
                        <Button key={i} variant="outline" size="sm" className="w-full text-left justify-start h-auto" onClick={() => handleSuggestionClick(suggestion)}>
                           {suggestion}
                        </Button>
                    ))}
                </div>
              )}
            </div>
            {message.role === 'user' && (
              <Avatar className="h-8 w-8">
                <AvatarImage />
                <AvatarFallback>You</AvatarFallback>
              </Avatar>
            )}
          </div>
        ))}
         {errorState && (
            <div className="flex justify-center">
                <div className="text-center text-destructive-foreground bg-destructive/80 p-3 rounded-lg">
                    <p>{errorState.message}</p>
                    {errorState.retryable && (
                        <Button variant="ghost" size="sm" className="mt-2 hover:bg-destructive-foreground/20" onClick={handleRetry}>
                            <RefreshCcw className="mr-2 h-4 w-4" /> Try Again
                        </Button>
                    )}
                </div>
            </div>
        )}
      </div>

      <div className="p-4 bg-background border-t">
        <form onSubmit={handleSubmit} className="container mx-auto flex items-center gap-2">
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about Duas, meanings, or Islamic knowledge..."
            className="flex-1 resize-none rounded-full"
            rows={1}
            disabled={isLoading}
             onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSubmit(e);
                }
            }}
          />
          <Button type="submit" size="icon" className="rounded-full flex-shrink-0" disabled={isLoading || input.trim() === ''}>
            <Send className="h-5 w-5" />
          </Button>
        </form>
      </div>
    </div>
  );
}

