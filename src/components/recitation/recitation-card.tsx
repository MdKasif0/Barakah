
"use client";

import Image from 'next/image';
import { PlayCircle, Clock, ListPlus, Check, Heart } from 'lucide-react';
import type { RecitationItem } from '@/lib/types';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { usePlaylist } from '@/hooks/use-playlist';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import Highlighter from "react-highlight-words";
import { cn } from '@/lib/utils';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

interface RecitationCardProps {
  item: RecitationItem;
  highlightWords?: string[];
}

function formatDuration(seconds: number | null | undefined): string {
    if (seconds === null || seconds === undefined || isNaN(seconds) || seconds < 0) {
        return "00:00";
    }
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);
    return `${String(minutes).padStart(2, '0')}:${String(remainingSeconds).padStart(2, '0')}`;
}

export function RecitationCard({ item, highlightWords = [] }: RecitationCardProps) {
  const { playTrack, addToQueue, isInQueue, toggleFavorite, isFavorite } = usePlaylist();
  const { toast } = useToast();
  const router = useRouter();

  const fallbackThumbnail = `/default-thumbnail.png`;
  const thumbnail = item.thumbnail || `https://i.ytimg.com/vi/${item.youtubeId}/hqdefault.jpg`;

  const handlePlay = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    playTrack(item);
    router.push(`/recitation/player/${item.id}`);
  };
  
  const handleAddToQueue = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addToQueue(item);
    toast({
      title: 'Added to Queue',
      description: `"${item.title}" has been added to your playlist.`,
    });
  };

  const handleToggleFavorite = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleFavorite(item.id);
  };
  
  const inQueue = isInQueue(item.id);
  const favorite = isFavorite(item.id);

  return (
    <div 
      className="group block focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 rounded-xl cursor-pointer"
      onClick={handlePlay}
      onKeyDown={(e) => e.key === 'Enter' && handlePlay(e as any)}
      tabIndex={0}
      aria-label={`Play ${item.title}`}
    >
      <Card className="overflow-hidden h-full transition-all duration-300 ease-in-out hover:shadow-xl hover:-translate-y-1 bg-white/5">
        <div className="relative aspect-video">
          <Image
            src={thumbnail}
            alt={`Thumbnail for ${item.title}`}
            fill
            className="object-cover transition-transform duration-300 ease-in-out group-hover:scale-105"
            onError={(e) => { e.currentTarget.src = fallbackThumbnail; }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            <PlayCircle className="h-16 w-16 text-white/80" />
          </div>
           {item.duration !== null && (
            <div className="absolute bottom-2 right-2 flex items-center gap-1 rounded-full bg-black/50 px-2 py-1 text-xs font-semibold text-white">
                <Clock className="h-3 w-3" />
                <span>{formatDuration(item.duration)}</span>
            </div>
           )}
           <div className="absolute top-2 right-2 flex gap-2">
             <Button
                variant="secondary"
                size="icon"
                className="h-8 w-8 rounded-full bg-black/40 hover:bg-black/60 border-none text-white"
                onClick={handleToggleFavorite}
                aria-label={favorite ? `Remove ${item.title} from favorites` : `Add ${item.title} to favorites`}
              >
               <Heart className={cn("h-4 w-4", favorite ? "fill-red-500 text-red-500" : "")}/>
            </Button>
            <Button
                variant="secondary"
                size="icon"
                className="h-8 w-8 rounded-full bg-black/40 hover:bg-black/60 border-none text-white"
                onClick={handleAddToQueue}
                aria-label={inQueue ? 'Item is in queue' : 'Add to queue'}
                disabled={inQueue}
              >
               {inQueue ? <Check className="h-4 w-4"/> : <ListPlus className="h-4 w-4" />}
            </Button>
           </div>
        </div>
        <CardContent className="p-4">
          <h3 className="font-semibold text-base leading-tight text-white">
             <Highlighter
                highlightClassName="bg-primary/20 rounded"
                searchWords={highlightWords}
                autoEscape={true}
                textToHighlight={item.title}
              />
          </h3>
          {item.description && (
            <p className="text-sm text-white/70 mt-1 line-clamp-2">
                 <Highlighter
                    highlightClassName="bg-primary/20 rounded"
                    searchWords={highlightWords}
                    autoEscape={true}
                    textToHighlight={item.description}
                  />
            </p>
          )}
           {item.tags && item.tags.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1">
                {item.tags.slice(0, 3).map((tag) => (
                    <Badge key={tag} variant="secondary" className="text-xs bg-white/10 text-white/80 border-none">{tag}</Badge>
                ))}
            </div>
           )}
        </CardContent>
      </Card>
    </div>
  );
}
