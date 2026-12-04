
"use client";

import { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { ChevronLeft, Heart, Share2, Link2, Play, Pause } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import type { Dua } from '@/lib/types';
import { cn } from '@/lib/utils';

function DuaViewPageContent() {
    const [dua, setDua] = useState<Dua | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [favorites, setFavorites] = useState<string[]>([]);
    const [isPlaying, setIsPlaying] = useState(false);
    const [audio, setAudio] = useState<HTMLAudioElement | null>(null);
    
    const params = useParams();
    const router = useRouter();
    const { toast } = useToast();
    const duaId = params.id as string;

    useEffect(() => {
        if (!duaId) return;

        async function fetchDua() {
            try {
                const response = await fetch('/data/duas.json');
                const allDuaData = await response.json();
                const allDuas: Dua[] = Object.values(allDuaData as Record<string, Dua[]>).flat();
                const foundDua = allDuas.find(d => d.id === duaId);
                
                if (foundDua) {
                    setDua(foundDua);
                    if (foundDua.audioUrl) {
                        setAudio(new Audio(foundDua.audioUrl));
                    }
                } else {
                    toast({ variant: 'destructive', title: 'Dua not found' });
                    router.push('/duas');
                }
            } catch (error) {
                console.error("Failed to fetch dua:", error);
                toast({ variant: 'destructive', title: 'Error loading dua' });
            } finally {
                setIsLoading(false);
            }
        }

        fetchDua();

        const storedFavorites = localStorage.getItem('dua-favorites');
        if (storedFavorites) {
            setFavorites(JSON.parse(storedFavorites));
        }
    }, [duaId, router, toast]);

    useEffect(() => {
        if (!audio) return;
        const handlePlay = () => setIsPlaying(true);
        const handlePause = () => setIsPlaying(false);
        const handleEnded = () => setIsPlaying(false);
        
        audio.addEventListener('play', handlePlay);
        audio.addEventListener('pause', handlePause);
        audio.addEventListener('ended', handleEnded);

        return () => {
            audio.pause();
            audio.removeEventListener('play', handlePlay);
            audio.removeEventListener('pause', handlePause);
            audio.removeEventListener('ended', handleEnded);
        };
    }, [audio]);

    const isFavorite = dua ? favorites.includes(dua.id) : false;

    const handleToggleFavorite = () => {
        if (!dua) return;
        const newFavorites = isFavorite
            ? favorites.filter(id => id !== dua.id)
            : [...favorites, dua.id];
        setFavorites(newFavorites);
        localStorage.setItem('dua-favorites', JSON.stringify(newFavorites));
        toast({
            title: isFavorite ? 'Removed from favorites' : 'Added to favorites',
        });
    };
    
    const toggleAudio = () => {
        if (audio) {
            if (isPlaying) {
                audio.pause();
            } else {
                audio.play().catch(e => console.error("Audio play failed:", e));
            }
        }
    };

    const handleShare = async () => {
        if (!dua) return;
        const shareText = `Dua: "${dua.title}"\n\n${dua.arabic}\n\nTranslation: ${dua.translation}\n\nSource: ${dua.source}`;
        const shareUrl = window.location.href;
        
        if (navigator.share) {
            await navigator.share({ title: `Dua: ${dua.title}`, text: shareText, url: shareUrl });
        } else {
            await navigator.clipboard.writeText(shareText);
            toast({ title: "Copied to Clipboard" });
        }
    };

    const handleCopyLink = () => {
        navigator.clipboard.writeText(window.location.href).then(() => {
            toast({ title: "Link Copied" });
        });
    };

    if (isLoading || !dua) {
        return (
             <div className="bg-background min-h-screen pb-24">
                <header className="container mx-auto p-4 flex items-center justify-between sticky top-0 bg-background/80 backdrop-blur-md z-10">
                    <Skeleton className="h-10 w-10" />
                    <Skeleton className="h-6 w-32" />
                    <div className="w-10" />
                </header>
                <main className="container mx-auto p-4 space-y-6">
                    <Skeleton className="h-48 w-full" />
                    <Skeleton className="h-24 w-full" />
                    <Skeleton className="h-24 w-full" />
                </main>
            </div>
        );
    }

    return (
        <div className="bg-background min-h-screen flex flex-col animate-fade-in">
            <header className="container mx-auto p-4 flex items-center justify-between sticky top-0 bg-background/80 backdrop-blur-md z-10">
                <Button variant="ghost" size="icon" onClick={() => router.back()}>
                    <ChevronLeft />
                </Button>
                <h1 className="text-lg font-bold text-foreground truncate">{dua.title}</h1>
                 <div className="w-10"></div>
            </header>

            <ScrollArea className="flex-1">
                <main className="container mx-auto p-4 space-y-8">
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
                </main>
            </ScrollArea>
            
            <footer className="p-4 border-t bg-background/80 backdrop-blur-sm sticky bottom-0">
                <div className="container mx-auto flex justify-between items-center">
                    <div>
                        {dua.audioUrl && (
                        <Button variant="outline" size="icon" onClick={toggleAudio} aria-label={isPlaying ? 'Pause audio' : 'Play audio'}>
                            {isPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
                        </Button>
                        )}
                    </div>
                    <div className="flex items-center gap-2">
                        <Button variant="ghost" size="icon" onClick={handleToggleFavorite} aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}>
                            <Heart className={cn("h-5 w-5 text-muted-foreground", isFavorite && "fill-red-500 text-red-500")} />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={handleCopyLink} aria-label="Copy link">
                            <Link2 className="h-5 w-5 text-muted-foreground" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={handleShare} aria-label="Share">
                            <Share2 className="h-5 w-5 text-muted-foreground" />
                        </Button>
                    </div>
                </div>
            </footer>
        </div>
    );
}

export default function DuaViewPage() {
    return (
        <Suspense fallback={<div>Loading...</div>}>
            <DuaViewPageContent />
        </Suspense>
    );
}
