

"use client";

import type { Ayah } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { Play, Pause, Copy, Share2, Bookmark } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface VerseCardProps {
  ayah: Ayah;
  surahNo: number;
  fontSize: number;
  showTranslation: boolean;
  showTransliteration: boolean;
  onPlay: () => void;
  isPlaying: boolean;
  isBookmarked: boolean;
  onToggleBookmark: () => void;
}

export function VerseCard({
  ayah,
  surahNo,
  fontSize,
  showTranslation,
  showTransliteration,
  onPlay,
  isPlaying,
  isBookmarked,
  onToggleBookmark,
}: VerseCardProps) {
  const { toast } = useToast();

  const getCopyText = () => {
      return `${ayah.text.arab}\n\n${ayah.translation.en}\n\n— Quran ${surahNo}:${ayah.number.inSurah}`;
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(getCopyText());
    toast({
      title: `Verse Copied`,
      description: `The verse ${surahNo}:${ayah.number.inSurah} has been copied to your clipboard.`,
    });
  };

  const handleShare = () => {
    const shareText = `"${ayah.text.arab}"\n\n(Quran ${surahNo}:${ayah.number.inSurah})\n\nTranslation: ${ayah.translation.en}`;
    if (navigator.share) {
      navigator.share({
        title: `Quran ${surahNo}:${ayah.number.inSurah}`,
        text: shareText,
        url: window.location.href.split('?')[0] + `#${ayah.number.inSurah}`,
      }).catch((e) => console.error("Share failed", e));
    } else {
      navigator.clipboard.writeText(shareText);
      toast({
        title: "Copied to Clipboard",
        description: "The verse has been copied for you to share."
      });
    }
  };
  

  return (
    <motion.div 
        id={`${ayah.number.inSurah}`}
        className="flex flex-col space-y-4 p-4 rounded-lg border transition-colors hover:bg-accent/50"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
    >
      {/* Ayah Header */}
      <div className="flex justify-between items-center">
        <span className="font-bold text-primary text-lg">
          {surahNo}:{ayah.number.inSurah}
        </span>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" onClick={onPlay} aria-label={isPlaying ? "Pause audio" : "Play audio"}>
            {isPlaying ? <Pause className="h-5 w-5 text-primary" /> : <Play className="h-5 w-5" />}
          </Button>
          <Button variant="ghost" size="icon" onClick={handleShare} aria-label="Share verse">
            <Share2 className="h-5 w-5" />
          </Button>
           <Button variant="ghost" size="icon" onClick={handleCopy} aria-label="Copy verse text and translation">
            <Copy className="h-5 w-5" />
          </Button>
          <Button variant="ghost" size="icon" onClick={onToggleBookmark} aria-label={isBookmarked ? "Remove bookmark" : "Add bookmark"}>
            <Bookmark className={cn("h-5 w-5 transition-colors", isBookmarked && "fill-primary text-primary")} />
          </Button>
        </div>
      </div>

      {/* Arabic Text */}
      <p
        className="text-right font-arabic text-foreground leading-relaxed"
        dir="rtl"
        style={{ fontSize: `${fontSize}px` }}
      >
        {ayah.text.arab}
      </p>

      {/* Transliteration */}
      <AnimatePresence>
      {showTransliteration && (
        <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
        >
          <p className="text-muted-foreground italic text-sm leading-relaxed">
            {ayah.text.transliteration.en}
          </p>
        </motion.div>
      )}
      </AnimatePresence>

      {/* Translation */}
       <AnimatePresence>
      {showTranslation && (
        <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
        >
          <p className="text-foreground leading-relaxed pt-2 border-t">
            {ayah.translation.en}
          </p>
        </motion.div>
      )}
      </AnimatePresence>
    </motion.div>
  );
}

    