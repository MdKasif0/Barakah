
"use client";

import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Mood, MoodVerse } from '@/hooks/use-moodverse';
import { RefreshCw, Star, Image as ImageIcon, Heart, Copy } from 'lucide-react';
import { cn } from '@/lib/utils';
import Image from 'next/image';
import Link from 'next/link';

interface MoodCardProps {
  verse: MoodVerse;
  mood: Mood;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  onMoreLikeThis: () => void;
  isDailyVerse: boolean;
}

const moodGradients: Record<Mood, string> = {
    sad: 'from-blue-200 to-blue-300 dark:from-blue-900/50 dark:to-blue-800/50',
    stress: 'from-orange-200 to-amber-300 dark:from-orange-900/50 dark:to-amber-800/50',
    demotivated: 'from-gray-300 to-gray-400 dark:from-gray-800/50 dark:to-gray-700/50',
    hopeful: 'from-green-200 to-teal-300 dark:from-green-900/50 dark:to-teal-800/50',
    grateful: 'from-yellow-200 to-lime-300 dark:from-yellow-800/50 dark:to-lime-800/50',
    courage: 'from-red-300 to-rose-400 dark:from-red-900/50 dark:to-rose-800/50',
    patience: 'from-indigo-200 to-purple-300 dark:from-indigo-900/50 dark:to-purple-800/50',
    forgiveness: 'from-cyan-200 to-sky-300 dark:from-cyan-900/50 dark:to-sky-800/50',
    calm: 'from-emerald-200 to-green-300 dark:from-emerald-900/50 dark:to-green-800/50',
    surprise: 'from-pink-300 to-purple-400 dark:from-pink-900/50 dark:to-purple-800/50',
};

export function MoodCard({ verse, mood, isFavorite, onToggleFavorite, onMoreLikeThis, isDailyVerse }: MoodCardProps) {
  const { toast } = useToast();

  const handleCopy = () => {
    const textToCopy = `"${verse.translation}"\n- Quran ${verse.ref}`;
    navigator.clipboard.writeText(textToCopy);
    toast({ title: 'Verse Copied!', description: 'The verse has been copied to your clipboard.' });
  };

  const handleFavorite = () => {
    onToggleFavorite();
    toast({
        title: isFavorite ? 'Removed from Favorites' : 'Added to Favorites',
    });
  };

  return (
    <>
      <Card className={cn(
          "w-full aspect-[9/12] md:aspect-video rounded-2xl overflow-hidden shadow-2xl transition-all duration-500 relative bg-gradient-to-br animate-fade-in",
          moodGradients[mood] || moodGradients.hopeful
      )}>
          <div className="absolute inset-0 bg-black/10 backdrop-blur-sm"></div>
          {isDailyVerse && (
              <div className="absolute top-4 left-4 flex items-center gap-2 bg-black/20 text-white text-xs font-semibold px-3 py-1 rounded-full backdrop-blur-sm z-20">
                  <Star className="h-3 w-3" />
                  Verse of the Day
              </div>
          )}
          <div className="relative h-full flex flex-col justify-center items-center text-center p-6 md:p-12 space-y-6 text-background/80 dark:text-foreground z-10 animate-fade-in-up">
              
              <p className="text-xl md:text-2xl font-medium text-white/95 max-w-2xl" style={{textShadow: '1px 1px 5px rgba(0,0,0,0.2)'}}>
                  "{verse.translation}"
              </p>

              <p className="font-semibold text-white/80 text-base">
                  - Quran {verse.ref} -
              </p>
          </div>

          <div className="absolute bottom-4 right-4 flex items-center gap-2 z-20">
              <Button asChild variant="ghost" size="icon" className="text-white/80 hover:bg-white/20 hover:text-white rounded-full" title="Share as Image">
                <Link href={`/moodverse/share/${verse.id}`} aria-label="Share as Image">
                  <ImageIcon className="h-5 w-5" />
                </Link>
              </Button>
          </div>
           <div className="absolute bottom-4 left-4 flex items-center gap-2 z-20">
                <Button variant="ghost" size="icon" className="text-white/80 hover:bg-white/20 hover:text-white rounded-full" onClick={onMoreLikeThis} title="Get another verse">
                  <RefreshCw className="h-5 w-5" />
              </Button>
          </div>
          
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2 z-20 bg-black/20 backdrop-blur-sm rounded-full p-1">
              <Button variant="ghost" size="icon" className="text-white/80 hover:bg-white/20 hover:text-white rounded-full" onClick={handleFavorite} title={isFavorite ? "Remove from favorites" : "Add to favorites"} aria-pressed={isFavorite}>
                  <Heart className={cn("h-5 w-5", isFavorite && "fill-red-500 text-red-500")} />
              </Button>
               <Button variant="ghost" size="icon" className="text-white/80 hover:bg-white/20 hover:text-white rounded-full" onClick={handleCopy} title="Copy verse text">
                  <Copy className="h-5 w-5" />
              </Button>
          </div>

          <div className="absolute top-4 right-4 z-10">
              <Image src="/barakah-logo.png" alt="Barakah App Logo" width={40} height={40} className="rounded-full opacity-50" />
          </div>
      </Card>
    </>
  );
}
