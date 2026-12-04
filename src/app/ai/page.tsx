
"use client";

import { useState, useRef, useEffect, FormEvent } from 'react';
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
import { recordUsage } from '@/lib/ai-usage';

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

type ChatErrorState = {
  message: string;
  retryable: boolean;
  // What to resend on retry: the prompt and the conversation it followed.
  prompt: string;
  baseMessages: ChatMessage[];
};

const NEW_CHAT_TITLE = 'New Chat';

// Shared player logic for the dua and full-answer TTS buttons.
async function playTts(
  text: string,
  audioRef: React.MutableRefObject<HTMLAudioElement | null>,
  onDone: () => void,
) {
  const response = await fetch('/api/tts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text }),
  });
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || 'Failed to generate audio.');
  }

  const audioUrl = URL.createObjectURL(await response.blob());
  const audio = new Audio(audioUrl);
  audioRef.current = audio;
  const cleanup = () => {
    URL.revokeObjectURL(audioUrl);
    onDone();
  };
  audio.onended = cleanup;
  audio.onpause = cleanup;
  await audio.play();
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
  audioRef: React.MutableRefObject<HTMLAudioElement | null>;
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
      await playTts(duaText, audioRef, () => setSpeakingMessageId(null));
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
        className="absolute -top-1 -right-1 h-7 w-7 transition-opacity sm:opacity-0 sm:group-hover/dua:opacity-100 focus-visible:opacity-100"
        onClick={handleSpeakDua}
        aria-label={isThisSpeaking ? 'Stop reading dua' : 'Read dua aloud'}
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
  setSessions: React.Dispatch<React.SetStateAction<ChatSession[]>>;
}) {
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const [errorState, setErrorState] = useState<ChatErrorState | null>(null);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const { toast } = useToast();
  const [sessionToDelete, setSessionToDelete] = useState<string | null>(null);
  const { isMobile } = useSidebar();
  
  const [speakingMessageId, setSpeakingMessageId] = useState<string | null>(null);
  const [isSpeakingLoading, setIsSpeakingLoading] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [feedback, setFeedback] = useState<Record<string, 'like' | 'dislike' | undefined>>({});


  const activeSession = sessions.find(s => s.id === activeChatId);
  const messages = activeSession?.messages || [];
  
    // Always update through the functional form: responses arrive after an
  // await, when the `sessions` captured by this render is already stale.
  const updateSession = (sessionId: string, update: (session: ChatSession) => ChatSession) => {
    setSessions(prev => prev.map(s => (s.id === sessionId ? update(s) : s)));
  };
  
  const scrollToBottom = () => {
    chatContainerRef.current?.scrollTo({
      top: chatContainerRef.current.scrollHeight,
      behavior: 'smooth',
    });
  };

  useEffect(() => {
    scrollToBottom();
  }, [activeSession?.messages, isLoading]);

  useEffect(() => {
    return () => audioRef.current?.pause();
  }, []);

  const handleSendMessage = async (text: string, baseMessages: ChatMessage[] = messages) => {
    const chatId = activeChatId;
    if (!chatId || text.trim() === '' || isLoading) return;
    setErrorState(null);
    setSuggestions([]);

    const userMessage: ChatMessage = { role: 'user', content: text };
    const apiHistory = baseMessages.map(msg => ({
      role: msg.role,
      content: typeof msg.content === 'string' ? msg.content : msg.content.summary,
    }));

    updateSession(chatId, s => ({ ...s, messages: [...baseMessages, userMessage] }));
    setInput('');
    setIsLoading(true);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), CHAT_TIMEOUT);
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            history: apiHistory,
            prompt: text
        }),
        signal: controller.signal,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'The AI service failed to respond.');
      }

      const { usage, ...structuredContent } = (await response.json()) as StructuredResponse & {
        usage?: { model: string; promptTokens: number; completionTokens: number };
      };
      if (usage) {
        recordUsage({ timestamp: Date.now(), ...usage });
      }

      const assistantMessage: ChatMessage = { role: 'assistant', content: structuredContent };
      updateSession(chatId, s => ({
        ...s,
        messages: [...s.messages, assistantMessage],
        // Name a new chat after the first answer's title.
        title: s.title === NEW_CHAT_TITLE && structuredContent.title ? structuredContent.title : s.title,
      }));
    } catch (err: any) {
        console.error(err);
        let errorMessage = "Sorry, something went wrong.";
        if (err.name === 'AbortError') {
            errorMessage = "The request timed out. Please try again.";
        } else if (err.message) {
            errorMessage = err.message;
        }

        setErrorState({ message: errorMessage, retryable: true, prompt: text, baseMessages });
        // Revert to the conversation as it was before this attempt.
        updateSession(chatId, s => ({ ...s, messages: baseMessages }));
    } finally {
      clearTimeout(timeoutId);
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
      if (errorState) {
          handleSendMessage(errorState.prompt, errorState.baseMessages);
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
      title: NEW_CHAT_TITLE,
      messages: [],
      createdAt: Date.now(),
    };
    setSessions(prev => [newSession, ...prev]);
    setActiveChatId(newSession.id);
    setErrorState(null);
  }

  const handleDeleteSession = (sessionId: string) => {
    const newSessions = sessions.filter(s => s.id !== sessionId);
    setSessions(newSessions);

    if (activeChatId === sessionId) {
      setErrorState(null);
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
    navigator.clipboard.writeText(textToCopy)
      .then(() => toast({ title: 'Copied to clipboard' }))
      .catch(() => toast({ variant: 'destructive', title: 'Copy failed' }));
  };

  const handleFeedback = (messageId: string, type: 'like' | 'dislike') => {
    setFeedback(prev => ({
      ...prev,
      [messageId]: prev[messageId] === type ? undefined : type,
    }));
  };
  
  const handleRegenerate = () => {
    let lastUserIndex = -1;
    for (let i = messages.length - 1; i >= 0; i--) {
      if (messages[i].role === 'user') { lastUserIndex = i; break; }
    }
    const lastUserMessage = messages[lastUserIndex];
    if (!lastUserMessage || typeof lastUserMessage.content !== 'string') return;

    // Resend the last question on top of the conversation that preceded it,
    // replacing both it and the answer being regenerated.
    handleSendMessage(lastUserMessage.content, messages.slice(0, lastUserIndex));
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
        await playTts(textToSpeak, audioRef, () => setSpeakingMessageId(null));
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
                        className="absolute right-2 top-1/2 -translate-y-1/2 h-7 w-7 sm:opacity-0 sm:group-hover/menu-item:opacity-100 focus-visible:opacity-100"
                        onClick={() => setSessionToDelete(session.id)}
                        aria-label={`Delete chat ${session.title}`}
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
                        <Button variant="ghost" size="icon" className="h-7 w-7" aria-label="Copy answer" onClick={() => handleCopy(message.content as StructuredResponse)}><Copy className="h-4 w-4"/></Button>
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
            <Button type="submit" size="icon" className="rounded-full flex-shrink-0" aria-label="Send message" disabled={isLoading || input.trim() === ''}>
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
    let loaded: ChatSession[] = [];
    try {
      const savedSessions = localStorage.getItem(CHAT_SESSIONS_KEY);
      if (savedSessions) {
        const parsed = JSON.parse(savedSessions);
        if (Array.isArray(parsed)) loaded = parsed;
      }
    } catch (error) {
      console.error("Failed to load chat history from localStorage", error);
    }

    if (loaded.length === 0) {
      loaded = [{ id: `chat-${Date.now()}`, title: NEW_CHAT_TITLE, messages: [], createdAt: Date.now() }];
    }
    setSessions(loaded);
    setActiveChatId(loaded[0].id);
    setIsInitialLoad(false);
  }, []);

  // Save sessions to localStorage
  useEffect(() => {
    if (!isInitialLoad) {
      try {
        const sessionsToSave = sessions.filter(s => s.messages.length > 0 || s.title !== NEW_CHAT_TITLE);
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
