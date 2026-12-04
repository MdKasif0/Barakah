
"use client";

import { usePlaylist } from "@/hooks/use-playlist";
import { Button } from "@/components/ui/button";
import { Play, Pause, SkipForward, X } from "lucide-react";
import { cn } from "@/lib/utils";
import Image from "next/image";
import Link from 'next/link';
import { Progress } from "@/components/ui/progress";
import React, { useState } from "react";
import { usePathname } from 'next/navigation';

export default function MiniPlayer() {
  const pathname = usePathname();
  const { 
    currentTrack, 
    isPlaying, 
    togglePlayPause, 
    playNext, 
    clearPlayer,
    currentTime,
    duration,
  } = usePlaylist();
  const [thumbnailFailed, setThumbnailFailed] = useState<string | null>(null);
  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  const handleClose = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    clearPlayer();
  };

  // Hide on the full player page, and on full-screen pages where it would
  // cover the content (splash/welcome, onboarding, AI chat composer).
  const isHiddenRoute =
    pathname === '/' ||
    pathname === '/ai' ||
    pathname.startsWith('/onboarding') ||
    pathname.startsWith('/recitation/player/');
  if (!currentTrack || isHiddenRoute) {
    return null;
  }

  const remoteThumbnail = currentTrack.thumbnail || `https://i.ytimg.com/vi/${currentTrack.youtubeId}/default.jpg`;
  const thumbnail = thumbnailFailed === remoteThumbnail ? '/default-thumbnail.png' : remoteThumbnail;

  return (
    <>
      <div
        className={cn(
          "fixed bottom-20 md:bottom-4 left-1/2 -translate-x-1/2 w-[calc(100%-2rem)] max-w-md z-50 transition-transform duration-500",
          currentTrack ? 'translate-y-0' : 'translate-y-full'
        )}
      >
        <Link 
            href={`/recitation/player/${currentTrack.id}`}
            aria-label={`Now playing: ${currentTrack.title}`}
        >
          <div className="flex items-center gap-3 h-16 bg-background/80 text-foreground rounded-xl shadow-2xl backdrop-blur-md border border-border/30 p-2 relative">
              <div className="relative h-12 w-12 rounded-md overflow-hidden flex-shrink-0">
                  <Image 
                      src={thumbnail} 
                      alt={currentTrack.title} 
                      fill 
                      sizes="48px"
                      className="object-cover" 
                      onError={() => setThumbnailFailed(remoteThumbnail)}
                    />
              </div>
              <div className="flex-1 overflow-hidden">
                  <p className="font-semibold text-sm truncate">{currentTrack.title}</p>
                  <p className="text-xs text-muted-foreground truncate">{currentTrack.tags[0] || 'Recitation'}</p>
              </div>
              <div className="flex items-center">
                  <Button variant="ghost" size="icon" onClick={(e) => { e.preventDefault(); togglePlayPause(); }} aria-label={isPlaying ? "Pause" : "Play"}>
                      {isPlaying ? <Pause className="h-6 w-6" /> : <Play className="h-6 w-6" />}
                  </Button>
                  <Button variant="ghost" size="icon" onClick={(e) => { e.preventDefault(); playNext(); }} aria-label="Next track">
                      <SkipForward className="h-5 w-5" />
                  </Button>
              </div>
               <Button variant="ghost" size="icon" className="absolute -top-3 -right-3 h-7 w-7 rounded-full bg-secondary text-secondary-foreground shadow-lg" onClick={handleClose} aria-label="Close player">
                  <X className="h-4 w-4" />
              </Button>
              <Progress value={progress} className="absolute bottom-0 left-0 w-full h-1 bg-transparent" />
          </div>
        </Link>
      </div>
    </>
  );
}

    