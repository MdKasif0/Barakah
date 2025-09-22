"use client";

import { useState, useEffect, useMemo } from 'react';
import { suraMetadata } from '@/lib/quran-metadata';
import type { SurahMetadata } from '@/lib/types';
import { Card, CardContent } from '@/components/ui/card';
import { ChevronRight } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { useDebounce } from '@/hooks/use-debounce';
import Fuse from 'fuse.js';
import Link from 'next/link';

function SurahListItem({ surah, surahNumber }: { surah: SurahMetadata; surahNumber: number }) {
  return (
    <Link href={`/quran/${surahNumber}`} passHref>
      <Card className="hover:bg-accent/50 transition-colors cursor-pointer">
        <CardContent className="p-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex items-center justify-center h-12 w-12 rounded-full bg-primary/10 text-primary font-bold">
              {surahNumber}
            </div>
            <div>
              <p className="font-bold text-lg">{surah.tname}</p>
              <p className="text-sm text-muted-foreground">{surah.ename}</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <p className="font-arabic text-2xl text-primary">{surah.name}</p>
            <ChevronRight className="h-6 w-6 text-muted-foreground" />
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
        <Skeleton className="h-12 w-full" />
        {[...Array(10)].map((_, i) => (
          <Skeleton key={i} className="h-20 w-full" />
        ))}
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8 max-w-xl mx-auto">
        <Input
          placeholder="Search for a Surah by name..."
          className="h-12 text-base"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>
      <div className="space-y-3">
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
