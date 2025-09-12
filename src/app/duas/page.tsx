
"use client";

import { useState, useEffect, useMemo, Suspense } from 'react';
import Link from 'next/link';
import { ArrowLeft, Search, X, Heart, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { Dua } from '@/lib/types';
import { useDebounce } from '@/hooks/use-debounce';
import DuaCategoryCard from '@/components/duas/dua-category-card';

const commonCategories = ["morning", "evening", "sleep", "sickness", "protection", "family", "gratitude", "forgiveness"];


function DuasPageContent() {
  const [duas, setDuas] = useState<Dua[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearchQuery = useDebounce(searchQuery, 300);

  useEffect(() => {
    async function fetchDuas() {
      try {
        const response = await fetch('/data/duas.json');
        if (!response.ok) {
          throw new Error('Failed to fetch duas data');
        }
        const data = await response.json();
        setDuas(data);
      } catch (error) {
        console.error(error);
      } finally {
        setIsLoading(false);
      }
    }
    fetchDuas();

    const storedFavorites = localStorage.getItem('dua-favorites');
    if (storedFavorites) {
      setFavorites(JSON.parse(storedFavorites));
    }
  }, []);

  const allCategories = useMemo(() => {
    if (isLoading) return [];
    const categories = new Set<string>();
    duas.forEach(dua => {
      dua.categories.forEach(cat => categories.add(cat));
    });
    
    // Sort common categories first, then the rest alphabetically
    const sorted = Array.from(categories).sort((a, b) => {
        const aIsCommon = commonCategories.includes(a);
        const bIsCommon = commonCategories.includes(b);
        if(aIsCommon && !bIsCommon) return -1;
        if(!aIsCommon && bIsCommon) return 1;
        return a.localeCompare(b);
    });

    return sorted;
  }, [duas, isLoading]);


  const filteredCategories = useMemo(() => {
    if (!debouncedSearchQuery) return allCategories;
    const lowercasedQuery = debouncedSearchQuery.toLowerCase();
    return allCategories.filter(category => category.toLowerCase().includes(lowercasedQuery));
  }, [debouncedSearchQuery, allCategories]);

  const favoriteDuasCount = favorites.length;

  if (isLoading) {
      return <div className="text-center text-muted-foreground pt-20">Loading categories...</div>;
  }

  return (
    <div className="bg-background min-h-screen pb-24">
      <header className="container mx-auto p-4 flex items-center justify-between sticky top-0 bg-background/80 backdrop-blur-md z-10">
        <div className="flex items-center gap-4">
          <Link href="/" passHref>
            <Button variant="ghost" size="icon" aria-label="Go back to Home">
              <ArrowLeft />
            </Button>
          </Link>
          <h1 className="text-xl font-bold text-foreground">Duas</h1>
        </div>
      </header>
      
      <main className="container mx-auto p-4">
        <div className="max-w-xl mx-auto mb-8">
          <div className="relative">
            <label htmlFor="search-categories" className="sr-only">Search Categories</label>
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              id="search-categories"
              placeholder="Search for a category..."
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

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {(!debouncedSearchQuery || "favorites".toLowerCase().includes(debouncedSearchQuery.toLowerCase())) && favoriteDuasCount > 0 && (
             <DuaCategoryCard
                category="Favorites"
                icon={<Heart className="h-6 w-6"/>}
                duaCount={favoriteDuasCount}
                isFavoriteCard
            />
          )}

          {filteredCategories.map(category => (
            <DuaCategoryCard
                key={category}
                category={category}
                icon={<Star className="h-6 w-6"/>}
                duaCount={duas.filter(d => d.categories.includes(category)).length}
            />
          ))}
        </div>

        {filteredCategories.length === 0 && (debouncedSearchQuery && !("favorites".toLowerCase().includes(debouncedSearchQuery.toLowerCase())) || favoriteDuasCount === 0) && (
            <div className="text-center text-muted-foreground py-16 col-span-full">
                <p className="text-lg">No categories found for "{searchQuery}".</p>
            </div>
        )}

      </main>
    </div>
  );
}


export default function DuasPage() {
    return (
        <Suspense fallback={<div className="text-center text-muted-foreground pt-20">Loading Duas...</div>}>
            <DuasPageContent />
        </Suspense>
    );
}

