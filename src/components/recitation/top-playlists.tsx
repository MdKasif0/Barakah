
"use client";

import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Play } from 'lucide-react';
import { PlaceHolderImages } from '@/lib/placeholder-images';

const playlists = [
  {
    id: "playlist-1",
    title: "Starlit Reverie",
    creator: "By Budiarti",
    songCount: 8,
  },
  {
    id: "playlist-2",
    title: "Midnight Confessions",
    creator: "By Sarah",
    songCount: 12,
  },
  {
    id: "playlist-3",
    title: "Lost in the Echo",
    creator: "By Alex",
    songCount: 15,
  },
];

export default function TopPlaylists() {
    return (
        <div className="space-y-4">
            {playlists.map(playlist => {
                 const playlistImage = PlaceHolderImages.find(img => img.id === playlist.id);
                 return (
                    <div key={playlist.id} className="flex items-center gap-4 p-2 rounded-lg hover:bg-white/10 transition-colors">
                        {playlistImage && (
                            <div className="relative h-16 w-16 rounded-lg overflow-hidden flex-shrink-0">
                                <Image
                                    src={playlistImage.imageUrl}
                                    alt={playlistImage.description}
                                    fill
                                    data-ai-hint={playlistImage.imageHint}
                                    className="object-cover"
                                />
                            </div>
                        )}
                        <div className="flex-1 overflow-hidden">
                            <p className="font-semibold truncate text-white">{playlist.title}</p>
                            <p className="text-sm text-white/70 truncate">{playlist.creator} • {playlist.songCount} Songs</p>
                        </div>
                        <Button variant="ghost" size="icon" className="h-11 w-11 rounded-full bg-white/10 hover:bg-white/20 text-white">
                            <Play className="h-5 w-5 fill-white" />
                        </Button>
                    </div>
                );
            })}
        </div>
    );
}
