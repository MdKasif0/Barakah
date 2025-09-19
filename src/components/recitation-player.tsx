
"use client";

import { useState, useRef } from 'react';
import YouTube from 'react-youtube';
import type { YouTubePlayer } from 'react-youtube';
import { Play, Pause, Repeat, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface RecitationPlayerProps {
    videoId: string;
}

export default function RecitationPlayer({ videoId }: RecitationPlayerProps) {
    const [isPlaying, setIsPlaying] = useState(false);
    const [isLooping, setIsLooping] = useState(false);
    const [isReady, setIsReady] = useState(false);
    
    const playerRef = useRef<YouTubePlayer | null>(null);

    const handlePlayerStateChange = (event: { data: number }) => {
        if (event.data === YouTube.PlayerState.PLAYING) {
            setIsPlaying(true);
        } else {
            setIsPlaying(false);
        }
    };
    
    const onPlayerReady = (event: { target: YouTubePlayer }) => {
        playerRef.current = event.target;
        setIsReady(true);
    }

    const togglePlay = () => {
        if (!playerRef.current) return;
        if (isPlaying) {
            playerRef.current.pauseVideo();
        } else {
            playerRef.current.playVideo();
        }
    };

    return (
        <div>
            <div className="relative mb-4 h-0 overflow-hidden rounded-lg shadow-xl" style={{ paddingTop: '56.25%' }}>
                {!isReady && (
                     <div className="absolute top-0 left-0 w-full h-full flex items-center justify-center bg-muted">
                        <Loader2 className="h-10 w-10 animate-spin text-primary" />
                     </div>
                )}
                <YouTube
                    videoId={videoId}
                    opts={{
                        playerVars: {
                            autoplay: 0,
                            controls: 1, // Show native controls for better UX
                            modestbranding: 1,
                            loop: isLooping ? 1 : 0,
                            playlist: isLooping ? videoId : undefined,
                        },
                    }}
                    onReady={onPlayerReady}
                    onStateChange={handlePlayerStateChange}
                    className="absolute top-0 left-0 w-full h-full"
                />
            </div>
            
            <div className="flex items-center justify-center gap-4 mb-6">
                <Button onClick={togglePlay} size="lg" className="w-32" disabled={!isReady}>
                    {isPlaying ? <Pause className="mr-2 h-5 w-5" /> : <Play className="mr-2 h-5 w-5" />}
                    {isPlaying ? 'Pause' : 'Play'}
                </Button>
                <Button
                    variant={isLooping ? 'default' : 'outline'}
                    size="icon"
                    onClick={() => setIsLooping(!isLooping)}
                    aria-label="Loop recitation"
                    disabled={!isReady}
                >
                    <Repeat />
                </Button>
            </div>
        </div>
    );
}

