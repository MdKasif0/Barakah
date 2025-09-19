"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { capitalize, cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { ChevronLeft, BookAudio, Clapperboard, MicVocal, Search, X } from 'lucide-react';
import { useIsMobile } from '@/hooks/use-mobile';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarTrigger,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarInset,
} from '@/components/ui/sidebar';
import type { RecitationData } from '@/lib/types';
import { useMemo, useState } from 'react';
import Fuse from 'fuse.js';
import { useDebounce } from '@/hooks/use-debounce';
import { Input } from '@/components/ui/input';
import { RecitationCard } from '@/components/recitation/recitation-card';

const categoryIcons: { [key: string]: React.ReactNode } = {
  quran: <BookAudio />,
  nasheeds: <MicVocal />,
  duas: <MicVocal />,
  lectures: <Clapperboard />,
};

type RecitationLayoutClientProps = {
  children: React.ReactNode;
  allData: RecitationData;
};

export default function RecitationLayoutClient({ children, allData }: RecitationLayoutClientProps) {
  const pathname = usePathname();
  const isMobile = useIsMobile();
  const categories = Object.keys(allData);
  const currentCategory = pathname.split('/')[2] || categories[0];

  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearchQuery = useDebounce(searchQuery, 300);

  const allItems = useMemo(() => Object.values(allData).flat(), [allData]);

  const fuse = useMemo(() => new Fuse(allItems, {
    keys: ['title', 'description', 'tags'],
    includeScore: true,
    includeMatches: true,
    threshold: 0.3,
  }), [allItems]);

  const searchResults = useMemo(() => {
    if (!debouncedSearchQuery) return null;
    return fuse.search(debouncedSearchQuery);
  }, [debouncedSearchQuery, fuse]);
  
  const groupedResults = useMemo(() => {
    if (!searchResults) return null;
    return searchResults.reduce((acc, result) => {
        const category = result.item.category;
        if (!acc[category]) {
            acc[category] = [];
        }
        acc[category].push(result);
        return acc;
    }, {} as { [key: string]: typeof searchResults });
  }, [searchResults]);

  const highlightWords = useMemo(() => {
    if (!searchResults) return new Map();
    const highlights = new Map<string, string[]>();
    searchResults.forEach(result => {
        const matchedWords = new Set<string>();
        result.matches?.forEach(match => {
            if (match.value) {
                match.indices.forEach(([start, end]) => {
                    matchedWords.add(match.value!.substring(start, end + 1));
                });
            }
        });
        highlights.set(result.item.id, Array.from(matchedWords));
    });
    return highlights;
  }, [searchResults]);


  if (categories.length === 0) {
      return (
          <div className="flex h-screen items-center justify-center">
              <p className="text-muted-foreground">Loading recitations...</p>
          </div>
      )
  }

  const navContent = (
    <>
      {categories.map((category) =>
        isMobile ? (
          <TabsTrigger key={category} value={category} asChild>
            <Link href={`/recitation/${category}`}>{capitalize(category)}</Link>
          </TabsTrigger>
        ) : (
          <SidebarMenuItem key={category}>
            <SidebarMenuButton
              asChild
              isActive={currentCategory === category && !debouncedSearchQuery}
              tooltip={capitalize(category)}
            >
              <Link href={`/recitation/${category}`}>
                {categoryIcons[category] || <BookAudio />}
                <span>{capitalize(category)}</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        )
      )}
    </>
  );

  return (
    <div className="bg-background min-h-screen pb-24 animate-fade-in">
      <SidebarProvider defaultOpen>
        {!isMobile && (
           <Sidebar>
            <SidebarHeader>
                <div className='flex items-center justify-between'>
                     <h2 className="font-semibold text-lg p-2">Categories</h2>
                     <SidebarTrigger />
                </div>
            </SidebarHeader>
            <SidebarContent>
              <SidebarMenu>{navContent}</SidebarMenu>
            </SidebarContent>
          </Sidebar>
        )}
        <SidebarInset>
             <header className="container mx-auto p-4 flex items-center gap-2 md:gap-4">
                {isMobile ? <SidebarTrigger /> : <Link href="/"><Button variant="ghost" size="icon"><ChevronLeft /></Button></Link>}
                <div className="flex-1">
                 <h1 className="text-xl font-bold text-foreground">Recitations</h1>
                </div>
                 <div className="relative w-full max-w-sm">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <Input
                        placeholder="Search recitations..."
                        className="pl-10"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                    {searchQuery && (
                        <Button variant="ghost" size="icon" className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7" onClick={() => setSearchQuery('')}>
                            <X className="h-4 w-4" />
                        </Button>
                    )}
                 </div>
            </header>

            {isMobile && (
              <div className="px-4">
                <Tabs value={currentCategory} className="w-full">
                  <TabsList className="grid w-full" style={{ gridTemplateColumns: `repeat(${categories.length}, 1fr)`}}>
                    {navContent}
                  </TabsList>
                </Tabs>
              </div>
            )}
            
            <main>
              {groupedResults ? (
                <div className="p-4 md:p-6 space-y-8">
                  {Object.keys(groupedResults).length > 0 ? (
                    Object.entries(groupedResults).map(([category, results]) => (
                      <div key={category}>
                        <h2 className="text-2xl font-bold mb-4 capitalize">{category}</h2>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                          {results.map(result => (
                            <RecitationCard
                              key={result.item.id}
                              item={result.item}
                              highlightWords={highlightWords.get(result.item.id)}
                            />
                          ))}
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-muted-foreground text-center py-16">
                      No results found for "{debouncedSearchQuery}".
                    </p>
                  )}
                </div>
              ) : (
                children
              )}
            </main>
        </SidebarInset>
      </SidebarProvider>
    </div>
  );
}
