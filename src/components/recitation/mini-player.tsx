
"use client";

import { usePlaylist } from "@/hooks/use-playlist";
import { Button } from "@/components/ui/button";
import { Play, Pause, SkipForward, X } from "lucide-react";
import YouTube from 'react-youtube';
import { cn } from "@/lib/utils";
import Image from "next/image";
import Link from 'next/link';
import { Progress } from "@/components/ui/progress";
import React, { useEffect, useState, useRef } from "react";
import type { YouTubePlayer } from 'react-youtube';
import { usePathname } from 'next/navigation';

export default function MiniPlayer() {
  const pathname = usePathname();
  const { 
    currentTrack, 
    isPlaying, 
    togglePlayPause, 
    playNext, 
    clearPlayer
  } = usePlaylist();
  
  const [progress, setProgress] = useState(0);
  const playerRef = useRef<YouTubePlayer | null>(null);

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isPlaying && currentTrack) {
        interval = setInterval(async () => {
            if (playerRef.current) {
                const elapsed = await playerRef.current.getCurrentTime();
                const duration = await playerRef.current.getDuration();
                if (duration && elapsed !== undefined) {
                    setProgress((elapsed / duration) * 100);
                }
            }
      }, 1000);
    }
    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [isPlaying, currentTrack]);
  
  const onEnd = () => {
    playNext();
  };

  const handleClose = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    clearPlayer();
  };

  // Hide mini player on the main player page
  if (!currentTrack || pathname.startsWith('/recitation/player/')) {
    return null;
  }

  const thumbnail = currentTrack.thumbnail || `https://i.ytimg.com/vi/${currentTrack.youtubeId}/default.jpg`;
  const fallbackThumbnail = `/default-thumbnail.png`;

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
                      className="object-cover" 
                      onError={(e) => { e.currentTarget.src = fallbackThumbnail; }}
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
      {/* Hidden YouTube player */}
      {currentTrack.youtubeId && isPlaying && (
          <div className="absolute w-0 h-0 overflow-hidden">
              <YouTube
                  videoId={currentTrack.youtubeId}
                  opts={{
                      height: '0',
                      width: '0',
                      playerVars: {
                          autoplay: 1,
                          controls: 0,
                      },
                  }}
                  onReady={(e) => { playerRef.current = e.target; }}
                  onEnd={onEnd}
                  onError={(e) => console.error("YouTube Player Error:", e)}
              />
          </div>
      )}
    </>
  );
}

    