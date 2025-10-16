"use client";

import Image from 'next/image';
import { usePlaylist } from '@/hooks/use-playlist';
import { RecitationItem } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Play } from 'lucide-react';
import { Button } from '../ui/button';


interface RecitationListItemProps {
  item: RecitationItem;
  onPlay: (item: RecitationItem) => void;
}

export function RecitationListItem({ item, onPlay }: RecitationListItemProps) {
    const { currentTrack, isPlaying } = usePlaylist();
    const fallbackThumbnail = `/default-thumbnail.png`;
    const thumbnail = item.thumbnail || `https://i.ytimg.com/vi/${item.youtubeId}/default.jpg`;
    const isActive = currentTrack?.id === item.id;

    return (
        <div
            className={cn(
                "flex items-center gap-4 p-2 rounded-lg cursor-pointer transition-colors text-foreground",
                isActive ? "bg-accent" : "hover:bg-accent/50"
            )}
            onClick={() => onPlay(item)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === 'Enter' && onPlay(item)}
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
            </div>
            <div className="flex-1 overflow-hidden">
                <p className="font-semibold truncate">{item.title}</p>
                <p className="text-sm text-muted-foreground truncate">
                    By {item.tags[0] || 'Various Artists'} &bull; {Math.floor((item.duration || 0) / 60)} Songs
                </p>
            </div>
            <Button variant="ghost" size="icon" className="rounded-full h-11 w-11">
                <Play className="h-6 w-6" />
            </Button>
        </div>
    );
}
