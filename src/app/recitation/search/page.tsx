"use client";

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ChevronLeft, Search, X, Music } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { usePlaylist } from '@/hooks/use-playlist';
import { loadRecitationData } from '@/lib/recitation-loader';
import type { RecitationItem } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { RecitationListItem } from '@/components/recitation/recitation-list-item';
import { useDebounce } from '@/hooks/use-debounce';
import Fuse from 'fuse.js';

export default function SearchPage() {
  const { playTrack } = usePlaylist();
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

  const fuse = useMemo(() => {
    if (allRecitations.length === 0) return null;
    return new Fuse(allRecitations, {
      keys: ['title', 'tags', 'description'],
      includeScore: true,
      threshold: 0.4,
    });
  }, [allRecitations]);

  const searchResults = useMemo(() => {
    if (!debouncedSearchQuery.trim()) {
      return [];
    }
    if (!fuse) return [];
    return fuse.search(debouncedSearchQuery).map(result => result.item);
  }, [debouncedSearchQuery, fuse]);

  const handlePlay = (item: RecitationItem) => {
    playTrack(item);
    router.push(`/recitation/player/${item.id}`);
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
        <header className="container mx-auto p-4 flex items-center gap-2 sticky top-0 bg-background/80 backdrop-blur-md z-10 border-b">
            <Link href="/recitation" passHref>
                <Button variant="ghost" size="icon">
                    <ChevronLeft className="h-6 w-6" />
                </Button>
            </Link>
            <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input 
                    placeholder="Search for recitations, artists..."
                    className="pl-10 h-11 text-base rounded-full"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    autoFocus
                />
                 {searchQuery && (
                    <Button variant="ghost" size="icon" className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8 rounded-full" onClick={() => setSearchQuery('')} aria-label="Clear search">
                        <X className="h-5 w-5" />
                    </Button>
                 )}
            </div>
        </header>

        <main className="container mx-auto p-4">
             {isLoading ? (
                <ListSkeleton />
             ) : debouncedSearchQuery && searchResults.length > 0 ? (
                <div className="space-y-1">
                    <h2 className="text-lg font-semibold mb-2">Search Results</h2>
                    {searchResults.map(item => (
                        <RecitationListItem 
                            key={item.id}
                            item={item}
                            onPlay={() => handlePlay(item)}
                        />
                    ))}
                </div>
             ) : debouncedSearchQuery && searchResults.length === 0 ? (
                <div className="text-center text-muted-foreground py-20">
                    <p className="text-lg font-semibold">No results found for "{debouncedSearchQuery}"</p>
                    <p>Try searching for something else.</p>
                </div>
             ) : (
                <div className="text-center text-muted-foreground py-20">
                     <Music className="h-12 w-12 mx-auto mb-4" />
                    <p className="text-lg font-semibold">Search for Music</p>
                    <p>Find your favorite Quran recitations and nasheeds.</p>
                </div>
             )}
        </main>
    </div>
  );
}
