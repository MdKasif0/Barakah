"use client";

import Link from 'next/link';
import { ChevronLeft, Headphones, Search, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import QuranReader from '@/components/quran-reader';
import { Input } from '@/components/ui/input';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useState } from 'react';
import { cn } from '@/lib/utils';

export default function QuranPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchVisible, setIsSearchVisible] = useState(false);

  return (
    <div className="bg-background min-h-screen animate-fade-in pb-24">
       <header className="container mx-auto p-4 flex items-center gap-4 sticky top-0 bg-background/80 backdrop-blur-md z-10">
        <div className={cn("flex items-center gap-2 transition-all duration-300", isSearchVisible ? 'opacity-0 -translate-x-4 pointer-events-none' : 'opacity-100 translate-x-0')}>
            <h1 className="text-2xl font-bold text-foreground">Quran</h1>
        </div>
        
        <div className="flex-1 flex justify-end">
            <div className={cn("relative flex items-center transition-all duration-300", isSearchVisible ? "w-full" : "w-10")}>
                {!isSearchVisible && (
                    <Button variant="ghost" size="icon" onClick={() => setIsSearchVisible(true)} className="flex-shrink-0">
                        <Search className="h-6 w-6 text-foreground" />
                    </Button>
                )}
                 <div className={cn("absolute left-0 w-full flex items-center gap-2 transition-all duration-300", isSearchVisible ? 'opacity-100' : 'opacity-0 pointer-events-none')}>
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                        <Input
                            placeholder="Search surah by name..."
                            className="pl-10 h-10 rounded-full bg-muted/50 w-full"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                 </div>
            </div>
        </div>

        <div className={cn("flex items-center gap-2 transition-all duration-300", isSearchVisible ? 'opacity-0 translate-x-4 pointer-events-none' : 'opacity-100 translate-x-0')}>
            <Button variant="ghost" size="icon">
                <Headphones className="h-6 w-6 text-foreground" />
            </Button>
        </div>
        
        <div className={cn("transition-all duration-300", isSearchVisible ? 'opacity-100 w-auto' : 'opacity-0 w-0 pointer-events-none')}>
            <Button variant="ghost" onClick={() => { setIsSearchVisible(false); setSearchQuery(''); }}>
                Cancel
            </Button>
        </div>
      </header>

      <main className="container mx-auto p-4">
         <Tabs defaultValue="sura" className="w-full mb-6">
            <TabsList className="grid w-full max-w-xs grid-cols-2">
                <TabsTrigger value="sura">Sura</TabsTrigger>
                <TabsTrigger value="juz" disabled>Juz</TabsTrigger>
            </TabsList>
        </Tabs>
        <h2 className="text-xl font-bold text-foreground mb-4">Sura list</h2>
        <QuranReader searchQuery={searchQuery} />
      </main>
    </div>
  );
}
