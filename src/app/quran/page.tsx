
"use client";

import { useState, useMemo, useEffect, useCallback, Suspense } from 'react';
import type { Surah } from '@/lib/types';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, X, BookOpen, AlertCircle, ListFilter, ArrowDownUp, Check, RefreshCcw } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { getSurahList, ApiResult, ApiError } from '@/lib/quran-api';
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
  const [error, setError] = useState<ApiError | null>(null);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [sort, setSort] = useState('number');

  const debouncedSearchQuery = useDebounce(searchQuery, 300);

  const loadChapters = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
        const onUpdate = (result: ApiResult<Surah[]> | ApiError) => {
            if (result.ok) {
                setSurahs(result.data);
                setError(null); // Clear previous errors on successful update
                if (!result.isCached || result.isStale) {
                   setIsLoading(false);
                }
            } else {
                // This is an error update
                setError(result);
                setIsLoading(false);
            }
        };
        await getSurahList(onUpdate);
    } catch (err: any) {
        // This catches the final error if even stale cache isn't available
        const finalError: ApiError = {
          ok: false,
          status: 500,
          type: 'network',
          message: err.message || 'An unknown error occurred.',
          fallbackUsed: true
        };
        setError(finalError);
        setIsLoading(false);
    }
  }, []);


  useEffect(() => {
    loadChapters();
  }, [loadChapters]);
  
  const sortedAndFilteredSurahs = useMemo(() => {
    let filtered = surahs;
    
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

  const getErrorMessage = (error: ApiError): { title: string, description: string } => {
      switch (error.type) {
          case 'network':
              return { title: 'Network Error', description: 'Cannot reach the Quran API. Please check your internet connection.' };
          case 'http':
              if (error.status === 404) {
                  return { title: 'Not Found', description: 'The requested chapters could not be found on the server.' };
              }
              return { title: `Server Error (${error.status})`, description: 'The server returned an error. Please try again later.' };
          case 'timeout':
              return { title: 'Request Timed Out', description: 'The request took too long to complete. Please try again.' };
          case 'cors':
              return { title: 'Network Policy Error', description: 'A network or server policy prevented fetching chapters. Please try a different network.' };
          default:
              return { title: 'An Unknown Error Occurred', description: 'Please try again later.' };
      }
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

  if (error && surahs.length === 0) {
    const { title, description } = getErrorMessage(error);
    return (
        <div className="container mx-auto p-4 pb-24 animate-fade-in">
            <header className="text-center mb-6">
                 <h1 className="text-4xl font-headline font-bold text-primary">The Holy Quran</h1>
            </header>
            <div className="text-center text-destructive-foreground bg-destructive/80 p-8 rounded-lg max-w-md mx-auto">
                <AlertCircle className="mx-auto h-12 w-12" />
                <h2 className="mt-4 text-2xl font-bold">{title}</h2>
                <p className="mt-2">{description}</p>
                <Button onClick={loadChapters} className="mt-6" variant="secondary">
                    <RefreshCcw className="mr-2 h-4 w-4" /> Retry
                </Button>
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
        key={filter + sort} 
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

