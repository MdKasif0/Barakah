
"use client";

import { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import { ArrowLeft, Search, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { DuaCard } from '@/components/duas/dua-card';
import { DuaDetailModal } from '@/components/duas/dua-detail-modal';
import type { Dua } from '@/lib/types';

export default function DuasPage() {
  const [duas, setDuas] = useState<Dua[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDua, setSelectedDua] = useState<Dua | null>(null);
  const [favorites, setFavorites] = useState<string[]>([]);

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

  const handleToggleFavorite = (duaId: string) => {
    setFavorites(prev => {
      const newFavorites = prev.includes(duaId)
        ? prev.filter(id => id !== duaId)
        : [...prev, duaId];
      localStorage.setItem('dua-favorites', JSON.stringify(newFavorites));
      return newFavorites;
    });
  };

  const filteredDuas = useMemo(() => {
    const query = searchQuery.toLowerCase().trim();
    if (!query) return duas;

    return duas.filter(dua =>
      dua.title.toLowerCase().includes(query) ||
      dua.category.toLowerCase().includes(query) ||
      dua.translation.toLowerCase().includes(query) ||
      dua.transliteration.toLowerCase().includes(query)
    );
  }, [searchQuery, duas]);

  const groupedDuas = useMemo(() => {
    return filteredDuas.reduce((acc, dua) => {
      const category = dua.category;
      if (!acc[category]) {
        acc[category] = [];
      }
      acc[category].push(dua);
      return acc;
    }, {} as Record<string, Dua[]>);
  }, [filteredDuas]);

  return (
    <div className="bg-background min-h-screen pb-24">
      <header className="container mx-auto p-4 flex items-center justify-between sticky top-0 bg-background/80 backdrop-blur-md z-10">
        <div className="flex items-center gap-4">
          <Link href="/" passHref>
            <Button variant="ghost" size="icon">
              <ArrowLeft />
            </Button>
          </Link>
          <h1 className="text-xl font-bold text-foreground">Duas</h1>
        </div>
      </header>
      
      <main className="container mx-auto p-4">
        <div className="max-w-xl mx-auto mb-8">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              placeholder="Search in title, translation, category..."
              className="pl-10 h-12 text-base"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <Button variant="ghost" size="icon" className="absolute right-2 top-1/2 -translate-y-1/2" onClick={() => setSearchQuery('')}>
                <X className="h-5 w-5" />
              </Button>
            )}
          </div>
        </div>

        {isLoading ? (
          <div className="text-center text-muted-foreground">Loading duas...</div>
        ) : (
          <div className="space-y-8">
            {Object.entries(groupedDuas).length > 0 ? (
              Object.entries(groupedDuas).map(([category, duasInCategory]) => (
                <section key={category}>
                  <h2 className="text-2xl font-bold text-primary mb-4 pb-2 border-b-2 border-primary/20">
                    {category}
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {duasInCategory.map(dua => (
                      <DuaCard
                        key={dua.id}
                        dua={dua}
                        onSelect={() => setSelectedDua(dua)}
                        isFavorite={favorites.includes(dua.id)}
                        onToggleFavorite={() => handleToggleFavorite(dua.id)}
                      />
                    ))}
                  </div>
                </section>
              ))
            ) : (
              <div className="text-center text-muted-foreground py-16">
                <p className="text-lg">No duas found for "{searchQuery}".</p>
                <p>Try searching for something else.</p>
              </div>
            )}
          </div>
        )}
      </main>

      {selectedDua && (
        <DuaDetailModal
          dua={selectedDua}
          isOpen={!!selectedDua}
          onClose={() => setSelectedDua(null)}
          isFavorite={favorites.includes(selectedDua.id)}
          onToggleFavorite={() => handleToggleFavorite(selectedDua.id)}
        />
      )}
    </div>
  );
}
