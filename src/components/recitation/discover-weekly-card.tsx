
"use client";

import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Heart, Play, ArrowDown, MoreHorizontal } from 'lucide-react';
import { PlaceHolderImages } from '@/lib/placeholder-images';

export default function DiscoverWeeklyCard() {
    const discoverImage = PlaceHolderImages.find(img => img.id === 'discover-weekly');

    return (
        <div className="relative rounded-2xl bg-purple-500/30 backdrop-blur-md p-6 overflow-hidden border border-white/10">
            <div className="relative z-10 flex flex-col justify-between h-full">
                <div>
                    <h3 className="text-3xl font-bold text-white">Discover weekly</h3>
                    <p className="text-white/80 mt-1 max-w-[50%]">The original slow instrumental best playlists.</p>
                </div>
                <div className="flex items-center gap-2 mt-12">
                    <Button size="icon" className="h-12 w-12 rounded-full bg-white/20 hover:bg-white/30 text-white">
                        <Play className="h-6 w-6 fill-white" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-12 w-12 text-white/80 hover:text-white">
                        <Heart className="h-6 w-6" />
                    </Button>
                     <Button variant="ghost" size="icon" className="h-12 w-12 text-white/80 hover:text-white">
                        <ArrowDown className="h-6 w-6" />
                    </Button>
                     <Button variant="ghost" size="icon" className="h-12 w-12 text-white/80 hover:text-white">
                        <MoreHorizontal className="h-6 w-6" />
                    </Button>
                </div>
            </div>
            {discoverImage && (
                <div className="absolute -bottom-10 -right-10 w-48 h-48 z-0">
                    <Image 
                        src={discoverImage.imageUrl} 
                        alt={discoverImage.description} 
                        width={200}
                        height={200}
                        data-ai-hint={discoverImage.imageHint}
                        className="rounded-full"
                    />
                </div>
            )}
        </div>
    );
}
