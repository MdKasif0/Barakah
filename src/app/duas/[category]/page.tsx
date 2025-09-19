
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

// Helper function to format category keys into readable names
const formatCategoryName = (key: string) => {
  return key
    .replace(/-/g, ' ')
    .replace(/\b\w/g, char => char.toUpperCase());
};


function DuaCategoryPageContent() {
  const [allDuaData, setAllDuaData] = useState<{ [key: string]: Dua[] }>({});
  const [categoryDuas, setCategoryDuas] = useState<Dua[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDua, setSelectedDua] = useState<Dua | null>(null);
  const [favorites, setFavorites] = useState<string[]>([]);
  
  const debouncedSearchQuery = useDebounce(searchQuery, 300);
  const searchParams = useSearchParams();
  const router = useRouter();
  const params = useParams();
  const categoryUrlSlug = decodeURIComponent(params.category as string);
  const categoryName = formatCategoryName(categoryUrlSlug.replace(/-/g, ' '));


  useEffect(() => {
    async function fetchDuas() {
      setIsLoading(true);
      try {
        const response = await fetch('/data/duas.json');
        if (!response.ok) throw new Error('Failed to fetch duas data');
        const data = await response.json();
        setAllDuaData(data);
        
        let duasForCategory: Dua[] = [];
        if (categoryUrlSlug === 'favorites') {
            const storedFavorites = JSON.parse(localStorage.getItem('dua-favorites') || '[]');
            const allDuas = Object.values(data).flat();
            duasForCategory = allDuas.filter(dua => storedFavorites.includes(dua.id));
        } else {
            const categoryKey = Object.keys(data).find(k => formatCategoryName(k).toLowerCase() === categoryUrlSlug.replace(/-/g, ' '));
            if (categoryKey) {
                 duasForCategory = data[categoryKey];
            } else {
                 console.error(`Dua list for category "${categoryUrlSlug}" not found.`);
            }
        }
        setCategoryDuas(duasForCategory);
        
        // Handle deep-linked dua ID from URL
        const duaId = searchParams.get('id');
        if (duaId) {
            const allDuas = Object.values(data).flat();
            const duaToOpen = allDuas.find((d: Dua) => d.id === duaId);
            if (duaToOpen) setSelectedDua(duaToOpen);
        }

      } catch (error) {
        console.error(error);
        setCategoryDuas([]);
      } finally {
        setIsLoading(false);
      }
    }
    fetchDuas();

    const storedFavorites = localStorage.getItem('dua-favorites');
    if (storedFavorites) {
      setFavorites(JSON.parse(storedFavorites));
    }
  }, [categoryUrlSlug, searchParams]);


  const handleSelectDua = (dua: Dua) => {
    setSelectedDua(dua);
    const params = new URLSearchParams(searchParams.toString());
    params.set('id', dua.id);
    const categorySlug = dua.categories[0] || 'general';
    // Use replace to avoid polluting browser history, but keep the URL shareable
    router.replace(`/duas/${categoryUrlSlug}?${params.toString()}`, { scroll: false });
  }

  const handleCloseModal = () => {
    setSelectedDua(null);
    const params = new URLSearchParams(searchParams.toString());
    params.delete('id');
    router.replace(`/duas/${categoryUrlSlug}?${params.toString()}`, { scroll: false });
  }

  const handleToggleFavorite = (duaId: string) => {
    const newFavorites = favorites.includes(duaId)
      ? favorites.filter(id => id !== duaId)
      : [...favorites, duaId];
    setFavorites(newFavorites);
    localStorage.setItem('dua-favorites', JSON.stringify(newFavorites));
    
    // If we are in the favorites category, update the list immediately
    if (categoryUrlSlug === 'favorites') {
        const allDuas = Object.values(allDuaData).flat();
        setCategoryDuas(allDuas.filter(dua => newFavorites.includes(dua.id)));
    }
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
          <h1 className="text-xl font-bold text-foreground capitalize">{categoryName}</h1>
        </div>
      </header>
      
      <main className="container mx-auto p-4">
        <div className="max-w-xl mx-auto mb-8">
          <div className="relative">
            <label htmlFor="search-duas" className="sr-only">Search Duas</label>
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              id="search-duas"
              placeholder={`Search in ${categoryName}...`}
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
                 ) : categoryUrlSlug === 'favorites' ? (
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
