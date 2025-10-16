
"use client"

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { RecitationCard } from '@/components/recitation/recitation-card';
import { loadRecitationData } from '@/lib/recitation-loader';
import type { RecitationData, RecitationItem } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Play, Heart, Download, MoreHorizontal } from 'lucide-react';
import { RecitationListItem } from '@/components/recitation/recitation-list-item';
import { usePlaylist } from '@/hooks/use-playlist';
import { useRouter } from 'next/navigation';
import { PlaceHolderImages } from '@/lib/placeholder-images';

function DiscoverWeeklyCard() {
    const placeholderImage = PlaceHolderImages.find(p => p.id === 'discover-weekly');
    return (
        <div className="relative aspect-[2/1] md:aspect-[3/1] bg-purple-200/50 dark:bg-purple-900/30 rounded-2xl p-6 flex items-start justify-between overflow-hidden shadow-lg">
             <div className="relative z-10 flex flex-col justify-between h-full">
                <div>
                    <h3 className="text-2xl font-bold text-foreground">Discover weekly</h3>
                    <p className="text-sm text-muted-foreground max-w-xs mt-1">
                        The original slow instrumental best playlists.
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <Button size="icon" className="h-10 w-10 bg-primary rounded-full text-primary-foreground">
                        <Play className="h-5 w-5 fill-current" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-10 w-10 text-foreground/80 rounded-full">
                        <Heart className="h-5 w-5" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-10 w-10 text-foreground/80 rounded-full">
                        <Download className="h-5 w-5" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-10 w-10 text-foreground/80 rounded-full">
                        <MoreHorizontal className="h-5 w-5" />
                    </Button>
                </div>
            </div>
             {placeholderImage && (
                <div className="absolute bottom-0 right-0 h-full w-1/2 z-0">
                    <Image 
                        src={placeholderImage.imageUrl} 
                        alt="Discover Weekly" 
                        fill 
                        className="object-cover object-right-top"
                    />
                     <div className="absolute inset-0 bg-gradient-to-l from-transparent via-purple-200/50 to-purple-200/50 dark:via-purple-900/30 dark:to-purple-900/30" />
                </div>
             )}
        </div>
    )
}

export default function RecitationPage() {
  const [data, setData] = useState<RecitationData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { playTrack } = usePlaylist();
  const router = useRouter();


  useEffect(() => {
    async function fetchData() {
      try {
        const recitationData = await loadRecitationData();
        setData(recitationData);
      } catch (error) {
        console.error("Failed to load recitation data:", error);
      } finally {
        setIsLoading(false);
      }
    }
    fetchData();
  }, []);

  const handlePlay = (item: RecitationItem) => {
    playTrack(item);
    router.push(`/recitation/player/${item.id}`);
  };

  const renderTopPlaylists = (category: string, count: number) => {
    if (!data || !data[category] || data[category].length === 0) {
      return null;
    }
    const items = data[category].slice(0, count);

    return (
        <div className="space-y-2">
            {items.map(item => (
                <RecitationListItem 
                    key={item.id}
                    item={item}
                    onPlay={() => handlePlay(item)}
                />
            ))}
        </div>
    );
  }
  
  if (isLoading) {
    return (
        <div className="px-4 space-y-10">
             <Skeleton className="h-48 w-full rounded-2xl" />
            <section>
                <Skeleton className="h-8 w-64 mb-4" />
                <div className="space-y-2">
                    {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-20 rounded-xl" />)}
                </div>
            </section>
        </div>
    );
  }

  return (
    <div className="space-y-10 px-4">
        <section>
            <h2 className="text-2xl font-bold text-foreground mb-4">Curated & trending</h2>
            <DiscoverWeeklyCard />
        </section>

        <section>
            <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold text-foreground">Top daily playlists</h2>
                <Link href={`/recitation/nasheed`} passHref>
                    <Button variant="link" className="text-sm font-semibold text-primary">See all</Button>
                </Link>
            </div>
            {renderTopPlaylists('nasheed', 3)}
      </section>

       <section>
            <div className="flex items-center justify-between mb-4">
                 <h2 className="text-2xl font-bold text-foreground">Featured Quran Recitations</h2>
                <Link href={`/recitation/quran`} passHref>
                    <Button variant="link" className="text-sm font-semibold text-primary">See all</Button>
                </Link>
            </div>
             <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                {data?.quran?.slice(0, 5).map(item => (
                    <RecitationCard key={item.id} item={item} />
                ))}
            </div>
        </section>
    </div>
  );
}
