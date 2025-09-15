
"use client";

import { useState, useMemo, useEffect, useCallback, Suspense } from 'react';
import type { Surah } from '@/lib/types';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, X, AlertCircle, ArrowDownUp, RefreshCcw, BookCopy, ListTree } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { getSurahList, ApiResult } from '@/lib/quran-api';
import { useDebounce } from '@/hooks/use-debounce';
import ChapterCard from '@/components/quran/ChapterCard';
import { AnimatePresence, motion } from 'framer-motion';
import Fuse from 'fuse.js';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { juzData } from '@/lib/juz';
import Link from 'next/link';

function QuranReaderPage() {
  const [surahs, setSurahs] = useState<Surah[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [sort, setSort] = useState('number');
  const [view, setView] = useState('chapters');

  const debouncedSearchQuery = useDebounce(searchQuery, 300);
  
  const loadChapters = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
        const onUpdate = (result: ApiResult<Surah[]>) => {
            if (result.ok) {
                setSurahs(result.data);
                if (!result.isCached || result.isStale) {
                   setIsLoading(false);
                }
            }
        };

        setSurahs([]);
        await getSurahList(onUpdate);
        
    } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred.';
        setError(`Failed to fetch chapters. ${errorMessage}`);
        setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadChapters();
  }, [loadChapters]);
  
  const fuse = useMemo(() => {
    if (surahs.length === 0) return null;
    return new Fuse(surahs, {
        keys: ['englishName', 'name', 'englishNameTranslation', 'number'],
        threshold: 0.3,
        includeScore: true,
    });
  }, [surahs]);

  const sortedAndFilteredSurahs = useMemo(() => {
    let results: Surah[];

    if (debouncedSearchQuery && fuse) {
        results = fuse.search(debouncedSearchQuery).map(result => result.item);
    } else {
        results = surahs;
    }
    
    if (filter === 'meccan') {
        results = results.filter(s => s.revelationType === 'Meccan');
    } else if (filter === 'medinan') {
        results = results.filter(s => s.revelationType === 'Medinan');
    }

    return [...results].sort((a, b) => {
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
  }, [surahs, filter, sort, debouncedSearchQuery, fuse]);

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

  const renderChapters = () => (
    <motion.div
        key="chapters"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        transition={{ duration: 0.3 }}
    >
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
          key={filter + sort + debouncedSearchQuery}
          variants={parentVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
      >
          {sortedAndFilteredSurahs.length > 0 ? (
              sortedAndFilteredSurahs.map((surah) => (
                  <motion.div key={surah.number} variants={childVariants}>
                      <ChapterCard surah={surah} />
                  </motion.div>
              ))
          ) : (
              <div className="text-center text-muted-foreground py-16 col-span-full">
                  <p className="text-lg">No chapters found for "{searchQuery}".</p>
                  <p>Try clearing your search or filters.</p>
              </div>
          )}
      </motion.div>
    </motion.div>
  );

  const renderJuz = () => (
    <motion.div
        key="juz"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        transition={{ duration: 0.3 }}
        className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 pt-8"
    >
        {juzData.map(juz => (
            <Link key={juz.juz} href={`/quran/${juz.start.surah}`} className="block focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 rounded-xl">
                 <motion.div
                    variants={childVariants}
                    className="h-full rounded-xl border bg-card text-card-foreground shadow-sm transition-shadow hover:shadow-lg p-4 flex flex-col justify-between"
                >
                    <div className="flex items-center justify-between">
                        <span className="text-2xl font-bold text-primary">{juz.juz}</span>
                        <BookCopy className="h-6 w-6 text-muted-foreground" />
                    </div>
                    <div className="mt-4 text-sm text-muted-foreground">
                        <p>Starts at</p>
                        <p className="font-semibold text-foreground">{juz.start.name}: Ayah {juz.start.ayah}</p>
                    </div>
                 </motion.div>
            </Link>
        ))}
    </motion.div>
  );

  const renderComingSoon = (featureName: string) => (
      <motion.div
        key={featureName}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        transition={{ duration: 0.3 }}
        className="text-center text-muted-foreground py-32"
    >
        <ListTree className="mx-auto h-16 w-16 mb-4" />
        <p className="text-xl font-bold">Coming Soon</p>
        <p>The {featureName} view will be available in a future update.</p>
      </motion.div>
  );


  const renderContent = () => {
      if (isLoading && surahs.length === 0) {
        return (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-8">
                {[...Array(12)].map((_, i) => (
                    <Skeleton key={i} className="h-32 w-full rounded-lg" />
                ))}
            </div>
        );
      }

      if (error) {
        return (
            <div className="text-center text-destructive-foreground bg-destructive/80 p-8 rounded-lg max-w-md mx-auto mt-8">
                <AlertCircle className="mx-auto h-12 w-12" />
                <h2 className="mt-4 text-2xl font-bold">Failed to Load Chapters</h2>
                <p className="mt-2">{error}</p>
                 <Button onClick={loadChapters} className="mt-4" variant="secondary">
                    <RefreshCcw className="mr-2 h-4 w-4" />
                    Retry
                </Button>
            </div>
        );
      }
      
      switch (view) {
          case 'chapters':
              return renderChapters();
          case 'juz':
              return renderJuz();
          case 'pages':
              return renderComingSoon('Pages');
          case 'favorites':
              return renderComingSoon('Favorites');
          default:
              return renderChapters();
      }
  }

  return (
    <div className="container mx-auto p-4 pb-24 animate-fade-in">
      <header className="text-center mb-6">
        <h1 className="text-4xl font-headline font-bold text-primary">The Holy Quran</h1>
        <p className="text-muted-foreground font-body">Browse, read, and search all 114 chapters.</p>
      </header>
      
      <Tabs value={view} onValueChange={setView} className="w-full">
        <div className="flex justify-center">
            <TabsList>
                <TabsTrigger value="chapters">Chapters</TabsTrigger>
                <TabsTrigger value="juz">Juz</TabsTrigger>
                <TabsTrigger value="pages">Pages</TabsTrigger>
                <TabsTrigger value="favorites">Favorites</TabsTrigger>
            </TabsList>
        </div>
         <AnimatePresence mode="wait">
            {renderContent()}
         </AnimatePresence>
      </Tabs>
      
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
