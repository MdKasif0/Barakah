
"use client";

import { useState, useMemo, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter, useParams } from 'next/navigation';
import { ChevronLeft, Search, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { DuaCard } from '@/components/duas/dua-card';
import { DuaDetailModal } from '@/components/duas/dua-detail-modal';
import type { Dua } from '@/lib/types';
import Fuse from 'fuse.js';
import { useDebounce } from '@/hooks/use-debounce';
import Highlighter from "react-highlight-words";


function DuaCategoryPageContent() {
  const [allDuas, setAllDuas] = useState<Dua[]>([]);
  const [categoryDuas, setCategoryDuas] = useState<Dua[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDua, setSelectedDua] = useState<Dua | null>(null);
  const [favorites, setFavorites] = useState<string[]>([]);
  
  const debouncedSearchQuery = useDebounce(searchQuery, 300);
  const searchParams = useSearchParams();
  const router = useRouter();
  const params = useParams();
  const category = decodeURIComponent(params.category as string).toLowerCase();

  useEffect(() => {
    async function fetchDuas() {
      setIsLoading(true);
      try {
        let data: Dua[];
        if (category === 'favorites') {
          // Fetch all duas to filter by favorites
          const response = await fetch('/data/duas/_duas.json');
          if (!response.ok) throw new Error('Failed to fetch master duas list for favorites');
          data = await response.json();
          setAllDuas(data);
        } else {
          // Fetch duas for a specific category
          const response = await fetch(`/data/duas/${category}.json`);
           if (!response.ok) {
             console.error(`Dua list for category "${category}" not found. Falling back to all duas.`);
             const fallbackResponse = await fetch('/data/duas/_duas.json');
             if(!fallbackResponse.ok) throw new Error('Failed to fetch master duas list as fallback');
             data = (await fallbackResponse.json()).filter((d:Dua) => d.categories.includes(category));
           } else {
             data = await response.json();
           }
          setAllDuas(data);
        }
        
        const duaId = searchParams.get('id');
        if (duaId) {
            const duaToOpen = data.find((d: Dua) => d.id === duaId);
            if (duaToOpen) setSelectedDua(duaToOpen);
        }

      } catch (error) {
        console.error(error);
        setAllDuas([]); // Set to empty array on error
      } finally {
        setIsLoading(false);
      }
    }
    fetchDuas();

    const storedFavorites = localStorage.getItem('dua-favorites');
    if (storedFavorites) {
      setFavorites(JSON.parse(storedFavorites));
    }
  }, [category, searchParams]);

  useEffect(() => {
    if (isLoading) return;
    if (category === 'favorites') {
        setCategoryDuas(allDuas.filter(dua => favorites.includes(dua.id)));
    } else {
        setCategoryDuas(allDuas);
    }
  }, [allDuas, category, favorites, isLoading]);

  const handleSelectDua = (dua: Dua) => {
    setSelectedDua(dua);
    const params = new URLSearchParams(searchParams.toString());
    params.set('id', dua.id);
    router.replace(`/duas/${category}?${params.toString()}`, { scroll: false });
  }

  const handleCloseModal = () => {
    setSelectedDua(null);
    const params = new URLSearchParams(searchParams.toString());
    params.delete('id');
    router.replace(`/duas/${category}?${params.toString()}`, { scroll: false });
  }

  const handleToggleFavorite = (duaId: string) => {
    setFavorites(prev => {
      const newFavorites = prev.includes(duaId)
        ? prev.filter(id => id !== duaId)
        : [...prev, duaId];
      localStorage.setItem('dua-favorites', JSON.stringify(newFavorites));
      return newFavorites;
    });
  };

  const fuse = useMemo(() => {
    if (!categoryDuas.length) return null;
    return new Fuse(categoryDuas, {
      keys: ['title', 'translation', 'transliteration', 'tags'],
      includeScore: true,
      includeMatches: true,
      threshold: 0.3,
      minMatchCharLength: 2,
    });
  }, [categoryDuas]);

  const searchResults = useMemo(() => {
    if (!debouncedSearchQuery) {
      return categoryDuas;
    }
    if (!fuse) return [];
    return fuse.search(debouncedSearchQuery).map(result => result.item);
  }, [debouncedSearchQuery, fuse, categoryDuas]);
  
  const highlightWords = useMemo(() => {
      if (!debouncedSearchQuery || !fuse) return new Map();

      const highlights = new Map<string, string[]>();
      const results = fuse.search(debouncedSearchQuery);
      results.forEach(result => {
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

  }, [debouncedSearchQuery, fuse]);


  return (
    <div className="bg-background min-h-screen pb-24 animate-fade-in">
      <header className="container mx-auto p-4 flex items-center justify-between sticky top-0 bg-background/80 backdrop-blur-md z-10">
        <div className="flex items-center gap-4">
          <Link href="/duas" passHref>
            <Button variant="ghost" size="icon" aria-label="Back to categories">
              <ChevronLeft />
            </Button>
          </Link>
          <h1 className="text-xl font-bold text-foreground capitalize">{category}</h1>
        </div>
      </header>
      
      <main className="container mx-auto p-4">
        <div className="max-w-xl mx-auto mb-8">
          <div className="relative">
            <label htmlFor="search-duas" className="sr-only">Search Duas</label>
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              id="search-duas"
              placeholder={`Search in ${category}...`}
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
        </div>

        {isLoading ? (
          <div className="text-center text-muted-foreground">Loading duas...</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" role="region" aria-live="polite">
            {searchResults.length > 0 ? (
                searchResults.map(dua => (
                  <DuaCard
                    key={dua.id}
                    dua={dua}
                    onSelect={() => handleSelectDua(dua)}
                    isFavorite={favorites.includes(dua.id)}
                    onToggleFavorite={() => handleToggleFavorite(dua.id)}
                    highlightWords={highlightWords.get(dua.id) || []}
                  />
                ))
            ) : (
              <div className="text-center text-muted-foreground py-16 col-span-full">
                 {searchQuery ? (
                    <>
                        <p className="text-lg">No duas found for "{searchQuery}".</p>
                        <p>Try searching for something else in this category.</p>
                    </>
                 ) : category === 'favorites' ? (
                     <>
                        <p className="text-lg">You haven't favorited any duas yet.</p>
                        <p>Tap the heart icon on any dua to save it here.</p>
                    </>
                 ) : (
                    <>
                        <p className="text-lg">No duas found in this category.</p>
                        <p>Check back later or contribute to our collection.</p>
                    </>
                 )}
              </div>
            )}
          </div>
        )}
      </main>

      {selectedDua && (
        <DuaDetailModal
          dua={selectedDua}
          isOpen={!!selectedDua}
          onClose={handleCloseModal}
          isFavorite={favorites.includes(selectedDua.id)}
          onToggleFavorite={() => handleToggleFavorite(selectedDua.id)}
        />
      )}
    </div>
  );
}


export default function DuaCategoryPage() {
    return (
        <Suspense fallback={<div className="text-center text-muted-foreground pt-20">Loading Duas...</div>}>
            <DuaCategoryPageContent />
        </Suspense>
    );
}
