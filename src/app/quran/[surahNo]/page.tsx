

"use client";

import { useState, useEffect, useMemo, useCallback, useRef, Suspense } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { getSurah, getReciters, prefetchSurah, ApiResult } from '@/lib/quran-api';
import type { SurahDetail, Ayah, Reciter } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight, Play, Pause, Settings, Volume2, BookOpen, Search, Copy, Share2, Bookmark, Mic } from 'lucide-react';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { VerseCard } from '@/components/quran/VerseCard';
import { useToast } from '@/hooks/use-toast';
import { motion, AnimatePresence } from 'framer-motion';

const BOOKMARKS_KEY = 'quran-bookmarks';

function QuranReaderContent() {
  const params = useParams();
  const router = useRouter();
  const { toast } = useToast();
  
  const surahNo = parseInt(params.surahNo as string, 10);

  const [surahData, setSurahData] = useState<SurahDetail | null>(null);
  const [reciters, setReciters] = useState<Reciter[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Reader settings
  const [fontSize, setFontSize] = useState(24);
  const [showTranslation, setShowTranslation] = useState(true);
  const [showTransliteration, setShowTransliteration] = useState(false);
  const [selectedReciter, setSelectedReciter] = useState('ar.alafasy');
  
  // Audio state
  const [currentAyah, setCurrentAyah] = useState<number | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Bookmarks
  const [bookmarks, setBookmarks] = useState<string[]>([]);

  // Jump to verse state
  const [jumpVerse, setJumpVerse] = useState('');
  const verseRefs = useRef<Record<number, HTMLDivElement | null>>({});

  useEffect(() => {
    try {
        const storedBookmarks = localStorage.getItem(BOOKMARKS_KEY);
        if (storedBookmarks) {
            setBookmarks(JSON.parse(storedBookmarks));
        }
    } catch (e) {
        console.error("Could not load bookmarks", e);
    }
  }, []);

  const handleDataUpdate = useCallback((result: ApiResult<SurahDetail>) => {
    if (result.ok) {
      setSurahData(result.data);
      if (!result.isCached) setIsLoading(false);
      if (result.isStale) {
          toast({ title: "Displaying cached data", description: "Fetching the latest version..."});
      }
    }
  }, [toast]);
  
  useEffect(() => {
    if (isNaN(surahNo) || surahNo < 1 || surahNo > 114) {
      setError("Invalid Surah number.");
      setIsLoading(false);
      return;
    }
    
    setIsLoading(true);
    setError(null);
    
    getSurah(surahNo, handleDataUpdate).catch(err => {
      setError(err.message);
      setIsLoading(false);
    });

    getReciters().then(res => {
      if(res.ok) setReciters(res.data);
    }).catch(() => {
      toast({ variant: 'destructive', title: "Could not load reciters."})
    });
    
    // Prefetch next and previous surahs
    if (surahNo > 1) prefetchSurah(surahNo - 1);
    if (surahNo < 114) prefetchSurah(surahNo + 1);

  }, [surahNo, handleDataUpdate, toast]);

  const playAudio = useCallback((ayahNumber: number) => {
    if (!surahData) return;
    
    const audioUrl = `https://cdn.islamic.network/quran/audio/128/${selectedReciter}/${ayahNumber}.mp3`;
    
    if (audioRef.current && !audioRef.current.paused && currentAyah === ayahNumber) {
      audioRef.current.pause();
      setIsPlaying(false);
      return;
    }
    
    if (audioRef.current) {
        audioRef.current.src = audioUrl;
    } else {
        audioRef.current = new Audio(audioUrl);
    }
    
    setCurrentAyah(ayahNumber);
    setIsPlaying(true);
    audioRef.current.play().catch(e => {
        console.error("Audio playback error:", e);
        toast({ variant: 'destructive', title: 'Audio Error', description: 'Could not play audio for this verse.'});
        setIsPlaying(false);
    });

    audioRef.current.onended = () => {
        const currentAyahIndex = surahData.verses.findIndex(v => v.number.inQuran === ayahNumber);
        if (currentAyahIndex < surahData.verses.length - 1) {
            const nextAyah = surahData.verses[currentAyahIndex + 1];
            playAudio(nextAyah.number.inQuran);
        } else {
            setIsPlaying(false);
            setCurrentAyah(null);
        }
    };
  }, [surahData, selectedReciter, currentAyah, toast]);
  
  const toggleBookmark = (ayahNumberInQuran: number) => {
    const bookmarkId = `${surahNo}:${ayahNumberInQuran}`;
    const isBookmarkedCurrently = bookmarks.includes(bookmarkId);
    const newBookmarks = isBookmarkedCurrently
        ? bookmarks.filter(id => id !== bookmarkId)
        : [...bookmarks, bookmarkId];
    setBookmarks(newBookmarks);
    localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(newBookmarks));
    toast({
        title: isBookmarkedCurrently ? 'Bookmark Removed' : 'Bookmark Added',
        description: `Verse ${bookmarkId} has been ${isBookmarkedCurrently ? 'removed from' : 'added to'} your bookmarks.`,
    });
  };

  const isBookmarked = (ayahNumberInQuran: number) => {
    return bookmarks.includes(`${surahNo}:${ayahNumberInQuran}`);
  }

  const handleJumpToVerse = (e: React.FormEvent) => {
    e.preventDefault();
    const verseNum = parseInt(jumpVerse, 10);
    if (surahData && verseNum >= 1 && verseNum <= surahData.verses.length) {
      verseRefs.current[verseNum]?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
      // Highlight animation
      const verseEl = verseRefs.current[verseNum];
      if (verseEl) {
        verseEl.classList.add('animate-pulse');
        setTimeout(() => verseEl.classList.remove('animate-pulse'), 2000);
      }
      setJumpVerse('');
    } else {
      toast({ variant: 'destructive', title: 'Invalid Verse Number' });
    }
  };


  if (isLoading) {
    return <ReaderSkeleton />;
  }

  if (error) {
    return (
      <div className="container mx-auto p-4 flex flex-col items-center justify-center h-screen">
          <Alert variant="destructive" className="max-w-lg">
              <BookOpen className="h-4 w-4" />
              <AlertTitle>Error Loading Surah</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
          </Alert>
          <Button asChild variant="link" className="mt-4">
              <Link href="/quran">Go Back to Quran Index</Link>
          </Button>
      </div>
    );
  }

  if (!surahData) {
    return null; // Should be handled by loading/error states
  }

  return (
    <div className="flex flex-col md:flex-row h-screen bg-background">
      {/* Left Pane (Settings) */}
      <aside className="hidden md:flex flex-col w-80 border-r p-4 space-y-6">
        <ReaderControls 
            surahData={surahData}
            fontSize={fontSize} setFontSize={setFontSize}
            showTranslation={showTranslation} setShowTranslation={setShowTranslation}
            showTransliteration={showTransliteration} setShowTransliteration={setShowTransliteration}
            reciters={reciters} selectedReciter={selectedReciter} setSelectedReciter={setSelectedReciter}
            jumpVerse={jumpVerse} setJumpVerse={setJumpVerse} handleJumpToVerse={handleJumpToVerse}
        />
      </aside>

      {/* Main content (Verses) */}
      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="flex items-center justify-between p-2 border-b">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/quran">
              <ChevronLeft />
            </Link>
          </Button>
          <div className="text-center">
            <h1 className="text-lg font-bold">{surahData.englishName} ({surahData.englishNameTranslation})</h1>
            <p className="text-sm text-muted-foreground font-arabic">{surahData.name}</p>
          </div>
          <div className="flex items-center gap-2">
            <Sheet>
                <SheetTrigger asChild>
                    <Button variant="ghost" size="icon" className="md:hidden">
                        <Settings />
                    </Button>
                </SheetTrigger>
                <SheetContent>
                    <SheetHeader>
                        <SheetTitle>Reader Settings</SheetTitle>
                    </SheetHeader>
                    <ReaderControls 
                        surahData={surahData}
                        fontSize={fontSize} setFontSize={setFontSize}
                        showTranslation={showTranslation} setShowTranslation={setShowTranslation}
                        showTransliteration={showTransliteration} setShowTransliteration={setShowTransliteration}
                        reciters={reciters} selectedReciter={selectedReciter} setSelectedReciter={setSelectedReciter}
                        jumpVerse={jumpVerse} setJumpVerse={setJumpVerse} handleJumpToVerse={handleJumpToVerse}
                    />
                </SheetContent>
            </Sheet>
             <Button variant="ghost" size="icon" disabled={surahNo === 114} onClick={() => router.push(`/quran/${surahNo + 1}`)}>
                <ChevronRight />
            </Button>
          </div>
        </header>
        
        <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-8">
            {surahData.preBismillah && (
                 <p className="text-center font-arabic text-2xl py-4">
                    {surahData.preBismillah}
                 </p>
            )}
           <AnimatePresence>
            {surahData.verses.map((ayah) => (
                <motion.div
                    key={ayah.number.inQuran}
                    ref={el => verseRefs.current[ayah.number.inSurah] = el}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                >
                    <VerseCard
                        ayah={ayah}
                        surahNo={surahNo}
                        fontSize={fontSize}
                        showTranslation={showTranslation}
                        showTransliteration={showTransliteration}
                        onPlay={() => playAudio(ayah.number.inQuran)}
                        isPlaying={isPlaying && currentAyah === ayah.number.inQuran}
                        isBookmarked={isBookmarked(ayah.number.inQuran)}
                        onToggleBookmark={() => toggleBookmark(ayah.number.inQuran)}
                    />
                </motion.div>
            ))}
            </AnimatePresence>
        </div>
      </main>
    </div>
  );
}


