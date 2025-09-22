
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

function SurahListItem({ surah }: { surah: SurahMetadata }) {
    const surahNumber = suraMetadata.indexOf(surah) + 1;

    return (
        <Card className="hover:bg-accent/50 transition-colors">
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
                <div className='flex items-center gap-4'>
                    <p className="font-arabic text-2xl text-primary">{surah.name}</p>
                    <ChevronRight className="h-6 w-6 text-muted-foreground" />
                </div>
            </CardContent>
        </Card>
    );
}


export default function QuranReader() {
    const [surahs, setSurahs] = useState<SurahMetadata[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const debouncedSearchQuery = useDebounce(searchQuery, 300);

    useEffect(() => {
        // The suraMetadata is now imported directly from the TS file.
        // We skip the first empty item in the metadata array.
        setSurahs(suraMetadata.slice(1));
        setIsLoading(false);
    }, []);

    const fuse = useMemo(() => {
        if (!surahs.length) return null;
        return new Fuse(surahs, {
            keys: ['tname', 'ename', 'name'],
            includeScore: true,
            threshold: 0.3,
        });
    }, [surahs]);

    const filteredSurahs = useMemo(() => {
        if (!debouncedSearchQuery) return surahs;
        if (!fuse) return [];
        return fuse.search(debouncedSearchQuery).map(result => result.item);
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
                {filteredSurahs.map((surah, index) => (
                    <SurahListItem key={index} surah={surah} />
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
