
"use client";

import { useState, useRef } from 'react';
import Image from 'next/image';
import YouTube from 'react-youtube';
import type { YouTubePlayer as YouTubePlayerType } from 'react-youtube';
import { Play, Repeat, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';

interface RecitationPlayerProps {
    videoId: string;
    thumbnail: string;
    title: string;
}

export default function YouTubePlayer({ videoId, thumbnail, title }: RecitationPlayerProps) {
    const [hasStarted, setHasStarted] = useState(false);
    const [isPlayerReady, setIsPlayerReady] = useState(false);
    
    const playerRef = useRef<YouTubePlayerType | null>(null);

    const handlePlayClick = () => {
        setHasStarted(true);
    };
    
    const onPlayerReady = (event: { target: YouTubePlayerType }) => {
        playerRef.current = event.target;
        setIsPlayerReady(true);
        // The YouTube player will autoplay because of the playerVars config.
    }

    return (
        <div>
            <div className="relative mb-4 aspect-video overflow-hidden rounded-xl shadow-xl bg-muted">
                {!hasStarted ? (
                    <>
                        <Image
                            src={thumbnail}
                            alt={`Thumbnail for ${title}`}
                            fill
                            className="object-cover"
                            priority // Preload the thumbnail for the player page
                        />
                        <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                            <Button
                                size="lg"
                                onClick={handlePlayClick}
                                className="h-16 w-16 rounded-full p-0 bg-white/20 hover:bg-white/30 backdrop-blur-sm"
                                aria-label={`Play ${title}`}
                            >
                                <Play className="h-10 w-10 text-white" fill="white" />
                            </Button>
                        </div>
                    </>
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
                                    host: 'https://www.youtube-nocookie.com', // Privacy-enhanced mode
                                },
                            }}
                            onReady={onPlayerReady}
                            className="absolute top-0 left-0 w-full h-full"
                        />
                    </>
                )}
            </div>
        </div>
    );
}
