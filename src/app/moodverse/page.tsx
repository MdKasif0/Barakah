
"use client";

import { useMemo } from 'react';
import Link from 'next/link';
import { ChevronLeft, Gift, Sparkles, Wand2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useMoodVerse, Mood } from '@/hooks/use-moodverse';
import { MoodCard } from '@/components/moodverse/mood-card';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";


const moodEmojis: Record<Mood, React.ReactNode> = {
  sad: <span role="img" aria-label="Sad">😔</span>,
  stress: <span role="img"aria-label="Stressed">😫</span>,
  demotivated: <span role="img" aria-label="Demotivated">📉</span>,
  hopeful: <span role="img" aria-label="Hopeful">✨</span>,
  grateful: <span role="img" aria-label="Grateful">😊</span>,
  courage: <span role="img" aria-label="Courage">💪</span>,
  patience: <span role="img" aria-label="Patience">⏳</span>,
  forgiveness: <span role="img" aria-label="Forgiveness">🙏</span>,
  calm: <span role="img" aria-label="Calm">😌</span>,
  surprise: <span role="img" aria-label="Surprise">😲</span>,
};

const moodTooltips: Record<Mood, string> = {
  sad: "For moments of sadness",
  stress: "When you feel overwhelmed",
  demotivated: "For a boost of motivation",
  hopeful: "To find hope and light",
  grateful: "To express gratitude",
  courage: "To find strength",
  patience: "For times requiring patience",
  forgiveness: "To seek or grant forgiveness",
  calm: "To find peace and tranquility",
  surprise: "A random verse for you",
};


export default function MoodVersePage() {
  const {
    activeMood,
    setActiveMood,
    currentVerse,
    isLoading,
    isFavorite,
    toggleFavorite,
    getRandomVerse,
  } = useMoodVerse();

  const moods = useMemo(() => Object.keys(moodEmojis) as Mood[], []);

  const handleSelectMood = (mood: Mood) => {
    if (mood === 'surprise') {
      getRandomVerse();
    } else {
      setActiveMood(mood);
    }
  };
  

  return (
    <div className="bg-background min-h-screen pb-24 animate-fade-in">
      <header className="container mx-auto p-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
            <Link href="/" passHref>
                <Button variant="ghost" size="icon" aria-label="Go back to Home">
                <ChevronLeft />
                </Button>
            </Link>
            <h1 className="text-xl font-bold text-foreground flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-primary" />
                MoodVerse
            </h1>
        </div>
        <Tabs defaultValue="moodverse" className="hidden md:block">
          <TabsList>
            <TabsTrigger value="moodverse">MoodVerse</TabsTrigger>
            <TabsTrigger value="random" onClick={() => handleSelectMood('surprise')}>Random</TabsTrigger>
          </TabsList>
        </Tabs>
         <Button variant="ghost" size="icon" onClick={() => handleSelectMood('surprise')} className="md:hidden">
            <Wand2 />
        </Button>
      </header>
      
      <main className="container mx-auto p-4 flex flex-col md:flex-row gap-8">
        <aside className="md:w-1/4">
          <h2 className="text-lg font-semibold mb-4 px-2">How are you feeling?</h2>
           <TooltipProvider>
            <div className="flex md:flex-col gap-2 overflow-x-auto md:overflow-x-visible pb-2 -mx-2 px-2">
              {moods.map(mood => (
                <Tooltip key={mood}>
                  <TooltipTrigger asChild>
                     <Button
                      variant={activeMood === mood ? 'default' : 'outline'}
                      className={cn(
                        "flex-shrink-0 w-full justify-start gap-3",
                        activeMood === mood && "ring-2 ring-primary ring-offset-2"
                      )}
                      onClick={() => handleSelectMood(mood)}
                    >
                      {moodEmojis[mood]}
                      <span className="capitalize">{mood === 'grateful' ? 'Happy/Grateful' : mood}</span>
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="right" align="center">
                    <p>{moodTooltips[mood]}</p>
                  </TooltipContent>
                </Tooltip>
              ))}
            </div>
           </TooltipProvider>
        </aside>

        <section className="flex-1">
          {isLoading ? (
            <div className="w-full aspect-video flex items-center justify-center">
                 <Skeleton className="w-full h-full rounded-2xl" />
            </div>
          ) : currentVerse ? (
            <MoodCard
              verse={currentVerse}
              mood={activeMood}
              isFavorite={isFavorite(currentVerse.id)}
              onToggleFavorite={() => toggleFavorite(currentVerse.id)}
            />
          ) : (
            <div className="w-full aspect-video flex flex-col items-center justify-center text-center bg-muted/50 rounded-2xl p-8">
                <Gift className="h-16 w-16 text-muted-foreground mb-4" />
                <h3 className="text-xl font-semibold text-foreground">No verse selected</h3>
                <p className="text-muted-foreground">Select a mood to see a verse that resonates with you.</p>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

