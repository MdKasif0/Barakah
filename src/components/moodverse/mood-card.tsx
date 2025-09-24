
"use client";

import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Mood, MoodVerse } from '@/hooks/use-moodverse';
import { Share2, Copy, Heart, RefreshCw, Star, Image as ImageIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import Image from 'next/image';
import { ShareDialog } from './share-dialog';

interface MoodCardProps {
  verse: MoodVerse;
  mood: Mood;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  onMoreLikeThis: () => void;
  isDailyVerse: boolean;
}

const moodGradients: Record<Mood, string> = {
    sad: 'from-blue-200 to-blue-300 dark:from-blue-900/50 dark:to-blue-800/50', // dusk-blue
    stress: 'from-orange-200 to-amber-300 dark:from-orange-900/50 dark:to-amber-800/50',
    demotivated: 'from-gray-300 to-gray-400 dark:from-gray-800/50 dark:to-gray-700/50',
    hopeful: 'from-green-200 to-teal-300 dark:from-green-900/50 dark:to-teal-800/50', // teal-dawn
    grateful: 'from-yellow-200 to-lime-300 dark:from-yellow-800/50 dark:to-lime-800/50',
    courage: 'from-red-300 to-rose-400 dark:from-red-900/50 dark:to-rose-800/50',
    patience: 'from-indigo-200 to-purple-300 dark:from-indigo-900/50 dark:to-purple-800/50',
    forgiveness: 'from-cyan-200 to-sky-300 dark:from-cyan-900/50 dark:to-sky-800/50',
    calm: 'from-emerald-200 to-green-300 dark:from-emerald-900/50 dark:to-green-800/50',
    surprise: 'from-pink-300 to-purple-400 dark:from-pink-900/50 dark:to-purple-800/50', // sandy-rose inspired
};

export function MoodCard({ verse, mood, isFavorite, onToggleFavorite, onMoreLikeThis, isDailyVerse }: MoodCardProps) {
  const { toast } = useToast();
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);

  const handleCopy = () => {
    const textToCopy = `${verse.arabic}\n\n${verse.translation}\n- ${verse.ref}`;
    navigator.clipboard.writeText(textToCopy);
    toast({ title: 'Verse Copied!' });
  };

  const handleShare = async () => {
    const shareText = `Feeling ${mood}? Find peace in this verse:\n\n"${verse.translation}" - ${verse.ref}\n\nShared from the Barakah App.`;
    if (navigator.share) {
      await navigator.share({
        title: `Verse for ${mood}`,
        text: shareText,
        url: window.location.href,
      });
    } else {
      handleCopy();
      toast({ title: 'Copied to clipboard', description: 'Share this beautiful verse with others.' });
    }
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
              <div dir="rtl" className="space-y-4">
                  <p className="font-arabic text-3xl md:text-5xl leading-tight font-bold text-white" style={{textShadow: '1px 1px 10px rgba(0,0,0,0.3)'}}>
                      {verse.arabic}
                  </p>
                  <p className="italic text-white/90 text-sm md:text-base">
                      {verse.transliteration}
                  </p>
              </div>
              
              <p className="text-lg md:text-xl font-medium text-white/95 max-w-2xl" style={{textShadow: '1px 1px 5px rgba(0,0,0,0.2)'}}>
                  {verse.translation}
              </p>

              <p className="font-semibold text-white/80 text-sm">
                  - {verse.ref} -
              </p>
              <p className="text-xs text-white/60 absolute bottom-4 left-4">Translation: Sahih International</p>
          </div>

          <div className="absolute bottom-4 right-4 flex items-center gap-2 z-20">
              <Button variant="ghost" size="icon" className="text-white/80 hover:bg-white/20 hover:text-white rounded-full" onClick={() => setIsShareModalOpen(true)} title="Share as Image">
                <ImageIcon className="h-5 w-5" />
              </Button>
              <Button variant="ghost" size="icon" className="text-white/80 hover:bg-white/20 hover:text-white rounded-full" onClick={onMoreLikeThis} title="More like this">
                  <RefreshCw className="h-5 w-5" />
              </Button>
              <Button variant="ghost" size="icon" className="text-white/80 hover:bg-white/20 hover:text-white rounded-full" onClick={handleShare} title="Share">
                  <Share2 className="h-5 w-5" />
              </Button>
              <Button variant="ghost" size="icon" className="text-white/80 hover:bg-white/20 hover:text-white rounded-full" onClick={handleCopy} title="Copy text">
                  <Copy className="h-5 w-5" />
              </Button>
              <Button variant="ghost" size="icon" className="text-white/80 hover:bg-white/20 hover:text-white rounded-full" onClick={onToggleFavorite} title="Favorite">
                  <Heart className={cn("h-5 w-5", isFavorite && "fill-white")} />
              </Button>
          </div>
      </Card>
      
      <ShareDialog 
        isOpen={isShareModalOpen}
        onOpenChange={setIsShareModalOpen}
        verse={verse}
        mood={mood}
        gradient={moodGradients[mood]}
      />
    </>
  );
}