function ReaderControls({ surahData, fontSize, setFontSize, showTranslation, setShowTranslation, showTransliteration, setShowTransliteration, reciters, selectedReciter, setSelectedReciter, jumpVerse, setJumpVerse, handleJumpToVerse }: any) {
  return (
    <div className="space-y-6 py-4">
      {/* Jump to Verse */}
      <form onSubmit={handleJumpToVerse} className="space-y-2">
        <Label htmlFor="jump-verse" className="flex items-center gap-2 font-semibold">
            <Search className="h-4 w-4" /> Jump to Verse
        </Label>
        <div className="flex gap-2">
            <Input
            id="jump-verse"
            type="number"
            placeholder={`1-${surahData.verses.length}`}
            value={jumpVerse}
            onChange={(e) => setJumpVerse(e.target.value)}
            />
            <Button type="submit">Go</Button>
        </div>
      </form>
      
      {/* Font Size */}
      <div className="space-y-2">
        <Label htmlFor="font-size" className="font-semibold">Arabic Font Size</Label>
        <Slider
          id="font-size"
          min={16}
          max={48}
          step={2}
          value={[fontSize]}
          onValueChange={(val) => setFontSize(val[0])}
        />
      </div>

      {/* Reciter */}
      <div className="space-y-2">
          <Label htmlFor="reciter" className="flex items-center gap-2 font-semibold">
              <Mic className="h-4 w-4" /> Reciter
          </Label>
          <Select value={selectedReciter} onValueChange={setSelectedReciter}>
              <SelectTrigger>
                  <SelectValue placeholder="Select reciter" />
              </SelectTrigger>
              <SelectContent>
                  {reciters.map((reciter: Reciter) => (
                      <SelectItem key={reciter.identifier} value={reciter.identifier}>
                          {reciter.englishName}
                      </SelectItem>
                  ))}
              </SelectContent>
          </Select>
      </div>

      {/* Toggles */}
      <div className="space-y-4 pt-4 border-t">
        <div className="flex items-center justify-between">
          <Label htmlFor="show-translation" className="font-semibold">Show Translation</Label>
          <Switch id="show-translation" checked={showTranslation} onCheckedChange={setShowTranslation} />
        </div>
        <div className="flex items-center justify-between">
          <Label htmlFor="show-transliteration" className="font-semibold">Show Transliteration</Label>
          <Switch id="show-transliteration" checked={showTransliteration} onCheckedChange={setShowTransliteration} />
        </div>
      </div>
    </div>
  );
}


