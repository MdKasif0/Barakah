
"use client";

import { useState, useEffect, Suspense } from 'react';
import { useParams, notFound } from 'next/navigation';
import Link from 'next/link';
import { ChevronLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { suraMetadata } from '@/lib/quran-metadata';
import { getSurah } from '@/lib/quran-loader';
import type { FullSurah, Verse } from '@/lib/types';
import { Separator } from '@/components/ui/separator';

function VerseDisplay({ verse, surahNumber }: { verse: Verse, surahNumber: number }) {
  return (
    <div className="py-6 border-b border-border/50">
      <p className="mb-4 text-muted-foreground text-sm font-semibold">{surahNumber}:{verse.numberInSurah}</p>
      <p className="text-3xl font-arabic leading-loose text-right mb-6 text-primary" dir="rtl">
        {verse.arabicText}
      </p>
       <div className="space-y-2 mb-6">
        <h3 className="text-base font-semibold text-muted-foreground">Transliteration</h3>
        <p
          className="italic text-muted-foreground leading-relaxed"
          dangerouslySetInnerHTML={{ __html: verse.transliteration }}
        />
      </div>
      <p className="text-lg leading-relaxed text-foreground/80">
        {verse.englishText}
      </p>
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
        // Handle error state if needed
      } finally {
        setIsLoading(false);
      }
    }

    loadSurah();
  }, [suraNumber]);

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
    <div className="bg-background min-h-screen pb-24">
      <header className="container mx-auto p-4 flex items-center justify-between sticky top-0 bg-background/80 backdrop-blur-md z-10">
        <Link href="/quran" passHref>
          <Button variant="ghost" size="icon">
            <ChevronLeft />
          </Button>
        </Link>
        <div className="text-center">
            <h1 className="text-xl font-bold font-arabic text-primary">{surah.name}</h1>
            <p className="text-sm text-muted-foreground">{surah.tname} ({surah.ename})</p>
        </div>
        <div className="w-10 text-right font-bold">
            {suraNumber}
        </div>
      </header>

      <main className="container mx-auto p-4">
        {surah.verses.map((verse, index) => (
          <VerseDisplay key={index} verse={verse} surahNumber={suraNumber} />
        ))}
      </main>
    </div>
  );
}


export default function SurahPage() {
    return (
        <Suspense fallback={<div>Loading surah...</div>}>
            <SurahPageContent />
        </Suspense>
    )
}
