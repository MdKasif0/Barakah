
"use client";

import Image from 'next/image';
import { usePlaylist } from '@/hooks/use-playlist';
import { RecitationItem } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { Play } from 'lucide-react';

interface RecitationListItemProps {
  item: RecitationItem;
}

function formatPlays(plays: number | undefined): string {
    if (plays === undefined) {
        // Generate a random number for placeholder
        plays = Math.floor(Math.random() * 1000) + 1;
    }
    if (plays > 10000000) {
        return `${(plays / 10000000).toFixed(1)} crore plays`;
    }
    if (plays > 100000) {
        return `${(plays / 100000).toFixed(1)} lakh plays`;
    }
    if (plays > 1000) {
        return `${(plays / 1000).toFixed(1)}k plays`;
    }
    return `${plays} plays`;
}


export function RecitationListItem({ item }: RecitationListItemProps) {
    const { playTrack, currentTrack } = usePlaylist();
    const { toast } = useToast();
    
    const fallbackThumbnail = `/default-thumbnail.png`;
    const thumbnail = item.thumbnail || `https://i.ytimg.com/vi/${item.youtubeId}/default.jpg`;

    const handlePlay = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        playTrack(item);
        toast({
            title: `Now Playing: ${item.title}`
        });
    };

    const isActive = currentTrack?.id === item.id;

    return (
        <div
            className={cn(
                "flex items-center gap-4 p-2 rounded-lg cursor-pointer transition-colors text-foreground",
                isActive ? "bg-accent" : "hover:bg-accent/50"
            )}
            onClick={handlePlay}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === 'Enter' && handlePlay(e as any)}
            aria-label={`Play ${item.title}`}
        >
            <div className="relative h-16 w-16 rounded-lg overflow-hidden flex-shrink-0">
                <Image
                    src={thumbnail}
                    alt={item.title}
                    fill
                    className="object-cover"
                    onError={(e) => { e.currentTarget.src = fallbackThumbnail; }}
                />
                 {isActive && (
                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                        <Play className="h-8 w-8 text-white" />
                    </div>
                )}
            </div>
            <div className="flex-1 overflow-hidden">
                <p className="font-semibold truncate">{item.title}</p>
                <p className="text-sm text-muted-foreground truncate">{item.tags[0] || 'Various Artists'}</p>
            </div>
            <div className="text-sm text-muted-foreground whitespace-nowrap">
                {formatPlays(item.duration)}
            </div>
        </div>
    );
}
