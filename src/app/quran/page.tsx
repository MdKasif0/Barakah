
"use client";

import { useState, useMemo, useEffect, useCallback, Suspense } from 'react';
import type { Surah } from '@/lib/types';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, X, BookOpen, AlertCircle, ListFilter, ArrowDownUp, Check } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { getSurahList, ApiResult } from '@/lib/quran-api';
import { useDebounce } from '@/hooks/use-debounce';
import ChapterCard from '@/components/quran/ChapterCard';
import { AnimatePresence, motion } from 'framer-motion';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";


function QuranReaderPage() {
  const [surahs, setSurahs] = useState<Surah[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [sort, setSort] = useState('number');

  const debouncedSearchQuery = useDebounce(searchQuery, 300);

  useEffect(() => {
    const loadChapters = async () => {
        setIsLoading(true);
        setError(null);
        try {
            const onUpdate = (result: ApiResult<Surah[]>) => {
                if (result.ok) {
                    setSurahs(result.data);
                    if (!result.isCached || result.isStale) {
                       // Only turn off loading when we have fresh data or non-cached data
                       setIsLoading(false);
                    }
                } else {
                    // This path is not expected with the current API client structure
                    throw new Error("Received an unexpected error structure.");
                }
            };

            // Call getSurahList with the onUpdate callback
            await getSurahList(onUpdate);
            
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred.';
            setError(`Failed to fetch chapters. ${errorMessage}`);
            setIsLoading(false);
        }
    };

    loadChapters();
  }, []);
  
  const sortedAndFilteredSurahs = useMemo(() => {
    let filtered = surahs;
    
    // Filtering logic
    if (filter === 'meccan') {
        filtered = surahs.filter(s => s.revelationType === 'Meccan');
    } else if (filter === 'medinan') {
        filtered = surahs.filter(s => s.revelationType === 'Medinan');
    }

    if (debouncedSearchQuery) {
        const lowercasedQuery = debouncedSearchQuery.toLowerCase();
        filtered = filtered.filter(surah =>
            surah.englishName.toLowerCase().includes(lowercasedQuery) ||
            surah.name.toLowerCase().includes(lowercasedQuery) ||
            surah.englishNameTranslation.toLowerCase().includes(lowercasedQuery) ||
            String(surah.number).includes(lowercasedQuery)
        );
    }

    // Sorting logic
    return [...filtered].sort((a, b) => {
        switch (sort) {
            case 'name':
                return a.englishName.localeCompare(b.englishName);
            case 'length':
                return b.numberOfAyahs - a.numberOfAyahs;
            case 'number':
            default:
                return a.number - b.number;
        }
    });
  }, [surahs, filter, sort, debouncedSearchQuery]);

  const parentVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05,
      },
    },
  };

  const childVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        type: 'spring',
        stiffness: 100,
      },
    },
  };


  if (isLoading && surahs.length === 0) {
    return (
        <div className="container mx-auto p-4 pb-24 animate-fade-in">
            <header className="text-center mb-6">
                <h1 className="text-4xl font-headline font-bold text-primary">The Holy Quran</h1>
            </header>
            <div className="max-w-xl mx-auto mb-8 space-y-4">
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-10 w-full" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {[...Array(12)].map((_, i) => (
                    <Skeleton key={i} className="h-32 w-full rounded-lg" />
                ))}
            </div>
        </div>
    );
  }

  if (error) {
    return (
        <div className="container mx-auto p-4 pb-24 animate-fade-in">
            <header className="text-center mb-6">
                 <h1 className="text-4xl font-headline font-bold text-primary">The Holy Quran</h1>
            </header>
            <div className="text-center text-destructive-foreground bg-destructive/80 p-8 rounded-lg max-w-md mx-auto">
                <AlertCircle className="mx-auto h-12 w-12" />
                <h2 className="mt-4 text-2xl font-bold">Failed to Load Chapters</h2>
                <p className="mt-2">{error}</p>
                <p className="mt-2 text-sm">Please check your internet connection and try again later.</p>
            </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 pb-24 animate-fade-in">
      <header className="text-center mb-6">
        <h1 className="text-4xl font-headline font-bold text-primary">The Holy Quran</h1>
        <p className="text-muted-foreground font-body">Browse, read, and search all 114 chapters.</p>
      </header>
      
      <div className="max-w-xl mx-auto mb-8 sticky top-4 z-10 bg-background/80 backdrop-blur-md p-2 rounded-xl">
        <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              id="search-surahs"
              placeholder="Search by name, number, or meaning..."
              className="pl-10 h-12 text-base"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-live="polite"
            />
            {searchQuery && (
              <Button variant="ghost" size="icon" className="absolute right-2 top-1/2 -translate-y-1/2" onClick={() => setSearchQuery('')} aria-label="Clear search">
                <X className="h-5 w-5" />
              </Button>
            )}
        </div>
        <div className="flex justify-between items-center mt-2">
            <Tabs value={filter} onValueChange={setFilter} className="w-fit">
                <TabsList>
                    <TabsTrigger value="all">All</TabsTrigger>
                    <TabsTrigger value="meccan">Meccan</TabsTrigger>
                    <TabsTrigger value="medinan">Medinan</TabsTrigger>
                </TabsList>
            </Tabs>
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="sm">
                        <ArrowDownUp className="mr-2 h-4 w-4" />
                        Sort by: <span className="font-semibold ml-1 capitalize">{sort}</span>
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                    <DropdownMenuRadioGroup value={sort} onValueChange={setSort}>
                        <DropdownMenuRadioItem value="number">Number</DropdownMenuRadioItem>
                        <DropdownMenuRadioItem value="name">Name</DropdownMenuRadioItem>
                        <DropdownMenuRadioItem value="length">Length</DropdownMenuRadioItem>
                    </DropdownMenuRadioGroup>
                </DropdownMenuContent>
            </DropdownMenu>
        </div>
      </div>
      
      <motion.div
        key={filter + sort} // Re-trigger animation when filter or sort changes
        variants={parentVariants}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
      >
        {sortedAndFilteredSurahs.map((surah) => (
            <motion.div key={surah.number} variants={childVariants}>
                <ChapterCard surah={surah} />
            </motion.div>
        ))}
      </motion.div>
      
       {sortedAndFilteredSurahs.length === 0 && !isLoading && (
            <div className="text-center text-muted-foreground py-16 col-span-full">
                <p className="text-lg">No chapters found for "{searchQuery}".</p>
                <p>Try clearing your search or filters.</p>
            </div>
        )}
    </div>
  );
}


export default function QuranPage() {
    return (
        <Suspense fallback={
            <div className="container mx-auto p-4 pb-24 animate-fade-in">
                <header className="text-center mb-6">
                    <h1 className="text-4xl font-headline font-bold text-primary">The Holy Quran</h1>
                </header>
                <div className="max-w-xl mx-auto mb-8 space-y-4">
                    <Skeleton className="h-12 w-full" />
                    <Skeleton className="h-10 w-full" />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {[...Array(12)].map((_, i) => (
                        <Skeleton key={i} className="h-32 w-full rounded-lg" />
                    ))}
                </div>
            </div>
        }>
            <QuranReaderPage />
        </Suspense>
    );
}

