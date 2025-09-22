
"use client";

import { useState, useEffect, useMemo } from 'react';
import { suraMetadata } from '@/lib/quran-metadata';
import type { SurahMetadata } from '@/lib/types';
import { Card, CardContent } from '@/components/ui/card';
import { CheckCircle2 } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { useDebounce } from '@/hooks/use-debounce';
import Fuse from 'fuse.js';
import Link from 'next/link';
import { cn } from '@/lib/utils';

function SurahListItem({ surah, surahNumber }: { surah: SurahMetadata; surahNumber: number }) {
  return (
    <Link href={`/quran/${surahNumber}`} passHref>
      <Card className="hover:bg-accent/50 transition-colors cursor-pointer group bg-card">
        <CardContent className="p-4 flex items-center justify-between relative">
          <div className="absolute left-4 text-5xl font-bold text-foreground/5 group-hover:text-foreground/10 transition-colors -z-0">
            {surahNumber}
          </div>
           <div className="flex items-center gap-4 z-10">
            <div className="flex flex-col">
              <p className="font-bold text-lg text-foreground">{surah.tname}</p>
              <p className="text-sm text-muted-foreground">{surah.ename}</p>
               <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                <CheckCircle2 className="h-3 w-3" />
                <span>0 / {surah.ayas} Aya</span>
              </div>
            </div>
          </div>
          <div className="flex flex-col items-end text-right z-10">
            <p className="font-arabic text-3xl text-primary">{surah.name}</p>
            <p className="text-xs text-muted-foreground">{surah.ayas} Verses</p>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

export default function QuranReader() {
  const [surahs, setSurahs] = useState<SurahMetadata[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearchQuery = useDebounce(searchQuery, 300);

  useEffect(() => {
    // suraMetadata is 1-indexed (index 0 is empty), so we slice from 1
    setSurahs(suraMetadata.slice(1));
    setIsLoading(false);
  }, []);

  const fuse = useMemo(() => {
    if (!surahs.length) return null;
    // We add the original index to each surah object to link back correctly after filtering
    const indexedSurahs = surahs.map((surah, index) => ({...surah, originalIndex: index + 1}));
    return new Fuse(indexedSurahs, {
      keys: ['tname', 'ename', 'name'],
      includeScore: true,
      threshold: 0.3,
    });
  }, [surahs]);

  const filteredSurahs = useMemo(() => {
    if (!debouncedSearchQuery) {
        // Return original surahs with their correct index + 1 as surahNumber
        return surahs.map((surah, index) => ({ item: surah, surahNumber: index + 1 }));
    }
    if (!fuse) return [];
    
    // fuse.search returns results with the item and its original index
    return fuse.search(debouncedSearchQuery).map((result) => ({
      item: result.item,
      surahNumber: result.item.originalIndex,
    }));
  }, [debouncedSearchQuery, fuse, surahs]);

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[...Array(5)].map((_, i) => (
          <Skeleton key={i} className="h-24 w-full rounded-2xl" />
        ))}
      </div>
    );
  }

  return (
    <div>
      <div className="space-y-4">
        {filteredSurahs.map(({ item, surahNumber }) => (
          <SurahListItem key={surahNumber} surah={item} surahNumber={surahNumber} />
        ))}
      </div>
      {filteredSurahs.length === 0 && (
        <div className="text-center text-muted-foreground py-16">
          <p className="text-lg">No Surahs found for "{searchQuery}".</p>
        </div>
      )}
    </div>
  );
}
