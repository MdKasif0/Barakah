
"use client";

import { usePlaylist } from "@/hooks/use-playlist";
import { Button } from "@/components/ui/button";
import { Play, Pause, SkipBack, SkipForward } from "lucide-react";
import YouTube from 'react-youtube';
import { cn } from "@/lib/utils";
import Image from "next/image";
import Link from 'next/link';

export default function MiniPlayer() {
  const { currentTrack, isPlaying, togglePlayPause, playNext, playPrev } = usePlaylist();
  
  const onEnd = () => {
    playNext();
  };

  if (!currentTrack) {
    return null;
  }

  const thumbnail = currentTrack.thumbnail || `https://i.ytimg.com/vi/${currentTrack.youtubeId}/default.jpg`;
  const fallbackThumbnail = `/default-thumbnail.png`;

  return (
    <>
      <Link 
        href={`/recitation/player/${currentTrack.id}`}
        className={cn(
          "fixed bottom-20 md:bottom-4 left-1/2 -translate-x-1/2 w-[calc(100%-2rem)] max-w-md z-50 transition-transform duration-500",
          currentTrack ? 'translate-y-0' : 'translate-y-full'
        )}
        aria-label={`Now playing: ${currentTrack.title}`}
      >
          <div className="flex items-center gap-3 h-16 bg-background/80 text-foreground rounded-xl shadow-2xl backdrop-blur-md border border-border/30 p-2">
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
              </div>
              <div className="flex items-center">
                  <Button variant="ghost" size="icon" onClick={(e) => { e.preventDefault(); playPrev(); }} aria-label="Previous track">
                      <SkipBack className="h-5 w-5" />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={(e) => { e.preventDefault(); togglePlayPause(); }} aria-label={isPlaying ? "Pause" : "Play"}>
                      {isPlaying ? <Pause className="h-6 w-6" /> : <Play className="h-6 w-6" />}
                  </Button>
                  <Button variant="ghost" size="icon" onClick={(e) => { e.preventDefault(); playNext(); }} aria-label="Next track">
                      <SkipForward className="h-5 w-5" />
                  </Button>
              </div>
          </div>
      </Link>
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
                  onEnd={onEnd}
                  onError={(e) => console.error("YouTube Player Error:", e)}
              />
          </div>
      )}
    </>
  );
}
