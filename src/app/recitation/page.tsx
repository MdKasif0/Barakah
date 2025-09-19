
"use client";

import { useState, useMemo, Suspense } from 'react';
import Link from 'next/link';
import { ChevronLeft, Search, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useDebounce } from '@/hooks/use-debounce';
import quranData from '@/lib/quran-data.json';
import type { Surah } from '@/lib/types';
import { Card, CardContent } from '@/components/ui/card';

function RecitationPageContent() {
  const [search, setSearch] = useState('');
  const surahs: Surah[] = quranData;
  const debouncedSearch = useDebounce(search, 300);

  const filteredSurahs = useMemo(() => {
    const searchTerm = debouncedSearch.toLowerCase().trim();
    if (!searchTerm) return surahs;
    return surahs.filter(surah => 
      surah.englishName.toLowerCase().includes(searchTerm) ||
      surah.name.includes(searchTerm) ||
      surah.englishNameTranslation.toLowerCase().includes(searchTerm) ||
      String(surah.number).includes(searchTerm)
    );
  }, [debouncedSearch, surahs]);

  return (
    <div className="bg-background min-h-screen pb-24 animate-fade-in">
       <header className="container mx-auto p-4 flex items-center gap-4 sticky top-0 bg-background/80 backdrop-blur-md z-10">
        <Link href="/" passHref>
            <Button variant="ghost" size="icon" aria-label="Go back to Home">
                <ChevronLeft />
            </Button>
        </Link>
        <h1 className="text-xl font-bold text-foreground">Quran Recitation</h1>
      </header>

       <main className="container mx-auto p-4">
         <div className="relative max-w-xl mx-auto mb-8">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input 
            placeholder="Search for a Surah..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 h-12 text-base"
            />
            {search && (
            <Button variant="ghost" size="icon" className="absolute right-2 top-1/2 -translate-y-1/2" onClick={() => setSearch('')}>
                <X className="h-5 w-5" />
            </Button>
            )}
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredSurahs.map(surah => (
                <Link key={surah.number} href={`/recitation/${surah.number}`} className="focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 rounded-lg block">
                     <Card className="h-full hover:shadow-lg transition-all duration-300 group hover:border-primary/50">
                        <CardContent className="p-4 flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <span className="flex items-center justify-center w-12 h-12 rounded-full bg-primary/10 text-primary font-bold text-lg">{surah.number}</span>
                                <div>
                                    <p className="font-bold text-lg">{surah.englishName}</p>
                                    <p className="text-sm text-muted-foreground">{surah.englishNameTranslation}</p>
                                </div>
                            </div>
                            <div className='text-right'>
                                <p className="text-2xl font-arabic text-primary">{surah.name}</p>
                                <p className="text-sm text-muted-foreground">{surah.numberOfAyahs} Ayahs</p>
                            </div>
                        </CardContent>
                    </Card>
                </Link>
            ))}
        </div>
        {filteredSurahs.length === 0 && (
            <div className="text-center text-muted-foreground py-16">
                <p className="text-lg">No Surahs found for "{search}".</p>
            </div>
        )}
       </main>
    </div>
  );
}

export default function RecitationPage() {
    return (
        <Suspense fallback={<div className="text-center text-muted-foreground pt-20">Loading Recitations...</div>}>
            <RecitationPageContent />
        </Suspense>
    );
}
