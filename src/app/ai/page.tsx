
"use client";

import { useState, useRef, useEffect, FormEvent, useCallback } from 'react';
import Link from 'next/link';
import { 
  SidebarProvider, 
  Sidebar, 
  SidebarTrigger, 
  SidebarContent, 
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  useSidebar
} from '@/components/ui/sidebar';
import { 
  MessageCircle, 
  Send, 
  RefreshCcw, 
  MoreVertical, 
  Download, 
  Copy, 
  Plus, 
  Sparkles,
  PanelLeft,
  ThumbsUp,
  ThumbsDown,
  Volume2,
  Trash2,
  FileEdit,
  ChevronLeft,
  BookOpen,
  Link as LinkIcon,
  Pause,
  Loader2
} from 'lucide-react';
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
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { useToast } from '@/hooks/use-toast';
import Image from 'next/image';
import { Badge } from '@/components/ui/badge';

const CHAT_TIMEOUT = 25000; // 25 seconds
const CHAT_SESSIONS_KEY = 'barakah-ai-chat-sessions';

// Matches the JSON structure from the system prompt
type StructuredResponse = {
  status: 'ok' | 'off_topic' | 'uncertain';
  title: string;
  summary: string;
  details: string;
  dua: string;
  references: { type: string; text: string; url?: string }[];
  disclaimer: string;
  meta: { confidence: number; source_hint: string };
};

type ChatMessage = {
  role: 'user' | 'assistant';
  content: string | StructuredResponse; // User content is string, assistant is structured
};

type ChatSession = {
  id: string;
  title: string;
  messages: ChatMessage[];
  createdAt: number;
}


// DuaBlock Component for handling specific dua TTS
function DuaBlock({
  duaText,
  messageId,
  speakingMessageId,
  setSpeakingMessageId,
  isSpeakingLoading,
  setIsSpeakingLoading,
  audioRef
}: {
  duaText: string;
  messageId: string;
  speakingMessageId: string | null;
  setSpeakingMessageId: (id: string | null) => void;
  isSpeakingLoading: boolean;
  setIsSpeakingLoading: (loading: boolean) => void;
  audioRef: React.RefObject<HTMLAudioElement | null>;
}) {
  const { toast } = useToast();
  const duaMessageId = `${messageId}-dua`;
  const isThisSpeaking = speakingMessageId === duaMessageId;

  const handleSpeakDua = async () => {
    if (isThisSpeaking) {
      if (audioRef.current) {
        audioRef.current.pause();
      }
      setSpeakingMessageId(null);
      return;
    }

    if (audioRef.current) {
      audioRef.current.pause();
    }

    setIsSpeakingLoading(true);
    setSpeakingMessageId(duaMessageId);
    try {
      const response = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: duaText }),
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to generate audio.');
      }

      const audioBlob = await response.blob();
      const audioUrl = URL.createObjectURL(audioBlob);
      const audio = new Audio(audioUrl);
      audioRef.current = audio;
      audio.play();

      audio.onended = () => {
        setSpeakingMessageId(null);
        URL.revokeObjectURL(audioUrl);
      };
      audio.onpause = () => {
        setSpeakingMessageId(null);
        if (audioRef.current) URL.revokeObjectURL(audioRef.current.src);
      };

    } catch (err: any) {
      console.error(err);
      toast({ variant: 'destructive', title: 'Could not play audio.', description: err.message });
      setSpeakingMessageId(null);
    } finally {
      setIsSpeakingLoading(false);
    }
  };

  return (
    <blockquote className="border-l-4 border-primary pl-4 italic relative group/dua">
      {duaText}
      <Button
        variant="ghost"
        size="icon"
        className="absolute -top-1 -right-1 h-7 w-7 opacity-0 group-hover/dua:opacity-100 transition-opacity"
        onClick={handleSpeakDua}
        disabled={isSpeakingLoading && !isThisSpeaking}
      >
        {isSpeakingLoading && isThisSpeaking ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : isThisSpeaking ? (
          <Pause className="h-4 w-4" />
        ) : (
          <Volume2 className="h-4 w-4" />
        )}
      </Button>
    </blockquote>
  );
}


