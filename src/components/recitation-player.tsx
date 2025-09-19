
"use client";

import { useState, useEffect, useRef, useMemo } from 'react';
import type { Surah, Reciter, AudioTimestamp } from '@/lib/types';
import YouTube from 'react-youtube';
import type { YouTubePlayer } from 'react-youtube';
import recitersData from '@/lib/reciters.json';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ScrollArea } from '@/components/ui/scroll-area';
import { Play, Pause, Repeat, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

const reciters: Reciter[] = recitersData;

interface RecitationPlayerProps {
    surah: Surah;
}

export default function RecitationPlayer({ surah }: RecitationPlayerProps) {
    const [selectedReciterId, setSelectedReciterId] = useState<number>(reciters[0].id);
    const [timestamps, setTimestamps] = useState<AudioTimestamp[]>([]);
    const [currentAyah, setCurrentAyah] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isPlaying, setIsPlaying] = useState(false);
    const [isLooping, setIsLooping] = useState(false);
    
    const playerRef = useRef<YouTubePlayer | null>(null);
    const intervalRef = useRef<NodeJS.Timeout | null>(null);
    const ayahRefs = useRef<{ [key: string]: HTMLDivElement | null }>({});

    const selectedReciter = useMemo(() => reciters.find(r => r.id === selectedReciterId)!, [selectedReciterId]);
    const videoId = selectedReciter.surahVideoIds[surah.number as keyof typeof selectedReciter.surahVideoIds];

    useEffect(() => {
        setIsLoading(true);
        const fetchTimestamps = async () => {
            try {
                const response = await fetch(`https://api.quran.com/api/v4/recitations/${selectedReciterId}/by_chapter/${surah.number}?word_timing=true`);
                const data = await response.json();
                setTimestamps(data.audio_files[0].timestamps);
            } catch (error) {
                console.error("Failed to fetch timestamps:", error);
                setTimestamps([]);
            } finally {
                setIsLoading(false);
            }
        };

        fetchTimestamps();

        return () => {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
            }
        };
    }, [selectedReciterId, surah.number]);

    useEffect(() => {
        if (currentAyah && ayahRefs.current[currentAyah]) {
            ayahRefs.current[currentAyah]?.scrollIntoView({
                behavior: 'smooth',
                block: 'center',
            });
        }
    }, [currentAyah]);
    
    const checkCurrentAyah = () => {
        const currentTime = playerRef.current?.getCurrentTime() * 1000; // in ms
        if (typeof currentTime !== 'number') return;
        
        const activeAyah = timestamps.find(ts => currentTime >= ts.timestamp_from && currentTime <= ts.timestamp_to);
        
        if (activeAyah) {
            setCurrentAyah(activeAyah.verse_key);
        }
    };

    const handlePlayerStateChange = (event: { data: number }) => {
        if (event.data === YouTube.PlayerState.PLAYING) {
            setIsPlaying(true);
            intervalRef.current = setInterval(checkCurrentAyah, 100);
        } else {
            setIsPlaying(false);
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
            }
        }
    };
    
    const onPlayerReady = (event: { target: YouTubePlayer }) => {
        playerRef.current = event.target;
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
        <Card>
            <CardHeader>
                <CardTitle>Select Reciter</CardTitle>
                 <Select
                    value={String(selectedReciterId)}
                    onValueChange={(value) => setSelectedReciterId(Number(value))}
                    >
                    <SelectTrigger className="w-[280px]">
                        <SelectValue placeholder="Select a reciter" />
                    </SelectTrigger>
                    <SelectContent>
                        {reciters.map(reciter => (
                            <SelectItem key={reciter.id} value={String(reciter.id)}>
                                {reciter.name} ({reciter.style})
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </CardHeader>
            <CardContent>
                <div className="relative mb-4 h-0" style={{ paddingTop: '56.25%' }}>
                    <YouTube
                        videoId={videoId}
                        opts={{
                            playerVars: {
                                autoplay: 0,
                                controls: 0,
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
                    <Button onClick={togglePlay} size="lg" className="w-32" disabled={!videoId}>
                        {isPlaying ? <Pause className="mr-2 h-5 w-5" /> : <Play className="mr-2 h-5 w-5" />}
                        {isPlaying ? 'Pause' : 'Play'}
                    </Button>
                    <Button
                        variant={isLooping ? 'default' : 'outline'}
                        size="icon"
                        onClick={() => setIsLooping(!isLooping)}
                        aria-label="Loop recitation"
                    >
                        <Repeat />
                    </Button>
                </div>


                <ScrollArea className="h-[60vh] border rounded-lg p-4">
                     <div className="space-y-8 text-right" dir="rtl">
                        <div className='pb-4 border-b-2 border-primary/20'>
                            {surah.number > 1 && <p className="text-2xl font-arabic text-center mt-4">بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</p>}
                        </div>
                        {isLoading ? (
                            <div className="space-y-8">
                                {Array.from({ length: 5 }).map((_, i) => (
                                    <div key={i} className="flex flex-row-reverse items-start gap-4">
                                        <Skeleton className="h-8 w-8 rounded-full" />
                                        <div className="flex-1 space-y-2">
                                            <Skeleton className="h-6 w-full" />
                                             <Skeleton className="h-6 w-3/4" />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                             surah.ayahs.map((ayah) => {
                                const verseKey = `${surah.number}:${ayah.numberInSurah}`;
                                return (
                                    <div 
                                        key={verseKey}
                                        ref={el => ayahRefs.current[verseKey] = el}
                                        className={cn(
                                            "flex flex-row-reverse items-start gap-4 p-4 rounded-lg transition-colors duration-300",
                                            currentAyah === verseKey && "bg-primary/10"
                                        )}
                                    >
                                        <span className={cn(
                                            "flex items-center justify-center w-8 h-8 font-bold text-primary transition-colors duration-300",
                                             currentAyah === verseKey && "text-primary"
                                            )}>{ayah.numberInSurah}</span>
                                        <p className="flex-1 text-3xl font-arabic leading-loose text-foreground">
                                            {ayah.text}
                                        </p>
                                    </div>
                                );
                            })
                        )}
                        {!isLoading && timestamps.length === 0 && (
                            <p className="text-center text-muted-foreground">Audio timestamps not available for this reciter/surah combination.</p>
                        )}
                    </div>
                </ScrollArea>
            </CardContent>
        </Card>
    );
}
