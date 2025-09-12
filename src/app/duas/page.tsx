
"use client";

import { useState, useMemo, useEffect, useCallback, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import { ArrowLeft, Search, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { DuaCard } from '@/components/duas/dua-card';
import { DuaDetailModal } from '@/components/duas/dua-detail-modal';
import type { Dua } from '@/lib/types';
import Fuse from 'fuse.js';
import { useDebounce } from '@/hooks/use-debounce';
import { Badge } from '@/components/ui/badge';
import Highlighter from "react-highlight-words";
import { cn } from '@/lib/utils';


function DuasPageContent() {
  const [duas, setDuas] = useState<Dua[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDua, setSelectedDua] = useState<Dua | null>(null);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [activeCategories, setActiveCategories] = useState<string[]>([]);

  const debouncedSearchQuery = useDebounce(searchQuery, 300);
  const searchParams = useSearchParams();
  const router = useRouter();

  useEffect(() => {
    async function fetchDuas() {
      try {
        const response = await fetch('/data/duas.json');
        if (!response.ok) {
          throw new Error('Failed to fetch duas data');
        }
        const data = await response.json();
        setDuas(data);
        
        // Handle deep-linking
        const duaId = searchParams.get('id');
        if (duaId) {
            const duaToOpen = data.find((d: Dua) => d.id === duaId);
            if (duaToOpen) {
                setSelectedDua(duaToOpen);
            }
        }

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
  }, [searchParams]);

  const handleSelectDua = (dua: Dua) => {
    setSelectedDua(dua);
    const params = new URLSearchParams(searchParams.toString());
    params.set('id', dua.id);
    router.replace(`/duas?${params.toString()}`);
  }

  const handleCloseModal = () => {
    setSelectedDua(null);
    const params = new URLSearchParams(searchParams.toString());
    params.delete('id');
    router.replace(`/duas?${params.toString()}`);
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

  const allCategories = useMemo(() => {
    const categories = new Set<string>();
    duas.forEach(dua => {
      dua.categories.forEach(cat => categories.add(cat));
    });
    return Array.from(categories).sort();
  }, [duas]);

  const toggleCategory = (category: string) => {
    setActiveCategories(prev =>
      prev.includes(category)
        ? prev.filter(c => c !== category)
        : [...prev, category]
    );
  };

  const fuse = useMemo(() => {
    if (!duas) return null;
    return new Fuse(duas, {
      keys: ['title', 'translation', 'transliteration'],
      includeScore: true,
      includeMatches: true,
      threshold: 0.3,
      minMatchCharLength: 2,
    });
  }, [duas]);

  const searchResults = useMemo(() => {
    if (!fuse) return { items: [], highlights: new Map() };
    
    let filteredData = duas;
    if (activeCategories.length > 0) {
      filteredData = duas.filter(dua => 
        activeCategories.every(cat => dua.categories.includes(cat))
      );
    }
    
    if (!debouncedSearchQuery) {
        const items = filteredData.map(item => ({ item, score: 0, matches: [] as any[] }));
        const nonMatchingItems = items.filter(i => filteredData.some(fd => fd.id === i.item.id));
        return { items: nonMatchingItems, highlights: new Map() };
    }
    
    const results = fuse.search(debouncedSearchQuery);

    const highlights = new Map<string, string[]>();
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

    const filteredResults = results.filter(result => filteredData.some(fd => fd.id === result.item.id));

    return { items: filteredResults, highlights };

  }, [debouncedSearchQuery, fuse, activeCategories, duas]);

  const groupedDuas = useMemo(() => {
    const itemsToGroup = searchResults.items.map(r => r.item);

    return itemsToGroup.reduce((acc, dua) => {
      const mainCategory = dua.categories[0] || 'General';
      if (!acc[mainCategory]) {
        acc[mainCategory] = [];
      }
      acc[mainCategory].push(dua);
      return acc;
    }, {} as Record<string, Dua[]>);
  }, [searchResults]);

  const displayedItems = searchResults.items.length > 0 || !debouncedSearchQuery ? searchResults.items.map(r => r.item) : [];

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
        <div className="max-w-xl mx-auto mb-4">
          <div className="relative">
            <label htmlFor="search-duas" className="sr-only">Search Duas</label>
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              id="search-duas"
              placeholder="Search by title, translation..."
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

        <div className="max-w-xl mx-auto mb-8">
            <div className="flex gap-2 flex-wrap justify-center">
                {allCategories.map(category => (
                    <Badge
                        key={category}
                        variant={activeCategories.includes(category) ? 'default' : 'secondary'}
                        onClick={() => toggleCategory(category)}
                        className="cursor-pointer transition-all hover:scale-105 text-sm"
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && toggleCategory(category)}
                        aria-pressed={activeCategories.includes(category)}
                    >
                        {category}
                    </Badge>
                ))}
            </div>
        </div>

        {isLoading ? (
          <div className="text-center text-muted-foreground">Loading duas...</div>
        ) : (
          <div className="space-y-8" role="region" aria-live="polite">
            {(debouncedSearchQuery && displayedItems.length > 0) || (!debouncedSearchQuery && duas.length > 0) ? (
              Object.entries(groupedDuas).map(([category, duasInCategory]) => (
                <section key={category} aria-labelledby={`category-heading-${category}`}>
                  <h2 id={`category-heading-${category}`} className="text-2xl font-bold text-primary mb-4 pb-2 border-b-2 border-primary/20">
                    {category}
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {duasInCategory.map(dua => (
                      <DuaCard
                        key={dua.id}
                        dua={dua}
                        onSelect={() => handleSelectDua(dua)}
                        isFavorite={favorites.includes(dua.id)}
                        onToggleFavorite={() => handleToggleFavorite(dua.id)}
                        highlightWords={searchResults.highlights.get(dua.id) || []}
                      />
                    ))}
                  </div>
                </section>
              ))
            ) : (
              <div className="text-center text-muted-foreground py-16">
                <p className="text-lg">No duas found for "{searchQuery}".</p>
                <p>Try searching for something else or adjusting your filters.</p>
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


export default function DuasPage() {
    return (
        <Suspense fallback={<div className="text-center text-muted-foreground pt-20">Loading Duas...</div>}>
            <DuasPageContent />
        </Suspense>
    );
}
