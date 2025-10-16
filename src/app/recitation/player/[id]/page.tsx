
"use client";

import { useEffect, useState, useRef, Suspense } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { loadRecitationData } from '@/lib/recitation-loader';
import type { RecitationItem } from '@/lib/types';
import { usePlaylist } from '@/hooks/use-playlist';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Skeleton } from '@/components/ui/skeleton';
import { 
  ChevronLeft, 
  Heart, 
  Shuffle, 
  SkipBack, 
  Play, 
  Pause, 
  SkipForward, 
  ListMusic 
} from 'lucide-react';
import YouTube from 'react-youtube';
import type { YouTubePlayer } from 'react-youtube';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';


function PlayerPageContent() {
  const params = useParams();
  const router = useRouter();
  const { id } = params;
  const { toast } = useToast();

  const { 
    currentTrack, 
    isPlaying, 
    togglePlayPause, 
    playNext, 
    playPrev,
    playTrack,
    isFavorite,
    toggleFavorite,
    shuffleQueue,
  } = usePlaylist();

  const [isLoading, setIsLoading] = useState(true);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const playerRef = useRef<YouTubePlayer | null>(null);


  useEffect(() => {
    async function fetchAndPlayItem() {
      if (id) {
        setIsLoading(true);
        if (currentTrack?.id === id) {
          setIsLoading(false);
          return;
        }

        const data = await loadRecitationData();
        const allItems = Object.values(data).flat();
        const foundItem = allItems.find(i => i.id === id);
        
        if (foundItem) {
          playTrack(foundItem);
        } else {
          router.push('/recitation');
        }
        setIsLoading(false);
      }
    }
    fetchAndPlayItem();
  }, [id, router, playTrack, currentTrack?.id]);

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isPlaying && playerRef.current) {
       interval = setInterval(async () => {
        const elapsed = await playerRef.current?.getCurrentTime();
        const trackDuration = await playerRef.current?.getDuration();
        if(trackDuration && elapsed !== undefined) {
          setDuration(trackDuration);
          setCurrentTime(elapsed);
          setProgress((elapsed / trackDuration) * 100);
        }
      }, 1000);
    }
    return () => {
        if (interval) {
            clearInterval(interval);
        }
    };
  }, [isPlaying]);
  
  const handleSliderChange = (value: number[]) => {
    if (playerRef.current && duration) {
      const newTime = (value[0] / 100) * duration;
      playerRef.current.seekTo(newTime, true);
      setProgress(value[0]);
    }
  };

  const handleFavoriteClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if(currentTrack) {
        toggleFavorite(currentTrack.id);
    }
  };
  
  const handleShuffleClick = () => {
    shuffleQueue();
    toast({
      title: "Playlist Shuffled",
      description: "The play order has been randomized.",
    });
  }

  if (isLoading || !currentTrack) {
    return <PlayerSkeleton />;
  }

  const thumbnail = currentTrack.thumbnail || `https://i.ytimg.com/vi/${currentTrack.youtubeId}/hqdefault.jpg`;
  const fallbackThumbnail = `/default-thumbnail.png`;
  const favorite = isFavorite(currentTrack.id);

  const formatTime = (seconds: number) => {
    if (isNaN(seconds) || seconds < 0) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${String(secs).padStart(2, '0')}`;
  };

  return (
    <div className="relative min-h-screen bg-background pb-8 text-foreground flex flex-col">
       {/* Hidden YouTube player */}
        {currentTrack.youtubeId && isPlaying && (
            <div className={cn("absolute w-0 h-0 overflow-hidden")}>
                <YouTube
                    videoId={currentTrack.youtubeId}
                    opts={{ height: '0', width: '0', playerVars: { autoplay: 1, controls: 0 } }}
                    onReady={(event) => { playerRef.current = event.target; }}
                    onEnd={playNext}
                    onError={(e) => console.error("YouTube Player Error:", e)}
                />
            </div>
        )}

      {/* Blurred background */}
      <div className="absolute inset-x-0 top-0 h-1/2 z-0">
        <Image src={thumbnail} alt="background" fill className="object-cover blur-3xl scale-110 opacity-30" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-transparent" />
      </div>

      <div className="relative z-10 flex flex-col flex-1 h-full px-6">
        <header className="py-4 flex items-center justify-between">
            <Button asChild variant="ghost" size="icon" className="bg-foreground/5 dark:bg-white/10 hover:bg-foreground/10 dark:hover:bg-white/20 rounded-full h-11 w-11">
                <Link href="/recitation"><ChevronLeft className="h-6 w-6"/></Link>
            </Button>
            <h1 className="font-semibold text-foreground/80">Now Playing</h1>
            <Button variant="ghost" size="icon" className="bg-foreground/5 dark:bg-white/10 hover:bg-foreground/10 dark:hover:bg-white/20 rounded-full h-11 w-11" onClick={handleFavoriteClick}>
                <Heart className={cn("h-6 w-6 text-foreground/80", favorite && "fill-red-500 text-red-500")} />
            </Button>
        </header>

        <main className="flex-1 flex flex-col items-center justify-center pt-8 text-center">
            <div className="w-64 h-64 md:w-80 md:h-80 rounded-full overflow-hidden shadow-2xl mb-8 flex-shrink-0">
                 <Image 
                    src={thumbnail} 
                    alt={currentTrack.title} 
                    width={320} 
                    height={320}
                    className="object-cover w-full h-full"
                    onError={(e) => { e.currentTarget.src = fallbackThumbnail; }}
                />
            </div>

            <div className='flex-grow flex flex-col justify-center w-full max-w-sm'>
              <h2 className="text-2xl md:text-3xl font-bold">{currentTrack.title}</h2>
              <p className="text-foreground/70 mt-2">{currentTrack.tags[0] || "Various Artists"}</p>
              
               <p className="text-foreground/60 mt-6 text-base line-clamp-3">
                {currentTrack.description}
              </p>
              
              <div className="w-full mt-8">
                  <Slider 
                    value={[progress]}
                    onValueChange={handleSliderChange}
                    max={100}
                    step={1}
                    className='h-1.5'
                  />
                  <div className="flex justify-between text-xs text-foreground/50 mt-2">
                      <span>{formatTime(currentTime)}</span>
                      <span>-{formatTime(duration > currentTime ? duration - currentTime : 0)}</span>
                  </div>
              </div>

            </div>
        </main>
        
        <footer className="pt-8 pb-4">
            <div className="flex items-center justify-center gap-2">
                  <Button variant="ghost" size="icon" className="h-16 w-16 text-foreground/50" onClick={handleShuffleClick}>
                      <Shuffle className="h-6 w-6" />
                  </Button>
                  <Button variant="ghost" size="icon" className="h-16 w-16" onClick={playPrev}>
                      <SkipBack className="h-8 w-8" />
                  </Button>
                  <Button variant="default" size="icon" className="h-20 w-20 bg-primary hover:bg-primary/90 text-primary-foreground rounded-full shadow-lg" onClick={togglePlayPause}>
                      {isPlaying ? <Pause className="h-10 w-10 fill-current"/> : <Play className="h-10 w-10 fill-current ml-1"/>}
                  </Button>
                  <Button variant="ghost" size="icon" className="h-16 w-16" onClick={playNext}>
                      <SkipForward className="h-8 w-8" />
                  </Button>
                  <Button variant="ghost" size="icon" className="h-16 w-16 text-foreground/50">
                      <ListMusic className="h-6 w-6" />
                  </Button>
              </div>
        </footer>
      </div>
    </div>
  );
}


const PlayerSkeleton = () => (
    <div className="relative min-h-screen bg-background pb-24 text-foreground flex flex-col animate-pulse">
        <div className="absolute inset-0 z-0 bg-muted/10 blur-3xl"></div>
        <div className="relative z-10 flex flex-col flex-1 px-6">
            <header className="py-4 flex items-center justify-between">
                <Skeleton className="h-11 w-11 rounded-full bg-muted/20" />
                <Skeleton className="h-6 w-32 rounded-md bg-muted/20" />
                <Skeleton className="h-11 w-11 rounded-full bg-muted/20" />
            </header>
            <main className="flex-1 flex flex-col items-center justify-center pt-8 text-center">
                <Skeleton className="w-64 h-64 md:w-80 md:h-80 rounded-full bg-muted/20 mb-8" />
                <Skeleton className="h-8 w-64 rounded-md bg-muted/20" />
                <Skeleton className="h-5 w-40 rounded-md bg-muted/20 mt-3" />
                 <div className="w-full max-w-sm mt-8">
                    <Skeleton className="h-2 w-full rounded-full bg-muted/20" />
                    <div className="flex justify-between mt-2">
                         <Skeleton className="h-4 w-12 rounded-md bg-muted/20" />
                         <Skeleton className="h-4 w-12 rounded-md bg-muted/20" />
                    </div>
                </div>
            </main>
            <footer className="pt-8 pb-4">
                 <div className="flex items-center justify-center gap-2">
                    <Skeleton className="h-16 w-16 rounded-full bg-muted/20" />
                    <Skeleton className="h-16 w-16 rounded-full bg-muted/20" />
                    <Skeleton className="h-20 w-20 rounded-full bg-muted/30" />
                    <Skeleton className="h-16 w-16 rounded-full bg-muted/20" />
                    <Skeleton className="h-16 w-16 rounded-full bg-muted/20" />
                </div>
            </footer>
        </div>
    </div>
);

export default function PlayerPage() {
    return (
        <Suspense fallback={<PlayerSkeleton />}>
            <PlayerPageContent />
        </Suspense>
    );
}
