
"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Heart, Play, Pause, Share2, Link2 } from 'lucide-react';
import type { Dua } from '@/lib/types';
import { cn } from '@/lib/utils';
import { useRef, useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';

interface DuaDetailModalProps {
  dua: Dua;
  isOpen: boolean;
  onClose: () => void;
  isFavorite: boolean;
  onToggleFavorite: () => void;
}

export function DuaDetailModal({ dua, isOpen, onClose, isFavorite, onToggleFavorite }: DuaDetailModalProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const { toast } = useToast();
  
  useEffect(() => {
    if (dua.audioUrl) {
      if (!audioRef.current) {
        audioRef.current = new Audio(dua.audioUrl);
      } else {
        audioRef.current.src = dua.audioUrl;
      }
      
      const audio = audioRef.current;
      
      const handlePlay = () => setIsPlaying(true);
      const handlePause = () => setIsPlaying(false);
      const handleEnded = () => setIsPlaying(false);
      
      audio.addEventListener('play', handlePlay);
      audio.addEventListener('pause', handlePause);
      audio.addEventListener('ended', handleEnded);

      // When the modal closes, pause the audio
      return () => {
        audio.pause();
        audio.removeEventListener('play', handlePlay);
        audio.removeEventListener('pause', handlePause);
        audio.removeEventListener('ended', handleEnded);
      };
    }
  }, [dua.audioUrl]);

  const toggleAudio = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play().catch(e => console.error("Audio play failed:", e));
      }
    }
  };
  
  const handleShare = async () => {
    const shareText = `Dua: "${dua.title}"\n\n${dua.arabic}\n\nTranslation: ${dua.translation}\n\nSource: ${dua.source}`;
    const shareUrl = `${window.location.origin}/duas?id=${dua.id}`;
    
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Dua: ${dua.title}`,
          text: shareText,
          url: shareUrl,
        });
      } catch (error) {
        console.error('Error sharing:', error);
      }
    } else {
      try {
        await navigator.clipboard.writeText(shareText);
        toast({
          title: "Copied to Clipboard",
          description: "Dua details have been copied.",
        });
      } catch (err) {
        toast({
          variant: "destructive",
          title: "Failed to Copy",
          description: "Could not copy the text.",
        });
      }
    }
  };

  const handleCopyLink = () => {
    // Construct a URL that can be handled by the app to open this specific dua
    // We assume the main Duas page can handle a query param like `?id=...`
    const url = `${window.location.origin}/duas/${dua.categories[0] || 'general'}?id=${dua.id}`;
    navigator.clipboard.writeText(url).then(() => {
        toast({
            title: "Link Copied",
            description: "A shareable link has been copied to your clipboard.",
        });
    }).catch(err => {
         toast({
          variant: "destructive",
          title: "Failed to Copy",
          description: "Could not copy the link.",
        });
    });
  }


  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl w-[95vw] h-[80vh] flex flex-col p-0">
        <DialogHeader className="p-6 pb-2">
          <DialogTitle className="text-2xl font-bold">{dua.title}</DialogTitle>
          <DialogDescription>{dua.categories.join(', ')}</DialogDescription>
        </DialogHeader>
        <ScrollArea className="flex-1">
            <div className="px-6 py-4 space-y-6">
                <div className="space-y-4 text-right bg-accent/30 p-6 rounded-lg" dir="rtl">
                    <h3 className="text-lg font-semibold text-right text-foreground mb-2 sr-only">Arabic</h3>
                    <p className="font-arabic text-4xl leading-relaxed text-primary">
                        {dua.arabic}
                    </p>
                </div>
                <div className="space-y-2">
                    <h3 className="text-base font-semibold text-muted-foreground">Transliteration</h3>
                    <p className="italic text-muted-foreground leading-relaxed">
                        {dua.transliteration}
                    </p>
                </div>
                <div className="space-y-2">
                    <h3 className="text-base font-semibold text-muted-foreground">Translation</h3>
                    <p className="text-foreground leading-relaxed">
                        {dua.translation}
                    </p>
                </div>
                 {dua.source && (
                    <div className="space-y-2">
                        <h3 className="text-base font-semibold text-muted-foreground">Source</h3>
                        <p className="text-sm text-muted-foreground">{dua.source}</p>
                    </div>
                 )}
                 {dua.authenticity && dua.authenticity !== 'unknown' && (
                    <div className="space-y-2">
                        <h3 className="text-base font-semibold text-muted-foreground">Authenticity</h3>
                        <p className="text-sm text-muted-foreground capitalize">{dua.authenticity}</p>
                    </div>
                )}
            </div>
        </ScrollArea>
        <DialogFooter className="p-4 border-t bg-background/80 backdrop-blur-sm flex-row justify-between items-center w-full">
          <div>
            {dua.audioUrl && (
              <Button variant="outline" size="icon" onClick={toggleAudio} aria-label={isPlaying ? 'Pause audio' : 'Play audio'}>
                {isPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
              </Button>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={onToggleFavorite}
              aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
              aria-pressed={isFavorite}
            >
              <Heart className={cn(
                  "h-5 w-5 text-muted-foreground transition-all duration-200",
                  isFavorite ? "fill-red-500 text-red-500" : "hover:text-red-500"
              )} />
            </Button>
             <Button
              variant="ghost"
              size="icon"
              onClick={handleCopyLink}
              aria-label="Copy link to this dua"
            >
              <Link2 className="h-5 w-5 text-muted-foreground" />
            </Button>
             <Button
              variant="ghost"
              size="icon"
              onClick={handleShare}
              aria-label="Share this dua"
            >
              <Share2 className="h-5 w-5 text-muted-foreground" />
            </Button>
            <Button onClick={onClose}>Close</Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
