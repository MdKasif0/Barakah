
"use client";

import { useState, useEffect, useMemo, Suspense } from 'react';
import Link from 'next/link';
import { ChevronLeft, Search, X, Heart, Star, Sun, Moon, Shield, Bed, Coffee, Home, BookOpen, Utensils, Plane, Feather } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { Dua } from '@/lib/types';
import { useDebounce } from '@/hooks/use-debounce';
import DuaCategoryCard from '@/components/duas/dua-category-card';

// Helper function to format category keys into readable names
const formatCategoryName = (key: string) => {
  return key
    .replace(/-/g, ' ')
    .replace(/\b\w/g, char => char.toUpperCase());
};

const categoryIcons: { [key: string]: React.ReactNode } = {
  "Morning": <Sun className="h-6 w-6" />,
  "Evening": <Moon className="h-6 w-6" />,
  "Daily": <Coffee className="h-6 w-6" />,
  "Sleep": <Bed className="h-6 w-6" />,
  "Food & Drink": <Utensils className="h-6 w-6" />,
  "Home & Family": <Home className="h-6 w-6" />,
  "Travel": <Plane className="h-6 w-6" />,
  "Protection": <Shield className="h-6 w-6" />,
  "Knowledge": <BookOpen className="h-6 w-6" />,
  "General": <Feather className="h-6 w-6" />,
};

const categoryCardColors = [
    "bg-blue-100/30 border-blue-200/50",
    "bg-green-100/30 border-green-200/50",
    "bg-orange-100/30 border-orange-200/50",
    "bg-purple-100/30 border-purple-200/50",
    "bg-red-100/30 border-red-200/50",
    "bg-yellow-100/30 border-yellow-200/50",
    "bg-pink-100/30 border-pink-200/50",
    "bg-indigo-100/30 border-indigo-200/50",
    "bg-cyan-100/30 border-cyan-200/50",
    "bg-emerald-100/30 border-emerald-200/50",
];


function DuasPageContent() {
  const [allDuaData, setAllDuaData] = useState<{ [key: string]: Dua[] }>({});
  const [isLoading, setIsLoading] = useState(true);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearchQuery = useDebounce(searchQuery, 300);

  useEffect(() => {
    async function fetchDuas() {
      try {
        const response = await fetch('/data/duas.json');
        if (!response.ok) {
          throw new Error('Failed to fetch duas list');
        }
        const data = await response.json();
        setAllDuaData(data);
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
    return Object.keys(allDuaData);
  }, [allDuaData, isLoading]);


  const filteredCategories = useMemo(() => {
    if (!debouncedSearchQuery) return allCategories;
    const lowercasedQuery = debouncedSearchQuery.toLowerCase();
    return allCategories.filter(category => formatCategoryName(category).toLowerCase().includes(lowercasedQuery));
  }, [debouncedSearchQuery, allCategories]);

  const favoriteDuasCount = favorites.length;

  if (isLoading) {
      return <div className="text-center text-muted-foreground pt-20">Loading categories...</div>;
  }

  return (
    <div className="bg-background min-h-screen pb-24 animate-fade-in">
      <header className="container mx-auto p-4 flex items-center justify-between sticky top-0 bg-background/80 backdrop-blur-md z-10">
        <div className="flex items-center gap-4">
          <Link href="/" passHref>
            <Button variant="ghost" size="icon" aria-label="Go back to Home">
              <ChevronLeft />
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

          {filteredCategories.map((categoryKey, index) => (
            <DuaCategoryCard
                key={categoryKey}
                category={formatCategoryName(categoryKey)}
                icon={categoryIcons[formatCategoryName(categoryKey)] || <Star className="h-6 w-6"/>}
                duaCount={allDuaData[categoryKey].length}
                colorClass={categoryCardColors[index % categoryCardColors.length]}
            />
          ))}
        </div>

        {filteredCategories.length === 0 && (!debouncedSearchQuery || (!"favorites".includes(debouncedSearchQuery.toLowerCase()) || favoriteDuasCount === 0)) && (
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