function ReaderSkeleton() {
    return (
        <div className="flex flex-col md:flex-row h-screen">
            <aside className="hidden md:flex flex-col w-80 border-r p-4 space-y-6">
                <div className="space-y-2">
                    <Skeleton className="h-5 w-32" />
                    <Skeleton className="h-10 w-full" />
                </div>
                 <div className="space-y-2">
                    <Skeleton className="h-5 w-32" />
                    <Skeleton className="h-6 w-full" />
                </div>
                 <div className="space-y-2">
                    <Skeleton className="h-5 w-32" />
                    <Skeleton className="h-10 w-full" />
                </div>
                 <div className="space-y-4 pt-4 border-t">
                    <Skeleton className="h-8 w-full" />
                    <Skeleton className="h-8 w-full" />
                </div>
            </aside>
             <main className="flex-1 flex flex-col overflow-hidden">
                <header className="flex items-center justify-between p-2 border-b">
                    <Skeleton className="h-10 w-10 rounded-md" />
                    <div className="flex flex-col items-center gap-1">
                        <Skeleton className="h-6 w-48" />
                        <Skeleton className="h-4 w-32" />
                    </div>
                    <Skeleton className="h-10 w-10 rounded-md" />
                </header>
                 <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-8">
                     {[...Array(5)].map((_, i) => (
                        <div key={i} className="space-y-4 p-4 rounded-lg border">
                            <Skeleton className="h-4 w-24" />
                            <Skeleton className="h-16 w-full" />
                            <Skeleton className="h-8 w-full" />
                        </div>
                     ))}
                 </div>
            </main>
        </div>
    );
}

export default function QuranReaderPage() {
    return (
        <Suspense fallback={<ReaderSkeleton />}>
            <QuranReaderContent />
        </Suspense>
    )
}

    