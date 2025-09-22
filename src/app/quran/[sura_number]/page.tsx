
"use client";

import { useState, useEffect, Suspense, useRef } from 'react';
import { useParams, notFound } from 'next/navigation';
import Link from 'next/link';
import { ChevronLeft, ChevronDown, Info, Settings, Play, Check, Bookmark, Copy, MoreHorizontal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { suraMetadata } from '@/lib/quran-metadata';
import { getSurah } from '@/lib/quran-loader';
import type { FullSurah, Verse } from '@/lib/types';
import { Separator } from '@/components/ui/separator';
import Highlighter from "react-highlight-words";
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { ScrollArea } from '@/components/ui/scroll-area';

// Helper to convert numbers to Arabic numerals
const toArabicNumber = (n: number) => {
  const arabicNumbers = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  return String(n).split('').map(digit => arabicNumbers[parseInt(digit)]).join('');
};

function VerseDisplay({ verse, surahNumber }: { verse: Verse, surahNumber: number }) {
  return (
    <div className="py-6" id={`verse-${verse.numberInSurah}`}>
      <div className='flex justify-between items-center mb-6'>
         <div className="w-16"></div>
         <p className="text-3xl font-arabic leading-loose text-right text-primary" dir="rtl">
            {verse.arabicText}
             <span className="text-xl px-2">
                &#xFD3F;{toArabicNumber(verse.numberInSurah)}&#xFD3E;
            </span>
        </p>
      </div>

      <div className="space-y-4 mb-6">
          <Highlighter
            highlightClassName="bg-transparent text-primary font-bold"
            searchWords={["Allah"]}
            autoEscape={true}
            textToHighlight={verse.transliteration}
            className="italic text-muted-foreground leading-relaxed text-lg"
          />
          <Highlighter
            highlightClassName="bg-transparent text-primary font-bold"
            searchWords={["Allah"]}
            autoEscape={true}
            textToHighlight={verse.englishText}
            className="leading-relaxed text-lg text-foreground/90"
          />
      </div>

       <div className="flex justify-between items-center mt-4 border-t border-border/50 pt-4">
            <Badge variant="outline">{surahNumber}:{verse.numberInSurah}</Badge>
            <div className="flex items-center gap-2 text-muted-foreground">
                <Button variant="ghost" size="icon"><Play className="h-5 w-5" /></Button>
                <Button variant="ghost" size="icon"><Check className="h-5 w-5" /></Button>
                <Button variant="ghost" size="icon"><Bookmark className="h-5 w-5" /></Button>
                <Button variant="ghost" size="icon"><Copy className="h-5 w-5" /></Button>
                <Button variant="ghost" size="icon"><MoreHorizontal className="h-5 w-5" /></Button>
            </div>
       </div>

    </div>
  );
}

function SurahPageContent() {
  const params = useParams();
  const suraNumber = parseInt(params.sura_number as string, 10);
  const [surah, setSurah] = useState<FullSurah | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (isNaN(suraNumber) || suraNumber < 1 || suraNumber > 114) {
      notFound();
      return;
    }

    async function loadSurah() {
      try {
        setIsLoading(true);
        const surahData = await getSurah(suraNumber);
        setSurah(surahData);
      } catch (error) {
        console.error("Failed to load surah:", error);
      } finally {
        setIsLoading(false);
      }
    }

    loadSurah();
  }, [suraNumber]);
  
  const scrollToVerse = (verseNumber: number) => {
    const element = document.getElementById(`verse-${verseNumber}`);
    if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };


  if (isLoading) {
    return (
        <div className="container mx-auto p-4">
            <header className="flex items-center justify-between py-4 mb-4">
                <Skeleton className="h-10 w-10" />
                <div className="text-center">
                    <Skeleton className="h-8 w-40 mb-2" />
                    <Skeleton className="h-5 w-32" />
                </div>
                <div className="w-10" />
            </header>
            <div className="space-y-6">
                {[...Array(5)].map((_, i) => (
                    <div key={i}>
                        <Skeleton className="h-6 w-16 mb-4" />
                        <Skeleton className="h-12 w-full mb-6" />
                        <Skeleton className="h-10 w-full" />
                    </div>
                ))}
            </div>
      </div>
    );
  }

  if (!surah) {
    return notFound();
  }

  return (
    <div className="bg-background min-h-screen">
      <header className="container mx-auto p-4 flex items-center justify-between sticky top-0 bg-background/80 backdrop-blur-md z-10 border-b border-border/50">
        <Link href="/quran" passHref>
          <Button variant="ghost" size="icon">
            <ChevronLeft />
          </Button>
        </Link>
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <div className="text-center cursor-pointer">
                    <div className="flex items-center gap-2 justify-center">
                        <h1 className="text-lg font-bold text-foreground">{suraNumber}. {surah.tname}</h1>
                        <ChevronDown className="h-4 w-4" />
                    </div>
                    <p className="text-xs text-muted-foreground">{surah.ename}</p>
                </div>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56">
                <ScrollArea className="h-72">
                 {surah.verses.map(verse => (
                    <DropdownMenuItem key={verse.numberInSurah} onSelect={() => scrollToVerse(verse.numberInSurah)}>
                        Verse {verse.numberInSurah}
                    </DropdownMenuItem>
                 ))}
                </ScrollArea>
            </DropdownMenuContent>
        </DropdownMenu>

        <div className='flex items-center gap-2'>
            <Button variant="ghost" size="icon"><Info className="h-5 w-5"/></Button>
            <Button variant="ghost" size="icon"><Settings className="h-5 w-5"/></Button>
        </div>
      </header>

      <main className="container mx-auto p-4">
         <div className="flex justify-between items-center py-4">
            <p className="text-sm font-semibold text-muted-foreground">{surah.tname} ({surah.ename})</p>
            <div className="flex items-center gap-2">
                <Check className="h-4 w-4 text-primary" />
                <p className="text-sm font-semibold text-muted-foreground">0 / {surah.ayas}</p>
            </div>
        </div>

        {surah.verses.map((verse, index) => (
            <div key={index}>
                <VerseDisplay verse={verse} surahNumber={suraNumber} />
                 {index < surah.verses.length - 1 && <Separator />}
            </div>
        ))}
      </main>
    </div>
  );
}


export default function SurahPage() {
    return (
        <Suspense fallback={<div className="text-center py-20">Loading surah...</div>}>
            <SurahPageContent />
        </Suspense>
    )
}
