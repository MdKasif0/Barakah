"use client";

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ChevronLeft, MoreVertical, Play, Search, Shuffle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { usePlaylist } from '@/hooks/use-playlist';
import { loadRecitationData } from '@/lib/recitation-loader';
import type { RecitationItem } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { RecitationListItem } from '@/components/recitation/recitation-list-item';
import { useDebounce } from '@/hooks/use-debounce';
import Fuse from 'fuse.js';

export default function FavoritesPage() {
  const { favorites: favoriteIds, playTrack, shuffleQueue, setQueue } = usePlaylist();
  const [allRecitations, setAllRecitations] = useState<RecitationItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearchQuery = useDebounce(searchQuery, 300);
  const router = useRouter();

  useEffect(() => {
    async function fetchAllRecitations() {
      setIsLoading(true);
      const data = await loadRecitationData();
      const allItems = Object.values(data).flat();
      setAllRecitations(allItems);
      setIsLoading(false);
    }
    fetchAllRecitations();
  }, []);

  const favoriteItems = useMemo(() => {
    return allRecitations.filter(item => favoriteIds.includes(item.id));
  }, [allRecitations, favoriteIds]);

  const fuse = useMemo(() => {
    return new Fuse(favoriteItems, {
      keys: ['title', 'tags'],
      threshold: 0.4,
      ignoreLocation: true,
    });
  }, [favoriteItems]);

  const filteredItems = useMemo(() => {
    if (!debouncedSearchQuery) {
      return favoriteItems;
    }
    return fuse.search(debouncedSearchQuery).map(result => result.item);
  }, [debouncedSearchQuery, favoriteItems, fuse]);

  const handlePlay = (item: RecitationItem) => {
    playTrack(item);
    router.push(`/recitation/player/${item.id}`);
  };

  const handleShufflePlay = () => {
    if (filteredItems.length === 0) return;
    // Create a shuffled version of the current list
    const shuffled = [...filteredItems].sort(() => Math.random() - 0.5);
    setQueue(shuffled);
    playTrack(shuffled[0], 0);
    router.push(`/recitation/player/${shuffled[0].id}`);
  };
  
  const ListSkeleton = () => (
    <div className="space-y-2">
      {[...Array(5)].map((_, i) => (
        <div key={i} className="flex items-center gap-4 p-2">
          <Skeleton className="h-16 w-16 rounded-lg" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-5 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
          </div>
          <Skeleton className="h-8 w-8 rounded-full" />
        </div>
      ))}
    </div>
  );

  return (
    <div className="bg-background min-h-screen pb-24 text-foreground animate-fade-in">
        <header className="container mx-auto p-4 flex items-center justify-between sticky top-0 bg-background/80 backdrop-blur-md z-10 border-b">
            <Link href="/recitation">
                <Button variant="ghost" size="icon">
                    <ChevronLeft className="h-6 w-6" />
                </Button>
            </Link>
            <h1 className="text-xl font-bold">Favorites</h1>
             <Button variant="ghost" size="icon">
                <MoreVertical className="h-6 w-6" />
            </Button>
        </header>

        <main className="container mx-auto p-4">
             <div className="flex items-center gap-4 mb-6">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <Input 
                        placeholder="Search in favorites..."
                        className="pl-10 h-12 text-base rounded-full"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
                <Button 
                  size="icon" 
                  className="h-12 w-12 rounded-full flex-shrink-0"
                  onClick={handleShufflePlay}
                  disabled={filteredItems.length === 0}
                  aria-label="Shuffle and play all"
                >
                    <Shuffle className="h-6 w-6" />
                </Button>
             </div>

             {isLoading ? (
                <ListSkeleton />
             ) : filteredItems.length > 0 ? (
                <div className="space-y-1">
                    {filteredItems.map(item => (
                        <RecitationListItem 
                            key={item.id}
                            item={item}
                            onPlay={() => handlePlay(item)}
                        />
                    ))}
                </div>
             ) : (
                <div className="text-center text-muted-foreground py-20">
                    <p className="text-lg font-semibold">No favorites yet</p>
                    <p>Tap the heart icon on any recitation to save it here.</p>
                </div>
             )}
        </main>
    </div>
  );
}
