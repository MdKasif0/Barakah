
"use client";

import { useState, useRef, useEffect, FormEvent } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ChevronLeft, Send, RefreshCcw, MoreVertical, Download, Copy, Plus, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import { Skeleton } from '@/components/ui/skeleton';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useToast } from '@/hooks/use-toast';
import { chat, ChatInput, ChatMessage } from '@/ai/flows/chat-flow';


const CHAT_TIMEOUT = 25000; // 25 seconds
const HISTORY_KEY = 'barakah-ai-chat-history';

export default function AiPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const [errorState, setErrorState] = useState<{ message: string, retryable: boolean } | null>(null);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const { toast } = useToast();

  // Load history from localStorage on initial render
  useEffect(() => {
    try {
      const savedHistory = localStorage.getItem(HISTORY_KEY);
      if (savedHistory) {
        setMessages(JSON.parse(savedHistory));
      }
    } catch (error) {
      console.error("Failed to load chat history from localStorage", error);
    }
  }, []);

  // Save history to localStorage whenever messages change
  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(messages));
    } catch (error) {
      console.error("Failed to save chat history to localStorage", error);
    }
  }, [messages]);


  const scrollToBottom = () => {
    chatContainerRef.current?.scrollTo({
      top: chatContainerRef.current.scrollHeight,
      behavior: 'smooth',
    });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSendMessage = async (text: string) => {
    if (text.trim() === '' || isLoading) return;
    setErrorState(null);
    setSuggestions([]);

    const userMessage: ChatMessage = { role: 'user', content: text };
    const newMessages: ChatMessage[] = [...messages, userMessage];

    setMessages(newMessages);
    setInput('');
    setIsLoading(true);

    try {
      const timeoutPromise = new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error('timeout')), CHAT_TIMEOUT)
      );

      const chatInput: ChatInput = {
          history: newMessages.slice(0, -1), // Send all but the last message as history
          message: text
      };

      const response = await Promise.race([
        chat(chatInput),
        timeoutPromise
      ]);

      const assistantMessage: ChatMessage = { role: 'model', content: response.content };
      setMessages(prev => [...prev, assistantMessage]);
      setSuggestions(response.suggestions || []);

    } catch (err: any) {
        console.error(err);
        let errorMessage = "Sorry, something went wrong.";
        if (err.message === 'timeout') {
            errorMessage = "The request timed out. Please try again.";
        } else if (err.message.includes('API key')) {
            errorMessage = "Could not connect to the AI service. Please check your connection or API key.";
        }
        
        setErrorState({ message: errorMessage, retryable: true });
        // Revert to the state before sending the new message by removing the user's last message
        setMessages(prev => prev.slice(0, -1));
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
  }

  const handleRetry = () => {
      const lastUserMessage = messages.findLast(m => m.role === 'user');
      if (lastUserMessage) {
          handleSendMessage(lastUserMessage.content);
      }
  };

  const handleExportChat = () => {
    if (messages.length === 0) {
      toast({ variant: 'destructive', title: 'Cannot Export', description: 'There are no messages to export.' });
      return;
    }
    const dataStr = JSON.stringify(messages, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    const exportFileDefaultName = `barakah-ai-chat-${new Date().toISOString()}.json`;

    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
    toast({ title: 'Exported!', description: 'Your chat has been downloaded as a JSON file.' });
  };
  
  const handleCopyChat = () => {
    if (messages.length === 0) {
      toast({ variant: 'destructive', title: 'Cannot Copy', description: 'There are no messages to copy.' });
      return;
    }
    const chatText = messages
      .map(msg => `${msg.role === 'user' ? 'You' : 'BarakahAI'}: ${msg.content}`)
      .join('\n\n');
      
    navigator.clipboard.writeText(chatText).then(() => {
      toast({ title: 'Copied!', description: 'The conversation has been copied to your clipboard.' });
    }).catch(err => {
      console.error('Failed to copy chat:', err);
      toast({ variant: 'destructive', title: 'Copy Failed', description: 'Could not copy the conversation.' });
    });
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
         <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon">
                    <MoreVertical />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
                <DropdownMenuItem onClick={handleExportChat}>
                    <Download className="mr-2 h-4 w-4" />
                    <span>Export Chat (JSON)</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleCopyChat}>
                    <Copy className="mr-2 h-4 w-4" />
                    <span>Copy Conversation</span>
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
      </header>

      <div ref={chatContainerRef} className="flex-1 overflow-y-auto p-4 space-y-6">
        {messages.length === 0 && !isLoading && (
             <div className="text-center text-muted-foreground pt-16 animate-fade-in-up">
                <Image src="/ai-logo.png" alt="BarakahAI Logo" width={80} height={80} className="mx-auto mb-4 rounded-full" />
                <p className="text-lg font-medium">How can I help you today?</p>
            </div>
        )}
        {messages.map((message, index) => (
          <div
            key={index}
            className={cn(
              'flex items-end gap-2 animate-fade-in-up',
              message.role === 'user' ? 'justify-end' : 'justify-start'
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
                'max-w-md rounded-2xl p-3 text-sm md:text-base',
                message.role === 'user'
                  ? 'bg-primary text-primary-foreground rounded-br-none'
                  : 'bg-muted text-foreground rounded-bl-none'
              )}
            >
              <p className="whitespace-pre-wrap">{message.content}</p>
            </div>
            {message.role === 'user' && (
              <Avatar className="h-8 w-8">
                <AvatarImage />
                <AvatarFallback>You</AvatarFallback>
              </Avatar>
            )}
          </div>
        ))}
         {isLoading && (
            <div className="flex items-end gap-2 justify-start animate-fade-in-up">
                <Avatar className="h-8 w-8">
                    <AvatarImage src="/ai-logo.png" alt="BarakahAI" />
                    <AvatarFallback>AI</AvatarFallback>
                </Avatar>
                <div className="max-w-md rounded-2xl p-3 bg-muted text-foreground rounded-bl-none space-y-2">
                    <Skeleton className="h-4 w-48 bg-muted-foreground/20" />
                    <Skeleton className="h-4 w-32 bg-muted-foreground/20" />
                </div>
            </div>
        )}
         {errorState && (
            <div className="flex justify-center animate-fade-in-up">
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

       <div className="px-4 pb-2">
         {suggestions.length > 0 && (
             <div className="flex gap-2 mb-2 overflow-x-auto pb-2">
                {suggestions.map((s, i) => (
                    <Button key={i} variant="outline" size="sm" className="rounded-full whitespace-nowrap" onClick={() => handleSuggestionClick(s)}>
                        <Sparkles className="h-4 w-4 mr-2 text-primary" />
                        {s}
                    </Button>
                ))}
            </div>
         )}
      </div>

      <div className="p-4 bg-background border-t">
        <form onSubmit={handleSubmit} className="container mx-auto flex items-center gap-2">
            <Button type="button" variant="ghost" size="icon" className="flex-shrink-0">
                <Plus className="h-5 w-5" />
            </Button>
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
