
"use client";

import { useState, useRef } from 'react';
import Image from 'next/image';
import YouTube from 'react-youtube';
import type { YouTubePlayer as YouTubePlayerType } from 'react-youtube';
import { Play, Pause, Repeat, Loader2, PlayCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';

interface RecitationPlayerProps {
    videoId: string;
    thumbnail: string;
    title: string;
}

export default function YouTubePlayer({ videoId, thumbnail, title }: RecitationPlayerProps) {
    const [isPlaying, setIsPlaying] = useState(false);
    const [isLooping, setIsLooping] = useState(false);
    const [isPlayerReady, setIsPlayerReady] = useState(false);
    const [isPlayerMounted, setIsPlayerMounted] = useState(false);
    
    const playerRef = useRef<YouTubePlayerType | null>(null);

    const handlePlayerStateChange = (event: { data: number }) => {
        if (event.data === YouTube.PlayerState.PLAYING) {
            setIsPlaying(true);
        } else {
            setIsPlaying(false);
        }
    };
    
    const onPlayerReady = (event: { target: YouTubePlayerType }) => {
        playerRef.current = event.target;
        setIsPlayerReady(true);
        // Autoplay when ready
        event.target.playVideo();
    }

    const togglePlayPause = () => {
        if (!playerRef.current) return;
        if (isPlaying) {
            playerRef.current.pauseVideo();
        } else {
            playerRef.current.playVideo();
        }
    };
    
    const handleMountPlayer = () => {
        setIsPlayerMounted(true);
    };

    return (
        <div>
            <div className="relative mb-4 aspect-video overflow-hidden rounded-xl shadow-xl bg-muted">
                {!isPlayerMounted ? (
                    <div className="w-full h-full group cursor-pointer" onClick={handleMountPlayer}>
                         <Image
                            src={thumbnail}
                            alt={`Thumbnail for ${title}`}
                            fill
                            className="object-cover transition-transform duration-300 group-hover:scale-105"
                            unoptimized
                        />
                        <div className="absolute inset-0 bg-black/30 group-hover:bg-black/50 transition-colors" />
                        <div className="absolute inset-0 flex items-center justify-center">
                            <PlayCircle className="h-20 w-20 text-white/80 drop-shadow-lg transform transition-transform group-hover:scale-110" />
                        </div>
                    </div>
                ) : (
                    <>
                        {!isPlayerReady && (
                            <div className="absolute inset-0 flex items-center justify-center bg-black">
                                <Loader2 className="h-10 w-10 animate-spin text-primary" />
                            </div>
                        )}
                        <YouTube
                            videoId={videoId}
                            opts={{
                                playerVars: {
                                    autoplay: 1,
                                    controls: 1,
                                    modestbranding: 1,
                                    loop: isLooping ? 1 : 0,
                                    playlist: isLooping ? videoId : undefined,
                                },
                            }}
                            onReady={onPlayerReady}
                            onStateChange={handlePlayerStateChange}
                            className="absolute top-0 left-0 w-full h-full"
                        />
                    </>
                )}
            </div>
            
             <div className="flex items-center justify-center gap-4 mb-6">
                <Button onClick={togglePlayPause} size="lg" className="w-32" disabled={!isPlayerReady}>
                    {isPlaying ? <Pause className="mr-2 h-5 w-5" /> : <Play className="mr-2 h-5 w-5" />}
                    {isPlaying ? 'Pause' : 'Play'}
                </Button>
                <Button
                    variant={isLooping ? 'default' : 'outline'}
                    size="icon"
                    onClick={() => setIsLooping(!isLooping)}
                    aria-label="Loop recitation"
                    disabled={!isPlayerReady}
                >
                    <Repeat />
                </Button>
            </div>
        </div>
    );
}
