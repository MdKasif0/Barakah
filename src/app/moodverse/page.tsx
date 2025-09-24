
"use client";

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, Gift, Wand2, Star } from 'lucide-react';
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
  stress: <span role="img" aria-label="Stressed">😫</span>,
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
    getAnotherVerse,
    verseSelectionMode,
    setVerseSelectionMode
  } = useMoodVerse();

  const moods = useMemo(() => Object.keys(moodEmojis) as Mood[], []);
  
  return (
    <div className="bg-background min-h-screen pb-24 animate-fade-in">
      <header className="container mx-auto p-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
            <Link href="/" passHref>
                <Button variant="ghost" size="icon" aria-label="Go back to Home">
                <ChevronLeft />
                </Button>
            </Link>
            <h1 className="text-xl font-bold text-foreground">
                MoodVerse
            </h1>
        </div>
        <div />
      </header>
      
      <main className="container mx-auto p-4 flex flex-col md:flex-row gap-8">
        <aside className="md:w-1/4">
          <h2 className="text-lg font-semibold mb-4 px-2">How are you feeling?</h2>
           <TooltipProvider>
            <div role="tablist" aria-orientation="vertical" className="flex md:flex-col gap-2 overflow-x-auto md:overflow-x-visible pb-2 -mx-2 px-2">
              {moods.map(mood => (
                <Tooltip key={mood}>
                  <TooltipTrigger asChild>
                    <div
                      role="tab"
                      aria-selected={activeMood === mood}
                      tabIndex={0}
                      className={cn(
                        "flex items-center gap-2.5 whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition-colors duration-200 cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                        activeMood === mood
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                      )}
                      onClick={() => setActiveMood(mood)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setActiveMood(mood);
                        }
                      }}
                    >
                      {moodEmojis[mood]}
                      <span className="capitalize">{mood === 'grateful' ? 'Happy/Grateful' : mood}</span>
                    </div>
                  </TooltipTrigger>
                  <TooltipContent side="right" align="center">
                    <p>{moodTooltips[mood]}</p>
                  </TooltipContent>
                </Tooltip>
              ))}
            </div>
           </TooltipProvider>

          <div className="mt-6 flex justify-center md:justify-start">
            <Tabs value={verseSelectionMode} onValueChange={(value) => setVerseSelectionMode(value as 'daily' | 'random')}>
              <TabsList>
                <TabsTrigger value="daily"><Star className="h-4 w-4 mr-2" /> Verse of the Day</TabsTrigger>
                <TabsTrigger value="random"><Wand2 className="h-4 w-4 mr-2" /> Random</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
        </aside>

        <section className="flex-1">
          {isLoading ? (
            <div className="w-full aspect-video flex items-center justify-center">
                 <Skeleton className="w-full h-full rounded-2xl" />
            </div>
          ) : currentVerse ? (
            <MoodCard
              key={currentVerse.id}
              verse={currentVerse}
              mood={activeMood}
              isFavorite={isFavorite(currentVerse.id)}
              onToggleFavorite={() => toggleFavorite(currentVerse.id)}
              onMoreLikeThis={getAnotherVerse}
              isDailyVerse={verseSelectionMode === 'daily'}
            />
          ) : (
            <div className="w-full aspect-video flex flex-col items-center justify-center text-center bg-muted/50 rounded-2xl p-8">
                <Gift className="h-16 w-16 text-muted-foreground mb-4" />
                <h3 className="text-xl font-semibold text-foreground">No verse found</h3>
                <p className="text-muted-foreground">Select a different mood or try again.</p>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