function AiChat({
  activeChatId,
  setActiveChatId,
  sessions,
  setSessions,
}: {
  activeChatId: string | null;
  setActiveChatId: (id: string) => void;
  sessions: ChatSession[];
  setSessions: (sessions: ChatSession[]) => void;
}) {
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const [errorState, setErrorState] = useState<{ message: string, retryable: boolean } | null>(null);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const { toast } = useToast();
  const [sessionToDelete, setSessionToDelete] = useState<string | null>(null);
  const { isMobile } = useSidebar();
  
  const [speakingMessageId, setSpeakingMessageId] = useState<string | null>(null);
  const [isSpeakingLoading, setIsSpeakingLoading] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [feedback, setFeedback] = useState<Record<string, 'like' | 'dislike'>>({});


  const activeSession = sessions.find(s => s.id === activeChatId);
  const messages = activeSession?.messages || [];
  
  const updateActiveSession = (update: Partial<ChatSession>) => {
    if (!activeChatId) return;
    setSessions(sessions.map(s => s.id === activeChatId ? { ...s, ...update } : s));
  };
  
  const setMessages = (newMessages: ChatMessage[]) => {
    updateActiveSession({ messages: newMessages });
  };
  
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
    
    // Filter history to only include string content for the API call
    const apiHistory = messages
        .map(msg => ({
            role: msg.role,
            content: typeof msg.content === 'string' ? msg.content : msg.content.summary // Fallback for structured content
        }))
        .filter(msg => typeof msg.content === 'string');

    const newMessages: ChatMessage[] = [...messages, userMessage];

    setMessages(newMessages);
    setInput('');
    setIsLoading(true);

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), CHAT_TIMEOUT);

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            history: apiHistory,
            prompt: text
        }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'The AI service failed to respond.');
      }
      
      const structuredContent: StructuredResponse = await response.json();

      const assistantMessage: ChatMessage = { role: 'assistant', content: structuredContent };
      setMessages([...newMessages, assistantMessage]);

      // If this is the first AI message in a new chat, update the session title
      if (activeSession && activeSession.messages.length === 1 && structuredContent.title) {
        if (activeSession.title.startsWith('New Chat')) {
          updateActiveSession({ title: structuredContent.title });
        }
      }

    } catch (err: any) {
        console.error(err);
        let errorMessage = "Sorry, something went wrong.";
        if (err.name === 'AbortError') {
            errorMessage = "The request timed out. Please try again.";
        } else if (err.message) {
            errorMessage = err.message;
        }
        
        setErrorState({ message: errorMessage, retryable: true });
        // Revert messages on error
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
  }

  const handleRetry = () => {
      const lastUserMessage = messages.findLast(m => m.role === 'user');
      if (lastUserMessage && typeof lastUserMessage.content === 'string') {
          // Remove the failed attempt message if any was added.
          setMessages(messages.slice(0,-1));
          handleSendMessage(lastUserMessage.content);
      }
  };

  const handleExportChat = () => {
    if (!activeSession || activeSession.messages.length === 0) {
      toast({ variant: 'destructive', title: 'Cannot Export', description: 'There are no messages to export.' });
      return;
    }
    const dataStr = JSON.stringify(activeSession, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    const exportFileDefaultName = `barakah-ai-chat-${activeSession.title.replace(/\s/g, '_')}.json`;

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
      .map(msg => {
          if(msg.role === 'user') {
              return `You: ${msg.content}`
          } else if (typeof msg.content === 'object') {
              return `BarakahAI: ${msg.content.title}\n${msg.content.summary}`;
          }
          return '';
      })
      .join('\n\n');
      
    navigator.clipboard.writeText(chatText).then(() => {
      toast({ title: 'Copied!', description: 'The conversation has been copied to your clipboard.' });
    }).catch(err => {
      console.error('Failed to copy chat:', err);
      toast({ variant: 'destructive', title: 'Copy Failed', description: 'Could not copy the conversation.' });
    });
  };

  const startNewChat = () => {
    const newSession: ChatSession = {
      id: `chat-${Date.now()}`,
      title: `New Chat`,
      messages: [],
      createdAt: Date.now(),
    };
    setSessions([newSession, ...sessions]);
    setActiveChatId(newSession.id);
  }

  const handleDeleteSession = (sessionId: string) => {
    const newSessions = sessions.filter(s => s.id !== sessionId);
    setSessions(newSessions);

    if (activeChatId === sessionId) {
      if (newSessions.length > 0) {
        setActiveChatId(newSessions[0].id);
      } else {
        startNewChat();
      }
    }
    setSessionToDelete(null);
  };
  
  const handleCopy = (content: StructuredResponse) => {
    const textToCopy = `${content.title}\n\n${content.summary}\n\n${content.details || ''}\n\n${content.dua || ''}`.trim();
    navigator.clipboard.writeText(textToCopy);
    toast({ title: 'Copied to clipboard' });
  };

  const handleFeedback = (messageId: string, type: 'like' | 'dislike') => {
    setFeedback(prev => ({
      ...prev,
      [messageId]: prev[messageId] === type ? undefined : type,
    }));
  };
  
  const handleRegenerate = () => {
    const lastUserMessage = messages.findLast(msg => msg.role === 'user');
    if (!lastUserMessage || typeof lastUserMessage.content !== 'string') return;

    // Remove the last AI response if it exists
    const newMessages = messages.slice(0, messages.length - 1);
    setMessages(newMessages);

    // Resend the last user message
    handleSendMessage(lastUserMessage.content);
  };

  const handleSpeak = async (message: ChatMessage, messageId: string) => {
    if (speakingMessageId === messageId) {
        if (audioRef.current) {
            audioRef.current.pause();
        }
        setSpeakingMessageId(null);
        return;
    }
    
    if (audioRef.current) {
        audioRef.current.pause();
    }

    const content = message.content as StructuredResponse;
    const partsToSpeak = [];
    if (content.summary) {
        partsToSpeak.push("Summary.");
        partsToSpeak.push(content.summary);
    }
    if (content.status !== 'off_topic') {
        if (content.details) {
            partsToSpeak.push("Details.");
            partsToSpeak.push(content.details);
        }
    }

    const textToSpeak = partsToSpeak.join(' ');

    setIsSpeakingLoading(true);
    setSpeakingMessageId(messageId);
    try {
        const response = await fetch('/api/tts', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: textToSpeak }),
        });
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Failed to generate audio.');
        }
        
        const audioBlob = await response.blob();
        const audioUrl = URL.createObjectURL(audioBlob);
        
        const audio = new Audio(audioUrl);
        audioRef.current = audio;
        audio.play();

        audio.onended = () => {
            setSpeakingMessageId(null);
            URL.revokeObjectURL(audioUrl);
        };
        audio.onpause = () => {
            setSpeakingMessageId(null);
            if(audioRef.current) URL.revokeObjectURL(audioRef.current.src);
        };

    } catch (err: any) {
        console.error(err);
        toast({ variant: 'destructive', title: 'Could not play audio.', description: err.message });
        setSpeakingMessageId(null);
    } finally {
        setIsSpeakingLoading(false);
    }
  };


  return (
    <div className="flex h-screen bg-background">
      <Sidebar side="left" collapsible={isMobile ? "offcanvas" : "icon"}>
        <SidebarContent className="p-0">
          <SidebarHeader className="p-2 border-b">
              <div className="flex justify-between items-center">
                  <h2 className="text-lg font-semibold px-2">Chat History</h2>
                   <Button variant="ghost" size="icon" onClick={startNewChat}>
                      <FileEdit className="h-5 w-5" />
                  </Button>
              </div>
          </SidebarHeader>
           <div data-sidebar="content" className="flex min-h-0 flex-1 flex-col gap-2 overflow-auto p-2">
            {sessions.length > 0 ? (
              <SidebarMenu>
                {sessions.map(session => (
                   <SidebarMenuItem key={session.id} className="group/menu-item">
                    <SidebarMenuButton
                      onClick={() => setActiveChatId(session.id)}
                      isActive={activeChatId === session.id}
                      className="truncate"
                    >
                      <MessageCircle className="h-4 w-4" />
                      <span className="truncate flex-1">{session.title}</span>
                    </SidebarMenuButton>
                     <Button
                        variant="ghost"
                        size="icon"
                        className="absolute right-2 top-1/2 -translate-y-1/2 h-7 w-7 opacity-0 group-hover/menu-item:opacity-100"
                        onClick={() => setSessionToDelete(session.id)}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            ) : (
              <div className="p-4 text-center text-sm text-muted-foreground">
                No chat history yet. Start a new conversation!
              </div>
            )}
           </div>
        </SidebarContent>
      </Sidebar>
      <div className="flex flex-col flex-1">
        <header className="container mx-auto max-w-4xl p-4 flex items-center justify-between">
           <div className="flex items-center gap-3">
             <Link href="/home" passHref>
                <Button variant="ghost" size="icon">
                    <ChevronLeft />
                </Button>
            </Link>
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
          <div className="flex items-center gap-2">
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
           <SidebarTrigger className="md:hidden" />
          </div>
        </header>

        <div ref={chatContainerRef} className="flex-1 overflow-y-auto p-4 space-y-8 container mx-auto max-w-4xl">
          {messages.length === 0 && !isLoading && (
               <div className="text-center text-muted-foreground pt-16 animate-fade-in-up">
                  <Image src="/ai-logo.png" alt="BarakahAI Logo" width={80} height={80} className="mx-auto mb-4 rounded-full" />
                  <p className="text-lg font-medium">How can I help you today?</p>
              </div>
          )}
          {messages.map((message, index) => {
            const messageId = `${activeChatId}-${index}`;
            return (
              <div
                key={messageId}
                className={cn(
                  'flex gap-2 animate-fade-in-up',
                  message.role === 'user' ? 'justify-end' : 'justify-start'
                )}
              >
                {message.role === 'assistant' && (
                  <Avatar className="h-8 w-8 self-start">
                    <AvatarImage src="/ai-logo.png" alt="BarakahAI" />
                    <AvatarFallback>AI</AvatarFallback>
                  </Avatar>
                )}
                <div className={cn("max-w-xl space-y-2", message.role === 'user' && 'flex items-end flex-col')}>
                  {typeof message.content === 'string' ? (
                    <div className="rounded-2xl p-3 text-sm md:text-base bg-primary text-primary-foreground rounded-br-none">
                       <p className="whitespace-pre-wrap">{message.content}</p>
                    </div>
                  ) : (
                    <div className="rounded-2xl p-4 text-sm md:text-base bg-transparent text-foreground border space-y-4">
                       <div className="space-y-2">
                            <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Summary</h4>
                            <p className="whitespace-pre-wrap">{message.content.summary}</p>
                       </div>
                        {message.content.details && message.content.status !== 'off_topic' && (
                           <div className="space-y-2 border-t pt-4">
                                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Details</h4>
                                <p className="text-muted-foreground whitespace-pre-wrap">{message.content.details}</p>
                           </div>
                        )}
                        {message.content.dua && message.content.status !== 'off_topic' && (
                          <DuaBlock
                            duaText={message.content.dua}
                            messageId={messageId}
                            speakingMessageId={speakingMessageId}
                            setSpeakingMessageId={setSpeakingMessageId}
                            isSpeakingLoading={isSpeakingLoading}
                            setIsSpeakingLoading={setIsSpeakingLoading}
                            audioRef={audioRef}
                          />
                        )}
                        {message.content.references && message.content.references.length > 0 && message.content.status !== 'off_topic' && (
                            <div className="flex flex-wrap gap-2">
                                {message.content.references.map((ref, i) => (
                                    <Badge key={i} variant="secondary">
                                        {ref.url ? (
                                            <a href={ref.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1">
                                                {ref.type === 'quran' || ref.type === 'hadith' ? <BookOpen className="h-3 w-3" /> : <LinkIcon className="h-3 w-3" />}
                                                {ref.text}
                                            </a>
                                        ) : (
                                            <span className="flex items-center gap-1">
                                              {ref.type === 'quran' || ref.type === 'hadith' ? <BookOpen className="h-3 w-3" /> : <LinkIcon className="h-3 w-3" />}
                                              {ref.text}
                                            </span>
                                        )}
                                    </Badge>
                                ))}
                            </div>
                        )}
                        <p className="text-xs text-muted-foreground pt-2 border-t mt-4">{message.content.disclaimer}</p>
                    </div>
                  )}
                   {message.role === 'assistant' && typeof message.content === 'object' && (
                    <div className="flex gap-1 items-center text-muted-foreground">
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleCopy(message.content as StructuredResponse)}><Copy className="h-4 w-4"/></Button>
                        <Button variant="ghost" size="icon" className={cn("h-7 w-7", feedback[messageId] === 'like' && "text-primary")} onClick={() => handleFeedback(messageId, 'like')}><ThumbsUp className="h-4 w-4"/></Button>
                        <Button variant="ghost" size="icon" className={cn("h-7 w-7", feedback[messageId] === 'dislike' && "text-destructive")} onClick={() => handleFeedback(messageId, 'dislike')}><ThumbsDown className="h-4 w-4"/></Button>
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleSpeak(message, messageId)} disabled={isSpeakingLoading && speakingMessageId !== messageId}>
                           {isSpeakingLoading && speakingMessageId === messageId ? <Loader2 className="h-4 w-4 animate-spin" /> : speakingMessageId === messageId ? <Pause className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                        </Button>
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={handleRegenerate}><RefreshCcw className="h-4 w-4"/></Button>
                    </div>
                  )}
                </div>
              </div>
            )
          })}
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

         <div className="px-4 pb-2 container mx-auto max-w-4xl">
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

        <div className="p-4 bg-transparent container mx-auto max-w-4xl">
          <form onSubmit={handleSubmit} className="flex items-center gap-2 bg-muted/50 rounded-full p-2 border">
              <Button type="button" variant="ghost" size="icon" className="flex-shrink-0 rounded-full">
                  <Plus className="h-5 w-5" />
              </Button>
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask BarakahAI..."
              className="flex-1 resize-none rounded-full bg-transparent border-none focus-visible:ring-0 focus-visible:ring-offset-0"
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
      <AlertDialog open={!!sessionToDelete} onOpenChange={(open) => !open && setSessionToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete this chat session. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => sessionToDelete && handleDeleteSession(sessionToDelete)} className="bg-destructive hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export default function AiPage() {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [isInitialLoad, setIsInitialLoad] = useState(true);

  // Load sessions from localStorage
  useEffect(() => {
    try {
      const savedSessions = localStorage.getItem(CHAT_SESSIONS_KEY);
      if (savedSessions) {
        const parsedSessions: ChatSession[] = JSON.parse(savedSessions);
        if (parsedSessions.length > 0) {
          setSessions(parsedSessions);
          setActiveChatId(parsedSessions[0].id);
        } else {
          startNewChat();
        }
      } else {
        startNewChat();
      }
    } catch (error) {
      console.error("Failed to load chat history from localStorage", error);
      startNewChat();
    }
    setIsInitialLoad(false);
  }, []);

  const startNewChat = useCallback(() => {
    setSessions(prev => {
      const newSession: ChatSession = {
        id: `chat-${Date.now()}`,
        title: `New Chat`,
        messages: [],
        createdAt: Date.now(),
      };
      // Prevent adding a new "New Chat" if one already exists and is empty
      const firstSession = prev[0];
      if (firstSession && firstSession.title === 'New Chat' && firstSession.messages.length === 0) {
        setActiveChatId(firstSession.id);
        return prev;
      }
      
      const newSessions = [newSession, ...prev];
      setActiveChatId(newSession.id);
      return newSessions;
    });
  }, []);

  // Save sessions to localStorage
  useEffect(() => {
    if (!isInitialLoad) {
      try {
        const sessionsToSave = sessions.filter(s => s.messages.length > 0 || s.title !== "New Chat");
        localStorage.setItem(CHAT_SESSIONS_KEY, JSON.stringify(sessionsToSave));
      } catch (error) {
        console.error("Failed to save chat history to localStorage", error);
      }
    }
  }, [sessions, isInitialLoad]);

  if (isInitialLoad) {
    return (
        <div className="flex h-screen w-full items-center justify-center">
            <div className="flex flex-col items-center gap-4">
                <Skeleton className="h-16 w-16 rounded-full" />
                <p className="text-muted-foreground">Loading chats...</p>
            </div>
        </div>
    );
  }

  return (
    <SidebarProvider>
      <AiChat 
        activeChatId={activeChatId}
        setActiveChatId={setActiveChatId}
        sessions={sessions}
        setSessions={setSessions}
      />
    </SidebarProvider>
  )
}
