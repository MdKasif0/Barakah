
"use client";

import { useState, useMemo, useEffect } from 'react';
import type { Surah, Ayah, SurahDetail } from '@/lib/types';
import { Input } from '@/components/ui/input';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { Search, X, BookOpen, AlertCircle } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

const API_BASE_URL = 'https://quranapi.pages.dev/api/';

export default function QuranReader() {
  const [search, setSearch] = useState('');
  const [surahs, setSurahs] = useState<Surah[]>([]);
  const [surahDetails, setSurahDetails] = useState<{ [key: number]: SurahDetail }>({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchSurahList() {
      try {
        const response = await fetch(`${API_BASE_URL}surah.json`);
        if (!response.ok) {
          throw new Error('Failed to fetch Surah list');
        }
        const data: Surah[] = await response.json();
        setSurahs(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An unknown error occurred.');
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    }
    fetchSurahList();
  }, []);

  const handleSurahToggle = async (surahNumber: number) => {
    // If details are already loaded, don't re-fetch
    if (surahDetails[surahNumber]) {
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}${surahNumber}.json`);
      if (!response.ok) {
        throw new Error(`Failed to fetch details for Surah ${surahNumber}`);
      }
      const data: SurahDetail = await response.json();
      setSurahDetails(prev => ({ ...prev, [surahNumber]: data }));
    } catch (err) {
      console.error(err);
      // Optionally set an error state for this specific surah
    }
  };

  const filteredSurahs = useMemo(() => {
    const searchTerm = search.toLowerCase().trim();
    if (!searchTerm) return surahs;
    return surahs.filter(surah => 
      surah.englishName.toLowerCase().includes(searchTerm) ||
      surah.name.includes(searchTerm) ||
      surah.englishNameTranslation.toLowerCase().includes(searchTerm) ||
      String(surah.number).includes(searchTerm)
    );
  }, [search, surahs]);

  if (isLoading) {
    return (
      <div className="space-y-4 max-w-3xl mx-auto">
        <header className="text-center mb-6">
            <h1 className="text-4xl font-headline font-bold text-primary">Quran Reader</h1>
            <p className="text-muted-foreground font-body">Read and search the Holy Quran</p>
        </header>
        <Skeleton className="h-10 w-full max-w-md mx-auto" />
        <div className="space-y-2">
          {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-20 w-full" />)}
        </div>
      </div>
    );
  }

  if (error) {
    return (
        <div className="container mx-auto p-4 pb-24 animate-fade-in">
            <header className="text-center mb-6">
                <h1 className="text-4xl font-headline font-bold text-primary">Quran Reader</h1>
                <p className="text-muted-foreground font-body">Read and search the Holy Quran</p>
            </header>
            <div className="text-center text-destructive-foreground bg-destructive/80 p-8 rounded-lg max-w-md mx-auto">
                <AlertCircle className="mx-auto h-12 w-12" />
                <h2 className="mt-4 text-2xl font-bold">Failed to Load Quran Data</h2>
                <p className="mt-2">{error}</p>
                <p className="mt-2 text-sm">Please check your internet connection and try again later.</p>
            </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 pb-24 animate-fade-in">
      <header className="text-center mb-6">
        <h1 className="text-4xl font-headline font-bold text-primary">Quran Reader</h1>
        <p className="text-muted-foreground font-body">Read and search the Holy Quran</p>
      </header>
      <div className="space-y-4">
        <div className="relative max-w-md mx-auto">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input 
            placeholder="Search by Surah name, number, or translation..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
            />
            {search && (
            <Button variant="ghost" size="icon" className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7" onClick={() => setSearch('')}>
                <X className="h-4 w-4" />
            </Button>
            )}
        </div>
        <Accordion type="single" collapsible className="w-full max-w-3xl mx-auto bg-card rounded-lg shadow">
            {filteredSurahs.map((surah) => (
            <AccordionItem key={surah.number} value={`item-${surah.number}`} className="border-b last:border-b-0">
                <AccordionTrigger className="font-headline hover:no-underline p-4" onClick={() => handleSurahToggle(surah.number)}>
                <div className="flex items-center justify-between w-full">
                    <div className='flex items-center gap-4'>
                        <span className="flex items-center justify-center w-10 h-10 rounded-full bg-primary/10 text-primary font-bold">{surah.number}</span>
                        <div>
                            <p className="font-bold text-lg">{surah.englishName}</p>
                            <p className="text-sm text-muted-foreground">{surah.englishNameTranslation}</p>
                        </div>
                    </div>
                    <div className='text-right'>
                        <p className="text-2xl font-arabic text-primary">{surah.name}</p>
                        <p className="text-sm text-muted-foreground">{surah.numberOfAyahs} Ayahs</p>
                    </div>
                </div>
                </AccordionTrigger>
                <AccordionContent className="border-t">
                <ScrollArea className="h-96">
                    {surahDetails[surah.number] ? (
                    <div className="p-6 space-y-8 text-right" dir="rtl">
                        <div className='pb-4 border-b-2 border-primary/20'>
                            <p className="text-3xl font-arabic text-center">{surahDetails[surah.number].name}</p>
                            {surah.number > 1 && surah.number !== 9 && <p className="text-2xl font-arabic text-center mt-4">بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</p>}
                        </div>
                        {surahDetails[surah.number].verses.map((ayah) => (
                        <div key={ayah.number.inSurah} className="flex flex-row-reverse items-start gap-4">
                            <span className="flex items-center justify-center w-8 h-8 font-bold text-primary">{ayah.number.inSurah}</span>
                            <p className="flex-1 text-3xl font-arabic leading-loose text-foreground">
                                {ayah.text.arab}
                            </p>
                        </div>
                        ))}
                    </div>
                    ) : (
                    <div className="flex items-center justify-center h-48">
                        <BookOpen className="h-8 w-8 text-muted-foreground animate-pulse" />
                        <p className="ml-4 text-muted-foreground">Loading verses...</p>
                    </div>
                    )}
                </ScrollArea>
                </AccordionContent>
            </AccordionItem>
            ))}
            {filteredSurahs.length === 0 && (
                <div className="p-6 text-center text-muted-foreground">
                    No Surahs found for "{search}".
                </div>
            )}
        </Accordion>
        </div>
    </div>
  );
}
